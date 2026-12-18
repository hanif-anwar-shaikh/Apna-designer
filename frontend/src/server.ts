import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');
const apiProxyTarget = (process.env['API_PROXY_TARGET'] || 'http://127.0.0.1:8000').replace(/\/$/, '');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Forward /api/* requests to FastAPI backend when running behind SSR directly.
 */
app.use('/api', async (req, res) => {
  try {
    const targetUrl = `${apiProxyTarget}${req.originalUrl}`;
    const headers = new Headers();

    for (const [key, value] of Object.entries(req.headers)) {
      if (!value) continue;
      const lower = key.toLowerCase();
      if (lower === 'host' || lower === 'connection' || lower === 'content-length') continue;
      headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    }

    const clientIp = req.ip || req.socket.remoteAddress;
    if (clientIp && !headers.has('x-forwarded-for')) {
      headers.set('x-forwarded-for', clientIp);
    }

    const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
    const bodyChunks: Buffer[] = [];
    if (hasBody) {
      for await (const chunk of req) {
        bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
    }

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: hasBody && bodyChunks.length > 0 ? Buffer.concat(bodyChunks) : undefined,
    });

    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'transfer-encoding') {
        res.setHeader(key, value);
      }
    });

    const responseBuffer = Buffer.from(await upstream.arrayBuffer());
    res.send(responseBuffer);
  } catch (err) {
    console.error('SSR API proxy error:', err);
    res.status(502).json({ detail: 'Backend API is currently unavailable.' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);

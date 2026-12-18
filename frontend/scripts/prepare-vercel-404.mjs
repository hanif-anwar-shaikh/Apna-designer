import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const browserDist = join(process.cwd(), 'dist', 'frontend', 'browser');
const prerendered404 = join(browserDist, '404', 'index.html');
const vercel404 = join(browserDist, '404.html');

if (existsSync(prerendered404)) {
  copyFileSync(prerendered404, vercel404);
  console.log('Copied prerendered 404/index.html -> dist/frontend/browser/404.html for Vercel');
} else {
  console.warn('Warning: 404/index.html not found; skipping Vercel 404.html copy.');
}

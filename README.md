# Apna designer — Mumbai Interior Design Studio

Production full-stack website built with **Angular 22** (standalone, signals, zoneless, Signal Forms, SSR/prerendering, GSAP ScrollTrigger, `@lucide/angular`, `@fortawesome/angular-fontawesome`) and **FastAPI** (Pydantic v2, async SQLAlchemy 2, Alembic, PostgreSQL, `aiosmtplib`, SlowAPI, `nh3`).

---

## Option A: Run with Docker Compose (Recommended for Staging / Production)

1. Copy the environment template and fill in strong secrets (`ADMIN_API_KEY`, `POSTGRES_PASSWORD`, `SMTP_PASSWORD`, and production `CORS_ORIGINS` / `SITE_URL`):
   ```bash
   cp .env.example .env
   ```
2. Start the full stack (PostgreSQL 17 + FastAPI + Alembic + Angular SSR + Nginx):
   ```bash
   docker compose up -d --build
   ```
   For local SMTP testing without Gmail credentials, also enable the bundled `mailpit` profile (`SMTP_HOST=mailpit`, `SMTP_PORT=1025`, `SMTP_STARTTLS=false`, `SMTP_USE_TLS=false`):
   ```bash
   docker compose --profile dev up -d --build
   ```
   - Website: `http://localhost`
   - API Health: `http://localhost/api/v1/health`
   - Mailpit Inbox (dev profile): `http://localhost:8025`

---

## Option B: Run Locally on Windows (Without Docker)

### 1. Backend (FastAPI)
1. Copy `backend/.env.example` to `backend/.env` and configure `DATABASE_URL`, `ADMIN_API_KEY`, and SMTP settings.
   - Ensure PostgreSQL is running locally, then run migrations:
   ```powershell
   cd backend
   .venv\Scripts\python.exe -m alembic upgrade head
   .venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
   ```
   *(Quick local test without PostgreSQL: set `DATABASE_URL=sqlite+aiosqlite:///./local_dev.db` and `SMTP_ENABLED=false` in `backend/.env` after installing `aiosqlite` — already inside `.venv`!)*

### 2. Frontend (Angular 22 with `/api` proxy)
Use Node `22.22.3` (`C:\nvm\v22.22.3`):
```powershell
$env:PATH = "C:\nvm\v22.22.3;" + $env:PATH
cd frontend
npm start
```
- Open `http://localhost:4200` (all `/api/*` requests automatically proxy to `http://127.0.0.1:8000` via `proxy.conf.json`).
- To test the **production SSR bundle** locally:
  ```powershell
  npm run build
  npm run serve:ssr:frontend
  ```
  Then open `http://localhost:4000`.

---

## Option C: Deploy Free on Vercel Services + Neon Postgres (\$0/month)

1. Push the repository to GitHub (make sure `.env`, `backend/.env`, and `backend/local_dev.db` are NOT committed—they are already in `.gitignore`).
2. Import the repository in **Vercel** with **Root Directory** = `./` and **Application Preset** = `Services` (do **not** click "Import single project" on a subfolder—root `vercel.json` deploys both `frontend` and `backend` together onto one domain). Click **Deploy**.
3. In your Vercel project, go to **Storage** -> **Neon Postgres** -> select the **Free Plan**. Vercel injects `DATABASE_URL` automatically (backend auto-normalizes Neon URLs to `postgresql+asyncpg://...` with `ssl=require`).
4. Add your Vercel **Environment Variables** (`Settings -> Environment Variables`):
   - `APP_ENV=production`
   - `ADMIN_API_KEY` (generate with `python -c "import secrets; print(secrets.token_urlsafe(48))"`)
   - `SITE_URL` (your `https://...vercel.app` or custom domain)
   - `SMTP_ENABLED=true`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_STARTTLS=true`
   - `SMTP_USERNAME=apnadesigner247@gmail.com`, `SMTP_PASSWORD=<16-char Gmail App Password>`
   - `ADMIN_NOTIFICATION_EMAIL=apnadesigner247@gmail.com`, `WHATSAPP_NUMBER=918652871374`
5. Run the initial database migration once from your machine against the Neon `DATABASE_URL`:
   ```powershell
   cd backend
   $env:DATABASE_URL="PASTE_YOUR_NEON_DATABASE_URL_HERE"
   .venv\Scripts\python.exe -m alembic upgrade head
   ```
6. Redeploy in Vercel (or push a commit) and test `/api/v1/health`, `/contact`, `/nonexistent` (404), and the WhatsApp chatbot.

---

## Automated Tests

- **Backend API tests (`pytest`)**:
  ```powershell
  cd backend
  .venv\Scripts\python.exe -m pytest -v
  ```
- **Frontend unit & form/chatbot tests (`Vitest`)**:
  ```powershell
  $env:PATH = "C:\nvm\v22.22.3;" + $env:PATH
  cd frontend
  npx ng test --watch=false
  ```

---

## Production Deployment & Verification Checklist

1. **Secrets & CORS**: Generate a 48+ char `ADMIN_API_KEY` (`python -c "import secrets; print(secrets.token_urlsafe(48))"`), restrict `CORS_ORIGINS` strictly to your live domain (e.g. `["https://apnadesigner.in","https://www.apnadesigner.in"]`), and set `APP_ENV=production`.
2. **SMTP App Password**: For Gmail (`apnadesigner247@gmail.com`), enable 2FA and generate an App Password (`SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_STARTTLS=true`).
3. **Verify Email Failure & Retry**: Temporarily misconfigure `SMTP_PASSWORD`, submit the Contact Form, confirm the record stays in PostgreSQL with `email_status="failed"`, restore SMTP, then call:
   ```bash
   curl -X POST -H "X-Admin-Key: YOUR_KEY" https://apnadesigner.in/api/v1/admin/enquiries/<UUID>/retry-email
   ```
4. **HTTPS / TLS**: Terminate TLS at Cloudflare or Certbot/Nginx (`443 -> 80`) and update `sitemap.xml` / `SITE_URL` if your live domain differs from `https://apnadesigner.in`.

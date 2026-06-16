# Interview Tracker — Agent Guide

## Quick start

```bash
# Backend
cd backend && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt
uvicorn app.main:app --reload              # dev server on :8000
python -m pytest                           # run tests (venv must be active)

# Frontend
cd frontend && npm install && cp .env.example .env && npm run dev   # dev server on :5173
npm run build                              # tsc -b && vite build
npm run lint                               # eslint .
```

## Architecture

- **frontend/** — Vite + React 19 + TypeScript + Ant Design. Entry: `src/main.tsx` → `App.tsx`.
- **backend/** — FastAPI + Supabase PostgREST (no ORM). Entry: `app/main.py` → `app/routes/applications.py`.
- **supabase/schema.sql** — source of truth for the `applications` table, RLS policies, and `updated_at` trigger.

## Testing

- **Backend**: `python -m pytest` from `backend/` (needs `venv` active).
  - Uses `httpx.ASGITransport` (async test client).
  - JWT is mocked by patching `app.routes.applications.verify_jwt` (the module-level import ref, not `app.core.security.verify_jwt`).
  - Supabase service calls are mocked via `unittest.mock.patch`.
  - Always import `mock` target from where it's **used** (imported), not where it's defined.
- **Frontend**: no tests yet. Build as verification: `npm run build` which runs `tsc -b` (type-check) then `vite build`.

## Conventions

- **No comments** in code. Zero. Do not add them.
- **Named exports** for all components except `App` (default export from `App.tsx` only).
- **Pydantic models** for request bodies; call `.model_dump()` / `.model_dump(exclude_unset=True)` before passing to services.
- **Ant Design** for all UI. `ConfigProvider` wraps the app in `App.tsx`.
- Status colors: `Applied=blue`, `Interviewing=orange`, `Offer=green`, `Rejected=red`.
- **Auth**: Supabase Auth stores session JWT. Frontend reads it from the Supabase session via `AuthContext` (mirrored to the Axios interceptor in `services/api.ts`). Backend verifies JWTs via `PyJWT` with RS256 using the Supabase JWKS endpoint (`{SUPABASE_URL}/auth/v1/.well-known/jwks.json`).

## Key dependencies

| Layer | Package | Notes |
|-------|---------|-------|
| Backend | httpx | Async HTTP client, shared singleton via `get_client()` |
| Backend | pydantic-settings | `Settings` reads `.env` file |
| Backend | PyJWT[cryptography] | JWT decode via JWKS (RS256) |
| Frontend | @supabase/supabase-js | Auth client (publishable key only) |
| Frontend | axios | API calls with JWT interceptor |
| Frontend | dayjs | Date handling (antd DatePicker) |

## Env vars

```
Backend (via .env):  SUPABASE_URL, SUPABASE_SECRET_KEY, CORS_ORIGINS
Frontend (via .env): VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_API_URL
```

## Vite proxy

Dev server proxies `/applications` → `http://localhost:8000`. No CORS issues in dev.

## CI/CD

Push to `main` triggers GitHub Actions. Jobs are skipped for `docs/`, `README.md`, `infra/` changes (`paths-ignore`). Frontend builds and deploys to Vercel. Backend runs tests and triggers Render deploy webhook.

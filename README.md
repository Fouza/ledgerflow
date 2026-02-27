# LedgerFlow

LedgerFlow is an SME workspace that combines a **unified timeline** (calls, notes, tasks, emails, SMS, and call analysis) per company with **AI-powered call analysis** so teams can see what happened and act on call outcomes without listening to full recordings.

## Key features

- **Companies** — List and open companies (entities) with detail views.
- **Calls** — View calls by company with direction, duration, status, and recording flag.
- **Batch analyze** — Analyze a single call or all recorded calls for a given day (section selector, progress, per-call loading).
- **Timeline** — Per-company timeline (Summary tab) with calls, call-analysis results, and placeholder notes/emails/SMS/tasks; click-through to the Calls tab and scroll to a specific call.
- **Realtime updates** — WebSocket events for analysis job progress and completion; UI refetches and clears loading when ready.

## Tech stack

| Layer    | Stack |
|----------|--------|
| Frontend | React 18, Vite, TypeScript, TanStack Query, React Router, Socket.IO client, Tailwind CSS, Radix/shadcn-style UI |
| Backend  | Node.js, Express, TypeScript, MongoDB (Mongoose), Socket.IO, Zod |

## Architecture (High-level)

```
Frontend (React + TanStack Query)
        |
        | REST (POST /api/analyze_call)
        v
Backend (Express)
        |
        | creates Job (Mongo)
        v
Background Job Processor
        |
        | stores analysis in Call.analysis
        | emits Socket.IO events
        v
Socket.IO (user room)
        |
        v
Frontend invalidates queries → UI updates
```

## Why TanStack Query?

LedgerFlow treats most data as **server state** (companies, calls, timeline, jobs).  
TanStack Query provides:

- Caching
- Background refetching
- Query invalidation
- Automatic loading/error state management

This avoids boilerplate and overusing global state tools like Redux for server-driven data.

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` (see [Environment variables](#environment-variables) below). Then:

```bash
npm run seed
npm run dev
```

API runs at `http://localhost:4000`. Health: `GET /api/health`.

### 2. Frontend

```bash
cd frontend/ledger-dash-kit
npm install
cp .env.example .env
```

Edit `frontend/ledger-dash-kit/.env` so it points at the backend. Then:

```bash
npm run dev
```

App runs at `http://localhost:5173`. Log in with any email (e.g. `user@example.com`); the backend returns a demo token.

## Environment variables

### Backend — `backend/.env`

```env
PORT=4000
NODE_ENV=development

MONGO_URI=mongodb://localhost:27017/ledger-dash
MONGO_DB_NAME=ledger-db
```

Create this file from `backend/.env.example`. Use a real MongoDB instance for production.

### Frontend — `frontend/ledger-dash-kit/.env`

```env
VITE_API_URL=http://localhost:4000/api
VITE_WS_URL=http://localhost:4000
```

Create this file from `frontend/ledger-dash-kit/.env.example`. Restart the dev server after changing these.

## How call analysis works

1. **Request** — Client sends `POST /api/analyze_call` (or `POST /api/companies/:id/calls/analyze-day`) with `companyId`, `callIds` (and optional `sections` or `date`).
2. **202 + jobId** — Server starts an async job and immediately returns `202 Accepted` with `{ jobId, companyId, callIds, sections }`. No long-held HTTP request.
3. **Progress** — Server emits `CALL_ANALYSIS_JOB_UPDATED` over WebSocket (per user) with `progress` and `callIds` so the UI can show a progress bar and per-call loading.
4. **Completion** — When the job finishes, the server emits `CALL_ANALYSIS_READY`; the frontend invalidates the company calls query, refetches, and clears loading. On failure, `CALL_ANALYSIS_ERROR` is emitted.
5. **Polling (optional)** — Client can also poll `GET /api/jobs/:jobId` for status and progress.

## Testing

**Backend**

```bash
cd backend
npm test              # Run once (Vitest)
npm run test:watch    # Watch mode
```

Uses `NODE_ENV=test`. Auth header in tests: `Authorization: Bearer bearer-fake-token`.

**Frontend**

```bash
cd frontend/ledger-dash-kit
npm test
npm run test:watch
```

Vitest + React Testing Library. Ensure `VITE_API_URL` / `VITE_WS_URL` point at a test backend or mocks as needed.

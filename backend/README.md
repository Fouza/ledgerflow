# Backend — Ledger Dash API

Express + MongoDB API for companies, calls, timeline, and async call analysis. Returns 202 + jobId for analysis; WebSocket events deliver progress and completion.

## Setup

1. **Node.js** — Use Node 18+ (see `engines` in `package.json`).
2. **MongoDB** — Run MongoDB locally (e.g. `mongodb://localhost:27017`) or set `MONGO_URI` to your instance.
3. **Install and seed:**
   ```bash
   npm install
   cp .env.example .env
   # Edit .env if needed (see below)
   npm run seed
   ```

## Environment variables

| Variable       | Description                    | Default (example)              |
|----------------|--------------------------------|--------------------------------|
| `PORT`         | HTTP server port               | `4000`                         |
| `NODE_ENV`     | `development` / `test` / `production` | `development`          |
| `MONGO_URI`    | MongoDB connection string      | `mongodb://localhost:27017/ledger-dash` |
| `MONGO_DB_NAME`| Database name                  | `ledger-db`                    |

Copy `.env.example` to `.env` and adjust for your environment.

## Run

```bash
npm run dev    # Development with nodemon
npm run build  # Compile TypeScript to dist/
npm start      # Run dist/index.js (production)
```

API base: `http://localhost:4000`. Health: `GET /api/health`.

## Demo accounts (fake auth)

For development, the server accepts these tokens (send as `Authorization: Bearer <token>`):

| Token              | User    |
|--------------------|--------|
| `bearer-fake-token` or `fake-token-1` | user-1  |
| `fake-token-2`     | user-2  |

Login (no real auth): `POST /api/auth/login` with body `{ "email": "user@example.com" }` — returns `{ token: "bearer-fake-token", user: { id, email } }`. Use the token in the frontend or in API tests.

## How to test

```bash
npm test           # Run all tests once (Vitest)
npm run test:watch # Watch mode
```

Tests use `NODE_ENV=test` and hit the same MongoDB (ensure a test DB or separate `MONGO_URI` if needed). Auth in tests: `Authorization: Bearer bearer-fake-token`.

Key suites: `POST /api/analyze_call`, `GET /api/jobs/:jobId`, `POST /api/companies/:id/calls/analyze-day`, timeline and company/calls endpoints.

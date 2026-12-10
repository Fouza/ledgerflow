# Backend — Ledger Dash API

Express + MongoDB API for companies, calls, timeline, and async call analysis. Returns 202 + jobId for analysis; WebSocket events deliver progress and completion.

## Setup

1. **Node.js** — Use Node 20+ (see `engines` in `package.json`).
2. **MongoDB** — Run MongoDB locally (e.g. `mongodb://localhost:27017`) or set `MONGO_URI` to your instance.
3. **Install and seed:**
   ```bash
   npm install
   cp .env.example .env
   # Edit .env if needed (see below)
   npm run seed
   ```

## Environment variables

Copy `.env.example` to `.env`. Every variable is described there and in the [main README](../README.md#deploy).

## Run

```bash
npm run dev    # Development with nodemon
npm run build  # Compile TypeScript to dist/
npm start      # Run dist/index.js (production)
```

API base: `http://localhost:4000`. Health: `GET /api/health`.

## Sign-in

- `POST /api/auth/demo` signs in as the demo user, with no body.
- `POST /api/auth/login` takes `{ "email", "password" }`.

Both return `{ token, user }`. Send the token as `Authorization: Bearer <token>`, or as `auth.token` when opening a socket. Tokens last 12 hours.

## Tests

```bash
npm test           # Run all tests once (Vitest)
npm run test:watch # Watch mode
```

The tests start their own in-memory MongoDB, so they never touch your data.

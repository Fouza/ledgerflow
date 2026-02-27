# Frontend — Ledger Dash

React (Vite + TypeScript) app for companies, timeline, and call analysis. Uses TanStack Query and Socket.IO for real-time job updates.

## Setup

1. **Node.js** — Use a current LTS version (e.g. 18+).
2. **Install and env:**
   ```bash
   npm install
   cp .env.example .env
   # Edit .env so API and WS point at your backend (see below)
   ```

## Environment variables

| Variable        | Description              | Example (local backend)     |
|-----------------|--------------------------|-----------------------------|
| `VITE_API_URL`  | Backend API base URL     | `http://localhost:4000/api` |
| `VITE_WS_URL`   | WebSocket server URL     | `http://localhost:4000`     |

Create `.env` from `.env.example` and set these for your backend. Restart the dev server after changing env.

## Run

```bash
npm run dev     # Development (Vite dev server)
npm run build   # Production build
npm run preview # Preview production build locally
```

App is served at `http://localhost:5173` by default. Use the same origin or configure CORS on the backend.

## Demo login

Backend fake auth accepts any email; `user@example.com` (or email containing `2` for user-2) returns a token that the app stores and sends as `Authorization: Bearer <token>`. No password. See backend README for valid tokens if calling the API directly.

## How to test

```bash
npm test           # Run tests once (Vitest)
npm run test:watch # Watch mode
```

Tests use Vitest and React Testing Library. Point `VITE_API_URL` / `VITE_WS_URL` at a test backend or mock as needed.

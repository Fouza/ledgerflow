# Next LedgerFlow — commands used & local setup

This file lists the **exact commands** used to create and extend the project, plus **step-by-step** instructions to run it locally.

---

## 1. Commands that were run (chronological)

```bash
# Use Node 22.11.0 (matches .nvmrc). Required before any npm/npx command.
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" && nvm use 22.11.0

# From the monorepo root (fouzi_project): scaffold the App Router + TypeScript + Tailwind v4 template.
cd "/path/to/fouzi_project"
npx create-next-app@latest next-ledgerflow --typescript --eslint --tailwind --app --src-dir --import-alias "@/*" --use-npm --turbopack --yes

# Inside next-ledgerflow: add RabbitMQ client typings for publishing from API routes and Server Actions.
cd next-ledgerflow
npm install amqplib
npm install -D @types/amqplib

# Verify production build (run after substantive edits).
npm run build
```

The `create-next-app` template already included **Tailwind CSS v4** (`tailwindcss@^4`, `@tailwindcss/postcss`) and `@import "tailwindcss"` in `src/app/globals.css`.

---

## 2. Guided steps to run locally

### Prerequisites

- **Node.js 22.11.0** (use `nvm use` — see `.nvmrc`).
- **Docker** (or another RabbitMQ 3.x instance on `localhost:5672`).

### Step A — Node version

```bash
cd next-ledgerflow
nvm use
# Should print: Now using node v22.11.0
```

If `nvm use` fails, install 22.11.0 once: `nvm install 22.11.0`

### Step B — Environment variables

```bash
cp .env.example .env.local
# Edit .env.local if your RabbitMQ URL is not the default guest/guest on localhost.
```

Default URL in `.env.example`: `amqp://guest:guest@localhost:5672`

### Step C — Start RabbitMQ

From `next-ledgerflow`:

```bash
docker compose up -d
```

- AMQP: `localhost:5672`
- Management UI: http://localhost:15672 (user `guest`, password `guest`)

### Step D — Install dependencies (if fresh clone)

```bash
npm install
```

### Step E — Dev server

```bash
npm run dev
```

Open http://localhost:3000

### Step F — (Optional) Consumer worker

In a **second** terminal (same Node version, RabbitMQ running):

```bash
cd next-ledgerflow
nvm use
npm run worker:consume
```

Publish a message from the UI at `/messages` or:

```bash
curl -s -X POST http://localhost:3000/api/messages -H "Content-Type: application/json" -d '{"body":"hello"}'
```

You should see JSON lines in the worker terminal.

### Step G — Health check

```bash
curl -s http://localhost:3000/api/health
```

Expect `{ "rabbitmq": "ok" }` when the broker is reachable.

### Production run (local)

```bash
npm run build
npm run start
```

---

## 3. Project layout (LedgerFlow-style)

| Path | Purpose |
|------|--------|
| `src/app/` | App Router: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `api/.../route.ts` |
| `src/features/` | Domain slices (e.g. `messages/actions.ts`, components) |
| `src/components/` | Shared UI (e.g. `AppNav.tsx`) |
| `src/lib/` | Infra helpers (`rabbitmq.ts`) |
| `scripts/` | Long-running RabbitMQ consumer (not part of Next server) |
| `docker-compose.yml` | Local RabbitMQ |

### Next.js concepts demonstrated in code

| Topic | Where |
|--------|--------|
| Root layout + nested layouts | `src/app/layout.tsx` |
| Metadata API (`metadata`, `generateMetadata`) | `layout.tsx`, `entities/[id]/page.tsx` |
| Server vs Client Components | default RSC vs `"use client"` in `MessageForm`, `dashboard/error.tsx` |
| Route Handlers (REST) | `src/app/api/messages/route.ts`, `api/health/route.ts` |
| Server Actions | `src/features/messages/actions.ts` |
| Dynamic routes | `src/app/entities/[id]/page.tsx` |
| `loading.tsx` / `error.tsx` | `src/app/dashboard/` |
| Custom `not-found` | `src/app/not-found.tsx` |
| Middleware + `matcher` | `src/middleware.ts` |
| Caching hints | `revalidate` + fetch in `dashboard/page.tsx`; `dynamic` in `interview/page.tsx` |
| Tailwind v4 in Next | `src/app/globals.css`, `postcss.config.mjs` |
| RabbitMQ | `src/lib/rabbitmq.ts`, API + Server Action + `scripts/rabbit-consumer.mjs` |

---

## 4. Notes for interviews / Next.js 16

- **Middleware** may show a deprecation notice pointing to the **`proxy`** convention; see [Next.js docs](https://nextjs.org/docs/messages/middleware-to-proxy) when upgrading.
- **RabbitMQ** uses the **Node.js runtime** for Route Handlers (`export const runtime = "nodejs"`), not the Edge runtime.
- **Server Actions** must return `Promise<void>` when bound directly to `<form action={...}>` with current React types (or use `useActionState` for structured return values).

---

## 5. Troubleshooting

| Issue | What to try |
|--------|-------------|
| `ECONNREFUSED` on publish | Ensure `docker compose up -d` and `GET /api/health` returns ok. |
| Turbopack / wrong workspace root | `next.config.ts` sets `turbopack.root` to `process.cwd()`. Run commands from `next-ledgerflow`. |
| ESLint engine warning on Node 22.11.0 | Optional: bump to Node **22.13+** or ignore the warning (tooling metadata only). |

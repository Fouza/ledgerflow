# LedgerFlow

[![CI](https://github.com/fouza/ledgerflow/actions/workflows/ci.yml/badge.svg)](https://github.com/fouza/ledgerflow/actions/workflows/ci.yml)

A workspace for small finance and sales teams. Each company gets one timeline of its calls, notes, tasks, emails and messages, and recorded calls can be analysed in the background while progress streams to the page.

**[Open the live demo](https://ledgerflow-ivory.vercel.app)** and click **Try the demo**. The API runs on a free server that sleeps when idle, so the first sign-in can take up to a minute.

![Calls for a company, with a finished analysis](docs/calls.png)

## What it shows

- **Background jobs without blocking requests.** Starting an analysis returns `202 Accepted` and a job id. The work continues on the server.
- **Live progress.** Socket.IO sends job events only to the user who started the job. The page then refreshes the affected TanStack Query data.
- **A public demo people can write to.** Each record a visitor adds has an owner and an expiry date, and company and timeline queries filter on the owner.
- **Accessible by default.** Native dialogs, real links and labels, full keyboard use, and a theme that follows the system.
- **Typed from end to end.** Both sides are TypeScript. Zod checks request bodies on the server and responses in the browser.
- **Tests on every pull request.** API and realtime tests run against an in-memory MongoDB.

## What is real and what is sample data

| Part | State |
|---|---|
| Companies, calls, notes, tasks, emails and SMS, analysis jobs, progress events, dashboard, sign-in | Working, stored in MongoDB |
| The records you see first | Sample data. No phone, email or SMS service is connected, so nothing is sent. |
| Call analysis text | **Filled in from a template. No AI model is called yet.** |

Every demo sign-in is its own visitor: the companies and activity you add are visible only to you, and MongoDB deletes them after a day.

## How an analysis runs

```
Browser                         API                          MongoDB
  | POST /api/analyze_call       |                              |
  |----------------------------->| save job (queued) ---------->|
  |<------------- 202 + jobId ---|                              |
  |                              | for each call and section:   |
  |<-- CALL_ANALYSIS_JOB_UPDATED |   write progress ----------->|
  |<-- CALL_ANALYSIS_READY ------| save analysis -------------->|
  | refetch calls and timeline   |                              |
```

A client without a socket can poll `GET /api/jobs/:jobId` instead. [CASE_STUDY.md](CASE_STUDY.md) explains the decisions and tradeoffs.

## Stack

- **Frontend:** React 18, Vite, TypeScript, TanStack Query, React Router, Socket.IO client, Tailwind CSS, shadcn/ui
- **Backend:** Node.js, Express 5, TypeScript, MongoDB with Mongoose, Socket.IO, Zod, JWT

## Run it locally

You need Node.js 20 or later and MongoDB on `localhost:27017`.

```bash
cd backend
npm install
cp .env.example .env
npm run dev        # http://localhost:4000, loads the sample data
```

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev        # http://localhost:5173
```

Click **Try the demo**, or sign in with `demo@ledgerflow.example` and `ledgerflow-demo`. That account is public on purpose.

## Tests

```bash
cd backend && npm test     # starts its own in-memory MongoDB
cd frontend && npm test
```

The first backend run downloads a MongoDB binary.

## Web guidance for coding agents

This project was built with help from AI coding agents. [`.claude/skills/modern-web-guidance`](.claude/skills/modern-web-guidance/SKILL.md) points them to [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance), the Chrome team's guides for web interfaces. [`.mwgrc`](.mwgrc) turns its usage reporting off.

## Deploy

The demo runs on Vercel (`frontend`) and Render (`backend`).

| Where | Variable | Value |
|---|---|---|
| Backend | `NODE_ENV` | `production` |
| Backend | `MONGO_URI` | MongoDB connection string |
| Backend | `MONGO_DB_NAME` | Database name (default `ledgerflow`) |
| Backend | `JWT_SECRET` | Long random value, for example from `openssl rand -hex 32` |
| Backend | `SEED_ON_START` | `true` to load the sample data |
| Backend | `CORS_ORIGIN` | Frontend URL (optional) |
| Frontend | `VITE_API_URL` | `https://<api-host>/api` |
| Frontend | `VITE_WS_URL` | `https://<api-host>` |

`GET /api/health` says whether the API can reach its database.

# Case Study: LedgerFlow — Problem, Architecture, and Decisions

## Problem → Solution

**Problem:** SME finance and sales teams need one place to see all communications and activity per company and to get structured outcomes from calls (summaries, next actions, risks) without listening to full recordings or switching tools.

**Solution:** LedgerFlow provides a per-company workspace with:

- A **unified timeline** (calls, call-analysis results, notes, tasks, emails, SMS) so relationship managers see what happened and when.
- A **call analysis flow** that turns transcripts into sections (Summary, Deal Overview, To-do List, Draft Email, Risks, Next Actions), with support for single-call and **batch/day-level** analysis.
- **Realtime updates** so the UI reflects job progress and completion without polling.

The system demonstrates this end-to-end: companies, calls, timeline, async analysis jobs, and WebSocket-driven invalidation.

## What This Demonstrates

- Async architecture using 202 Accepted pattern
- Event-driven UI updates with WebSockets
- Clean separation of API, services, and persistence
- Feature-based React structure
- Server-state management best practices

The analysis text itself is filled in from a template for now. The job, progress and storage flow around it is real; connecting an AI model is listed under future improvements.

---

## Architecture overview

### 202 async jobs

- Call analysis is **asynchronous**. `POST /api/analyze_call` and `POST /api/companies/:id/calls/analyze-day` return **202 Accepted** with a `jobId`; the server runs the job in the background.
- Clients can poll `GET /api/jobs/:jobId` or rely on WebSocket events. No long-held HTTP connection; the server remains the single source of truth for job state.

### Socket.IO invalidation

- The backend emits events **per user** (`user:${userId}`):
  - **CALL_ANALYSIS_JOB_UPDATED** — progress and status (and `callIds`) for batch UX.
  - **CALL_ANALYSIS_READY** — job completed; frontend invalidates the company calls query and refetches.
  - **CALL_ANALYSIS_ERROR** — job failed; UI can clear loading and show an error.
- The frontend **RealtimeProvider** subscribes to these events and either invalidates TanStack Query cache or updates an **AnalysisJobProgressContext** so the Calls tab can show a progress bar and per-call loading until ready.

### TanStack Query

- Stable query keys (`['companyCalls', companyId]`, `['companyTimeline', companyId]`) for companies, calls, and timeline.
- Mutations (e.g. start analysis) do not invalidate immediately; **realtime events** trigger invalidation when the job completes, keeping the UI in sync without polling.

---

## Key engineering decisions and tradeoffs

| Decision | Rationale | Tradeoff |
|----------|-----------|----------|
| 202 + jobId for analysis | Avoids long-running HTTP requests; client gets immediate feedback and can show progress or wait for WS. | Client must handle async completion (WS or polling). |
| Progress per section (calls × sections) | Smooth progress for batch jobs; users see incremental updates. | More DB writes and WS messages per job. |
| Timeline merged on read (calls and analyses from Call; notes, tasks, emails and SMS from TimelineItem) | Each fact is stored once, so a call and its timeline entry can never disagree. | The endpoint reads two collections and returns the whole timeline. A long history would need paging. |
| Owner and expiry date on what demo visitors add | The demo is public and writable, but one visitor never sees what another typed, and a MongoDB TTL index cleans up after a day. | Every query on companies and timeline items must filter on the owner. The sample calls and their analyses are still shared. |
| Socket.IO per user room | Simple targeting; only the user who started the job gets progress and completion. | Requires auth and room join on connect. |
| JWT login with a public demo account | Visitors get in with one click, while the API and the socket still check a signed token. | No sign-up or roles yet; a token stays valid until it expires (12 hours). |

---

## Future improvements

| Area | Direction |
|------|------------|
| **Aircall ingestion** | Integrate Aircall (or similar) via OAuth + webhooks: sync calls and recordings, optionally trigger analysis when a new recording is available. |
| **Vertex / Gemini provider** | Replace template-based section generation with a real AI provider (e.g. Vertex AI, Gemini): send transcript + prompts per section, store HTML or structured output; keep existing API and timeline shape. |
| **RBAC** | Introduce roles and permissions; scope companies and calls by org/tenant and user membership; enforce in middleware and queries. |
| **Deploy** | Add Docker/Compose or PaaS config; separate MongoDB and Socket.IO in production; add sign-up or OAuth. |

These extensions are designed to plug into the current 202/job + Socket.IO + TanStack Query flow without changing the core UX or API contract.

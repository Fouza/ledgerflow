# LedgerFlow — Frontend architecture

> Single-page app (SPA) built with **React 18**, **Vite**, and **TypeScript**. This document summarizes how the codebase is organized so it can be pasted into tools like **Miro** or used as a handout.

---

## 1. Purpose

The frontend is a **feature-sliced** React application: each business area (companies, calls, analysis, etc.) owns its data layer and UI pieces. **Route-level pages** compose those features. **Shared** code handles HTTP, errors, and realtime updates used across features.

---

## 2. Technology stack

| Layer | Choice |
|--------|--------|
| Runtime | React 18 + TypeScript |
| Build | Vite (`@vitejs/plugin-react-swc`) |
| Routing | `react-router-dom` |
| Server state | TanStack React Query |
| HTTP | Fetch wrapper + Bearer token (`shared/api/client.ts`) |
| Validation / types | Zod schemas alongside API modules |
| Realtime | Socket.IO client (`socket.io-client`) |
| Styling | Tailwind CSS + CSS variables (`index.css`) + shadcn/ui (Radix primitives) |
| Forms / UX | react-hookform, Sonner toasts, etc. |
| Tests | Vitest |

**Path alias:** `@/` → `src/` (see `vite.config.ts`).

**Env:** `VITE_API_URL`, `VITE_WS_URL` (see `.env` / deployment config).

---

## 3. High-level diagram

```mermaid
flowchart TB
  subgraph entry [Bootstrap]
    main["main.tsx"]
    App["App.tsx"]
  end

  subgraph providers [Global providers]
    QP["QueryClientProvider"]
    AP["AuthProvider"]
    RP["RealtimeProvider"]
    TP["TooltipProvider + Toasters"]
  end

  subgraph routing [Routing]
    RR["BrowserRouter / Routes"]
    RA["RequireAuth"]
  end

  subgraph pages [Pages layer]
    P1["pages/* — route screens"]
  end

  subgraph features [Feature modules]
    F1["features/companies"]
    F2["features/calls"]
    F3["features/analysis"]
    F4["features/auth"]
    F5["features/timeline"]
  end

  subgraph shared [Shared infrastructure]
    API["shared/api — client, errors"]
    RT["shared/realtime — socket + job progress context"]
  end

  subgraph ui [UI]
    shell["components — layout, chrome"]
    kit["components/ui — shadcn primitives"]
  end

  main --> App
  App --> QP --> AP --> RP
  App --> TP
  App --> RR
  RR --> RA --> P1
  P1 --> F1 & F2 & F3 & F4 & F5
  F1 & F2 & F3 & F5 --> API
  F4 --> API
  RP --> RT
  F1 & F2 & F3 --> ui
  P1 --> ui
```

---

## 4. Layered responsibilities

| Layer | Role | Location |
|--------|------|----------|
| **Bootstrap** | Mount root, import global CSS | `main.tsx`, `index.css` |
| **App shell** | Provider tree, router definition, auth gate on routes | `App.tsx`, `app/providers/AppProviders.tsx` |
| **Pages** | One main component per route; composes features + layout | `src/pages/` |
| **Features** | Domain logic: API calls, Zod schemas, React Query hooks, feature components | `src/features/<name>/` |
| **Shared** | Cross-cutting: HTTP client, API errors, Socket.IO + progress context | `src/shared/` |
| **Components** | App chrome (sidebar, top bar, timeline) + design system | `src/components/`, `src/components/ui/` |
| **Lib / hooks** | Utilities (`cn`, etc.), generic hooks | `src/lib/`, `src/hooks/` |

---

## 5. Folder structure (conceptual)

```
src/
├── main.tsx                 # Entry
├── App.tsx                  # Routes + providers composition
├── index.css                # Design tokens + Tailwind layers
├── app/
│   └── providers/
│       └── AppProviders.tsx # React Query + Auth + Realtime
├── pages/                   # Route screens (thin orchestration)
├── features/
│   ├── auth/                # AuthProvider, RequireAuth, token storage, useAuth
│   ├── companies/           # api/, hooks/, schemas
│   ├── calls/               # api/, components/
│   ├── analysis/            # api/, utils, constants
│   └── timeline/            # api/, hooks/
├── shared/
│   ├── api/                 # apiClient, ApiError
│   └── realtime/            # RealtimeProvider, AnalysisJobProgressContext
├── components/              # AppSidebar, AdminLayout, TopBar, Timeline, …
├── components/ui/           # shadcn/ui primitives
├── lib/                     # e.g. utils (cn)
├── hooks/                   # Shared hooks (mobile, toast wrappers)
└── data/                    # Mock / seed data where needed
```

---

## 6. Data & auth flow (HTTP)

1. User signs in; **auth feature** persists a token (e.g. `localStorage`) via `auth.storage`.
2. **`apiClient`** (`shared/api/client.ts`) prepends `VITE_API_URL`, attaches `Authorization: Bearer <token>`, parses JSON, and throws **`ApiError`** on non-OK responses.
3. Feature modules expose small **`*.api.ts`** functions and **`*.schemas.ts`** (Zod) where used.
4. **`useQuery` / `useMutation`** hooks in `features/*/hooks` or `features/*/api` encapsulate cache keys and invalidation.

---

## 7. Realtime flow

1. **`RealtimeProvider`** (`shared/realtime`) connects to **`VITE_WS_URL`** with Socket.IO, using the same auth token as HTTP.
2. Listeners update **React Query** cache and/or **context** (e.g. analysis job progress) and may surface **toasts** for completion or errors.
3. UI that depends on live updates consumes context or query data updated from socket events.

---

## 8. UI & theming

- **Tailwind** + **`tailwind.config.ts`** maps semantic colors to **CSS variables** (e.g. `background`, `foreground`, `primary`, sidebar tokens).
- **`index.css`** defines `:root` and `.dark` token values for light/dark.
- **`components/ui/`** follows the shadcn pattern (Radix + Tailwind); **`components.json`** configures the CLI / paths.

---

## 9. Testing

- **Vitest** with setup in `src/test/`. Extend with colocated or feature tests as the suite grows.

---

## 10. Miro usage tips

- Copy **section 3** into a Miro **Mermaid** widget or diagram tool, or recreate the boxes manually using section **4** and **5** as labels.
- Use **section 2** as a legend card for **stack**.
- Use **sections 6–7** as two swimlanes: **REST** vs **WebSocket**.

---

## 11. Guiding principles

1. **Feature colocation** — Keep API + schemas + hooks + feature UI close to the domain.
2. **Thin pages** — `pages/*` orchestrate; avoid burying business rules only in page files.
3. **Shared is minimal** — Only true cross-cutting code in `shared/`; avoid a generic “utils dump.”
4. **Clear UI boundary** — `components/ui` = reusable primitives; `components` = product chrome and composites.

---

*Generated for LedgerFlow frontend (`ledgerflow-frontend`). Update this file when major structural changes land.*

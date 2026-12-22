# NbS Advisor: modular frontend architecture

**An Agent-Based Decision Support System for Prioritizing Nature-Based Solutions (NbS)
Interventions Based on Multimodal Analysis of Urban Data.**

City planners in Astana collect proposals for nature-based solutions: tree planting, green roofs,
pocket parks, rain gardens, bioswales and permeable pavement. Each district has multimodal data:
heat index from sensors, flood risk from the drainage model, air quality (AQI), green cover from
satellite NDVI and citizen reports. Four rule-based agents score every proposal against this data,
a coordinator combines the scores, and the team moves proposals from *Proposed* to *Approved*.

Built for **Assignment 1: Design and Implementation of a Modular Frontend Application Architecture**.
The goal is to show the architecture: **feature-based structure**, the **Container/Presenter
pattern**, global state in **Redux Toolkit** (plus **Context API** for the theme), and async data
from a mock REST API with loading, success and error states.

## Features

| Feature | What it does |
|---|---|
| `auth` | Sign in by email (mock, no password), session saved in `localStorage`, protected routes, profile page with name editing, log out |
| `interventions` | NbS interventions and districts. Kanban board with three columns (Proposed, Under evaluation, Approved) and a count in each header. Cards move by drag-and-drop, or with the keyboard through the card's "⋯" menu (Move to). Filter by priority, "+ Propose intervention" (type, district, priority, cost, decision date) at the bottom of Proposed, delete from the card's menu, "Overdue" mark |
| `prioritization` | Agent-based ranking. Four pure agents (heat, flood, air quality, greenery) score each intervention 0–100 from its district's data; a coordinator combines them with weights (30/30/20/20). The page lists interventions by total score, and each one opens an explanation from every agent. No slice: everything is derived with selectors |
| `dashboard` | Share of approved interventions, KPI tiles, and two charts: interventions by status and average priority score by district (no own state) |
| `notifications` | The current user's notifications, unread counter in the header, "Mark as read"; a new notification appears when an intervention is moved to **Approved** |
| `settings` | Light/dark theme (Context API), account preferences from the API, and a dev-only "Simulate API errors" switch |

### Data (mock API)

| Collection | Fields |
|---|---|
| `districts` | 5 districts of Astana: `heatIndex` (°C), `floodRisk` (0–1), `airQualityIndex` (AQI), `greenCoverPct` (% from satellite NDVI), `citizenReports` |
| `interventions` | 12 NbS measures: `type` (green_roof, rain_garden, tree_planting, bioswale, pocket_park, permeable_pavement), `districtId`, `cost` (mln ₸), `dueDate` (decision deadline), `status`, `priority` |
| `users`, `notifications`, `settings` | Accounts, notification feed and preferences |

## Assignment 2: performance

The **Urban data** page (`/observations`) shows 5,000 records and is the subject of
Assignment 2 (profiling and optimization). Tags: `v1-initial` (baseline) and `v2-optimized`.
Results, method and the before/after table: [docs/performance-report.md](docs/performance-report.md).

```bash
npm run analyze        # dist/stats.html: what is inside every chunk
npm run build:profile  # production build with React Profiler timings
npm run perf -- --label optimized   # repeatable measurements (see the report)
```

`npm run perf` needs Google Chrome. It is found in the standard place on Windows, macOS and
Linux; otherwise set `CHROME_PATH` to `chrome.exe`.

## Tech stack

- Vite + React 18 + TypeScript (`strict`)
- Redux Toolkit (`createSlice`, `createAsyncThunk`, `createSelector`) + React Redux
- React Router v6
- Recharts
- json-server 0.17 (mock REST API)
- ESLint (with architecture rules) + Prettier
- Plain CSS with CSS Modules, no UI library. "Hydrangea & lilac" palette with light and dark themes,
  Nunito font (Latin + Cyrillic), avatars drawn as initials

## Requirements

- **Node.js 18 or newer** (tested on Node 26)
- npm

## Install and run

```bash
npm install
npm run dev:all
```

`dev:all` starts two processes at once:

- mock API (json-server): http://localhost:3001
- web app (Vite): http://localhost:5173

Open **http://localhost:5173** and sign in.

You can also run them in two terminals: `npm run mock` and `npm run dev`.

### Test login

There are no passwords: the mock API has no real authentication.

| Email | Name | Role |
|---|---|---|
| `aigerim@example.com` | Aigerim Saparova | Project Manager (best for the demo) |
| `dmitry@example.com` | Dmitry Volkov | Frontend Developer |
| `yerzhan@example.com` | Yerzhan Kassymov | Backend Developer |
| `anna@example.com` | Anna Smirnova | QA Engineer |
| `madina@example.com` | Madina Akhmetova | UI Designer |

Any other email shows the error state of the login form.

### Reset the demo data

The mock API writes every change (new interventions, status changes, read notifications) into `db.json`.
To get the original data back:

```bash
npm run db:reset
```

It copies `db.seed.json` → `db.json`. It is safe to run while the mock server is running:
json-server reloads the file.

### Show the error states

1. Open **Settings → Developer tools** (visible only in dev mode).
2. Turn on **Simulate API errors**. Now every request from the app fails.
3. Reload the page or save something: each screen shows an error message with a **Retry** button.
4. Turn the switch off and press **Retry**.

You can also stop the mock server: the app then shows "Network error: is the mock server running?".

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run mock` | Start json-server on port 3001 with a 500 ms delay (so loading states are visible) |
| `npm run dev:all` | `mock` + `dev` together (via `concurrently`) |
| `npm run db:reset` | Restore `db.json` from `db.seed.json` |
| `npm run build` | Type-check (`tsc --noEmit`) and build for production into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint, including the architecture rules below |
| `npm run format` | Prettier for `src/` |

## Environment

`.env` (copy it from `.env.example`):

```
VITE_API_URL=http://localhost:3001
```

## Project structure

```
src/
  app/            app assembly: store, typed hooks, router, providers, layout
  features/       one folder per feature
    <feature>/
      api/          HTTP calls only (through shared/api/httpClient)
      model/        slice, thunks, selectors, types
      ui/           presenter components: props only, no store access
      containers/   connect the store (via hooks) to presenters
      hooks/        feature hooks: load data, run actions
      index.ts      PUBLIC API: the only file other code may import
  shared/         reusable code without business logic
    api/            httpClient (base URL, error format)
    ui/             Button, Card, Spinner, ErrorMessage, form styles
    hooks/          useLocalStorage
    lib/            date helpers, error helpers, dev flags
    types/          AsyncStatus, AsyncState, ApiError
  pages/          route pages: compose feature containers
  styles/         global CSS and design tokens (light and dark)
db.json           mock API data (changed by the app)
db.seed.json      original data for `npm run db:reset`
```

A detailed description is in `docs/project-structure.md`, and the architecture diagrams are
in `docs/architecture.md`.

## Architecture rules

Every contributor follows these rules. Rules marked **(lint)** are checked by ESLint
(`eslint.config.js`), and `npm run lint` fails when one of them is broken.

1. **Public API only.** Features never import each other's internals. Cross-feature imports go only
   through `features/<name>/index.ts` **(lint)**.
2. **Communication through the store.** Features talk to each other with selectors and actions,
   never with direct function calls.
3. **`shared/` is business-agnostic.** It never imports from `app/`, `features/` or `pages/` **(lint)**.
4. **Presenters get props only.** Components in `ui/` receive data through props. They never use
   `useAppSelector` / `useAppDispatch` and never fetch data **(lint)**.
5. **HTTP only in `api/`.** HTTP calls live only in a feature's `api/` files and go through
   `shared/api/httpClient`. Components never call `fetch`.
6. **One async state shape.** Every async slice has the same fields and handles `pending`,
   `fulfilled` and `rejected` in `extraReducers`:
   ```ts
   status: 'idle' | 'loading' | 'succeeded' | 'failed';
   error: string | null;
   ```
7. **Typed hooks.** Use `useAppDispatch` / `useAppSelector` from `app/hooks.ts`, never the plain
   `useDispatch` / `useSelector` **(lint)**.
8. **Strict types.** No `any` **(lint)**. Use `type` for props and explicit return types for API
   functions.
9. **Selectors in one place.** Selectors live in `model/selectors.ts`. Derived data uses
   `createSelector`.
10. **Reducers are pure.** Side effects (HTTP, `localStorage`, dates, ids) live in thunks or at the
    app edge (`app/store.ts` restores the session once via `preloadedState`).

### Conventions

- Components: PascalCase files (`InterventionBoard.tsx`), one component per file.
- Containers: `<Name>Container.tsx`. Hooks: `useXxx.ts`.
- Slices: `<feature>Slice.ts`. Thunks: `<feature>Thunks.ts`.
- Commit messages: Conventional Commits (`feat(interventions): ...`, `fix(auth): ...`).

### Adding a new feature

All features follow the same **feature template**:

1. Create `src/features/<name>/` with `api/`, `model/` (types, slice, thunks, selectors), `hooks/`,
   `ui/`, `containers/` and `index.ts`.
2. Register the reducer in `src/app/store.ts`.
3. Add a page in `src/pages/` and a route in `src/app/router.tsx`.
4. Export from `index.ts` only what other code needs, and import other features only through their
   `index.ts`.

## Known limitations

- Login has **no password**, and the token is fake and never checked: json-server has no auth.
- The "intervention approved" notification is created on the client and **not saved** to the API.
  It disappears after a page reload.
- `react-router-dom` v6 has a known `npm audit` advisory. The fix exists only in v7, and the
  assignment stack requires v6.
- The theme is saved per device (`localStorage`), not per account.
- The agents use simple, illustrative rules (need × effectiveness tables in
  `src/features/prioritization/model/constants.ts`), not a calibrated scientific model. The
  district values in `db.seed.json` are realistic examples, not official measurements.

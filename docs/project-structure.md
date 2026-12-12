# Project structure

The project has 112 TypeScript files (about 3,300 lines) in `src/`. Code is grouped **by feature**
first and **by role** second. Each folder has one job, and dependencies only point downward:

```
app  →  pages  →  features  →  shared
```

## Root

```
assignment1/
├── src/                 application code (see below)
├── docs/                architecture diagrams, project structure, screenshots
├── db.json              mock API data; json-server writes every change here
├── db.seed.json         original data; `npm run db:reset` copies it over db.json
├── index.html           Vite entry; applies the saved theme before React starts
├── vite.config.ts       React plugin + `@/` → `src/` alias
├── tsconfig.json        strict TypeScript, same `@/*` path alias
├── eslint.config.js     lint rules + architecture rules (import boundaries, no `any`)
├── .prettierrc          formatting
├── .env / .env.example  VITE_API_URL=http://localhost:3001
└── README.md            install, run, scripts, test login
```

## `src/`

```
src/
├── main.tsx                       mounts <AppProviders><RouterProvider/></AppProviders>
├── styles/global.css              design tokens (light + dark), base styles, .stack, .visually-hidden
│
├── app/                           ASSEMBLY: the only place that knows every feature
│   ├── store.ts                   combineReducers of all feature slices, root reducer
│   │                              (full reset on logout), preloadedState (saved session)
│   ├── hooks.ts                   typed useAppDispatch / useAppSelector
│   ├── router.tsx                 routes, RequireAuth guard, lazy Dashboard route
│   ├── providers/AppProviders.tsx Redux <Provider> + <ThemeProvider>
│   └── layout/AppLayout.tsx       sidebar navigation + header (badge, user menu) + <Outlet/>
│
├── pages/                         ROUTE COMPOSITION: place feature containers on a page
│   ├── LoginPage.tsx              LoginFormContainer
│   ├── DashboardPage.tsx          DashboardContainer (loaded lazily)
│   ├── InterventionsPage.tsx      InterventionBoardContainer (kanban; the propose form sits in Proposed)
│   ├── PrioritizationPage.tsx     PrioritizationContainer (agent-based ranking)
│   ├── NotificationsPage.tsx      NotificationListContainer
│   ├── ProfilePage.tsx            ProfileContainer
│   ├── SettingsPage.tsx           ThemeSwitch + Preferences + DevTools containers
│   └── NotFoundPage.tsx           404
│
├── features/                      BUSINESS MODULES, independent of each other
│   ├── auth/                      login, session, route guard, profile
│   ├── interventions/             NbS interventions + districts, kanban, filters, CRUD
│   ├── prioritization/            4 agents + coordinator, ranking (no slice: reads interventions)
│   ├── dashboard/                 statistics and charts (no slice: reads interventions, prioritization)
│   ├── notifications/             notifications, unread counter, "intervention approved" notification
│   └── settings/                  account preferences (Redux), theme (Context), dev tools
│
└── shared/                        NO BUSINESS LOGIC; never imports app/features/pages
    ├── api/httpClient.ts          the only `fetch`: base URL, JSON, ApiError, simulated errors
    ├── ui/                        Button, Card, Spinner, ErrorMessage (+ Retry), Form.module.css
    ├── hooks/useLocalStorage.ts   useState persisted in localStorage
    ├── lib/                       date.ts, getErrorMessage.ts, devFlags.ts
    └── types/async.ts             AsyncStatus, AsyncState, ApiError
```

## Inside a feature

All six features use the same layout (`dashboard` and `prioritization` have no `api/` and no slice: they only derive data with selectors):

```
features/interventions/
├── index.ts             PUBLIC API: the only file other code may import
├── api/interventionsApi.ts  HTTP calls only: getInterventions, getDistricts, createIntervention,
│                            updateIntervention, deleteIntervention
├── model/
│   ├── types.ts         Intervention, District, NbsType, InterventionFilters, NewInterventionInput
│   ├── constants.ts     status/priority lists and labels
│   ├── interventionUtils.ts  isInterventionOverdue (pure helper)
│   ├── interventionsThunks.ts  fetchInterventions, createIntervention, updateInterventionStatus,
│   │                           deleteIntervention (side effects live here)
│   ├── interventionsSlice.ts   state + pure reducers (pending / fulfilled / rejected)
│   └── selectors.ts     plain selectors + createSelector (selectFilteredInterventions, selectDistrictNames)
├── hooks/               useInterventions, useInterventionFilters, useInterventionMutations
├── containers/          InterventionBoardContainer (+ CreateInterventionFormContainer in Proposed)
└── ui/                  InterventionBoard → InterventionColumn → InterventionCard (native
                         drag-and-drop), PriorityFilter, CreateInterventionForm: props → JSX
```

| Folder | Responsibility | May use | Must not use |
|---|---|---|---|
| `api/` | Data access: build URLs, call `httpClient`, return typed data | `shared/api` | store, React |
| `model/` | Business logic: state shape, thunks, reducers, selectors, types | own `api/`, other features' `index.ts` | React components |
| `hooks/` | Bridge for containers: select state, dispatch thunks, load on mount | `app/hooks`, own `model/` | JSX |
| `containers/` | Decide *what* to show (loading / error / data) and pass props | own hooks, own `ui/`, `shared/ui` | `fetch`, other features' internals |
| `ui/` | Decide *how* it looks. Pure functions of props | `shared/ui`, own `model/types` | store, hooks from `app/`, `fetch` (ESLint) |
| `index.ts` | Lists what the feature shares | everything inside the feature | — |

## What each feature exposes (`index.ts`)

| Feature | Public API |
|---|---|
| `auth` | `authReducer`, `logout`, `login`, `updateProfile`, `preloadAuthState`, `selectCurrentUser`, `selectCurrentUserId`, `selectIsAuthenticated`, `User`, `LoginFormContainer`, `ProfileContainer`, `RequireAuth`, `UserMenuContainer` |
| `interventions` | `interventionsReducer`, `fetchInterventions`, `updateInterventionStatus`, `selectInterventions`, `selectDistricts`, `selectDistrictNames`, `selectInterventionsStatus`, `selectInterventionsError`, status/priority/NbS-type constants and labels, `isInterventionOverdue`, `Intervention`, `District`, `NbsType`, `InterventionStatus`, `InterventionPriority`, `InterventionBoardContainer` |
| `prioritization` | `heatAgent`, `floodAgent`, `airAgent`, `greeneryAgent`, `prioritize`, `selectRankedInterventions`, `selectAverageScoreByDistrict`, `AgentResult`, `RankedIntervention`, `PrioritizationContainer` |
| `dashboard` | `DashboardContainer` |
| `notifications` | `notificationsReducer`, `selectUnreadCount`, `Notification`, `NotificationBadgeContainer`, `NotificationListContainer` |
| `settings` | `settingsReducer`, `UserSettings`, `Theme`, `useTheme`, `ThemeProvider`, `ThemeSwitchContainer`, `PreferencesContainer`, `DevToolsContainer` |

## Cross-feature dependencies (actual imports)

| From | To | What is used |
|---|---|---|
| `interventions` | `auth` | `selectCurrentUserId` (assignee of a new intervention) |
| `prioritization` | `interventions` | `selectInterventions`, `selectDistricts`, `fetchInterventions`, status hooks, labels, types |
| `dashboard` | `interventions` | `selectInterventions`, `selectInterventionsStatus`, `selectInterventionsError`, `fetchInterventions`, constants, `isInterventionOverdue` |
| `dashboard` | `prioritization` | `selectAverageScoreByDistrict` |
| `notifications` | `interventions` | `updateInterventionStatus` (handled in `extraReducers`) |
| `notifications` | `auth` | `selectCurrentUserId` (load the current user's list) |
| `settings` | `auth` | `selectCurrentUserId` (load the current user's preferences) |

`auth` depends on no other feature, and there are no cycles. None of the features imports `logout`:
the store reset on logout is done once, in `app/store.ts`.

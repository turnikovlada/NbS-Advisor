# Architecture

**NbS Advisor** is an agent-based decision support system for prioritizing nature-based
solutions (NbS) in Astana's districts. It is a React 18 single-page app built as **feature
modules** on top of a **Redux Toolkit** store. Inside a feature, the **Container/Presenter**
pattern separates store access from rendering. This page has four diagrams:

1. **Layers and features**: which code may depend on which.
2. **Inside one feature**: Container/Presenter in `interventions`.
3. **Data flow**: what happens between a drop on "Approved" and the updated screen.
4. **Agents**: how the prioritization score is computed.

The diagrams are written in Mermaid. GitHub and VS Code (with a Mermaid preview extension)
render them directly. PNG exports (made with https://mermaid.live) are in this folder:

| Diagram | PNG |
|---|---|
| 1. Layers and features | [architecture-1.png](architecture-1.png) |
| 2. Inside one feature (Container/Presenter) | [architecture-2.png](architecture-2.png) |
| 3. Data flow: approving an intervention | [architecture-3.png](architecture-3.png) |
| 4. Agents and coordinator | [architecture-4.png](architecture-4.png) |

## Overview (text version)

```
 app/       assembly: store, router, providers, layout      (knows every feature)
   ↓
 pages/     route composition: put feature containers on a page
   ↓
 features/  auth · interventions · prioritization · dashboard · notifications · settings
   ↓        (each one is reachable only through its index.ts)
 shared/    httpClient, UI kit, generic hooks, helpers, types   (knows nothing above it)
```

## 1. Layers and features

![Layers and features](architecture-1.png)

```mermaid
flowchart TB
  subgraph APP["app/ (assembly)"]
    direction LR
    Router["router.tsx<br/>routes + RequireAuth<br/>lazy Dashboard"]
    Layout["AppLayout<br/>sidebar + header"]
    Store["store.ts<br/>root reducer, logout reset,<br/>preloadedState"]
    Providers["AppProviders<br/>Redux Provider + ThemeProvider"]
  end

  subgraph PAGES["pages/ (route composition)"]
    direction LR
    P1["LoginPage"] ~~~ P2["DashboardPage"] ~~~ P3["InterventionsPage"] ~~~ P4["PrioritizationPage"] ~~~ P5["NotificationsPage"] ~~~ P6["ProfilePage"] ~~~ P7["SettingsPage"]
  end

  subgraph FEATURES["features/ (each exposes only index.ts)"]
    direction LR
    AUTH["auth<br/>login, session,<br/>profile, guard"]
    INT["interventions<br/>NbS measures + districts,<br/>kanban, create / move / delete"]
    PRIO["prioritization<br/>4 agents + coordinator,<br/>ranking (no slice)"]
    DASH["dashboard<br/>stats + charts<br/>(no slice)"]
    NOTIF["notifications<br/>list, unread badge,<br/>mark as read"]
    SETT["settings<br/>preferences (Redux),<br/>theme (Context), dev tools"]
  end

  subgraph SHARED["shared/ (no business logic)"]
    direction LR
    HTTP["api/httpClient"] ~~~ SUI["ui/ Button, Card, Avatar,<br/>Spinner, ErrorMessage"] ~~~ SH["hooks/useLocalStorage"] ~~~ SL["lib/ date, errors,<br/>devFlags"] ~~~ ST["types/ AsyncStatus"]
  end

  API[("json-server :3001<br/>districts, interventions,<br/>users, notifications, settings")]

  APP --> PAGES
  APP --> FEATURES
  PAGES --> FEATURES
  FEATURES --> SHARED
  APP --> SHARED
  HTTP -- "fetch" --> API

  INT -. "selectCurrentUserId" .-> AUTH
  PRIO -. "selectInterventions,<br/>selectDistricts" .-> INT
  DASH -. "selectInterventions, fetchInterventions" .-> INT
  DASH -. "selectAverageScoreByDistrict" .-> PRIO
  NOTIF -. "extraReducers on<br/>updateInterventionStatus.fulfilled" .-> INT
  NOTIF -. "selectCurrentUserId" .-> AUTH
  SETT -. "selectCurrentUserId" .-> AUTH
```

**How to read it**

- Solid arrows are the allowed layer dependencies, always pointing **down**:
  `app → pages → features → shared`. `shared/` imports nothing above it (ESLint rule).
- Dotted arrows are the **only** links between features. Each one goes through the other
  feature's `index.ts` and uses a selector or an action, never a component or an internal file.
- There are no cycles. `interventions` doesn't know about `prioritization`, `dashboard` or
  `notifications`, and `auth` doesn't know about any other feature. When the user logs out,
  `app/store.ts` resets the whole store, so features never import `logout`.

## 2. Inside one feature (Container/Presenter)

![Inside one feature](architecture-2.png)

```mermaid
flowchart LR
  subgraph F["features/interventions"]
    direction LR
    IDX["index.ts<br/>public API"]
    C["containers/<br/>InterventionBoardContainer"]
    H["hooks/<br/>useInterventions, useInterventionFilters,<br/>useInterventionMutations"]
    U["ui/<br/>InterventionBoard, InterventionColumn,<br/>InterventionCard (props only)"]
    M["model/<br/>interventionsSlice, interventionsThunks,<br/>selectors, types"]
    A["api/<br/>interventionsApi"]
  end
  IDX --> C
  IDX --> M
  C --> H
  C -- "props" --> U
  H --> M
  M --> A
  A --> HC["shared/api/httpClient"]
```

## 3. Data flow: approving an intervention

![Data flow](architecture-3.png)

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant UI as InterventionCard / InterventionColumn (ui/)
  participant C as InterventionBoardContainer
  participant Hook as useInterventionMutations
  participant Thunk as updateInterventionStatus (thunk)
  participant Api as interventionsApi → httpClient
  participant Srv as json-server
  participant IS as interventionsSlice
  participant NS as notificationsSlice
  participant Sel as selectors

  User->>UI: drops the card on "Approved" (or picks it in the card menu)
  UI->>C: onStatusChange(id, "approved") via props
  C->>Hook: changeStatus(id, "approved")
  Hook->>Thunk: dispatch(updateInterventionStatus({ id, status }))
  Thunk-->>IS: pending → mutationStatus = "loading"
  Note over UI: only the moved card dims, the board stays on screen
  Thunk->>Api: PATCH /interventions/:id { status, updatedAt }
  Note right of Thunk: side effect lives here:<br/>updatedAt = new Date()
  Api->>Srv: HTTP PATCH
  Srv-->>Api: 200 + updated intervention
  Api-->>Thunk: Intervention
  Thunk-->>IS: fulfilled → replace item, mutationStatus = "succeeded"
  Thunk-->>NS: same fulfilled action → "was approved" notification<br/>(id = meta.requestId, createdAt = payload.updatedAt)
  IS-->>Sel: board, dashboard stats and ranking recompute
  NS-->>Sel: selectUnreadCount recomputes
  Sel-->>C: new props → the card appears in Approved
  Sel-->>User: header badge +1, dashboard % updated
  Note over Thunk,Srv: on error: rejected → mutationError → ErrorMessage
```

## 4. Agents and coordinator (prioritization)

![Agents](architecture-4.png)

```mermaid
flowchart LR
  subgraph DATA["Multimodal district data (districts collection)"]
    direction TB
    D1["heatIndex °C<br/>(sensors)"]
    D2["floodRisk 0–1<br/>(drainage model)"]
    D3["airQualityIndex<br/>(AQI stations)"]
    D4["greenCoverPct + citizenReports<br/>(satellite NDVI, residents)"]
  end
  I["Intervention<br/>type, district"]

  subgraph AGENTS["model/agents.ts (pure functions)"]
    direction TB
    A1["heatAgent"]
    A2["floodAgent"]
    A3["airAgent"]
    A4["greeneryAgent"]
  end

  CO["model/coordinator.ts<br/>prioritize(): weighted sum<br/>30% · 30% · 20% · 20%"]
  SEL["selectRankedInterventions<br/>(createSelector)"]
  UI["PrioritizationPage<br/>ranking + explanation"]
  DASH["Dashboard<br/>average score by district"]

  D1 --> A1
  D2 --> A2
  D3 --> A3
  D4 --> A4
  I --> A1 & A2 & A3 & A4
  A1 & A2 & A3 & A4 -- "{ score 0–100, reason }" --> CO
  CO --> SEL --> UI
  SEL --> DASH
```

Each agent computes **need × effectiveness × 100**:

- **need**: how big the problem is in the district, normalized to 0–1 (heat 28–38 °C,
  AQI 50–150, flood risk as is, green deficit below 30% cover plus citizen reports);
- **effectiveness**: how well the NbS type addresses that problem (table in
  `prioritization/model/constants.ts`, e.g. tree planting 1.0 for heat, rain garden 1.0 for floods).

The coordinator multiplies each score by its weight and sums them. Agents, coordinator and
selectors are pure, so the same data always gives the same ranking, and every number on the
page can be traced to one agent's reason.

The same path (component → hook → thunk → api → json-server → slice → selector →
component) is used by every feature. Only the feature, endpoint and slice change.

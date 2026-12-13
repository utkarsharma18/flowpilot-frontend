# Frontend architecture

```mermaid
flowchart LR
    User["Browser"] --> Router["React Router workspace shell"]
    Router --> Screen["Feature screens and React Flow designer"]
    Screen --> Queries["TanStack Query and command handlers"]
    Queries --> API["HTTP client and session refresh"]
    API --> Proxy["Vite in development or Nginx in Docker"]
    Proxy --> Backend["Spring Boot API"]
```

| Area | Code | Responsibility |
| --- | --- | --- |
| Shell and routing | [`src/app/router.tsx`](../src/app/router.tsx) | Shared navigation, protected routes, organization switching, and main-content focus on route changes. |
| Session lifecycle | [`src/features/auth/session.ts`](../src/features/auth/session.ts) | Keeps the access token in memory, uses tab-scoped refresh storage, and clears cached data on sign-out. |
| API access | [`src/lib/api.ts`](../src/lib/api.ts) and [organization query hooks](../src/features/organizations/model.ts) | Sends same-origin JSON or multipart requests, parses API problems, and namespaces organization queries by organization ID. |
| Workflow design | [`src/features/workflows`](../src/features/workflows) | Draft graph editing, validation, publishing, and review of immutable version snapshots. |
| Execution | [`src/features/execution`](../src/features/execution) | Launches runs, displays active tokens and timeline events, and handles task and approval actions. |
| UI feedback | [`src/components/ui.tsx`](../src/components/ui.tsx) and [shared request feedback](../src/features/organizations/ManagementUi.tsx) | Announces progress and errors, displays field-level problems, and surfaces the support reference when present. |

The frontend uses permission data to guide navigation and action visibility. The Spring Boot API enforces tenant membership, permissions, and task ownership for every protected operation. Workflow commands preserve an idempotency key for a matching retry following an error. Request conflicts are surfaced so the user can refresh and decide whether to retry.

## Trade-offs to discuss in an interview

- The organization ID is part of each organization query key. Switching workspaces changes that scope, and signing out clears the query cache.
- The React Flow canvas offers a visual editing path. The node and transition lists provide keyboard-operable alternatives for selecting graph elements.
- The backend supplies paginated lists. Library, task, and run filters operate on the visible page, and the UI labels that scope.
- The browser and API share an origin through Vite or Nginx. Deep links work through Nginx's SPA fallback, while the proxy forwards API routes to Spring Boot.

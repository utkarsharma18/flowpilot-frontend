# FlowPilot frontend

The React and TypeScript web app for FlowPilot. It includes organization and team management, a visual workflow designer, workflow execution and approvals, notifications, task collaboration, SLA monitoring, and analytics.

## Review the project

| Start here | What you can see |
| --- | --- |
| [Frontend demo](docs/demo.md) | Purchase approval and parallel onboarding, with screenshots from the running app |
| [Frontend architecture](docs/frontend.md) | Routing, organization-scoped data, session behavior, workflow editing, and design trade-offs |
| [Backend repository](https://github.com/utkarsharma18/flowpilot-backend) | API implementation, PostgreSQL schema, and Docker Compose setup |
| [Frontend CI](https://github.com/utkarsharma18/flowpilot-frontend/actions/workflows/ci.yml) | Component tests, TypeScript and production builds, and the frontend Docker image build |

## Run locally

1. Start PostgreSQL and Spring Boot using the backend repository's local setup instructions. Run Spring Boot with the `dev` profile and confirm that [backend health](http://127.0.0.1:8080/actuator/health) reports `UP`. [FlowPilot backend](https://github.com/utkarsharma18/flowpilot-backend)
2. From this repository's root, use Node.js 24 and npm.

   ```powershell
   npm.cmd ci
   npm.cmd run dev
   ```

3. Open [FlowPilot](http://127.0.0.1:5173). If port 5173 is in use, open the URL Vite prints.

Vite proxies `/api` and `/actuator` to the backend on port 8080. To change the backend address, copy `.env.example` to `.env.local` and set `BACKEND_PROXY_TARGET`. Leave `VITE_API_BASE_URL` blank for same-origin requests.

Run `npm.cmd run build` to type-check and generate production assets in `dist/`.

For a first purchase-review workflow, follow the [application walkthrough](https://github.com/utkarsharma18/flowpilot-backend#walkthrough).

## Tests

Run `npm test` for the component tests and `npm run typecheck` for TypeScript checks.

For the browser journey, start FlowPilot's dev backend against a disposable PostgreSQL database, install Chromium with `npx playwright install chromium`, and set `FLOWPILOT_E2E_BACKEND_URL` to the backend URL before running `npm run test:e2e`. The journey creates a test account, organization, and workflow in that database. Set `FLOWPILOT_E2E_BROWSER=chrome` to use an installed Chrome instead of downloading Chromium.

## Run with Docker

Keep this checkout next to `flowpilot-backend` and start the stack from the backend repository using its Docker Compose instructions. The frontend image serves the production build on port 8080 inside the container. Nginx handles deep links and forwards API requests to the backend service.

To run the browser test against the Compose stack, use a disposable stack and set `FLOWPILOT_E2E_BASE_URL` to its frontend URL before running `npm run test:e2e`.

# FlowPilot frontend

The React and TypeScript web app for FlowPilot. It includes organization and team management, a visual workflow designer, workflow execution and approvals, notifications, task collaboration, SLA monitoring, and analytics.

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

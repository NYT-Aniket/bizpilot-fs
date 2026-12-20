# BizPilot â€” Business operations frontend

BizPilot's frontend workspace. Business data and actions come from the backend API; the frontend does not generate or persist sample business records.

## Run this project

Requires Node 20.9+ (a currently supported LTS release is recommended).

```bash
npm ci
cp .env.example .env.local
npm run dev
```

On Windows PowerShell use `Copy-Item .env.example .env.local` instead of cp. Start the API in the sibling `bizpilot-saas-bk` folder first; setup is documented in its README. Open http://localhost:3000. The root redirects to sign in.

For the Cloudflare frontend deployment steps, see [`docs/DEPLOY_FRONTEND_CLOUDFLARE.md`](docs/DEPLOY_FRONTEND_CLOUDFLARE.md).

## Add to your existing Next.js app

1. Install icons: `npm install lucide-react`.
2. Copy the folders `src/components/dashboard`, `src/hooks` and `src/lib` into the corresponding folders in your Next.js project. If your project does not use src/, place them beside app/ instead. Keep the same relative structure.
3. Copy `src/app/dashboard/` into your App Router. Do not overwrite your existing root page, layout, global styles, package.json, or configuration.
4. Merge the rewrite from `next.config.mjs` into your existing Next.js config when connecting the API. Add the two environment variables from .env.example to .env.local.
5. Restart the development server after changing environment values.

## Files you will actually edit

| File | Purpose |
| --- | --- |
| src/app/dashboard/page.jsx | Route entry |
| src/app/dashboard/dashboard.css | Colours, spacing, simple responsive layout and animated CSS background |
| src/components/dashboard/Dashboard.jsx | Coordinates the page, tabs, and action handlers |
| `src/components/dashboard/Header.jsx` | Top navigation |
| `src/components/dashboard/Hero.jsx` | Welcome and completed-work summary |
| `src/components/dashboard/MetricCards.jsx` | Outcome cards (time saved, processed invoices, etc.) |
| `src/components/dashboard/RecoveryChart.jsx` | Plain CSS chart, selectable time period |
| `src/components/dashboard/ActivityTable.jsx` | Activity table, search and filter |
| `src/components/dashboard/Approvals.jsx`, `Dialogs.jsx` | Human approval and request forms |
| `src/components/dashboard/Workflows.jsx`, `Integrations.jsx` | Automation switches and integration status |
| `src/components/auth/AuthForm.jsx`, `Profile.jsx` | Signup, login and profile forms |
| src/lib/api/client.js | One HTTP request function |
| src/lib/api/dashboard.js | API endpoint functions |
| src/hooks/useDashboard.js | Fetching, loading, errors, refresh, mutation guard |
| src/lib/format.js | Currency, date, CSV helpers |
| docs/API_CONTRACT.md | Backend routes, request/response examples, security checklist |

## Data flow

React components receive props and render them. They do not know which database the API uses.

```text
React page -> dashboard.js -> client.js -> same-origin /backend proxy -> Express API -> MongoDB
```

The dashboard calls one overview endpoint rather than fetching each card individually. When the app grows, the activity endpoint can be separated with cursor pagination.

## Connect the real backend

Update `.env.local`:

```env
BACKEND_URL=http://localhost:4000/api/v1
```

Next.js proxies browser requests to /backend/* through to the configured URL. The API base is a server-side config value, not a public secret. Do not set live credentials in NEXT_PUBLIC_*.

The Express API issues an HttpOnly session cookie and a session-bound CSRF token. Signup creates a workspace; profile and dashboard routes use that session. API routes and response shapes are in docs/API_CONTRACT.md. Without MongoDB or a running backend, the workspace shows a connection error instead of fabricated records.

## Libraries

- Next.js App Router and React â€” application framework.
- lucide-react â€” icons only.
- CSS â€” layout, cards, glass blur, animated background and chart.
- Optional: React Bits (https://reactbits.dev/) for an isolated decorative background later, or Recharts for advanced data charts. Neither is required or included. The current background is CSS, not WebGL, to keep the code approachable and lightweight.

## Verification

```bash
npm run build
```

The current backend implements account sessions, profile changes, workspace-scoped activity and task request storage. Email verification, password recovery, team roles, approvals, workflows, integrations and task execution still need implementation before those features are offered to customers.


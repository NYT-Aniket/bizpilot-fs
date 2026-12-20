# BizPilot API contract

The Express API in `bizpilot-saas-bk` implements the endpoints below under `/api/v1`. The browser calls same-origin `/backend/*`; Next.js rewrites that to the backend URL configured by the server-side `BACKEND_URL` environment variable.

## Authentication

All JSON requests use `Content-Type: application/json`. Signup and login set an HttpOnly session cookie. The API returns a session-bound `csrfToken`; send it in `X-CSRF-Token` for logout, profile changes and task requests. The API also requires the exact configured frontend `Origin` on those changes. Do not store the cookie token in browser storage.

### `POST /auth/signup`

```json
{
  "name": "Asha Patel",
  "email": "asha@example.com",
  "password": "A-long-password9",
  "workspaceName": "Patel Business"
}
```

Password is 12–128 characters and includes upper-case, lower-case and a number. A successful response is `201` with `user`, `workspace`, `permissions` and `csrfToken`. Each signup creates one workspace owned by that account.

### `POST /auth/login`

```json
{ "email": "asha@example.com", "password": "A-long-password9" }
```

Successful response is `200` with the session payload. Invalid credentials return a generic `401`.

### `GET /auth/session`

Requires the session cookie. Returns the session payload. Business responses use `Cache-Control: private, no-store`.

### `POST /auth/logout`

Requires the session cookie, exact frontend Origin and CSRF header. Returns `204` and invalidates all active sessions for this account.

### `PATCH /auth/profile`

Requires the session cookie, exact frontend Origin and CSRF header.

```json
{ "name": "Asha Patel" }
```

Returns `{ "user": { "id", "name", "email" } }`.

## Workspace data

Every protected workspace route checks the requested workspace against the authenticated session. The server reads the workspace ID from session-backed user data for all MongoDB filters; it does not trust browser permission flags.

### `GET /workspaces/:workspaceId/dashboard?period=week`

Allowed periods are `week`, `month` and `last30`. Returns metrics, INR recovery points, up to 50 latest activity items and `approvals`, `workflows`, `integrations` arrays. Empty arrays and zero values mean no corresponding business records exist yet. No sample data is generated.

### `POST /workspaces/:workspaceId/tasks`

Requires the session cookie, exact frontend Origin, CSRF token and an `Idempotency-Key` header (unique key per user action).

```json
{ "description": "Review overdue invoices" }
```

Stores the request as an activity record and responds `202` with `{ "id", "status": "requested" }`. It does not execute a task or claim that an automation worker exists. Reusing a key with different content returns `409`.

## Current limits

Approvals, workflow management, external integrations, team membership, email verification and password reset are not implemented yet. The backend returns `approve: false` and `manageWorkflows: false` until those permissions have real server-side behavior.

## Errors

The API returns safe JSON errors for `400` validation/input issues, `401` unauthenticated sessions, `403` CSRF/Origin failures, `404` workspace mismatch, `409` duplicate/conflicting requests, `429` rate limits and sanitized `500` failures. Never treat frontend permission flags as authorization.


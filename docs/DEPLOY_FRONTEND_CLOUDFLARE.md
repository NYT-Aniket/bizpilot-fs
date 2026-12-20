# Deploy the frontend to Cloudflare

This repository uses Next.js 16. Cloudflare Workers with the OpenNext adapter runs the existing Next app at Cloudflare's edge and keeps the `/backend` rewrite. A plain static upload would lose that rewrite. Keep the API on its separate host.

## Before deploying

- A Cloudflare account.
- This frontend project pushed to GitHub/GitLab (this folder is the frontend project root).
- No backend is needed for a first visual deploy. Login/signup will report that the API is unavailable until `BACKEND_URL` points to the deployed API.

## Cloudflare dashboard steps

1. Open **Workers & Pages** and choose **Create application** → **Import a repository**.
2. Connect GitHub/GitLab, choose the repository containing this frontend, and select the production branch (usually `main`).
3. Set the root directory to the repository root. If the repo contains both `bizpilot-saas-fs` and `bizpilot-saas-bk`, set the root directory to `bizpilot-saas-fs`.
4. Use install command `npm ci`, build command `npx @opennextjs/cloudflare build`, and deploy command `npx @opennextjs/cloudflare deploy`.
5. For the first UI-only deploy, leave `BACKEND_URL` unset. Add it after the Express API is deployed, in the form `https://api.your-domain.com/api/v1`, and redeploy the frontend.
6. Deploy, open the generated `workers.dev` URL, and check `/`, `/login`, `/signup`, and `/profile`. Until the API is live, the authentication forms cannot complete signup or login.
7. Add your frontend custom domain in the Worker **Settings → Domains & Routes**. Keep HTTPS enabled.

## After the backend is deployed

1. Add `BACKEND_URL` to the Cloudflare Worker's build/runtime variables and redeploy.
2. Set the backend's `FRONTEND_ORIGIN` to the exact frontend origin, with no trailing slash (for example `https://app.example.com`).
3. Check that login sets the session cookie, `/backend/auth/session` works, signup creates a separate workspace, and logout clears the session.

`BACKEND_URL` is a service address, not a credential. MongoDB URI and JWT secret belong only in the backend's secrets. Do not create `NEXT_PUBLIC_` versions of backend secrets.

## Local preview

After installing dependencies, run:

```bash
npm run cf:preview
```

OpenNext transforms the Next build and previews it in the Workers runtime. Once the preview works, connect the Git repository in Workers Builds so later frontend pushes deploy automatically. OpenNext currently supports Next.js 16; its maintainers note that Windows support is limited, so if the local Worker preview fails on Windows, use the Cloudflare Linux build pipeline for deployment.


# Deploy

Hosting is Cloudflare Pages. Every push to `main` deploys to production; other branches get preview URLs.

## Pages project
1. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git, pick this repo.
2. Production branch: `main`.
3. Build command: `npm run build` (runs data validation, `tsc`, then `vite build`).
4. Build output directory: `dist`.
5. `functions/` is picked up automatically as Pages Functions (`/api/report`).

## Environment variables
Set under Settings > Variables and Secrets, for Production and Preview.

| Name | Value |
|---|---|
| `NODE_VERSION` | `22` |
| `VITE_REPORT_URL` | `/api/report` |
| `VITE_REPORT_EMAIL` | address that receives error reports |
| `VITE_SIGNUP_URL` | email signup form URL |
| `VITE_PREORDER_URL` | preorder page URL |
| `IP_SALT` | Secret (Encrypt). Random string, e.g. `openssl rand -hex 32`. Salts the hashed client address used for rate limiting |

`/api/report` returns 503 until both `IP_SALT` and the `REPORTS` binding are set.

`VITE_*` values are baked in at build time, so redeploy after changing them.

## KV binding
1. Workers & Pages > KV > Create namespace (for example `crp-reports`).
2. Pages project > Settings > Bindings > Add > KV namespace. Variable name: `REPORTS`, namespace: the one above.
3. Redeploy.

Reports expire after 180 days (KV `expirationTtl`). Each accepted report costs two KV writes and the per-address limit in KV is approximate, so add a hard cap:

## WAF rate limit
Security > WAF > Rate limiting rules > Create rule:
- If: URI Path equals `/api/report` and Request Method equals `POST`.
- Characteristics: IP. Rate: 10 requests per 10 minutes (adjust to taste).
- Action: Block for 1 hour.

## Analytics
`track()` is a no-op until an analytics script is added. If you enable Plausible, add `https://plausible.io` to `script-src` and `connect-src` in `public/_headers`, or the CSP blocks it.

## Custom domain
Pages project > Custom domains > Set up a custom domain, enter a subdomain of `sschroeder.dev` (for example `ford54.sschroeder.dev`).
- If `sschroeder.dev` DNS is on Cloudflare: click Activate domain; Cloudflare adds the record.
- Otherwise: at the DNS host add `CNAME <subdomain> -> <project>.pages.dev`, then wait for Pages to verify.

## CI
`.github/workflows/ci.yml` runs lint, tests and build on every pull request and push to `main`. Cloudflare builds separately; CI only gates merges.

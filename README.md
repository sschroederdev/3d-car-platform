# Car Restoration Platform

Source-cited parts database, wiring diagram, knowledge base and 3D viewer for classic cars. First car: 1954 Ford passenger car. The app ships as **1954 Ford Restoration Notes** (short name "54 Restoration").

Every record has a source. Specifications marked `factory` come from the specification sheet Ford filled in for 1954 (`research/factory-spec-sheet-1954.md`); vendor and forum facts are marked `unverified`. There is no wiring data yet: it waits for a scan of the original 1954 factory diagram, and the build refuses placeholders.

## Run
```
npm install
npm run dev        # local
npm run lint       # eslint, 0 warnings
npm test           # unit tests
npm run build      # validates data, typechecks, builds dist/
```

## Layout
```
data/1954-ford/     vehicle, systems, groups, kb, bulletins, parts/<system>, connections/<system> (JSON)
public/diagrams/    traced wiring SVG goes here (none yet)
public/models/      GLB models (stand-in front brake for now)
public/sw.js        service worker (offline app shell and data)
src/lib/            types, data loading, router, graph traversal, search, part numbers, serials, analytics
src/pages/          one component per route
src/components/     Diagram, InfoPanel, ReportForm, DemandBar, Source, parts/, kb/
src/three/          3D viewer (react-three-fiber)
functions/          Cloudflare Pages Function: /api/report
scripts/            validate-data.ts (runs before every build), CSV import, GLB tools
templates/          CSV templates for hand entry
research/           sourced research notes that data cites
docs/               ARCHITECTURE, DATA-ENTRY, DEPLOY, ROADMAP, BUILD-PLAN (done), decisions/
```

## Deploy
Cloudflare Pages: build command `npm run build`, output `dist`. Env: `VITE_REPORT_URL=/api/report` (bind KV `REPORTS` and set the `IP_SALT` secret, or the endpoint returns 503), `VITE_REPORT_EMAIL`, `VITE_SIGNUP_URL`, `VITE_PREORDER_URL`. Full steps in `docs/DEPLOY.md`.

Not affiliated with or endorsed by Ford Motor Company. Data licensed CC BY 4.0.

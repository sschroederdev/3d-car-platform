# Car Restoration Platform

Interactive, source-cited wiring diagrams for classic cars. First car: 1954 Ford passenger car.

Current data is **PLACEHOLDER** (a few sample circuits to exercise the app). Real data comes from the original 1954 factory sheet.

## Run
```
npm install
npm run dev        # local
npm test           # graph + search tests
npm run build      # validates data, typechecks, builds dist/
```

## Layout
```
data/1954-ford/     vehicle, systems, groups, kb, parts/<system>, connections/<system> (JSON)
public/diagrams/    traced SVG; every wire and component has data-id
src/lib/            types, graph traversal, search, analytics
src/components/     Diagram, InfoPanel, ReportForm
scripts/            validate-data.ts (runs before every build)
docs/               ARCHITECTURE, ROADMAP, decisions/
```

## Deploy
Cloudflare Pages: build command `npm run build`, output `dist`. Env: `VITE_REPORT_URL=/api/report` (bind KV `REPORTS`), `VITE_REPORT_EMAIL`, `VITE_SIGNUP_URL`, `VITE_PREORDER_URL`.

Not affiliated with or endorsed by Ford Motor Company. Data licensed CC BY 4.0.

# Build plan (2026-12-04)

**Status: completed 2026-12-05.** Kept for history; current state is in ARCHITECTURE and ROADMAP.

## What shipped
- Part-centric schema (`Part`, `Connection`, `System`, `Group`), per-system data files, hash router with six routes.
- Data: 37 parts (14 electrical PLACEHOLDER, 23 brakes), 17 connections, 12 KB entries, index of 30 OCMP service bulletins (links only).
- Parts browser grouped by system and Ford basic number, part detail with 2D/3D links.
- Part number parser, basic-group lookup and 1954 serial decoder (decoder on the KB page).
- 3D viewer: lazy-loaded react-three-fiber route, generated stand-in front brake GLB, tap to select, exploded view.
- CSV importer, GLB optimizer, data entry doc and templates.
- Hardened `/api/report` (validation, size limits, KV rate limit), service worker, CSP and HSTS headers.
- CI (lint, test, build), ESLint flat config, deploy doc.
- Review fixes (report endpoint, service worker, CSP and HSTS, data validation, UI and accessibility), then a cleanup pass (dead exports, lint warnings, tooling upgrade to clear npm audit).

Goal: turn the wiring-only scaffold into the part-centric platform: every part of the 1954 Ford in one database, viewed as 2D diagrams, a parts browser, a knowledge base, and 3D.

Ground rules for every agent:
- Read CLAUDE.md, docs/ARCHITECTURE.md, research/README.md first.
- **No facts from model memory.** Every part number, spec or connection needs a `source_ref` pointing to a URL or document page from `research/`. If unsourced, leave it out or mark `confidence: "unverified"` with `source_ref: "PLACEHOLDER"`.
- Only touch the files you own (listed per workstream). If you need a change elsewhere, note it in your final report instead.
- No new dependency unless listed. `npm run build` and `npm test` must pass before you finish.
- No em dashes in docs or UI copy. No Claude attribution in commits.

Decisions settled in grilling: the database is the product, 3D is a view; Ford basic number is the join key; data at serviceable-part depth, 3D at assembly level; stand-in geometry plus own scans; wiring ships publicly first.

## Phase 1: foundation (one agent, blocking)

**W1 Schema + app shell.** Owns `src/lib/types.ts`, `src/lib/load.ts`, `src/data.ts`, `src/App.tsx`, `src/main.tsx`, `data/1954-ford/*`, `scripts/validate-data.ts`, existing tests.
- Generalize: `Part` (replaces Component), `Connection` (replaces Wire; `kind`: wire, brake_line, fuel_line, hose, cable, linkage; wire attrs optional), `System` (electrical, brakes, fuel, cooling, engine, suspension, steering, body, drivetrain), keep `group` for circuits.
- Part fields: id, name, system_id, ford_numbers[], basic_number?, location?, pins?, notes?, geometry_node?, source_ref, confidence.
- Migrate existing wiring data and SVG ids. Keep wiring behavior and tests green.
- Hash router (no dependency): `#/` overview, `#/wiring`, `#/parts`, `#/part/:id`, `#/3d`, `#/kb`. Each route renders a stub component in `src/pages/<Name>.tsx` that later agents replace.

## Phase 2: parallel build (worktrees, merge after)

| # | Workstream | Owns | Notes |
|---|---|---|---|
| W2 | 3D viewer | `src/pages/Viewer3D.tsx`, `src/three/*`, `public/models/*`, `scripts/gen-standin.ts` | Deps allowed: three, @react-three/fiber, @react-three/drei. Generate a stand-in front brake assembly GLB from primitives, node names = part ids. Tap a node selects the part (shared selection via `#/part/:id`). Lazy-load the route |
| W3 | Brakes data | `data/1954-ford/parts.brakes.json` (or the file layout W1 chose for brakes), its tests | Seed 1954 front brake parts from `research/parts-numbers-sources.md` with source_ref; connections for brake hose/lines only where sourced |
| W4 | Parts browser | `src/pages/Parts.tsx`, `src/pages/PartDetail.tsx`, `src/components/parts/*` | Tree by system and Ford basic-number group; part detail page with numbers, fitment, sources, related KB, "view in 2D/3D" links; mobile first |
| W5 | Part number + serial libs | `src/lib/partNumber.ts`, `src/lib/serial.ts`, tests | Parse prefix/basic/suffix, group lookup from research table; 1954 serial decoder with conflicts surfaced as "uncertain". Wire into Parts search only via exported functions |
| W6 | Knowledge base | `data/1954-ford/kb.json`, `src/pages/Kb.tsx`, `src/components/kb/*` | Entries only from `research/` files, each with source URL and confidence; search, filter by system; common problems first |
| W7 | Service bulletins index | `data/1954-ford/bulletins.json`, `research/ocmp-bulletins-index.md` | Web-research the OCMP 1954 service bulletins (link in research/free-factory-literature.md): title, number, date, topic, page links, related systems. Link only, never copy text or images |
| W8 | Ingestion tooling | `scripts/import-csv.ts`, `scripts/optimize-glb.ts`, `docs/DATA-ENTRY.md`, `templates/*.csv` | CSV to JSON importer with validation (hand entry from the parts book); GLB optimize script (gltf-transform allowed as devDependency); scan workflow doc using KIRI Engine |
| W9 | Backend + PWA | `functions/*`, `public/manifest.webmanifest`, `src/sw.ts` or `public/sw.js`, `src/components/ReportForm.tsx` | Harden report endpoint (validation, size limits, basic rate limit by IP in KV, CORS same-origin); offline cache of app shell + data |
| W10 | CI + quality | `.github/workflows/*`, `eslint.config.js`, `docs/DEPLOY.md` | GitHub Actions: install, validate, typecheck, test, build on PR and main; ESLint flat config (devDeps allowed); Cloudflare Pages deploy doc |

## Phase 3: review (after merge)
- R1 Security: dependency audit + code review of functions, SVG injection (`dangerouslySetInnerHTML`), external links, CSP headers.
- R2 Security: data-trust review, PII in reports, KV abuse, secrets, headers file.
- R3 UI review: mobile viewport screenshots of every route, accessibility (contrast, targets, keyboard, labels).
- R4 Slop review: AI-looking UI and copy, code bloat, dead code, unsourced claims in data.

Fixes from reviews are applied, then build, test, push. Open items moved to ROADMAP.

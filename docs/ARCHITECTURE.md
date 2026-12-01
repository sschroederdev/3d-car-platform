# Architecture

## Goal
Interactive, source-cited wiring and repair knowledge for classic cars, starting with the 1954 Ford passenger car. Built so each additional car costs less than the last.

## Shape
Static web app. No server for the MVP.

```
data/<vehicle>/*.json   ->  validate-data.ts  ->  Vite build  ->  Cloudflare Pages
public/diagrams/*.svg   ->  (ids must match)  ->
```

- **Data is the product.** One folder per vehicle, plain JSON in git. Review happens in pull requests; history is free.
- **The SVG is the view.** Hand-traced in Inkscape from an original Ford-printed sheet. Every wire `<path>` and component `<g>` carries `data-id` matching the JSON.
- **The app is thin.** React + TS reads the JSON, loads the SVG, and toggles classes. Highlight logic is a breadth-first walk over the wire graph (`src/lib/graph.ts`).
- **The build is the guard.** `npm run build` runs `scripts/validate-data.ts` first and fails on broken references, missing pins, or SVG/data drift.

## Layers

| Layer | Now (MVP) | Later |
|---|---|---|
| Data | JSON per vehicle in git | Same; add a contribution review queue |
| Diagram | Hand-traced SVG | Same; per-circuit 12V overlay layer |
| App | React/TS SPA, react-zoom-pan-pinch | Multi-vehicle routing |
| Reports | Pages Function `functions/api/report.ts` to KV; mailto fallback | Review queue that turns reports into PRs |
| Accounts | None | Supabase only once contributions need identity |
| Analytics | `track()` wrapper (Plausible or Cloudflare) | Same |
| Hosting | Cloudflare Pages, scans on R2 | Same |
| Desktop | None | Tauri wrapper around the same build if asked for (see ADR 0001) |
| 3D | None | See ADR 0002 |

## Highlight rules
- Tap a **component**: every wire on it, continuing through splices and connectors, stopping at the next real component.
- Tap a **wire** or **circuit**: every wire with that `circuit_id`.
- Non-highlighted elements fade (opacity), never disappear. "Isolate circuit" fades harder.

## Provenance
Every component, wire, and KB entry has `source_ref` (e.g. `MP0114 p3`, `owner:stefan 2026-12-01`). Wires also carry `confidence`: `factory`, `verified` (checked on a real car), or `unverified`. `PLACEHOLDER` marks scaffold data and triggers a build warning.

## Adding a vehicle
1. `data/<id>/` with the five JSON files.
2. `public/diagrams/<id>.svg` with matching `data-id`s.
3. Add a validate target; route in the app (not built yet, single vehicle for MVP).

## Digitization workflow
1. Scan your original at 600 dpi into `scans/` (git-ignored; upload to R2).
2. List components, then wires, by hand into JSON with `source_ref` page numbers.
3. Trace in Inkscape, set ids via Object Properties.
4. `npm run validate`.
5. Claude checks crop by crop: give it one cropped region plus the JSON rows for that region and ask for disagreements. Never let a model build the netlist.
6. Meter 3-5 circuits on the real car; mark those wires `verified`.

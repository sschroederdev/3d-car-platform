# Architecture

## Goal
Interactive, source-cited wiring and repair knowledge for classic cars, starting with the 1954 Ford passenger car. Built so each additional car costs less than the last.

## Shape
Static app plus one Pages Function (`/api/report`) and a service worker (`public/sw.js`) that caches the app shell and data for offline use at the car.

```
data/<vehicle>/*.json   ->  validate-data.ts  ->  Vite build  ->  Cloudflare Pages
public/diagrams/*.svg   ->  (ids must match)  ->
```

- **Data is the product.** One folder per vehicle, plain JSON in git. Review happens in pull requests; history is free.
- **Part-centric.** `Part` is the node, `Connection` the edge (`kind`: wire, brake_line, fuel_line, hose, cable, linkage), `System` the top-level grouping, `Group` a named set of connections (a circuit, for electrical), `Assembly` a named set of parts that come off the car together, nested into sub-assemblies. A part's measured values (torques, clearances, capacities, settings) sit in its `specs`, each with its own `source_ref` and `confidence`; fasteners are parts of type `fastener`. An assembly's `quantities` say how many of a part it holds, only where a source states it. Types in `src/lib/types.ts`.
- **Views read the same data.** The wiring SVG is one view: hand-traced in Inkscape from an original Ford-printed sheet, every wire `<path>` and electrical part `<g>` carries `data-id` matching the JSON. Parts browser, KB, service walkthroughs and 3D are others.
- **Car parts may touch but not run through each other.** `scripts/car/overlaps.test.ts` measures every pair of meshes and fails on an overlap that `scripts/car/contacts.json` does not list. Move the part to where a picture of the car shows it; if the two really touch, run `npm run overlaps -- --accept` and check the diff. Overlaps that wait for a picture are in `scripts/car/needs-picture.ts`.
- **The app is thin.** React + TS, hash routes (`src/lib/router.ts`): `#/parts` (also `#/`), `#/part/:id`, `#/3d`, `#/kb`, `#/services`, `#/service/:id`, `#/car`, `#/wiring`, one page each in `src/pages/`. `#/wiring` answers "Page not found" until `connections/electrical.json` holds real wires; the sample layout is gone. Highlight logic is a breadth-first walk over the connection graph (`src/lib/graph.ts`).
- **The UI is Material UI.** Colors, type and component defaults live in `src/theme.ts`, shared pieces in `src/ui/`. Greys carry the page; the one accent is the car's own paint and only marks what is selected. Long lists are plain elements under one styled parent, because a page can hold hundreds of rows.
- **A page loads what it shows.** The parts list and the 3D view read `virtual:catalog`, a small index `scripts/vite-plugin.ts` makes from the data. Pages that need everything import `src/data.ts`, which downloads once the first page is up.
- **The 3D view has two cars.** `vite build` makes a light version of the model (`scripts/light-model.ts`) that shows first and serves the whole-car view. The full file, unchanged, loads and takes over when someone looks closely (`src/three/detailLevel.ts`). Meshes that share a finish are drawn as one while they look alike (`src/three/merge.ts`), and nothing is drawn while nothing moves. The dev server skips the light version and reads `public/models/` directly.
- **The build is the guard.** `npm run build` runs `scripts/validate-data.ts` first and fails on duplicate ids, broken references, missing pins, unknown systems or connection kinds, wire attributes on non-wires, parts filed under the wrong system, SVG/data drift, unsafe SVG content (script, event handlers, `javascript:`, `foreignObject`), system ids that are not path-safe, empty `source_ref`, `PLACEHOLDER` sources, or invalid `confidence` (on parts, connections, part specs and assembly quantities), part specs without a label or value, quantities for a part the assembly does not hold, and a car profile (`profile.json`) whose fields have unknown decoders, unknown parts, or values that lack a `source_ref` or do not decode.

## Data layout
```
data/<vehicle>/
  vehicle.json               id, name, voltage, polarity
  systems.json               System[]
  groups.json                Group[] (circuits)
  kb.json                    KbEntry[]
  assemblies.json            Assembly[]: parts that come off together, nested by parent_id (system, assembly, sub-assembly, part); a part sits in at most one; optional quantities per part
  bulletins.json             OCMP service bulletin index (links only; see research/ocmp-bulletins-index.md)
  parts/<system>.json        Part[], every system_id equals <system>
  connections/<system>.json  Connection[]
  walkthroughs/<id>.json     Walkthrough, one service guide per file (see docs/WALKTHROUGHS.md)
  scan-checks.json           which unverified values a model has compared with the scanned page, and the result (scripts only; not in the app)
  profile.json               CarProfile: the owner's own car, its codes and the parts each one decides (see below)
```
Add a system by dropping files into `parts/` and `connections/`; `src/data.ts` (Vite `import.meta.glob`) and `scripts/read-vehicle.ts` (fs) collect them with no code change. One file per system keeps parallel edits conflict-free. Endpoints are `partId:pin` when the part has `pins`, else `partId`. Once there is a diagram or a wire, the SVG must hold exactly the electrical parts and the wire connections.

## Layers

| Layer | Now (MVP) | Later |
|---|---|---|
| Data | JSON per vehicle in git | Same; add a contribution review queue |
| Diagram | Hand-traced SVG | Same; per-circuit 12V overlay layer |
| App | React/TS SPA, hash router, react-zoom-pan-pinch | Multi-vehicle routing |
| Reports | Pages Function `functions/api/report.ts` to KV; mailto fallback | Review queue that turns reports into PRs |
| Accounts | None | Supabase only once contributions need identity |
| Analytics | `track()` wrapper, no-op until a provider script is added (`src/lib/analytics.ts`) | Plausible or Cloudflare |
| Offline | Service worker caches app shell and data (`public/sw.js`) | Same |
| Hosting | Cloudflare Pages, scans on R2 | Same |
| Desktop | None | Tauri wrapper around the same build if asked for (see ADR 0001) |
| 3D | Whole-car GLB with one shape per part (`scripts/gen-standin.ts`, shapes in `scripts/car/`, what to measure in `docs/3D-MEASUREMENTS.md`), react-three-fiber (`src/three`), restored-look materials, one mesh per finish (`scripts/car/finishes.ts`), with surface detail and UVs made on loading, studio lighting (see `public/models/README.md`), see-through body, interior view, one system at a time, zoom to part, exploded view (whole car in layers: body lifted off, engine out, rolling chassis; one system spreads part by part) | Real scans per assembly |

## Car profile
`data/<vehicle>/profile.json` records the codes on the owner's car: serial, plate body, paint, trim and date, engine casting number, date and CF mark, distributor and carburetor IDs, axle tag, transmission. Each field names a decoder in `src/lib/codes.ts` (serial in `src/lib/serial.ts`), where to find it, what photo to take, and `affects`: the parts whose numbers or specs depend on it, with a source. `value` stays null until read off the car; a value needs a `source_ref` such as `owner:stefan photo 2026-12-20` and must decode. Decoded values say `sourced`, `inferred` (a Ford pattern from other years, or computed) or `unknown`. The `#/car` page decodes what you type and keeps it on the device only; part pages list the fields that decide them. Sources: `research/car-profile-codes.md` and `research/codes-electrical.md`.

## Highlight rules
- Tap a **part**: every connection on it, continuing through splices and connectors, stopping at the next real part.
- Tap a **wire** or **circuit**: every connection with that `group_id`.
- Non-highlighted elements fade (opacity), never disappear. "Isolate circuit" fades harder.

## Provenance
Every part, connection, and KB entry has `source_ref` (e.g. `MP0114 p3`, `owner:stefan 2026-12-01`). Parts and connections also carry `confidence`: `factory`, `verified` (checked on a real car), or `unverified`. A `PLACEHOLDER` source fails the build: an unknown fact stays out.

## Adding a vehicle
1. `data/<id>/` in the layout above.
2. `public/diagrams/<id>.svg` with matching `data-id`s.
3. Add a validate target (`npm run validate` is hard-wired to `data/1954-ford`); multi-vehicle routing is not built yet.

## Digitization workflow
See `docs/DATA-ENTRY.md`: parts and connections by CSV import, SVG tracing, model cross-check, metering.

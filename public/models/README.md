# 3D models

## Attribution format
Every model not made in this repo needs an entry here before it is committed, in this form:

- **Title:** as published
- **Author:** name or handle
- **Source:** URL
- **License:** e.g. CC BY 4.0, with a link
- **Modifications:** what was changed (e.g. "optimized with scripts/optimize-glb.ts, nodes renamed to part ids")

Only use licenses that allow redistribution. Own scans are credited to the person who scanned the part.

## front-brake-standin.glb

STAND-IN, not to scale. Built from three.js primitives by `scripts/gen-standin.ts` (`npm run gen:standin`). It does not show the real shape or size of any 1954 Ford part. It exists so the viewer has something to select until real scans replace it.

Node names equal part ids in `data/1954-ford/parts/`:

- brake_front_drum
- brake_front_backing_plate
- brake_front_shoe_primary
- brake_front_shoe_secondary
- brake_front_wheel_cylinder
- brake_front_hose

## car-standin.glb

STAND-IN whole car in meters, built by the same script, with the hardtop body lofted in `scripts/car-body.ts` and the file compressed by `scripts/optimize-glb.ts`. It shows where systems sit relative to each other so parts can be found in context. The body is shaped by eye inside the sourced length, width and height. It is not traced from a car, a drawing or another model, so do not take panel shapes, trim or colors from it.

Axes: +X forward, +Y up, +Z to the right. Origin on the ground at mid-wheelbase.

Sourced dimensions (see `research/3d-models-dimensions-scanning.md`, secondary sources, not the shop manual):

- Overall length 198.3 in, width 74.2 in, height 62.3 in (Over-Drive; Wikipedia gives width 73.9, height 62.1)
- Wheelbase 115.5 in. **Conflict:** Over-Drive and HowStuffWorks say 115.5 in, Wikipedia (1952 Ford) says 115 in. 115.5 is used until the 1954 shop manual settles it.
- Track front 58.0 in, rear 56.0 in; tires 6.70x15 (Over-Drive)
- Engine box 29 L x 29 H x 28 W in, from the Y-block envelope (teambuick.com engine dimensions, not 239-specific)
- Fuel tank 30 x 23 x 7.5 in, from the spec note on the C&G BA-9002 reproduction tank page (its specs table disagrees: 12/33/24, no units). Placed under the trunk floor, centered, inferred from a forum post about the sender access panel (see `research/3d-pipeline.md` section 3). Orientation is a guess.

Approximate (not sourced): body shape, panel lines, glass, trim, grille, lamps, bumpers, seats, all colors, whitewalls and wheel covers, the engine shape inside its envelope, overhang split, tire section height, frame, radiator, transmission, driveshaft, rear axle, steering gear and column, battery, tail lamps, shocks, master cylinder, rear drums, the size of the front brake assembly, and every placement. Each part JSON that points at this model notes "3D placement approximate".

Node layout: top-level groups `sys_<system_id>` (ids from `data/1954-ford/systems.json`). Tires sit under `sys_suspension` and the frame under `sys_body`, since there is no wheels or frame system. Mesh names equal part ids where a part exists (the part's `geometry_node`); a `__rh` suffix marks the right-hand twin of the same part (the left-hand one carries the bare id). Everything else starts with `standin_`. Body panels start with `standin_body_`; the viewer's see-through mode fades those and lets taps pass through them. The front brake assembly from `front-brake-standin.glb` is placed at both front wheels. `src/three/models.json` holds label, url, note and mesh names per model; the generator rewrites the two stand-in entries and keeps imported ones (`npm run import:model`, see `docs/DATA-ENTRY.md` section 7).

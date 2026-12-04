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

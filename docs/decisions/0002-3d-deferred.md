# 0002: 3D is deferred; tools chosen for later

Date: 2026-12-01
Status: superseded by BUILD-PLAN 2026-12-04

## Context
Long-term vision includes 3D teardown views. One hobbyist 3D Miata (Roadster Atlas) took months for one car. The 2D diagram has not yet proven demand.

## Decision
No 3D code in the MVP. When 3D starts:

- **Modeling:** Blender (free, scriptable in Python, exports glTF). Start from photogrammetry or measured reference of the owner's car, not from copyrighted 3D assets.
- **Format:** glTF/GLB, one file per assembly, node names equal to component ids from the wiring data.
- **Viewer:** three.js via react-three-fiber + drei, inside the same web app. Exploded views by animating node offsets.
- **Link to 2D:** tapping a component in 3D selects the same id in the diagram and info panel.

## Revisit when
- The 1954 diagram hits its success metric, and
- Owners ask for locations or assembly views more than for more years or circuits.

# 239 V8 fasteners and gaskets: what the shapes are based on (2026-12-25)

Ford's own engine pages (7098-54, p. 6 to 37) are not in the scan, so most sizes and several counts below are estimates. Everything is `unverified`. The notes on each part in `docs/3D-MEASUREMENTS.md` say what to photograph or measure.

## Published

| Part | What is published | Source |
|---|---|---|
| Head bolts | 7/16-14, ten per head. Through 1955: five at 4.06 in under the rocker cover, five at 2.13 in by the spark plugs. From 1956 the two end bolts of the upper row are 4.32 in | [CTCI, Gil's Garage](https://www.ctci.org/gilsgarage/ford-y-block-head-bolts-239-256-272-292-312-ci-engines/); count and positions, Fix Your Ford p. 12 |
| Flywheel bolts | 7/16-20 x 1.00 in | [headbolts.com listing](https://headbolts.com/ford-y-block-272-292-312-cylinder-head-bolts.htm) |
| Exhaust manifold bolts | 3/8-16, 1 in long for stock manifolds. Header and later manifold sets hold 14 | same listing |
| Connecting rod nuts | 3/8 in, set of 16 | same listing |
| Rocker cover nuts | Two studs per cover, cap nuts with flat washers | Wikipedia; Fix Your Ford Fig. A-2 |
| Hardware numbers | Pan bolt 20326-S, push rod chamber cover bolt 21388-S, cap nut 34171-S, cover stud 352466-S | Fix Your Ford Fig. A-1 and A-2 |

## Estimated

- **Sizes read off Ford's torque table (p. 155):** 5/16 in for the oil pan, oil pump, pump cover, rocker shaft and thrust plate, 3/8 in for the intake manifold and front cover, 7/16 in for the camshaft sprocket, 1/2 in for the main bearing caps, 5/8 in for the crank pulley.
- **Counts:** oil pan 20, front cover 8, intake manifold 8, exhaust manifold 16, flywheel 6, oil pump 2, pump cover 4, thrust plate 2, push rod chamber cover 2, rocker shaft supports 4 to a head.
- **Water holes in the head gasket:** drawn as plain round holes. Their real outline is not known.

## Changed on the way

- The lower row of head bolts moved from under the rocker cover to ledges below the exhaust ports, where Fig. A-3 has it. The ledges are cut in Blender (`scripts/car/blender/head.py`).
- The rocker shaft has a support over each cylinder instead of five evenly spaced ones, so the supports clear the head bolts and the cover studs line up with the end ones.
- The timing chain sits 0.55 in further back, which leaves room for the fuel pump eccentric and its bolt inside the front cover.
- The oil filler pipe belongs to the push rod chamber cover, not the intake manifold (Fig. A-1).

## Not decided

Ford's torque table lists a valve chamber cover and a push rod chamber cover separately, both 2.0 to 2.5 lb-ft. This engine has one such cover that we know of, so the bolts are drawn once.

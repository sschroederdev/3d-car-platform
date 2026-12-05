# Research

Web research, 2026-12-04 and 2026-12-05. Every fact links to a page that was fetched. Nothing is from model memory. Verify against the factory shop manual or parts book before treating anything in `data/` as factory.

| File | What's in it |
|---|---|
| [free-factory-literature.md](free-factory-literature.md) | What factory docs are free online (few), and the 1954 service bulletins |
| [free-literature-2.md](free-literature-2.md) | Second pass for free 1952-54 literature: AMA spec sheet leads, 1955 shop manual pages, archives checked |
| [parts-numbers-sources.md](parts-numbers-sources.md) | Ford part number structure, basic number groups, vendor sources, 1954 front brake parts list |
| [systems-parts.md](systems-parts.md) | Vendor and forum part numbers for suspension, steering, fuel, cooling, electrical and remaining brake items; wheel cylinder side and bearing questions |
| [codes-electrical.md](codes-electrical.md) | Serial and data plate decoding (plants, body letters, paint, trim, date codes) and electrical facts |
| [engines-specs.md](engines-specs.md) | 239 and 223 specs, tune-up values (many 1955), 1954-only Y-block differences, drivetrain ratios |
| [tech-specs-knowledge.md](tech-specs-knowledge.md) | Electrical, brakes, engines, serial decoding, forums, common problems |
| [ocmp-bulletins-index.md](ocmp-bulletins-index.md) | Index of the 1954 Ford service bulletins on OCMP |
| [ocmp-bulletins-detail.md](ocmp-bulletins-detail.md) | Attempt to read the OCMP bulletin scans: gallery structure, index corrections, no content extracted |
| [3d-pipeline.md](3d-pipeline.md) | Plan from stand-ins to a real model: Sketchfab CC BY Sunliner, blueprints, placement data, tooling |
| [3d-models-dimensions-scanning.md](3d-models-dimensions-scanning.md) | Usable 3D models and licenses, dimensions, blueprints, scanning apps |

## Resolved
- Serial body letter G: Mainline/Customline sedans and coupes (dealer plate readouts show 73B; see codes-electrical.md 1.4)

## Open conflicts
- Wheelbase: 115 vs 115.5 in
- Torque rpm for both engines
- Tune-up values: 239 plug gap, point gap and timing; 223 timing (1954 vs 1955 figures)
- Capacities: fuel tank 17 vs 17.5 gal; oil, coolant and Ford-O-Matic only known for 1955
- Front drum size (indirect evidence only: 10 in non-wagon, 11 in wagon)
- Front wheel cylinder AD-2061 RH (vendors) vs LH (econoline.org)
- 239 distributor FAE-12127-A vs B4A-12127-A
- Paint codes E and Glacier Blue; stabilizer end link 1954 fitment

## Needs the factory manual or parts book
Battery group, generator amps, regulator settings, starter, front drum size, fluid capacities, 1954 tune-up values, full paint/trim/body type tables, serial plate location, brake line routing, wheel cylinder sides and bearing cone/cup numbers, rear springs and shocks, radiator, exhaust, full parts list.

## Access notes
- OCMP (oldcarmanualproject.com) robots.txt disallows automated fetching of the bulletin pages and scans. That was respected; the scans need a human read.
- Two leads need manual reading or an approved fetch:
  - Over-Drive's 1954 Ford I-6 and V-8 AMA specification sheets PDF: https://over-drive-magazine.com/wp-content/uploads/2025/10/1954-Ford-I-6-and-V-8-AMA-1-25.pdf
  - C&G 1932-56 car catalog PDF: https://cdn.shopify.com/s/files/1/0698/4879/3225/files/CG-32-56-Car-Catalog.pdf?v=1756120375

# Research

Web research, 2026-12-04, 2026-12-05 and 2026-12-11. Every fact links to a page that was fetched. Nothing is from model memory. Verify against the factory shop manual or parts book before treating anything in `data/` as factory.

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
| [2026-12-11-crestline-deep-research.md](2026-12-11-crestline-deep-research.md) | Third pass: production by body, Ford form numbers, Midwest Early Ford part numbers, 1954 tune-up table, copyright evidence, full conflict status table |
| [2026-12-11-crestline-notes/](2026-12-11-crestline-notes/) | Raw cited notes behind that report; each finding tagged NEW or REPO |

## Resolved
- Serial body letter G: Mainline/Customline sedans and coupes (dealer plate readouts show 73B; see codes-electrical.md 1.4)

## Open conflicts
Full table with values and sources: [2026-12-11-crestline-deep-research.md](2026-12-11-crestline-deep-research.md#open-conflicts-status). None is settled by a Ford document yet.
- Wheelbase: 115 vs 115.5 in (115.5 strongly favored)
- Torque rpm for both engines (2200 now has two secondary sources)
- Tune-up values: 239 plug gap, point gap and timing; 223 timing (TPOCR 1954 table agrees with the 1955 figures, uncited)
- Capacities: six now 4 qt oil, 15 qt coolant, 17 gal fuel (aggregator); V8 and Ford-O-Matic still 1955 only
- Front drum size: 10 in non-wagon, 11 in wagon now backed by two vendors' shoe listings; part number B5A-1125 disputed (new)
- Front wheel cylinder AD-2061: leans RH (Midwest agrees with vendors); 1-1/8 in bore backed by a Nov 1953 Ford drawing
- Master cylinder B5A-2140-A vs -B (new)
- Carburetor IDs EBP/EBU vs 1904F/AA-1 (new)
- 239 distributor FAE-12127-A vs B4A-12127-A
- Paint codes E and Glacier Blue; stabilizer end link 1954 fitment

Low priority, out of scope (no effect on the diagram or parts data): Sunliner production 33,685 vs 36,685.

## Copyright note (2026-12-11)
Decision 0003 stands: Stefan reviewed the 1952-54 documents and found them expired. For the record only, Detroit Iron and Forel sell their 1952-55 reprints "under a license from Ford Motor Company"; that does not show a renewal. Filling in 0003's evidence fields (titles, where searched, date) is optional housekeeping, not a blocker.

## Needs the factory manual or parts book
Battery group, generator amps, regulator settings, starter, front drum size, fluid capacities, 1954 tune-up values, full paint/trim/body type tables, serial plate location, brake line routing, wheel cylinder sides and bearing cone/cup numbers, rear springs and shocks, radiator, exhaust, full parts list.

## Access notes
- OCMP (oldcarmanualproject.com) robots.txt disallows automated fetching of the bulletin pages and scans. That was respected; the scans need a human read.
- Two leads need manual reading or an approved fetch:
  - Over-Drive's 1954 Ford I-6 and V-8 AMA specification sheets PDF (2026-12-11: scanned image, and the session proxy blocks the host, so it still needs a human read or OCR): https://over-drive-magazine.com/wp-content/uploads/2025/10/1954-Ford-I-6-and-V-8-AMA-1-25.pdf
  - C&G 1932-56 car catalog PDF (read 2026-12-11: no 1954 Ford front drum, no AD-2061): https://cdn.shopify.com/s/files/1/0698/4879/3225/files/CG-32-56-Car-Catalog.pdf?v=1756120375

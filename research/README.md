# Research

Web research, 2026-12-04, 2026-12-05 and 2026-12-11. Every fact links to a page that was fetched. Nothing is from model memory. Verify against the factory shop manual or parts book before treating anything in `data/` as factory.

| File | What's in it |
|---|---|
| [free-factory-literature.md](free-factory-literature.md) | What factory docs are free online (few), and the 1954 service bulletins |
| [free-literature-2.md](free-literature-2.md) | Second pass for free 1952-54 literature: AMA spec sheet leads, 1955 shop manual pages, archives checked |
| [factory-spec-sheet-1954.md](factory-spec-sheet-1954.md) | Ford's own 1954 AMA specification sheet, read 2026-12-11: what it settles and where it disagrees with itself |
| [shop-manual-supplement-1954.md](shop-manual-supplement-1954.md) | Specification tables from Stefan's scan of form 7098-54, read 2026-12-13: part numbers, what it changed, where it disagrees with the sheet |
| [parts-numbers-sources.md](parts-numbers-sources.md) | Ford part number structure, basic number groups, vendor sources, 1954 front brake parts list |
| [systems-parts.md](systems-parts.md) | Vendor and forum part numbers for suspension, steering, fuel, cooling, electrical and remaining brake items; wheel cylinder side and bearing questions |
| [codes-electrical.md](codes-electrical.md) | Serial and data plate decoding (plants, body letters, paint, trim, date codes) and electrical facts |
| [car-profile-codes.md](car-profile-codes.md) | Engine casting numbers and date codes, CF mark, distributor, carburetor and axle tags, for the car profile decoders |
| [engines-specs.md](engines-specs.md) | 239 and 223 specs, tune-up values (many 1955), 1954-only Y-block differences, drivetrain ratios |
| [tech-specs-knowledge.md](tech-specs-knowledge.md) | Electrical, brakes, engines, serial decoding, forums, common problems |
| [ocmp-bulletins-index.md](ocmp-bulletins-index.md) | Index of the 1954 Ford service bulletins on OCMP |
| [ocmp-bulletins-detail.md](ocmp-bulletins-detail.md) | Attempt to read the OCMP bulletin scans: gallery structure, index corrections, no content extracted |
| [3d-pipeline.md](3d-pipeline.md) | Plan from stand-ins to a real model: Sketchfab CC BY Sunliner, blueprints, placement data, tooling |
| [3d-models-dimensions-scanning.md](3d-models-dimensions-scanning.md) | Usable 3D models and licenses, dimensions, blueprints, scanning apps |
| [2026-12-11-crestline-deep-research.md](2026-12-11-crestline-deep-research.md) | Third pass: production by body, Ford form numbers, Midwest Early Ford part numbers, 1954 tune-up table, copyright evidence, full conflict status table |
| [2026-12-11-crestline-notes/](2026-12-11-crestline-notes/) | Raw cited notes behind that report; each finding tagged NEW or REPO |
| [fix-your-ford-1962.md](fix-your-ford-1962.md) | Fix Your Ford (Toboldt, 1962), part 1: page index, 239 V8 procedures, cross-check against Ford's figures. Scan kept out of the repo (copyrighted) |
| [geometry-7098-54.md](geometry-7098-54.md) | Frame stations, alignment, spring and tire geometry read from 7098-54 (pp.64-73, 151, 153) for the 3D model, 2026-12-15 |
| [manual-pass-2026-12-15.md](manual-pass-2026-12-15.md) | Second pass over every scanned 7098-54 page (2026-12-15): what went into the parts, specs, fasteners and assemblies, page by page, and what stayed unreadable |
| [suspension-pictures-2026-12-25.md](suspension-pictures-2026-12-25.md) | Which manual figure each piece of suspension hardware in the 3D model comes from, what those figures corrected, and the pictures still needed |
| [reference-photos-1954.md](reference-photos-1954.md) | Every picture of a 1954 car we can use, what it shows, and what the 3D car was changed to match |
| [overlap-pictures-2026-12-25.md](overlap-pictures-2026-12-25.md) | Which picture settled each pair of overlapping parts in the 3D model, how places were read off it, and what still needs a picture |
| [heater-cooling-pictures-2026-12-25.md](heater-cooling-pictures-2026-12-25.md) | Which picture each heater and cooling part in the 3D model comes from, what the pictures corrected, and the pictures still needed |
| [carburetor-fuel-pump-pictures-2026-12-25.md](carburetor-fuel-pump-pictures-2026-12-25.md) | Which figure each piece of the carburetor and the fuel pump in the 3D model comes from, what the figures corrected, and the pictures still needed |
| [parts-list-shapes-2026-12-25.md](parts-list-shapes-2026-12-25.md) | Which picture or page backs each parts list entry added for a shape in the 3D model, and which shapes no picture shows |
| [brake-pictures-2026-12-25.md](brake-pictures-2026-12-25.md) | Which page or picture each brake part in the 3D model comes from, how sizes were read, what is left out, and the pictures still needed |
| [sources/](sources/) | Primary source scans Stefan owns: 1954 shop manual supplement 7098-54 (page index in sources/README.md) |

## Resolved
- Wheelbase, torque rpm, tune-up values, capacities, front drum size, carburetor models (Holley-Ford AA-1 and Holley 1904-F) and the 239 distributor: see factory-spec-sheet-1954.md
- V8 timing by transmission, battery, radiator, rear spring, thermostat and clutch numbers: see shop-manual-supplement-1954.md
- Serial body letter G: Mainline/Customline sedans and coupes (dealer plate readouts show 73B; see codes-electrical.md 1.4)

## Open conflicts
Values and sources as of the third pass: [2026-12-11-crestline-deep-research.md](2026-12-11-crestline-deep-research.md#open-conflicts-status). That table predates the reading of Ford's sheet; this list is current.
- 239 oil pump: gear (Ford's sheet, and the supplement lists a driven gear) vs rotor (forum post for B5AE-6600-A)
- Standard axle, V8 with Fordomatic: 3.31 vs 3.54 inside Ford's own sheet
- Front wheel cylinder AD-2061: RH (vendors, Midwest agrees) vs LH (econoline.org)
- Front drum part number: B5A-1125 for 1954-56 (Midwest) vs 11 in, 1955-56 Ford only (C&G). Ford's sheet gives 10 in and no number
- Master cylinder suffix: B5A-2140-A (Midwest) vs B5A-2140-B (Mac's). Ford's sheet gives the 1.00 in bore and no number
- Camber, generator current limit and V8 rod bearing clearance: Ford's sheet vs the supplement, see [shop-manual-supplement-1954.md](shop-manual-supplement-1954.md#where-it-disagrees-with-the-specification-sheet)
- Paint codes E and Glacier Blue; stabilizer end link 1954 fitment
- Regulator current limit: 34-38 A for FAC-10505-A (7098-54 p.158, re-read 2026-12-13 at 300 dpi) vs 34-36 A for FAC-10505-A1/A2 (Ford's AMA sheet p.8, model reading not re-checked). Walkthroughs use 34-38 A; parts data and KB still say 34-36 A. Settle by reading AMA p.8 by eye

- Main bearing cap torque: 80-90 lb-ft (Ford 7098-54 p.155) vs 95-105 (Fix Your Ford p.17, covers 1954-62). Ford's value used
- Idle mixture first setting: 1 1/2 turns out (Ford 7098-54 p.48) vs 1 turn (Fix Your Ford p.121). Ford's value used
- Front coil height at normal load: 9.59 in (7098-54 p.153) vs 9.9 in (AMA sheet p.16). The 3D model uses 9.59
- Steering axis inclination: 6 to 7 degrees (7098-54 p.151) vs 7 degrees 7 minutes used in the 3D model from an earlier note. Measure on the car
- Rocker adjuster on the 1954 239: screw with locknut (Ford lists an adjusting nut torque, p.155) or self-locking screw (Fix Your Ford p.13). Check the car

Found in the 2026-12-15 pass ([manual-pass-2026-12-15.md](manual-pass-2026-12-15.md)):
- Upper ball joint to upper arm nuts: 28-45 lb-ft (7098-54 p.70, overhaul text) vs 28-43 (p.152 torque table). Data keeps 28-43
- Front door type B window regulator cap screws: 4 (7098-54 p.125) vs 3 (p.126), inside Ford's own text
- Six spark plug gap: 0.033-0.037 in (7098-54 p.38) vs 0.034-0.037 in (p.158)
- V8 fuel pump inlet vacuum: 6 in Hg at idle (7098-54 p.52 test) vs 10 1/2 in (p.157 table); may be two different tests
- V8 fuel pump pressure test speed: 1000 rpm (7098-54 p.52) vs 1800 rpm (Over-Drive 1954 fact sheet)
- FAE-12127-A advance at 200 distributor rpm: 0 degrees (7098-54 p.158) vs 0 to 1/2 (p.44 table, used in the distributor walkthrough)
- Horn current: 12-14 A at 6.2-7.2 V (7098-54 p.159) vs 16 A (AMA sheet)
- Headlight spacing: 29 5/16 in each side of center, so 58 5/8 in (7098-54 p.159) vs 58 11/16 in wall screen dimension (p.108)
- Starter drive table prints FAG-11001-B where the starter table prints FAC-11001-B (p.158), likely a misprint
- Fig. 6 on 7098-54 p.67 labels 3069 a cover, 3048 a bushing and 3056 the upper inner shaft, while vendor listings in the data use B4A-3069 (lower arm inner bushing), B4A-3048 (ball joint washer kit) and B4A-3047-B (upper shaft kit). Re-read enlarged 2026-12-25: the figure draws bushing 3048 at both lower arm legs on bolt 3057, so 3048 is Ford's basic number for the lower arm bushing there. Settle with the parts book
- Interceptor carburetor fuel level tolerance (7098-54 p.159), brake lining wear limit (p.151) and four power brake booster numbers (p.101) are too blurred to settle; best readings are in `data/1954-ford/scan-checks.json`
- Ford two-barrel main jet: No. 50 normal (Fix Your Ford p.121, all 1938-54) vs 56 for EBU-9510 (7098-54 p.157). Ford's used
- Carburetor power valve: closed until vacuum drops to 8 1/2 in Hg (Fix Your Ford p.119) vs opens at 6-7 in (7098-54). Ford's used

Low priority, out of scope (no effect on the diagram or parts data): Sunliner production 33,685 vs 36,685.

## Copyright note (2026-12-11)
Decision 0003 stands: Stefan reviewed the 1952-54 documents and found them expired. For the record only, Detroit Iron and Forel sell their 1952-55 reprints "under a license from Ford Motor Company"; that does not show a renewal. Filling in 0003's evidence fields (titles, where searched, date) is optional housekeeping, not a blocker.

## Needs the factory manual or parts book
Wiring diagram, battery group, front drum part number, full paint/trim/body type tables, serial plate location, brake line routing, wheel cylinder sides and bearing cone/cup numbers, shocks, exhaust, full parts list.

## Access notes
- OCMP (oldcarmanualproject.com) robots.txt disallows automated fetching of the bulletin pages and scans. That was respected; the scans need a human read.
- C&G 1932-56 car catalog PDF (read 2026-12-11: no 1954 Ford front drum, no AD-2061): https://cdn.shopify.com/s/files/1/0698/4879/3225/files/CG-32-56-Car-Catalog.pdf?v=1756120375

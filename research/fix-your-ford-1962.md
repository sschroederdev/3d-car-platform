# Fix Your Ford (1962), part 1: what it adds for the 1954 Ford

Bill Toboldt, *Fix Your Ford: V8s and 6s, 1962 to 1946*. Goodheart-Willcox, Chicago, 1962 edition (copyright 1955 to 1962, Library of Congress card 62-12427). Stefan's own copy, phone scan (Adobe Scan) 2026-12-14, 54 PDF pages. Read 2026-12-14.

**The scan is not in this repo.** This is a third-party book with an "All rights reserved" notice, not a Ford document, so decision 0003 does not cover it and the repo is public. The scan is kept in the project files (`sources/fix-your-ford-1962-part1-scan.pdf`) and in Stefan's local scans folder. Only facts are taken from it, in our own words, with page citations. No figures are traced or reproduced.

`source_ref` format: `Toboldt, Fix Your Ford (1962) p.13`. Book page numbers, not PDF pages.

## How much weight to give it

It is an aftermarket guide covering 1946 to 1962. The overhead valve V8 chapter treats 1954 to 1962 239, 272, 292 and 312 engines together, and some details fit later engines only. Where Ford's 1954 pages (7098-54, AMA sheet) give a value, Ford's wins. This book is useful for procedures Ford's scanned pages lack and for cross-checks. Everything from it is `unverified`.

## Page index

| PDF page | Book pages | Content |
|---|---|---|
| 1-3 | cover, title | Cover, spine, title page |
| 4 | 2-3 | Copyright, introduction |
| 5-6 | 4-7 | Contents |
| 7-15 | 8-21 | Overhauling overhead valve 239, 272, 292, 312 V8 engines, 1962 to 1954 (PDF 8 is a photo page); start of 332-430 chapter on p.21 |
| 16-44 | 73-103 | Simplified Engine Repairs (general, all Fords): valves, ridge removal, pistons, rings, rods, bearings, crankshaft, oil leak test, head warpage, engine removal, timing chain, cam bearings. PDF 31-36 cover pp.90-95 with one page repeated |
| 45-47 | 104-109 | Servicing Ford Ignition Systems: Ford distributors from 1946, Loadomatic distributor |
| 48 | 114 | Loadomatic distributor test data table, 1949 to 1962 |
| 49-52 | 119-122 | Carburetors: Holley four-barrel float level, Ford (Chandler-Groves) two-barrel 1938 to 1954 servicing and adjustment |
| 53-54 | 130-133 | Ford and Holley carburetor adjustments, automatic choke, Ford fuel pump |

Not in part 1: pp.22-72 (332-430 V8, 1949-53 flathead V8, 1946-48 V8, 221 V8, six cylinder chapters), pp.110-113, 115-118, 123-129, and everything after p.133 (generator, starter, firing orders and later chapters).

## Findings for the 239 V8 (1954)

### Agrees with Ford's 1954 figures
- Firing order 1-5-4-8-6-3-7-2; right bank 1 to 4, left bank 5 to 8, front to rear (p.9, p.19).
- Valve clearance 0.019 in hot, intake and exhaust (p.13).
- Head bolt final torque 75 ft-lb, inside Ford's 65 to 75 (p.12-13).
- Loadomatic test data for the 1954 V8 distributor FAE-12127-A: points 0.015 in, cam angle 26 to 28 degrees, spring tension 18 1/2, initial advance 6 degrees BTDC with automatic, 3 with manual shift (p.114).
- The Loadomatic distributor (vacuum advance only, no centrifugal weights) was used on the 1949 to 1956 V8s. The diaphragm assembly differs between manual shift and automatic transmission cars (p.107, p.18).

### New: not in the Ford pages scanned so far
- **Valve order along each bank**, front to rear: E-I-I-E-E-I-I-E (p.9).
- **Valve lash in three crank positions** (p.13): with No. 1 at top center on compression set exhaust 1, 4, 5 and intake 1, 2, 7; turn half a turn (No. 4 at top) and set exhaust 6, 8 and intake 4, 5; turn three quarters of a turn more (No. 3 at top) and set exhaust 2, 3, 7 and intake 3, 6, 8. Every valve is covered once. Recheck after 30 minutes running. Now in walkthrough `svc-valve-lash-v8`.
- **Head bolt sequence and steps** for 1954 to 1960 239, 272, 292 (p.12, Fig. A-3): ten bolts per head, tightened in the book's numbered order (center outward) in three passes, 55, 65, then 75 ft-lb. Use a new gasket coated with sealer on both sides, "front" mark forward, on the block dowels.
- **Rocker shaft removal**: back off the adjusting screws, then loosen the shaft support bolts two turns at a time in sequence (p.10). Shaft end plugs are replaced with new ones set in sealing cement (p.12).
- **Rocker adjusting screw drag**: a self-locking screw needing less than 3 ft-lb to turn should be replaced (p.13). Note: Ford's 1954 torque list has a rocker "adjusting nut" at 30 to 35 ft-lb, which suggests 1954 rockers use a screw and locknut instead. Check the car.
- **Pistons and rods**: rods and caps are numbered 1 to 4 right bank and 5 to 8 left bank from the front. Piston notch toward the front; rod bearing lock slots toward the outside of the engine. Ford cautions against cutting more than 1/32 in into ring travel when removing the ridge (p.15).
- **Oil pan removal, 1954 to 1956**: drain, then also remove the oil level indicator and the engine front splash aprons, and on Fordomatic cars the converter housing cover. Put No. 1 at top center before lowering the pan. The book also lists removing the starter and front flywheel housing cover, and two steering idler arm support bolts "on 1953 models" (likely a misprint for 1954, since there was no 1953 overhead valve V8) (p.14).
- **Oil pump** mounts outside the crankcase; remove the inlet tube and O-ring seal at the pump, loosen the tube at the pan, then unbolt the pump (p.14).
- **Timing chain** (1954 to 1962 V8): normally lasts past 100,000 miles. There are 12 chain pins between the timing marks on the two sprockets (p.15-16).
- **Camshaft**: thrust washer chamfer faces rear, toward the journal; cam bearings come in standard and 0.015 in undersize; mark the distributor rotor position before pulling the distributor (p.16-17). Does not address the early 1954 Dearborn block difference (see `kb` entry on the 1954 239).
- **Rear main bearing side seals**: no sealer, dip in engine oil and install at once; always use new side seals (p.17).
- **Fuel pump** is on the left side of the engine front cover; some cars have a combination fuel and vacuum pump (p.20).
- **Ford two-barrel carburetor, 1938 to 1954** (p.121): fuel level 11/16 in below the machined top of the bowl; standard main jet No. 50 (48 for economy, 54 or 56 for performance); four accelerating pump links from 5/8 in to 1 3/16 in.
- **Vacuum advance curve, 1954 V8**: 4 1/4 degrees at 500 rpm and 0.72 in vacuum, 10 1/2 at 1000 rpm and 2.20 in, 13 at 1500 rpm and 3.46 in, 14 5/8 at 2000 rpm and 4.40 in (p.114). Added to `svc-ignition-tune-up-v8`.

### Disagrees with Ford's 1954 figures
- **Main bearing cap bolts**: 95 to 105 ft-lb "on all the overhead valve V8 engines" (p.17) vs 80 to 90 in Ford 7098-54 p.155. The book's figure likely reflects later engines. Use Ford's.
- **Idle mixture first setting**: in to the seat, out one full turn (p.121) vs 1 1/2 turns in Ford 7098-54 p.48. Both are only a starting point before tuning by vacuum gauge. The walkthrough keeps Ford's.
- **Head bolt torque**: the book's final 75 ft-lb is the top of Ford's 65 to 75 range. Not a real conflict.

## Not used
Figures and exploded views are the publisher's and stay out of the app. The general chapter (pp.73-103) is generic shop technique for all Fords and is only indexed here.

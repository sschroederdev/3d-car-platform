# Engine service walkthroughs: sources and open points (2026-12-14)

Four walkthroughs added in `data/1954-ford/walkthroughs/`: `svc-head-gasket-v8`, `svc-timing-chain-v8`, `svc-oil-pan-v8` and `svc-distributor-v8`. All are `draft` and every spec is `unverified` until checked against the page.

## Where each part comes from

- **Torques and capacities:** Ford 7098-54 p.153, 154, 155, 157 and 158 (scan PDF p.49 to 52). The p.155 torque table was re-read at 300 dpi on 2026-12-14 for the oil pump tube nut, front cover, rocker shaft and water pump lines, where the six and V8 columns differ.
- **Distributor:** Ford 7098-54 p.39 to 45 (scan PDF p.4 to 7). Ford's own procedure covers marking, removal, the 7 in Hg diaphragm test, the vacuum advance table (Table 1), spring adjustment (Table 2) and installation with the oil pump intermediate shaft.
- **Head, timing chain and oil pan procedures:** Toboldt, Fix Your Ford (1962) p.9 to 16, 99 and 101. Ford's 1954 engine overhaul pages (7098-54 p.6 to 37) are not in the scan, so the order of work is the book's, rewritten in our own words. No figures are reproduced.

## Conflicts and cross-checks

- **Vacuum advance curve:** no conflict. Fix Your Ford p.114 gives one figure per point (4 1/4, 10 1/2, 13, 14 5/8 degrees); Ford's Table 1 on p.44 gives a range at the same rpm and vacuum, and the book's figures are its midpoints. The walkthrough uses Ford's ranges.
- **Head bolt torque:** the book's three passes end at 75 ft-lb, the top of Ford's 65 to 75 range. Not a conflict.
- **Dwell:** Ford p.43 gives 26 to 28 degrees, p.158 gives 58 to 63 percent. Same range on two scales.
- **Distributor drive engagement:** Ford (p.44) turns the oil pump intermediate shaft with a long screwdriver; the book (p.19 to 20) bumps the engine with the starter once the gear is partly engaged. The walkthrough uses Ford's method.
- **Oil pan removal on 1954 cars:** the book lists the idler arm support bolts "on 1953 models", almost certainly meant for 1954. It lists the oil pump inlet tube step only for 1959 to 1962, yet the 1954 pump also feeds through a tube from the pan (Ford lists a 10 to 12 ft-lb "oil pump to oil pan tube nut"). The walkthrough tells the reader to check how the tube is fastened.
- Main bearing torque, idle mixture and rocker adjuster conflicts are listed with PR 27 (`research/fix-your-ford-1962.md`).

## Not in any source yet

- Ford's 1954 head bolt sequence drawing (the book's Fig. A-3 is the only one we have).
- Head flatness limit from Ford; the 0.006 in / 0.003 in per 6 in figure is from the book's general chapter.
- Oil drain plug torque, fuel pump mounting bolt torque, and whether the 1954 head gasket needs a retorque (the book says leave the head bolts alone after the final pass).
- Timing chain deflection or stretch limit.

## To verify on the page

Each spec's `source_ref` names the page. Ford values: check p.155 by eye for every torque used. Book values: check p.12 (sequence and passes), p.14 (pan removal list), p.15 (12 pins) and p.99 (flatness).

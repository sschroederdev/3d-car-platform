# Service walkthroughs from the shop manual: sources and open points (2026-12-15)

Six walkthroughs added in `data/1954-ford/walkthroughs/`, all built from Ford 7098-54 pages that are in the scan. Each page was read again for this work at 170 dpi, rotated and split into single pages. Every procedure step is Ford's order of work in our own words; every value is a spec with its page and stays `unverified` until checked against the paper page.

| Walkthrough | Pages used |
|---|---|
| `svc-front-ball-joints` | p.68 to 70 (scan PDF 18, 19), p.72 (PDF 20) for the on-car check, p.151 wheel nuts |
| `svc-wheel-alignment` | p.71 to 73 (PDF 19, 20), p.151 tires, p.152 sleeve clamp |
| `svc-carburetor-overhaul-v8` | p.48 to 51 (PDF 9, 10), p.157 jets |
| `svc-fuel-pump-v8` | p.52 and 53 (PDF 11), p.157 table |
| `svc-power-steering-service` | p.81 to 83 (PDF 24, 25), p.89 (PDF 28) |
| `svc-power-brake-booster-test` | p.103 (PDF 36) |

Fix Your Ford was not needed: Ford's own pages cover all six jobs. Its carburetor pages (p.119 to 122) describe the 1938 to 1954 Ford two-barrel in general and are already summarized in `fix-your-ford-1962.md`.

## Citation fix

The lower ball joint values (8 lb spring scale limit, 65 to 90 ft-lb joint to arm, 20 to 35 ft-lb bumper nut, 100 ft-lb stud nut) are printed on p.69, not p.68. Page 68 only starts the removal procedure. The specs on `susp_lower_ball_joint`, `susp_lower_arm_bumper`, `susp_lower_ball_joint_nut`, `susp_lower_ball_joint_attach_nut` and `susp_lower_arm_bumper_nut` now cite p.69.

## Conflicts carried into the walkthroughs

Both already listed in [README.md](README.md#open-conflicts); the walkthroughs show both readings instead of picking one.

- Upper ball joint to arm nuts: 28 to 45 ft-lb (p.70) vs 28 to 43 (p.152). The walkthrough says staying within 28 to 43 satisfies both.
- V8 fuel pump inlet vacuum: 6 in Hg (p.52 test) vs 10 1/2 in Hg (p.157 table).

## Not in the pages

- No torques for the carburetor hold down nuts, the carburetor body screws or the fuel pump mounting bolts. The walkthroughs say so.
- The front coil spring has no compressor procedure: Ford lowers the arm on a jack. The walkthrough keeps Ford's method and adds a safety caution.
- The steering wheel spoke centering procedure is in the 1952 shop manual (p.176), which is not in the repo.
- Power brake booster overhaul (p.102 and 103) is only summarized; a full rebuild walkthrough would need the Fig. 3 numbers that are partly blurred (see `manual-pass-2026-12-15.md`).

# Duet brief: maintenance tutorials

Paste everything below the line into Claude Duet. Rewritten 2026-12-13: maintenance first. The repair jobs from the first version (ignition coil, stabilizer bar, suspension arms, coil springs) wait until later.

---

Work on my private GitHub repo `sschroederdev/3d-car-platform`. Do the work yourself in this task. Do not start a Claude Code or Cowork session for it.

**Goal:** correct two existing maintenance guides and add three new ones for my 1954 Ford Crestline Victoria (hardtop, 239 V8). Every Ford number must trace back to a page of Ford's manual or Ford's 1954 specification sheet.

If you cannot open the repo or push a branch, stop and tell me which of the two failed.

## Start here

1. The tutorial format already exists in PR 15, branch `claude/service-walkthroughs`. Do not build another one. If PR 15 is merged, branch from `main`. If not, branch from `claude/service-walkthroughs` and merge `origin/main` into your branch.
2. Name your branch `duet/maintenance-tutorials`.
3. Read `CLAUDE.md`, `docs/WALKTHROUGHS.md`, `docs/decisions/0003-copyright.md` and `research/sources/README.md`. Open `data/1954-ford/walkthroughs/svc-ignition-tune-up-v8.json` as the example to follow.
4. Run `npm ci`, `npm run build` and `npm test` before changing anything, and tell me if any of them fails.

## Sources, in this order

1. **The manual:** `research/sources/ford-7098-54-shop-manual-supplement-scan.pdf`, Ford's 1954 shop manual supplement. It is a phone scan with no text layer. Render the pages at 200 dpi or more and turn them until they are upright. Most are sideways, and not all in the same direction. Then read them yourself.
2. **Ford's 1954 specification sheet:** already transcribed in `data/1954-ford/kb.json`, entries `kb-fluids`, `kb-bulbs-fuses`, `kb-alignment-tires` and `kb-tuneup-reference`. Cite the sheet's own page link from the entry, not the entry. The sheet covers the Customline and has no Crestline column, so say that in the spec's notes.

The manual is a supplement. It often says to follow the 1952 Ford Passenger Car Shop Manual, which we do not have. When it does, say so in the step. Do not fill the hole from memory, another year or a forum. If the two sources disagree, show both values with their sources and tell me.

My car's transmission is not recorded. Where Ford gives different values by transmission, show both and label them clearly.

## Job 1: correct the brake guide

File: `data/1954-ford/walkthroughs/svc-drum-brake-inspect-adjust.json`

Its "Adjust the shoes" step gives one generic method for all four wheels. Manual page 99 (PDF 34) says the 1954 front brakes need a new procedure, because an eccentric sits behind the secondary shoe. Page 100 (PDF 35) gives it.

- Keep the inspection steps. Split adjustment into front and rear.
- Front: write up the preferred minor adjustment, and say when the major adjustment is needed. Describe the approximate method only as the manual does, for worn linings. For the major adjustment, point to page 100 instead of writing it up.
- Rear: page 99 sends you to the 1952 manual. Say that, and leave the existing rear advice marked as general shop practice.
- Page 100 also asks for preliminary checks from the 1952 manual. Say that we do not have them.

| Value | My reading of page 100. Check it, do not copy it |
|---|---|
| Feeler gauge | 0.010 in |
| Upper end of the secondary shoe: outside this range it needs the major adjustment | 0.010 to 0.013 in |
| Eccentric lock nut | 130 to 230 **inch**-pounds, not foot-pounds |
| Approximate method: back off the adjusting screw | 10 or 12 notches |

**Safety:** page 100 says to blow the dust out of the linings. Do not repeat that. The original linings contain asbestos. Keep the guide's caution to wet the dust and wipe it up, and say that this departs from the 1954 manual.

## Job 2: complete the oil guide

File: `data/1954-ford/walkthroughs/svc-oil-filter-change-v8.json`

It says the oil grade is not sourced. It is: `kb-fluids` gives Ford's grades by temperature. Add them to `specs`, point the refill step at them, and remove "grade not yet sourced" from `supplies`. Leave the change interval as not sourced. If you mention modern oil at all, say it is not from Ford.

## Job 3: add three tutorials

One file each in `data/1954-ford/walkthroughs/`.

### `svc-tires-wheels`: tires and wheels

Source: page 151 (PDF 48), and `kb-alignment-tires`. Cover cold pressure, looking for uneven wear, and wheel nut torque.

- **Ford lists the Victoria separately when it has an automatic transmission.** My reading of the table, to check:

| Car | Tire | Front | Rear |
|---|---|---|---|
| Victoria with automatic transmission | 7.10 x 15, 4 ply | 24 psi | 21 psi |
| Other passenger cars, 4 ply. This row includes a Victoria without the automatic | 6.70 x 15, 4 ply | 26 psi | 23 psi |

- Wheel nut torque reads 65 to 75 ft-lb.
- Say that these pressures are for the original tire sizes, and that a different tire should follow its maker.
- Use `system_id` `suspension`. There is no wheels system, but there is a `wheel` part: link it in the wheel nut steps.

### `svc-bulbs-fuses`: bulbs, fuses and circuit breakers

Source: page 107 (PDF 38) for the parking, tail and stop, and dome lights. `kb-bulbs-fuses` for bulb, fuse and breaker numbers.

- Page 107 says the other lights are replaced as on the 1953 car, and we do not have that manual. List their bulb numbers, but mark any replacement steps as general shop practice.
- These are 6 volt bulbs. Warn that a car converted to 12 volts needs different ones.
- Do not describe wire colors, gauges or routing.
- Never suggest a larger fuse than the one listed.

### `svc-idle-carburetor-v8`: idle speed and mixture

Source: pages 48 and 49 (PDF 9), section 4, "Carburetor Adjustments". Cover idle mixture, idle speed, choosing the accelerating pump position, and checking the accelerating pump.

| Value | My reading of page 48. Check it, do not copy it |
|---|---|
| First mixture setting | Screws in until they lightly touch, then out 1-1/2 turns |
| Most the two screws should differ | 1/2 turn |
| Idle, standard or overdrive | 475 to 500 rpm |
| Idle, Fordomatic, in neutral | 450 rpm. Page 60 gives it as a range, 445 to 455 rpm |

- Include the manual's caution about not forcing the mixture screws into their seats.
- Page 48 says adjustments for the carburetor used with Fordomatic are in the Fordomatic section (pages 60 to 63, PDF 13 and 14). Read it and say which steps differ. Page 60 has its own idle steps: its note covers an anti-stall dashpot that holds the throttle open and keeps the idle from being set, and it asks for a dashpot adjustment afterward. Include both. If the scan does not explain that adjustment, say so.
- `kb-tuneup-reference` gives 475 to 500 rpm in neutral for both engines. Show that next to the manual's Fordomatic figure as a disagreement.
- Page 159 lists a different idle speed under "Interceptor Carburetor". That is another carburetor. Do not use it.
- Leave out float level and overhaul. Those mean taking the carburetor apart.
- Cautions: gasoline vapor and no open flame, run the engine only outdoors or with the exhaust vented, and keep hands and sleeves clear of the fan and belt. Set the parking brake and chock the wheels.

## Rules for every guide

- Every Ford-specific step and every number has a `source_ref`. For the manual, use this form: `Ford 7098-54 p.100 (scan PDF p.35)`.
- Every number lives in `specs`, and steps point to it with `spec_refs`. Do not repeat numbers in step text.
- Every value you read from the scan is `unverified`. Use `factory` only for a value copied unchanged from a knowledge entry that cites Ford's specification sheet. Never use `verified`.
- A step with no `source_ref` shows as general shop practice. Use that for things like chocking the wheels, never for a Ford value.
- `part_ids` must be real ids from `data/1954-ford/parts/`. The list has `wheel`, but no tires, fuses, parking lamps or dome lamp. Mention those in the text and report them. Do not add parts.
- All five files you touch are `"status": "draft"` until I have checked them, including the two corrected ones.
- Write for someone doing the job for the first time: short commands, one action at a time, in your own words. Do not copy Ford's wording or illustrations, or crop pictures from the scan.
- No em dashes anywhere. No Claude or AI attribution in commits or the pull request.

## Leave alone

- `src/`, `scripts/` and `public/`. This job is data only. If something in the app stops you, tell me instead of changing it.
- `data/1954-ford/connections/` and anything about wiring. Wire colors and gauges are entered by hand only, even though some appear in this scan.
- The other three walkthroughs and the knowledge entries. Report errors, do not fix them.

## Check your work

1. After finishing a file, open the page image again and compare every number and unit with it. Do this as a separate pass, not from memory.
2. `npm run lint`, `npm test` and `npm run build` all pass.
3. Run the app and open `#/service/<id>` for all five. Drafts are hidden from the list but should open by direct link. Check that the part links and 3D links work.

## Hand back

Open one pull request into `main` titled "Correct two maintenance guides and add three". Mention PR 15 if your branch contains it. Do not merge. In the description give me:

- A table of every value you entered: file, value, unit, source page, PDF page. I will check it against the book.
- Anything unreadable, missing, sent to the 1952 manual, or in disagreement between sources.
- Parts the guides need that are not in the parts list.
- Which checks you ran and their results.

Stop there. The next batch is transmission and axle fluid, V8 valve clearance, and a front end check. Do not start it until I have reviewed this one.

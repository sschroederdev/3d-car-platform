# Duet brief: repair tutorials

Paste everything below the line into Claude Duet. Written 2026-12-13.

---

Work on my private GitHub repo `sschroederdev/3d-car-platform`. Do the work yourself in this task. Do not start a Claude Code or Cowork session for it.

**Goal:** correct the front brake guide and add five step-by-step repair tutorials for my 1954 Ford Crestline Victoria, each one traceable to a page of Ford's manual.

If you cannot open the repo or push a branch, stop and tell me which of the two failed.

## Start here

1. The tutorial format already exists in open PR 15, branch `claude/service-walkthroughs`. Do not build another one. If PR 15 is merged, branch from `main`. If not, branch from `claude/service-walkthroughs` and merge `origin/main` into your branch.
2. Name your branch `duet/tutorials`.
3. Read `CLAUDE.md`, `docs/WALKTHROUGHS.md`, `docs/decisions/0003-copyright.md` and `research/sources/README.md`.
4. Run `npm ci`, `npm run build` and `npm test` before changing anything, and tell me if any of them fails.

## Source

`research/sources/ford-7098-54-shop-manual-supplement-scan.pdf` is Ford's 1954 shop manual supplement. It is a phone scan with no text layer. Render the pages to images at 200 dpi or more, rotate them 90 degrees, and read them yourself. `research/sources/README.md` maps PDF pages to manual pages.

It is a supplement. It often says to follow the 1952 Ford Passenger Car Shop Manual, which we do not have. When it does, say so in the step and stop there. Do not fill the hole from memory, from another year, or from a forum.

## Job 1: correct the brake guide

File: `data/1954-ford/walkthroughs/svc-drum-brake-inspect-adjust.json`

Its "Adjust the shoes" step gives one generic method for all four wheels. Manual page 99 (PDF 34) says the 1954 front brakes need a new procedure, because they have an eccentric behind the secondary shoe. Page 100 (PDF 35, left half) gives it.

- Keep the inspection steps. Split adjustment into front and rear.
- Front: write up the preferred minor adjustment, and say when the major adjustment is needed. Include the approximate method only as the manual describes it, for worn linings.
- Rear: page 99 sends you to the 1952 manual. Say that, and mark any remaining rear advice as general shop practice.
- Page 100 also asks for preliminary checks from the 1952 manual. Say that we do not have them.

My reading of page 100, for you to check against the page and not to copy blindly:

| Value | Reading |
|---|---|
| Feeler gauge | 0.010 in |
| Upper end of secondary shoe, needs major adjustment if outside | 0.010 to 0.013 in |
| Eccentric lock nut | 130 to 230 **inch**-pounds, not foot-pounds |
| Approximate method, back off the adjusting screw | 10 or 12 notches |

**Safety:** page 100 says to blow the dust out of the linings. Do not repeat that. The original linings contain asbestos. Keep the guide's existing caution to wet the dust and wipe it up, and say that this departs from the 1954 manual.

## Job 2: add five tutorials

One file each in `data/1954-ford/walkthroughs/`, in this order:

| File id | Job | Manual pages | PDF pages |
|---|---|---|---|
| `svc-exterior-dome-bulbs` | Parking, tail and stop, and dome light bulbs | 107 | 38 |
| `svc-coil-replace-v8` | Test and replace the ignition coil, V8 | 39 | 4 |
| `svc-stabilizer-bar` | Remove and refit the front stabilizer bar | 71 | 19 |
| `svc-upper-suspension-arm` | Remove and refit an upper suspension arm | 69-70 | 18-19 |
| `svc-lower-arm-coil-spring` | Remove and refit a lower arm and coil spring | 68-69 | 18 |

- The last two carry real danger. A compressed coil spring can kill. Put a caution on every step where the spring is loaded, and set difficulty to `involved`. Include the manual's instruction to check camber and caster afterward.
- The manual relies on Ford special tools such as T54P-3044-A. List them by number. Do not suggest a substitute.
- Follow the manual's order of steps. If a step is missing or unreadable, stop that tutorial at `draft` and tell me what is missing.

## Rules for every tutorial

- Every Ford-specific step and every number has a `source_ref` in this form: `Ford 7098-54 p.100 (scan PDF p.35)`.
- Every number lives in `specs` and steps point to it with `spec_refs`. Do not repeat numbers in step text.
- Every value you read from the scan is `unverified`. Never set `factory` or `verified`. I do that after checking the page.
- Steps with no `source_ref` show as general shop practice. Use that only for things like chocking the wheels.
- `part_ids` must be real ids from `data/1954-ford/parts/`. If a part is missing from the list, mention it in the text and report it. Do not add parts.
- New files are `"status": "draft"`. Set the corrected brake guide to `draft` too, until I have checked it.
- Write in your own plain words, as short commands. Do not copy Ford's illustrations or crop pictures out of the scan.
- No em dashes anywhere. No Claude or AI attribution in commits or the PR.

## Leave alone

- `src/three/`, `scripts/car/` and `public/models/`. Another task is changing the 3D model.
- `data/1954-ford/connections/` and anything about wiring. Wire colors and gauges are entered by hand only, even though some appear in this scan.
- The other four walkthroughs, unless you find an error. Report errors, do not fix them.

## Check your work

1. After finishing a file, open the page image again and compare every number and unit with it. Do this as a separate pass, not from memory.
2. `npm run lint`, `npm test` and `npm run build` all pass.
3. Run the app and open `#/service/<id>` for each of the six. Drafts are hidden from the list but open by direct link. Check that the part links and 3D links work.

## Hand back

Open one pull request into `main` titled "Correct front brake adjustment and add five tutorials". Mention PR 15 if your branch contains it. Do not merge. In the description give me:

- A table of every value you entered: file, value, unit, manual page, PDF page. I will check it against the book.
- Anything unreadable, missing, or sent to the 1952 manual.
- Parts the tutorials need that are not in the parts list.
- Which checks you ran and their results.

Stop there. Do not start more tutorials until I have reviewed these.

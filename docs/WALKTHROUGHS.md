# Service walkthroughs

Step by step guides for common jobs (tune-up, brake adjustment, oil change, charging system, cooling system), engine repairs (head gasket, timing chain, oil pan, distributor) and chassis and fuel work (front ball joints, wheel alignment, carburetor overhaul, fuel pump, power steering, power brake booster), shown at `#/services` and `#/service/<id>`. Each guide is for doing the job yourself and for teaching someone else.

## Where they live

`data/1954-ford/walkthroughs/<id>.json`, one file per walkthrough, file name equal to its `id` (ids start with `svc-`). Type: `Walkthrough` in `src/lib/types.ts`. The build checks them (`walkthroughErrors` in `scripts/data-checks.ts`).

## Rules

- **Every value is a spec with its own source.** Gaps, torques, capacities and temperatures go in `specs`, each with `source_ref` and `confidence`. Steps point at them with `spec_refs` (indexes into `specs`) instead of repeating numbers in the text.
- **Values read off the scan are `unverified`** until someone checks them against the page. Use `factory` only after that check, or for a value already on record as factory in the parts data.
- **Cite the manual by page.** Format: `Ford 7098-54 p.151 (scan PDF p.48)`. The page index is `research/sources/README.md`.
- **A step without `source_ref` shows as general shop practice.** That is fine for things like "chock the wheels"; anything Ford-specific needs a source.
- **Link parts.** `part_ids` on a step must be real part ids. The page then links each part, and its 3D view when the part has a `geometry_node`, and the part page lists the walkthroughs that use it.
- **Don't invent.** If a value is not in a source yet (oil grade, service intervals), say so in the text instead of guessing.
- No em dashes (the build fails on them).

## Adding one

1. Copy an existing file in `data/1954-ford/walkthroughs/` and rename it to the new id.
2. Fill in `specs` first from the source pages, then write the steps.
3. `npm run build` and `npm test`.

## In the app

- Steps can be ticked off; ticks are kept in the browser (localStorage) per walkthrough, so a job can be left half done.
- "One step at a time" shows a single step with Previous and Next, for working at the car or walking someone through it.
- Print gives a clean paper copy without the navigation.

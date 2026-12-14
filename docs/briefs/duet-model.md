# Duet brief: close the gaps, then finish the materials

Paste everything below the line into Claude Duet. Written 2026-12-13 and updated the same day, after pull request 20 added the first round of materials.

---

Work on my private GitHub repo `sschroederdev/3d-car-platform`. Do the work yourself in this task. Do not start a Claude Code or Cowork session for it.

**Goal:** make the 3D model of my 1954 Ford Crestline Victoria look like a freshly restored car. First close the visible gaps, then finish its materials. This is two pull requests, in that order. Pull request 20 already added the first round of materials and the lighting, so start from the latest `main`.

If you cannot open the repo or push a branch, stop and tell me which of the two failed.

## Start here

1. Read `CLAUDE.md`, `docs/ARCHITECTURE.md`, `public/models/README.md`, `scripts/gen-standin.ts`, `scripts/car/kit.ts`, and `Viewer.tsx`, `detail.ts`, `uv.ts` and `studio.ts` in `src/three/`.
2. Run `npm ci`, `npm run build` and `npm test` before changing anything, and tell me if any of them fails.
3. Run `npm run gen:standin` with no changes and confirm the car still looks the same.

How it works: shapes live in `scripts/car/`, in inches (+X forward, +Y up, +Z to the car's right). `npm run gen:standin` writes `public/models/car-standin.glb`, `src/three/models.json` and `docs/3D-MEASUREMENTS.md`. Never edit those three by hand. Many parts are solids in `scripts/car/solidcraft/`, and their `.glb` files are committed. You only need the SolidCraft command line tool if you change one of those solids. Use version 0.62 from https://github.com/tangency-labs/solidcraft/releases, check it against `SHA256SUMS.txt`, and set `SOLIDCRAFT_CLI` to its path.

## Pull request 1: close the gaps

Branch `duet/model-gaps` from `main`. Coordinates below are in meters in the finished model, right side. Every item is on both sides unless it says otherwise.

| # | What you see | Meshes | Where |
|---|---|---|---|
| 1 | A dark sliver pokes up through the hood | `body_hood_hinge_pads` through `standin_body_hood` | 1.317, 1.044, 0.646 |
| 2 | Looking in over the front tire, the rocker cover, head and intake manifold show | `standin_body_inner_fender` leaves an opening there | about 1.43, 0.75, 0.30 |
| 3 | From inside, a line of daylight under the side glass, from the door's rear edge along the quarter window | `standin_body_quarter_glass`, `standin_cabin_quarter_trim` and the window trim | about -0.45, 1.05, 0.86 |
| 4 | From inside, gold body paint shows between the door trim and the quarter trim | `standin_body_quarter_panel` | -0.45, 0.968, 0.865 |
| 5 | Gold also shows at the outer ends of the rear seat back | `standin_body_quarter_panel` | -1.377, 0.970, 0.854 |
| 6 | Gold shows at the bottom of the front door post, beside the kick panel | check `standin_body_door_opening` and `standin_cabin_kick_panel` | about 0.77, 0.49, 0.78 |
| 7 | The gap at the top front corner of the door is wider than the rest, and the seal and bright trim show through it | `standin_body_door`, `standin_body_front_fender`, `body_door_seals_hardtop` | 0.72, 1.00, 0.80 |
| 8 | A diagonal smear in the shading below the chrome wedge behind the door | `standin_body_quarter_panel` | about -0.70, 0.65, 0.91 |

This list is a start. I found it in one pass, so look for more:

- Render the car against a solid magenta background with the glass made opaque. Magenta inside the car's outline is a hole. Cover front, rear, both sides, above, below, each wheel opening, each panel seam, and the interior view in all directions.
- Look for parts poking through other parts, and outside paint showing in the cabin.
- A real car has gaps too: shut lines around doors, hood and trunk lid, the space behind the bumpers, and openings in the engine bay. Keep those, make them even, and do not seal them.

Fix the shapes that are wrong. Do not hide a hole with a patch panel that the real car does not have. If you are not sure the real car has an opening, leave it and list it for me. For item 2, the real inner fender's shape is not documented, so extend it plainly and keep it marked as estimated.

Add tests to `scripts/car/car.test.ts` for the items that can be measured, at least items 1 and 2. Keep every existing size: that test file checks Ford's published length, width and height.

Open the pull request with before and after pictures from the same camera for each item. Do not merge.

## Pull request 2: finish the materials

Branch `duet/model-materials` from `duet/model-gaps`.

**Already on `main` (pull request 20). Build on it, do not redo it:**

- Clear-coated paint, sharper chrome and glass, and a sheen on cloth and carpet (`FINISH` in `scripts/car/kit.ts`).
- Vinyl and carpet as their own finishes.
- Fine surface texture, generated when the page loads (`src/three/detail.ts`), on UVs also made at load (`src/three/uv.ts`). They are not stored in the model file, which saves about 5 MB.
- A generated photo studio for reflections (`src/three/studio.ts`), and neutral tone mapping that keeps the paint's hue.

The car now has 373 meshes, about 1.8 million triangles, 9 finishes, no images, and is 9.58 MB. Keep the generated studio and textures. You do not need an HDRI, and you do not need to put UVs in the file.

**What is left:**

1. **Split the finishes that still cover unlike things.** `detail.ts` picks the texture by finish name, so a wrong finish gives a part the wrong surface.

   | Finish now | What is wrongly grouped in it |
   |---|---|
   | `cloth` | The brake shoes, `fuel_filter`, and the window seals and felts (`body_cowl_lace`, `body_quarter_window_front_seals`, `body_quarter_window_anti_rattlers`) are drawn with the seat fabric's weave. The headliner, sun visors and package shelf also share the seat fabric. The door and quarter trim meshes include the painted metal above the fabric. |
   | `rubber` | Tires share it with the door and window seals, hoses, the floor mats and the `battery` case. |
   | `iron` | Bare castings (`brake_front_drum`, `standin_exhaust_manifold`) share it with the painted engine block and heads, the painted frame, and pressed sheet metal (`standin_body_floor`, `standin_body_inner_fender`, `standin_body_grille_opening`). |
   | `steel` | Aluminum parts, springs, the `generator`, `starter`, `coil` and `fuel_tank` all have the same metal surface. |
   | `paint` | The steering wheel, gauge faces, knobs, oil pan, firewall and both tail lamps (`tail_r`, `tail_l`) have the same wet clear coat as the outside of the body. |

   Aim for at least: outside paint, inside paint, painted chassis, bare cast iron, painted engine, sheet metal, bright steel, chrome, aluminum, glass, lamp lens, tire rubber, seal rubber, hard plastic, vinyl, seat cloth, carpet, headliner, felt and brake lining. Give each one texture that suits it, or none. If you cannot tell what a part was made of or whether it was painted, leave it as it is and list it for me.

2. **When one part needs two finishes, make a second mesh** named with a suffix, the way vinyl is done: `standin_cabin_front_seat` and `standin_cabin_front_seat__vinyl`. Keep the first mesh under its plain name. The right-hand twin puts `__rh` last: `standin_cabin_door_trim__vinyl__rh`. The viewer treats them all as one part because `baseNode` in `src/three/logic.ts` cuts the name at the first `__`.

3. **Fix the seat cushions.** In direct light the cream tops are so bright that the stitching and buttons almost vanish, though they show clearly on the seat backs. Fix it with the light, roughness or texture. Keep the colors: the cream is `VINYL` in `scripts/car/cabin.ts`, and my car's paint colors in `scripts/car/colors.ts` do not change.

4. **Check the paint from all six cameras.** Outside paint should read as `EXTERIOR` in `scripts/car/colors.ts`, not washed out and not more yellow. Add a very fine orange peel only if it helps.

Extend the tests in `scripts/car/car.test.ts` and `src/three/detail.test.ts` so a part cannot slip back to the wrong finish. There is already one for vinyl and the grille panel.

If a generated texture cannot look right, you may use an image that is CC0, from ambientCG or Poly Haven. Record its title, author, link and license in `public/models/README.md` and host it in the repo, since the site's security policy blocks other hosts.

**Do not invent detail.** No AI-generated images in this round. Where a real pattern matters and we have no photo, use a plain surface and add it to a list for me: seat fabric pattern, gauge faces, knob lettering, tire tread and brand. Never use pictures from the auction listing named in `public/models/README.md`.

**Do not add, sharpen or restyle Ford's name, crest or script.** `docs/decisions/0003-copyright.md` rules them out, yet the model already has some. Leave them as they are. I will decide.

**Must still work:** tapping a part, the red highlight, see-through, exploded, interior view, showing one system, and opening a part by link such as `#/3d?part=brake_front_drum`. The viewer changes `opacity`, `transparent`, `depthWrite` and `emissive` on a copy of each mesh's material, so any new material has to accept that. Node names are part ids: add suffixed ones, but do not rename or remove any. Never use `join()` or `flatten()` on the model.

**Size:** up to 500 MB in total is fine, but Cloudflare Pages refuses any single file over 25 MiB, and a test enforces that for the model. If the car grows past it, split it by system. Use KTX2 for large images. `public/sw.js` caches everything it fetches, so do not let it store the big texture files until I agree. `public/_headers` notes that images embedded in a GLB need `blob:` in `connect-src`. Separate image files avoid that.

This is for desktop. Do not spend time on phone layouts or phone performance.

Open a second pull request with before and after pictures from the same six cameras: front three-quarter, rear three-quarter, side, engine, underside and interior. Include total download size and frame rate before and after. Do not merge.

## Rules for both

- Leave `data/`, `src/pages/` and `src/components/` alone. Another task is changing them.
- Sizes you estimate stay in `scripts/car/` and stay labeled as estimates. Never copy them into `data/`.
- Do not use, trace or look for another 3D model of this car.
- `npm run lint`, `npm test` and `npm run build` pass before each pull request.
- No em dashes in docs or on screen. No Claude or AI attribution in commits or pull requests.

## Hand back

With each pull request, tell me what you fixed, what you left and why, any extra gaps you found, and which photos of my car would help most next.

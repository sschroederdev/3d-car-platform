# Duet brief: finish the 3D car's materials

Paste everything below the line into Claude Duet. Written 2026-12-13, updated 2026-12-14 after pull request 24 closed the gaps in the body.

---

Work on my private GitHub repo `sschroederdev/3d-car-platform`. Do the work yourself in this task. Do not start a Claude Code or Cowork session for it.

**Goal:** make the 3D model of my 1954 Ford Crestline Victoria look like a freshly restored car. The shapes are done for now. This job is the surfaces: each part should look like what it was made of. It is one pull request. Pull request 20 added the first round of materials and the lighting, and pull request 24 closed the gaps in the body, so start from the latest `main`.

If you cannot open the repo or push a branch, stop and tell me which one failed.

## Start here

1. Read `CLAUDE.md`, `docs/ARCHITECTURE.md`, `public/models/README.md`, `scripts/gen-standin.ts`, `scripts/car/kit.ts`, and `Viewer.tsx`, `detail.ts`, `uv.ts` and `studio.ts` in `src/three/`.
2. Run `npm ci`, `npm run build` and `npm test` before changing anything, and tell me if any of them fails.
3. Run `npm run gen:standin` with no changes and confirm the car still looks the same.

How it works: shapes live in `scripts/car/`, in inches (+X forward, +Y up, +Z to the car's right). `npm run gen:standin` writes `public/models/car-standin.glb`, `src/three/models.json` and `docs/3D-MEASUREMENTS.md`. Never edit those three by hand. Many parts are solids in `scripts/car/solidcraft/`, and their `.glb` files are committed. This job should not need to change them, so you do not need the SolidCraft tool.

## The job

Branch `duet/model-materials` from `main`.

**Already on `main` (pull request 20). Build on it, do not redo it:**

- Clear-coated paint, sharper chrome and glass, and a sheen on cloth and carpet (`FINISH` in `scripts/car/kit.ts`).
- Vinyl and carpet as their own finishes.
- Fine surface texture, generated when the page loads (`src/three/detail.ts`), on UVs also made at load (`src/three/uv.ts`). They are not stored in the model file, which saves about 5 MB.
- A generated photo studio for reflections (`src/three/studio.ts`), and neutral tone mapping that keeps the paint's hue.

The car now has 373 meshes, about 1.8 million triangles, 9 finishes, no images, and is 9.65 MB. Keep the generated studio and textures. You do not need an HDRI, and you do not need to put UVs in the file.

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

Do not change any shape, except to split one mesh into two finishes. If you see a gap or a wrong shape, list it for me.

Open one pull request with before and after pictures from the same six cameras: front three-quarter, rear three-quarter, side, engine, underside and interior. Include total download size and frame rate before and after. Do not merge.

## Rules

- Leave `data/`, `src/pages/` and `src/components/` alone.
- Sizes you estimate stay in `scripts/car/` and stay labeled as estimates. Never copy them into `data/`.
- Do not use, trace or look for another 3D model of this car.
- `npm run lint`, `npm test` and `npm run build` pass before you open the pull request. On Windows, one test in `scripts/glb-uris.test.ts` fails because it cannot create a symlink. That is not yours to fix.
- No em dashes in docs or on screen. No Claude or AI attribution in commits or pull requests.

## Hand back

With the pull request, tell me what you changed, what you left and why, any gaps or wrong shapes you noticed, and which photos of my car would help most next.

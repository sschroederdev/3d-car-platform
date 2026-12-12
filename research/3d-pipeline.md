# 3D pipeline: from stand-ins to a whole-car model (1954 Ford)

Researched 2026-12-05. Every fact cites a page that was fetched. Nothing is from model memory. "Not found" means the fetched pages did not say. Builds on `research/3d-models-dimensions-scanning.md` and the conventions in `public/models/README.md` (node names = part ids, `sys_<system_id>` groups, `__rh` suffix, `scripts/optimize-glb.ts`).

**Bottom line (updated 2026-12-11):** the Sketchfab Sunliner turned out to carry a commercial seller's watermark (section 1), so no legal whole-car shell is known. Original note: the CC BY Sketchfab Sunliner is the only legal whole-car shell, but it is a convertible of unconfirmed year with 18 materials and no textures, and its object split is unknown until downloaded. Free blueprints are ~385 px wide, too small to trace. No sourced passenger-car frame or component placement figures were found online. Placement has to come from the shop manual, a Motor/Mitchell frame book, or measuring the car.

## 1. CC BY "Ford Crestline Sunliner" (Sketchfab)

Source: model page https://sketchfab.com/3d-models/none-9a9dbc2ce1b7449d831d30ff3664a32c and API JSON https://api.sketchfab.com/v3/models/9a9dbc2ce1b7449d831d30ff3664a32c

| Field | Value |
|---|---|
| Title / author | "Ford Crestline Sunliner" by niev (display name Nieve5677) |
| License | CC BY 4.0. API text: "Author must be credited. Commercial use is allowed." |
| Size | 870,345 faces, 495,970 vertices |
| Materials / textures | 18 materials, 0 textures, 0 animations |
| Downloadable | true |
| Description / tags | empty / none. Category Cars & Vehicles |
| Published | 2025-04-08 |
| Object/node count | **Not exposed** by the page or API. Must be checked after download (or in the viewer's Model Inspector by hand) |

**Body style caveat:** a Sunliner is the convertible. Roof, windshield frame and rear deck will not match a sedan or Victoria.

### Checked after download (2026-12-11): do not use

Stefan downloaded the GLB (`ford_crestline_sunliner.glb`, 28 MB). Inspected with gltf-transform and rendered locally:

- **Likely a re-upload of a commercial model.** The front license plate reads "HUMSTER3D". The node holding every mesh is named `Ford_Crestline_(76B)_Sunliner_1954.obj.cleaner.materialmerger.gles`. A search on hum3d.com (redirects to 3dmodels.org, "© 2006 - 2026 3DModels LTD") lists a paid "Ford Crestline Sunliner 1954" 3D model and blueprints (https://hum3d.com/?s=ford+crestline). The product page itself sat behind a bot check and was not read, so its license terms are unknown. The Sketchfab uploader's CC BY grant cannot be relied on: **not imported, not committed, not published.**
- Body: 76B Sunliner convertible with the soft top up. Hiding the top mesh leaves an open cockpit, so it is not a Skyliner or a hardtop.
- Year cues: center bullet in a full-width grille opening with lamps at the bar ends, which fits 1954 in the table below.
- Structure: 68 meshes named `Object_2` to `Object_69`, one material each, 18 materials, no textures, about 870k triangles. Units are centimeters, Z up, front toward -Y. Bounds 186.5 x 508.5 x 153.4 cm. Wheel centers 294 cm apart (115.7 in), close to the 115.5 in used here. Meshes are grouped by material (all chrome trim in one mesh, all paint in two), not by part, so splitting into parts would still be manual.

### Download requirements
- Programmatic: `GET https://api.sketchfab.com/v3/models/{UID}/download` with `Authorization: Bearer`, OAuth 2.0 user token. "Downloading a model requires the user to be authenticated with a Sketchfab account." Response has `gltf` (ZIP: `scene.gltf`, `scene.bin`, `textures/`) and `usdz` links, each with `"expires": 300`; do not cache the URL. (https://sketchfab.com/developers/download-api/downloading-models)
- Integration rules apply to apps that let end users download; downloads without end-user login need contact with Sketchfab. (https://sketchfab.com/developers/download-api/guidelines) For this project a one-time manual download by Stefan from the model page is the simple path (needs a free Sketchfab account; the account requirement is from the API pages, the web-UI flow itself was not fetched).
- Formats: Sketchfab converts downloadable models to glTF and USDZ "when possible" and generates GLB at original, 4k and 1k texture sizes (only when needed). Unsupported glTF features (lights, bump, clear coat, displacement) are dropped. (https://help.sketchfab.com/en/articles/16152669-gltf-glb-and-usdz) Whether the original upload file is offered was not stated. With 0 textures, the GLB variants should be identical (inference).

### Attribution
- Sketchfab example: "This work is based on Model 2 by Sketchfab licensed under CC BY 4.0." Credit goes alongside where the work is published, with text and links. (https://help.sketchfab.com/en/articles/16152215-crediting-users-for-3d-model-downloads)
- API guidelines: show license and author; "Typically, this includes the creator's username and a link to the Sketchfab model"; attribution "must follow the asset everywhere it is used". (https://sketchfab.com/developers/download-api/guidelines)
- Proposed line for the viewer and `public/models/README.md`: "This work is based on [Ford Crestline Sunliner](https://sketchfab.com/3d-models/none-9a9dbc2ce1b7449d831d30ff3664a32c) by [niev](https://sketchfab.com/niev) licensed under [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/). Modified: split into parts, renamed nodes, decimated." (Author profile URL is inferred from the username, not fetched.)

### Splitting into named parts
- Blender Separate offers Selection, By Material, By Loose Parts ("one object for each disconnected fragment"). (https://www.blender.org/manual/en/modeling/meshes/editing/mesh/separate.html)
- With 18 materials, By Material gives at most 18 groups (paint, chrome, glass, rubber, etc.), not parts. By Loose Parts will likely give many fragments that need manual grouping (inference; the actual mesh topology is unknown until download).
- Expect the body shell only. Whether it has engine, chassis or interior detail is not stated anywhere.

### Identifying the model year
| Year | Grille cue | Source |
|---|---|---|
| 1952 | Center bullet with chrome ring; parking lamps outside the grille opening at the ends of the slotted bar; three spinners | https://macsmotorcitygarage.com/mcg-car-spotters-guide-to-the-1952-to-1954-ford/ , https://en.wikipedia.org/wiki/1952_Ford , https://carstylecritic.blogspot.com/2014/09/spinners-upon-spinners-early-1950s-ford.html |
| 1953 | Full-width bar and opening, one central bullet with four black stripes each side; small rectangular parking lamps in the lower outboard corners; extra bright trim on rear quarters (Customline/Crestline) | same |
| 1954 | Center bullet "vaguely similar to the 1952 design" in a full-width opening; parking lamps at each end of the grille bar; three spinners; redesigned side trim | same (MCG, carstylecritic) |

Practical test: one spinner = 1953. Three spinners with lamps outside the opening = 1952; inside a full-width opening at the bar ends = 1954. Taillight differences are only claimed in a reader comment (unverified).

## 2. Blueprints

| Source | Resolution | Format | License | Vector |
|---|---|---|---|---|
| getoutlines 4687, 1954 Crestline Victoria (https://getoutlines.com/blueprints/4687/1954-ford-crestline-victoria-hardtop-coupe-blueprints) | 384 x 132 px | GIF | "Creative Commons" linking CC BY 4.0 | By request, no price listed |
| getoutlines 4688, 1954 Customline Club Coupe (https://getoutlines.com/blueprints/4688/1954-ford-customline-club-coupe-blueprints) | 386 x 134 | GIF | same | By request; other Ford vectors $24 or $33 |
| the-blueprints.com 11016, same Customline (https://the-blueprints.com/blueprints/cars/ford/11016/view/ford_customline_club_coupe_1954) | 386 x 134 | GIF | Terms not on page | None on page |

- Views: front, top, rear, side. No scale or wheelbase stated.
- getoutlines license page mentions login for higher-resolution raster and per-count commercial vector tiers, no use terms spelled out (https://getoutlines.com/car-blueprints/license). Terms of Service (2015, Russian law) do not cover blueprint licensing (https://getoutlines.com/terms-of-service). Vector requests: quote first, 3-7 business days after payment, license not stated (https://getoutlines.com/requests).
- **Assessment:** at ~385 px for four views, the side view is roughly 100-200 px long. Fine for proportion checks, useless for tracing panels. Same image on both sites (likely the same owner; not confirmed).

### Blender blueprint workflow
- the-blueprints tutorial: crop each view into its own image, split the viewport into Top/Side/Front/Perspective, add each as a background image, adjust size and offset so views correspond, then scale using a reference box matched to the side and top views. (https://the-blueprints.com/tutorials/blender) That page uses the old background-image panel.
- Current Blender uses Image empties: Depth (Default/Front/Back), Side, Show in Orthographic/Perspective (turn off Perspective), Only Axis Aligned, Opacity. (https://docs.blender.org/manual/en/4.3/modeling/empties.html)
- Scale from wheelbase: place the side view so front and rear wheel centers sit 115.5 in (2.934 m) apart, matching `car-standin.glb`. Wheelbase conflict (115 vs 115.5) still open; 0.5 in is 0.4 %, below what a 385 px image resolves.

## 3. Component placement (sourced)

Little found. What exists:

| Item | Value | Source | Caveat |
|---|---|---|---|
| Frame | 1953 introduced "a k-bar frame with five cross-members" and 2 in wider tread | https://en.wikipedia.org/wiki/1952_Ford | 1954 not stated |
| Fuel tank (BA-9002 repro) | Spec note 30 L x 23 W x 7-1/2 in deep; table says 12/33/24 (no units); 17 vs 17.5 gal | https://cgfordparts.com/reproduction-gas-tank-52-54-pass-except-wagon-delivery-ba-9002.html | Mounting location not stated |
| Fuel sender access | Access panel "right in the middle of the trunk floor board held down by one phillips screw" on three '54s | https://mail.jalopyjournal.com/forum/threads/fuel-sender-tank-access-54.895933 | Forum; implies tank under trunk floor (inference) |
| Core support to front axle 25.12 in; axle to firewall 13.25 in | | https://www.ford-trucks.com/forums/1361405-help-with-1954-measurement.html | **Truck** (1953 Body Builders' Layout Book). Do not use for cars |
| Frame dimension books | Mitchell and Motor collision manuals; used copies on eBay | https://www.ford-trucks.com/forums/409276-frame-dimension-book-collision-repair-dimension.html | No 1949-54 Ford car chart seen online |
| 1954 Ford specifications doc | Has a "1954 Ford Frames" section, contents not visible | https://www.automotivetimelines.com/literature/manuals/ford/1954-ford-specifications.php | Paid membership |
| NOS frame dimension guides ($7.95-9.95) | No 1949-54 Ford car on page 1 of the store | https://www.ebay.com/str/froggysframedimensions | Other pages unchecked |

Not found: frame width, rail spacing, engine setback, radiator position, axle centerline heights for 1952-54 cars. These stay "3D placement approximate" until Stefan measures the car or a frame chart is bought.

## 4. Tooling

### Blender headless
- `blender -b -P script.py -- <args>`: `-b` headless, `-P` runs the script, args after `--` go to the script. Import, modify, then `bpy.ops.export_scene.gltf`. (https://github.khronos.org/glTF-Tutorials/BlenderGltfConverter/)
- One-liner: `blender -b input.blend --python-expr "import bpy; bpy.ops.export_scene.gltf(filepath='output.glb')"` (https://til.jakelazaroff.com/blender/export-a-blender-file-to-glb-from-the-command-line)
- glTF exporter: "Custom Properties" exports to glTF `extras`; include filters Selected / Visible / Renderable / Active Collection; Draco; Apply Modifiers; "GPU Instances" uses EXT_mesh_gpu_instancing (instances must share mesh data, be childless, share a parent). (https://www.blender.org/manual/en/addons/import_export/scene_gltf2.html) Use custom property `part_id` on each object as a backup to the node name.
- docs.blender.org manual pages for 4.5/5.1 refused automated fetch (robots); the blender.org mirror above was used.

### gltf-transform
- CLI has `optimize`, `simplify`, `meshopt`, `draco`, `uastc`, `etc1s` (KTX2), `instance`, `prune`, `dedup`, `join`, `flatten`. (https://gltf-transform.dev/cli)
- `join` and `flatten` merge meshes and collapse the graph, which would destroy per-part node names. A user ran `optimize ... --flatten false --join false --palette false`. (https://www.github.com/donmccurdy/glTF-Transform/discussions/1296) Keep using the existing `scripts/optimize-glb.ts` (dedup, weld, simplify, meshopt), which does not join or flatten. Add `instance()` for bolts/lamps if repeated meshes appear.
- KTX2 matters only for scans with textures; the Sketchfab model has none.

### three.js / R3F
- drei `useGLTF` returns `nodes` (name to Object3D) and `materials`; meshopt on by default; Draco decoders loaded only for compressed models; KTX2 via `extendLoader` + `KTX2Loader.detectSupport`. (https://drei.docs.pmnd.rs/loaders/gltf-use-gltf)
- `BatchedMesh`: many geometries, one draw call; per-instance `setVisibleAt`, `setColorAt`, `setMatrixAt`, per-object frustum culling. (https://threejs.org/docs/pages/BatchedMesh.html) Raycast support not stated on the page. Only worth it if draw calls become the bottleneck (hundreds of parts); a plain node tree with per-mesh picking is simpler and is what the viewer already does.
- Explode: per submesh, offset along the vector from model center to the part's center times a scale; don't recompute the center during the animation. (https://discourse.threejs.org/t/model-explosion/20787.md) With the `sys_<system>` groups, explode by group first, then by part.

### Splats vs meshes for scans
- KIRI Engine exports photo scans as OBJ, FBX, STL, GLB, GLTF, USDZ, PLY, XYZ; 3DGS natively as PLY; 3DGS-to-mesh as OBJ/FBX/GLB/GLTF/USDZ/PLY/XYZ. Free vs Pro split not on that page. (https://www.kiriengine.app/features/export-formats)
- Spark (World Labs): three.js Gaussian splat renderer, MIT, v2.4.0, examples on three 0.180; formats PLY (incl. compressed), SPZ, SPLAT, KSPLAT, SOG; composites with meshes. (https://sparkjs.dev/ , https://raw.githubusercontent.com/sparkjsdev/spark/main/README.md) Spark 2.0 (2026-04-14) adds continuous LoD, streaming `.RAD` format, 500K-2.5M splat budgets, WebGL2. (https://www.worldlabs.ai/blog/spark-2.0) React-three-fiber integration and splat picking not documented on fetched pages.
- **Recommendation:** meshes (GLB) for parts, because the app needs per-part picking, explode and `geometry_node` mapping. Splats only as an optional non-interactive "real car" backdrop.

## 5. Precedents

| Project | Structure | Source |
|---|---|---|
| Roadster Atlas (NB Miata) by Ryan Montgomery | 699 parts "from body panels to bolts"; body-off and exploded views; engine breaks into components; suspension geometry animation; built from Mazda published specs, media, owners who disassembled cars; no account; part numbers not mentioned; stack not named | https://www.thedrive.com/news/someone-spent-months-making-a-3d-miata-model-you-can-take-apart-for-free.md (site https://www.roadsterrepublic.com/atlas could not be fetched: permission request unanswered) |
| ExplodeView | STEP to `parts/` (one STL per solid) + `manifest.json` (centers, bounds) + `assemblies.json` (grouping by index range, name, color, material) + `config.json`; three.js r170; license inconsistent (BSL-1.1 badge vs MIT text) | https://cdn.jsdelivr.net/npm/explodeview@1.0.24/README.md |
| GitPart 3D Clickable Car | Hover/click part on a 3D vehicle opens OEM parts data for that year/make/model; 1,000+ models; mapping not described | https://journalofcyberpolicy.com/?p=321010 |
| PC Anatomy | Open source three.js; internals not described in the post | https://discourse.threejs.org/t/pc-anatomy-interactive-3d-pc-hardware-explorer-built-with-three-js/94612.md |

Common pattern: part = mesh, assembly = group, metadata (center, bounds, grouping) in a side file. CRP already has this: part JSON is the side file, `sys_*` groups are assemblies.

## Recommended pipeline

**Now, no new inputs**
1. Keep `car-standin.glb` as the layout skeleton (meters, +X forward, origin mid-wheelbase). Move the fuel tank stand-in under the trunk floor, centered (forum evidence), sized 30 x 23 x 7.5 in (C&G note).
2. Add a Blender headless script (`blender -b -P`) that imports a GLB, applies a name map (Blender object name to part id), sets a `part_id` custom property, groups into `sys_*` collections, and exports GLB with custom properties on. Then run `scripts/optimize-glb.ts` (no join/flatten).
3. Add an explode control per `sys_*` group using the center-vector method. Skip BatchedMesh and splats until needed.
4. Add an attribution panel in the viewer that reads credits from `public/models/README.md` entries.

**Needs Stefan**
5. Download the Sketchfab GLB (free account, manual). Check spinner count and parking lamp position to confirm the year. Count objects in Blender. If it is one or a few meshes, separate by material, then by loose parts, and keep only body panels, glass, bumpers, grille, lamps, trim. Scale so wheel centers are 115.5 in apart and align to the stand-in axes. Add the CC BY credit before commit.
6. Decide the body style issue: the Sunliner is a convertible. For a non-convertible car either accept it as a stand-in or rebuild the roof from photos of his car.
7. Buy or borrow frame data: the 1954 shop manual or a Motor/Mitchell frame dimension chart covering 1952-54 Ford cars, or tape-measure the car (frame rail spacing, engine and radiator positions, axle centerlines, tank position). Replace "3D placement approximate" one part at a time.
8. Scan parts with KIRI Engine (free GLB export), mesh mode not splats. Name each node by part id, run the optimizer, place it in the skeleton, credit the scanner.
9. Optional: a $24-33 getoutlines vector request only after its license is confirmed in writing to allow publishing derived models.

## Open / unverified
- Sketchfab model object count, internal detail and year: unknown until downloaded.
- Exact Sketchfab web download dialog flow (only API docs fetched).
- getoutlines/the-blueprints license for derived 3D models.
- All passenger-car frame and component placement dimensions.
- Blocked: docs.blender.org manual pages (robots), roadsterrepublic.com/atlas (permission request unanswered).

## 6. Model sources checked again (2026-12-11, night)

Wanted: a 1954 Crestline Victoria hardtop (60B) with cabin and 239 Y-block, under a license that allows a public website whose GLB files visitors can download.

**Nothing found meets that.** No source lists a 1954 Victoria hardtop at all.

| Source | What it is | License | Result |
|---|---|---|---|
| The local Sunliner file (section 1) | Convertible. Opened and rendered: the cabin is one gray shape with seats, wheel and a blank dash, with no gauges, radio or pedals. No engine or chassis | CC BY as stated, not trusted | Does not cover the interior or engine even if the license were sound |
| https://www.renderhub.com/bug-irl/ford-crestline-sunliner-1954 | Convertible with interior, $89, no engine mentioned, no GLB | "Editorial Use Only Restriction" | No |
| https://sketchfab.com/3d-models/none-ca707e0914e044a69eb8c613c76f45c1 | Low poly convertible, 18k faces | Editorial (Sketchfab API) | No |
| https://3dmodels.org/3d-models/ford-crestline-sunliner-1954/ | Convertible. A search summary gives about 438k polygons and $50 to $600 by format | Not read: the site shows a bot check | Unknown, wrong body |
| https://www.turbosquid.com/3d-models/old-rusty-ford-yblock-v8-engine-scan-3d-model-1994163 | Y-block scan, one rusty piece. Also on Sketchfab, not downloadable | Page refused. A search summary says Ford limits it to editorial, non-commercial use | No, unless the license page says otherwise |
| https://cults3d.com/en/3d-model/game/1-24-scale-ford-y-block-v8-motor | 1/24 Y-block print kit | Private use (search summary) | No |
| https://sketchfab.com/3d-models/none-ff3bf2e2a795461b84a16a691395e017 | 1955 Crown Victoria, same uploader as the Sunliner | CC BY as stated | No: wrong car, same doubt about origin |

Sketchfab's search API was queried for "1954 ford", "ford crestline", "ford victoria 1954", "ford 1953", "1952 ford", "ford y-block", "y block v8", "ford 292" and "1955 ford engine".

Commission prices: not confirmed. Fiverr and 3DModels.org refused the pages.

Phone scanning: KIRI Engine's free plan takes up to 150 photos per scan and exports GLB (https://www.kiriengine.app/pricing). Its own blog says photo scanning does badly on shiny, reflective or transparent objects (https://www.kiriengine.app/blog/featureless-object-scan), which covers paint, chrome and glass.

Fuel tank shape: the BA-9002 reproduction is two stamped halves joined by a flat flange, with a round sender opening on top and a straight filler neck rising from one edge (photo at https://carpenterv12.store.commercebuild.com/cars/fuel-system/gas-tank/ba-9002-os-gas-tank-1952-54-ford-pas). The same page gives 28-1/2 x 23 in with the flange and 26-1/2 x 21 in without. C&G's 30 x 23 x 7-1/2 in does not match it exactly.

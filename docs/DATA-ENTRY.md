# Data entry

How to get parts, connections and 3D scans into `data/1954-ford/` and `public/models/`.

## 1. Parts from the parts book

1. Copy `templates/parts.csv`, open it in a spreadsheet, delete the two `PLACEHOLDER` example rows.
2. One row per part. Use one CSV per system (electrical, brakes, fuel...).
3. Save as CSV (UTF-8) and import:

   ```
   npm run import -- parts my-electrical-parts.csv electrical
   npm run validate
   ```

| Column | Required | Notes |
|---|---|---|
| `id` | yes | Short snake_case, unique across the vehicle, e.g. `horn_relay`. No spaces, `:` or `;`. Default 3D node name; see `geometry_node`. |
| `name` | yes | As the parts book names it. |
| `system_id` | no | Leave blank to use the system on the command line. If filled, it must match. |
| `type` | no | For electrical, one of the types in `src/lib/types.ts` (`switch`, `lamp`, `gauge`...). |
| `ford_numbers` | no | Full numbers as printed, separated by `;`, e.g. `B4A-13800-A;8A-13800`. |
| `basic_number` | no | The Ford basic number (middle group), e.g. `13800`. |
| `location` | no | Where it sits on the car. |
| `pins` | no | Terminal names separated by `;`, e.g. `bat;ign;st`. Required if any connection attaches to a pin. |
| `notes` | no | Free text. Quote the cell if it has commas or line breaks (spreadsheets do this for you). |
| `geometry_node` | no | Node name in the GLB. Normally the same as `id`. |
| `source_ref` | yes | Where you read it, e.g. `1949-59 Parts Book p.123`. Shop manual: `1954 Shop Manual p.45`. |
| `confidence` | yes | See below. |

## 2. Connections from the shop manual

Same flow with `templates/connections.csv`:

```
npm run import -- connections my-electrical-wires.csv electrical
npm run validate
```

| Column | Required | Notes |
|---|---|---|
| `id` | yes | Unique, e.g. `w17`. |
| `kind` | yes | `wire`, `brake_line`, `fuel_line`, `hose`, `cable` or `linkage`. |
| `from`, `to` | yes | `partId:pin`, or `partId` if the part has no pins. |
| `group_id` | no | Circuit id from `groups.json`, e.g. `charging`. |
| `base_color`, `tracer_color` | wire only | Two-letter codes: `BK WH GY PK RD OG YE GN BU VT BN TN NC`. |
| `gauge` | wire only | AWG number, e.g. `14`. |
| `source_ref`, `confidence` | yes | As for parts. |

Never fill a color, gauge or terminal you cannot read on the page. Leave it blank.

## 3. Confidence

| Value | Use when |
|---|---|
| `factory` | Stated by Ford: printed in a Ford publication (parts book, shop manual, factory wiring diagram) or typed by Ford into the 1954 AMA specification sheet. `source_ref` names the document and page. Vendor details on such a record stay in `notes`, named as the vendor's. |
| `verified` | You checked it on a real car (metered, traced, measured). `source_ref` like `owner:stefan 2026-12-05`. |
| `unverified` | Anything else: reproduction catalogs, forums, a guess you want to keep. Never use `factory` for these. |

If the book and the car disagree, enter what the book says as `factory` and put the difference in `notes`.

`npm run checklist` rebuilds [VERIFY-CHECKLIST.md](VERIFY-CHECKLIST.md): every `unverified` value, grouped by the source page it was read from, to print and check against the scans. Run it after changing data.

## 4. How the importer behaves

- Rows are merged into `data/1954-ford/<parts|connections>/<system>.json` by `id`: existing ids are replaced by the CSV row, new ids are added, nothing is deleted. To remove a record, edit the JSON by hand.
- An updated record takes the CSV row as a whole, so a blank cell clears that field.
- Any error (missing column, bad value, duplicate id) prints the spreadsheet row number and writes nothing. Fix and rerun.
- The importer checks each row on its own. `npm run validate` then checks that parts, pins and groups referenced by connections exist and that the SVG matches.
- There is no wiring diagram yet. From the first wire on, every electrical part and wire needs a matching `data-id` in `public/diagrams/1954-ford.svg`, or validation fails.
- A `PLACEHOLDER` source fails validation.

## 5. Scanning parts with KIRI Engine

KIRI Engine free tier is the default (research/3d-models-dimensions-scanning.md): unlimited scans, GLB export, up to 150 photos or 2 GB per scan.

1. Clean the part, put it on a matte, plain surface with even, diffuse light. Avoid shiny chrome or cover it with scanning spray or dry shampoo.
2. In KIRI, use photo scan. Take 70 to 150 photos in two or three rings (low, middle, high), overlapping each shot by about two thirds. Flip the part and repeat if you need the underside.
3. Process, crop the turntable or floor, export **GLB**.
4. Open the GLB in Blender: scale to real size (measure one dimension with calipers), set the origin, and rename the mesh's node to the part `id` exactly (e.g. `generator`). One node per part. Export GLB.
5. Optimize into `public/models/`:

   ```
   npm run optimize:glb -- scans/generator.glb 0.5
   ```

   The second argument is the fraction of vertices to keep (default 0.5). Lower it until the part looks wrong, then step back. The script prints the size before and after.
6. Set `geometry_node` on the part to the node name and import as above.

Store the raw scans in `scans/` (git-ignored), not in the repo.

## 6. Tracing the wiring diagram

1. Scan an original Ford-printed sheet at 600 dpi into `scans/` (git-ignored; upload to R2).
2. Enter the electrical parts, then the wires, with sections 1 and 2, citing page numbers in `source_ref`.
3. Trace in Inkscape into a new `public/diagrams/1954-ford.svg`. Every wire `<path>` and electrical part `<g>` gets a `data-id` equal to its JSON id (Object Properties).
4. `npm run validate`.
5. Cross-check crop by crop: give a model one cropped region plus the JSON rows for that region and ask only for disagreements. Never let a model build the netlist.
6. Meter 3 to 5 circuits on the real car and mark those wires `verified`.

## 7. Car models

### The exact car, on your computer only

The downloaded "Ford Crestline Sunliner" GLB shows a HUMSTER3D plate, so it is probably a re-upload of a paid model and its CC BY claim can't be trusted. Never commit it, convert it into `public/`, or publish it. It can still be viewed locally:

1. `npm run local:car -- <path to the .glb>` writes `local-models/crestline.glb`. The folder is gitignored.
2. Start or restart `npm run dev`. The 3D page now shows the exact car, with the simple stand-in parts inside it.
3. To go back to the stand-in car, delete the file and restart.

`npm run build` never includes the file or a link to it (`vite.config.ts`). The script only knows this one model: it stops on a material name it does not recognize.

### Importing a model that can be published

Only for a model whose license you trust.

1. Put the download in its own empty folder under `scans/`.
2. In Blender if needed: rename objects to part ids, scale to meters, align to the stand-in axes (+X forward, +Y up, origin on the ground at mid-wheelbase), apply all transforms, export glTF or GLB. Zoom and the exploded view assume baked transforms.
3. `npm run import:model -- scans/<folder>/scene.gltf --title "..." --author "..." --author-url <url> --source <url> --license CC-BY-4.0 --ratio 0.5`

   Licenses accepted: `CC-BY-4.0`, `CC-BY-SA-4.0`, `CC0-1.0`. A `.gltf` may only reference files inside its own folder; anything else (`..`, absolute paths, URLs, symlinks out) is refused. The script writes the GLB to `public/models/`, adds the model with its credit to `src/three/models.json` and `public/models/README.md`, and prints the mesh node names.
4. Fix warnings: a node with no name or with several materials cannot be picked by name. Rename it or split it in Blender. To re-import, delete the `models.json` entry, the README section and the GLB first.
5. Map nodes to parts. If a node name equals the part `id`, nothing to do. Otherwise set `geometry_node` on the part to the node name (CSV column, then `npm run import -- parts ...`, or edit the JSON). Use the bare name for a pair; `__rh` marks the right-hand twin. `npm test` fails if any `geometry_node` is missing from every model in `models.json`.
6. Add the modifications you made in Blender to the README entry, then `npm run validate && npm test` and commit.

## 8. Editing a model in the browser

`#/edit` (Editor in the top bar) is a small Blender-style editor inside the app. It opens a GLB from your disk, edits it in the page, and saves a copy with Export GLB. Nothing is uploaded.

- **Open:** Open GLB, or drop a file on the view. On `npm run dev` it starts with `local-models/crestline.glb` if you made one (section 7), else the stand-in car.
- **Select:** click a piece in the view or a row under Scene. Select parent climbs the tree.
- **Move, rotate, scale:** drag the gizmo. Keys as in Blender: G move, R rotate, S scale, H hide, X or Delete remove, Escape deselect.
- **Split loose parts:** breaks one mesh into one mesh per connected piece (`name_1`, `name_2`..., largest first). Use it to pull a door handle or a lamp ring out of a merged trim mesh.
- **Add roof:** copies the stand-in hardtop roof (`standin_body_roof`, shaped by eye like the rest of the stand-in) into the open file under `sys_body`. On the converted Sunliner, delete `standin_body_soft_top`, add the roof, then move and scale it to fit. It lands roughly in place because both files use the app axes in meters; a raw download in other units needs scaling first.
- **Link to a part:** pick the part under Part, or use Link selected in the Parts graph. The node is renamed to the part id (or its `geometry_node`; `__rh`, then `__3`... if taken) and moved under `sys_<system>`, which is what the 3D viewer's names, highlight and exploded view read.
- **Parts graph:** the car as system, then assembly (Ford basic-number group), then part, with each part's Ford number and the nodes linked to it. The counts show how much of the data has geometry.
- **Export GLB:** downloads `<file>-edited.glb`, uncompressed. For a model you may publish, run it through `npm run import:model` (section 7). An edited copy of the downloaded Sunliner is still that model: keep it in `local-models/` (save it as `local-models/crestline.glb` to see it on the 3D page) and never commit it.

There is no undo yet. Reopen the file to start over, and export before a risky step.

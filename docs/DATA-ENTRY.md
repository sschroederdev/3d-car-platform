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
| `factory` | Printed in a Ford publication (parts book, shop manual, factory wiring diagram). `source_ref` names the book and page. |
| `verified` | You checked it on a real car (metered, traced, measured). `source_ref` like `owner:stefan 2026-12-05`. |
| `unverified` | Anything else: reproduction catalogs, forums, a guess you want to keep. Never use `factory` for these. |

If the book and the car disagree, enter what the book says as `factory` and put the difference in `notes`.

## 4. How the importer behaves

- Rows are merged into `data/1954-ford/<parts|connections>/<system>.json` by `id`: existing ids are replaced by the CSV row, new ids are added, nothing is deleted. To remove a record, edit the JSON by hand.
- An updated record takes the CSV row as a whole, so a blank cell clears that field.
- Any error (missing column, bad value, duplicate id) prints the spreadsheet row number and writes nothing. Fix and rerun.
- The importer checks each row on its own. `npm run validate` then checks that parts, pins and groups referenced by connections exist and that the SVG matches.
- New electrical parts and wires also need a matching `data-id` in `public/diagrams/1954-ford.svg`, or validation fails.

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
3. Trace in Inkscape into `public/diagrams/1954-ford.svg`. Every wire `<path>` and electrical part `<g>` gets a `data-id` equal to its JSON id (Object Properties).
4. `npm run validate`.
5. Cross-check crop by crop: give a model one cropped region plus the JSON rows for that region and ask only for disagreements. Never let a model build the netlist.
6. Meter 3 to 5 circuits on the real car and mark those wires `verified`.

## 7. Importing the Sketchfab Crestline

The CC BY 4.0 "Ford Crestline Sunliner" by niev is the only legal whole-car shell found (research/3d-pipeline.md, section 1). It is a convertible of unconfirmed year.

1. Download glTF from https://sketchfab.com/3d-models/none-9a9dbc2ce1b7449d831d30ff3664a32c (free Sketchfab account). Unzip into its own empty folder under `scans/`, e.g. `scans/crestline/` (`scene.gltf`, `scene.bin`, maybe `textures/`).
2. Check the year from the grille (research/3d-pipeline.md, "Identifying the model year"):
   - **1953:** one central bullet in a full-width bar with four black stripes each side; small rectangular parking lamps in the lower outboard corners.
   - **1954:** center bullet in a full-width opening, three spinners, parking lamps at each end of the grille bar.
   - One spinner means 1953. Three spinners with the lamps outside the opening means 1952. Note the result in the README entry.
3. Optional, in Blender: separate by material, then by loose parts; rename the objects you care about to part ids (`grille`, `bumper_front`...); scale so the wheel centers are 115.5 in apart, align to the stand-in axes (+X forward, +Y up, origin mid-wheelbase), apply all transforms, export glTF or GLB. The viewer's zoom and exploded view assume baked transforms.
4. Import:

   ```
   npm run import:model -- scans/crestline/scene.gltf --title "Ford Crestline Sunliner" --author niev \
     --author-url https://sketchfab.com/niev --source https://sketchfab.com/3d-models/none-9a9dbc2ce1b7449d831d30ff3664a32c \
     --license CC-BY-4.0 --ratio 0.5
   ```

   Check the author URL on the model page first (it is inferred, research/3d-pipeline.md). Licenses accepted: `CC-BY-4.0`, `CC-BY-SA-4.0`, `CC0-1.0`. A `.gltf` may only reference files inside its own folder; anything else (`..`, absolute paths, URLs, symlinks out) is refused. The script writes `public/models/ford-crestline-sunliner.glb`, adds the model with its credit to `src/three/models.json` and `public/models/README.md`, and prints the mesh node names. The viewer shows the credit under the canvas.
5. Fix warnings: a node with no name or with several materials cannot be picked by name. Rename it or split it in Blender and re-import. To re-import, delete the `models.json` entry, the README section and the GLB first.
6. Map nodes to parts. For each printed node that is a part:
   - If the node name equals the part `id`, nothing to do.
   - Otherwise set `geometry_node` on the part to the node name (CSV column, then `npm run import -- parts ...`, or edit the JSON). Use the bare name for a pair; `__rh` marks the right-hand twin.
   - `npm test` fails if any `geometry_node` is missing from every model in `models.json`.
7. Add the modifications you made in Blender to the README entry, then `npm run validate && npm test` and commit.

# 3D models

## Attribution format
Every model not made in this repo needs an entry here before it is committed, in this form:

- **Title:** as published
- **Author:** name or handle
- **Source:** URL
- **License:** e.g. CC BY 4.0, with a link
- **Modifications:** what was changed (e.g. "optimized with scripts/optimize-glb.ts, nodes renamed to part ids")

Only use licenses that allow redistribution. Own scans are credited to the person who scanned the part.

## car-standin.glb

The whole car in meters: a 1954 Crestline Victoria hardtop with the 239 V8 and a cabin. Built by `npm run gen:standin` from the shapes in `scripts/car/`, one module per system, and compressed by `scripts/optimize-glb.ts`. The big engine castings, water pump, radiator tanks, generator, distributor, starter, oil pump, gas tank, front suspension arms, body panels and inner sheet metal, outside trim and lamps, steering wheel and column, cabin gauges, switches and hardware, wheels, tires, wheel covers, frame, rear axle and springs, transmission, drive shaft, brakes, steering box and linkage, and muffler are solids built in [SolidCraft](https://github.com/tangency-labs/solidcraft) by `npm run gen:solids` from `scripts/car/solidcraft/engine-parts.ts`, `accessory-parts.ts`, `chassis-parts.ts`, `wheel-parts.ts`, `running-gear-parts.ts`, `body-parts.ts`, `trim-parts.ts` and `interior-parts.ts` (helpers in `tools.ts`). The cylinder heads then get the seats for their bolts cut in Blender, by `scripts/car/blender/head.py`. The engine's bolts, nuts and studs come from `scripts/car/fasteners.ts`; what their sizes and counts rest on is in `research/engine-fasteners-2026-12-25.md`. The carburetor and the fuel pump are drawn piece by piece in `scripts/car/carburetor.ts` and `scripts/car/fuel-pump.ts` from the figures on pages 48 to 53 of the supplement; `research/carburetor-fuel-pump-pictures-2026-12-25.md` lists the figure behind each piece. The roof, the rear window with its seal and wide molding, and the panels at the foot of the rear roof posts are built in [Blender](https://www.blender.org) by `npm run gen:rear` (`scripts/car/blender/`), from the outline in `scripts/car/body.ts`; run it before `npm run gen:standin` when that outline changes. Seats, door trim, headliner, carpet and the instrument panel skin are surfaces drawn in `scripts/car/cabin.ts`, so that they follow the body shell. The colors are the owner's car (`scripts/car/colors.ts`). No other 3D model was copied, traced or measured for it. The outside of the engine, the front suspension and the frame follow the pictures and the dimensioned frame drawing in Ford's 1954 shop manual supplement 7098-54 (`research/sources/`), pages 5, 66 and 67. The heater blower, upper radiator hose and height of the water pump follow the pictures listed in `research/heater-cooling-pictures-2026-12-25.md`. The rear axle and springs, steering linkage and front brakes follow the photos on pages 73, 74, 97 and 99.

### Materials, UVs and lighting

The car is shown freshly restored. Each finish in `scripts/car/kit.ts` (`FINISH`) is one glTF material named after it. There are 22: four kinds of paint and the painted engine castings, five bare metals, glass, lamp lens, plastic, instrument dial, tire, rubber, vinyl, seat cloth, headliner, carpet, felt and brake lining. Outside paint has a clear coat (`KHR_materials_clearcoat`); the paint in the cabin, under the hood and on the chassis does not. Colors stay on the vertices. The file holds no images and no UVs.

Many parts hold more than one material. The call that makes a part names the finish of its main surface, and `scripts/car/finishes.ts` sorts out the rest by color when the file is written: each further finish becomes a mesh of its own. `scripts/car/finishes.test.ts` lists what each part should be.

The viewer adds the rest on loading, so none of it is downloaded. The first two only go on the full model, which loads when someone looks closely (see "The 3D view has two cars" in `docs/ARCHITECTURE.md`):
- UVs (`src/three/uv.ts`): a box projection in meters, the same scale on every part. They follow from the positions, and storing them would make this file about half again as large. A mesh that brings its own UVs keeps them, so a part can later get a real image (a gauge face, a badge) without changing the others.
- Surface detail (`src/three/detail.ts`): small tiling normal and roughness maps made from seamless noise for casting grain, a woven cloth, headliner nap, vinyl grain, carpet pile, felt, brake lining and rubber. No photo or AI-made image is used.
- Less reflected light in the cabin (`CABIN_LIGHT` in `src/three/Viewer.tsx`), since reflections do not know there is a roof.
- Lighting (`src/three/studio.ts`): a car photo studio drawn on the device for reflections, with a softbox overhead and a strip light down each side, as bright on average as three.js's RoomEnvironment it replaced. Colors go through three.js's neutral tone mapping, which keeps a paint's hue.

It is not a scan. Each shape follows published dimensions where they exist and is estimated everywhere else. The viewer says which is which for every part, and `docs/3D-MEASUREMENTS.md` (written by the same command) lists what to measure or photograph to make the estimated ones exact. Estimated sizes live only in `scripts/car/`. Do not copy them into `data/`.

Axes: +X forward, +Y up, +Z to the right. Origin on the ground at mid-wheelbase.

Published dimensions come from:
- Ford's 1954 specification sheet, see `research/factory-spec-sheet-1954.md`. Its body figures are for the Customline sedan.
- `research/3d-models-dimensions-scanning.md` for length, width, height, tracks and tires. **Conflict:** the sheet, Over-Drive and HowStuffWorks say a 115.5 in wheelbase, Wikipedia (1952 Ford) says 115. The model uses 115.5.
- The part listings cited in `data/1954-ford/parts/`.

Estimated: body panel shapes between the published points, trim, colors, the cabin, castings, and nearly every placement. Wires are left out until their routes are known.

Proportions of the body, instrument panel and engine were judged by eye from freely licensed photos on Wikimedia Commons. No photo is stored here or used as a texture:
- [1954 Ford Crestline Victoria; Hastings, MN (29264138408)](https://commons.wikimedia.org/wiki/File:1954_Ford_Crestline_Victoria;_Hastings,_MN_%2829264138408%29.jpg) by Greg Gjerdingen from Willmar, USA, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- [1954 Ford Crestline Victoria; Hastings, MN (29264141328)](https://commons.wikimedia.org/wiki/File:1954_Ford_Crestline_Victoria;_Hastings,_MN_%2829264141328%29.jpg) by Greg Gjerdingen from Willmar, USA, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- [1954 Ford Crestline Victoria; Hastings, MN (43085602562)](https://commons.wikimedia.org/wiki/File:1954_Ford_Crestline_Victoria;_Hastings,_MN_%2843085602562%29.jpg) by Greg Gjerdingen from Willmar, USA, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- [1954 Ford Crestline Victoria; Hastings, MN (43085622712)](https://commons.wikimedia.org/wiki/File:1954_Ford_Crestline_Victoria;_Hastings,_MN_%2843085622712%29.jpg) by Greg Gjerdingen from Willmar, USA, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- [1954 Ford Crestline Victoria; Hastings, MN (43135661021)](https://commons.wikimedia.org/wiki/File:1954_Ford_Crestline_Victoria;_Hastings,_MN_%2843135661021%29.jpg) by Greg Gjerdingen from Willmar, USA, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- [1955 Ford 292](https://commons.wikimedia.org/wiki/File:1955_Ford_292.jpg) by Customcabf100 at en.wikipedia, Public domain
- [1955 Thunderbird - The Henry Ford - Engines Exposed Exhibit 2-22-2016 (3) (31310694314)](https://commons.wikimedia.org/wiki/File:1955_Thunderbird_-_The_Henry_Ford_-_Engines_Exposed_Exhibit_2-22-2016_%283%29_%2831310694314%29.jpg) by Joe Ross from Lansing, Michigan, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0)
- [FordVictoria54Oct07Backleft](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07Backleft.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07Dash](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07Dash.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07Engine](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07Engine.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07FrontLeft](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07FrontLeft.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07HoodRocket](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07HoodRocket.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07Hubcap](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07Hubcap.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07Leftside](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07Leftside.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07MarqueCrestline](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07MarqueCrestline.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07Marque](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07Marque.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07RightGlove](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07RightGlove.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)
- [FordVictoria54Oct07SteerWheel](https://commons.wikimedia.org/wiki/File:FordVictoria54Oct07SteerWheel.jpg) by Infrogmation of New Orleans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)

The cabin was also checked by eye against the photos of a 1954 Crestline Victoria sold by [Premier Auction Group](https://www.premierauctiongroup.com/inventory-item/7841/1954-ford-crestline-victoria-hardtop). Those photos are not freely licensed: nothing from them is stored or copied.

Node layout: top-level groups `sys_<system_id>` (ids from `data/1954-ford/systems.json`). Mesh names equal part ids where a part exists (the part's `geometry_node`). A `__rh` suffix marks the right-hand twin of the same part, and the left-hand one carries the bare id. A finish as a suffix marks the surfaces of a part that are made of something else: `brake_front_shoe_primary__lining`, and `brake_front_shoe_primary__lining__rh` on the right. Everything else starts with `standin_`. Body panels start with `standin_body_` and the cabin with `standin_cabin_`; the see-through mode fades both and lets taps pass through them. Each mesh carries its exploded-view offset in `extras.out`, in meters. `src/three/models.json` holds label, url, note, mesh names and the basis of each shape; the generator rewrites the `car` entry and keeps imported ones (`npm run import:model`, see `docs/DATA-ENTRY.md` section 7).

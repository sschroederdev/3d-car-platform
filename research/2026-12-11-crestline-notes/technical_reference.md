# 1954 Ford Passenger Car (1952-54 platform): Technical Reference Data

Tags: **[NEW]** = not in /home/user/3d-car-platform/research/ (checked 2026-12-11); **[REPO]** = already there (this note confirms it or adds a source); **[RESOLVES]** = addresses a README "Open conflicts" item.

**The approved 1954 AMA spec sheet could not be read.** WebFetch reported that https://over-drive-magazine.com/wp-content/uploads/2025/10/1954-Ford-I-6-and-V-8-AMA-1-25.pdf has no machine-readable text, so it is a scanned image. The proxy blocked direct download (HTTP 403 for over-drive-magazine.com), so OCR was not possible. Every remaining 1954-specific gap below could probably be closed by OCRing that PDF once a person downloads it.

Research note: research covered 1954 US Ford passenger cars. Where a value comes from 1952-53, 1955-56, Mercury or F-100 data, this is noted. The network blocked several primary sites (automotivetimelines.com, midwestearlyford.com via curl, archive.org). WebFetch could still read the Midwest Early Ford catalog.

## Electrical system (6-volt, polarity, generator/regulator/starter, wiring, bulbs, fuses)

### Takeaway
The 1954 Ford used a 6-volt system (12-volt arrived in 1956). The Midwest Early Ford catalog gives Ford part numbers for the regulator, starter solenoid, headlamp bulb, ignition points and coil. No source found gives Ford's 1954 wire color code or a free full wiring diagram. A reprint 1952-54 wiring diagram manual is for sale.

### Cited Findings
- Electrical system is a 6-volt storage battery with distributor-and-coil ignition., [Classic Car Database 1954 Ford](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- **[REPO number; NEW source]** Voltage regulator is 51A-10505, listed for 1949-55 as 6V. B6A-10505 is the 1956 12V part, which confirms that 1956 was the switch to 12V., [Midwest Early Ford 1949-56 catalog (PDF)](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW]** Generator service parts: brush set O1A-10043, bearing B-7600, rear end plate bushing 78-10128. Generator metal tag CC-102 is listed for 1954-55. The catalog gives no generator output rating., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW, except the solenoid, which is REPO]** Starter parts: solenoid B5A-11450-A (1952-55, 6V), starter push button 2C-11500 (1952-55), starter drive B-11350 (listed 1949-53)., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW]** Lighting parts: headlamp bulb B5AF-13007 (1949-55, 6V), headlamp socket and wires OA-13076 (1949-54), retainer ring O1A-13018, bucket-to-fender gasket 11A-13044, headlight switch FAA-11654-A (1950-54)., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW]** Ignition parts: ignition coil 8BA-12029 (1949-55, 6V). Points 7RA-12171 (1949-56 six; 1949-53 V8). Points FAB-12171 (1954-56 V8). Condenser B7A-12300-C (1954-56 V8). Rotor FAA-12200-B. V8 distributor cap FAB-12106-A. V8 distributor kit FAB-12000-K (1954-56)., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[REPO, conflict still open]** The 1954 239 V8 used distributor FAE-12127-A (13-tooth gear) or B4A-12127-A (14-tooth gear)., [Ford-Trucks forum thread, 1954 239 OHV specs](https://www.ford-trucks.com/forums/1102430-1954-239-ohv-engine-specs.html) (forum, parts-book citations by members)
- **[NEW]** A reprint "1952-1954 Ford Car Wiring Diagram Manual" (P12662) is sold by Faxon Auto Literature., [Faxon](https://www.faxonautoliterature.com/1952-1954-Ford-Car-Wiring-Diagram-Manual-Reprint-P12662.aspx)
- The 1954 Ford Service Specifications document has sections titled "Generator Systems", "Starting Systems" and "Fuses". The index page could not be fetched past its table of contents., [AutomotiveTimelines 1954 Ford Specifications](https://www.automotivetimelines.com/literature/manuals/ford/1954-ford-specifications.php)
- Forum threads discussing 1954 wiring and 6V rewiring (no verified diagram extracted): [Ford-Trucks 1954 wiring nightmare](https://www.ford-trucks.com/forums/438079-1954-wiring-nightmare.html), [Ford Barn Late V8 thread](https://fordbarn.com/forum/showthread.php?p=2431889)

### Inferences
- The "-B5AF-" and "51A-" prefixes, and the 1956 12V regulator listing, place the 6V-to-12V change at the 1956 model year. That makes any 1955-era 6V electrical data broadly applicable to 1954.
- The commonly cited polarity for 1950s Ford 6V cars is positive ground. No fetched source stated it explicitly for the 1954 car, so the database should treat polarity as unconfirmed until it is checked against the shop manual.

### Gaps
- Ground polarity for the 1954 car was not confirmed by a fetched source. Neither were generator amperage (commonly said to be 30-35A for 6V), cutout/voltage regulator settings, battery group size or Ah, and starter part number.
- No source gave Ford's 1954 wire color/tracer code chart.
- No free 1954 car wiring diagram was found and verified online. Only the paid reprint (Faxon) and forum threads turned up.
- Fuse/circuit breaker values and the bulb trade numbers (for example, the 6V lamp numbers for park, tail and dash) were not retrieved. The Midwest catalog gives Ford part numbers only.

## Brakes (drum sizes, wheel cylinders, master cylinder, power brakes, lines, parking brake)

### Takeaway
**This resolves the project's front-drum conflict.** On 1952-54 Ford sedans, coupes and convertibles, all four drums are 10 inches: front shoes are 10" x 2-1/4" and rear shoes are 10" x 1-3/4". Station wagons used 11" drums, and 11" drums became standard on all 1955-56 Ford passenger cars. The confusion probably comes from front drum B5A-1125. Midwest lists it as 1954-56, while CG Ford Parts describes it as an 11" drum for 1955-56 Ford and 1952-54 Mercury.

### Cited Findings
- **[NEW][RESOLVES front drum]** Front brake shoes for 1952-54, except station wagon: A9A-2001-F, **10" x 2-1/4"**. Station wagon 1952-54: B8S-2200, **11" x 2"**., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW]** Rear brake shoes for 1949-54, except station wagon: A9A-2001-R, **10" x 1-3/4"**. Station wagon: B5A-2001-R, **11" x 1-3/4"**., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW][RESOLVES front drum]** Front and rear drums are 10 inches, and the parking brake acts on the rear service brakes (1954 Ford six spec sheet)., [Classic Car Database](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- **[NEW]** Front drum part numbers: OA-1125 for 1949-53 and B5A-1125 for 1954-56. Rear drum AB-1126 for 1949-54, excluding station wagon., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[REPO, conflict explained]** CG Ford Parts lists front drum B5A-1125 as an **11" drum** for 1955-56 Ford passenger cars, Thunderbird, and 1952-54 Mercury. It is not listed for the 1954 Ford, and the note says "must use your old hub"., [CG Ford Parts B5A-1125](https://cgfordparts.com/front-brake-drum-55-56-pass-52-54-merc-55-56-t-bird-usa-made-b5a-1125-usa.html). The Midwest catalog's 1954-56 application for B5A-1125 contradicts the 10" shoe listing for 1954 non-wagons, unless the catalog applies the number loosely or to wagons only.
- 1953-56 F-100 trucks use 11" front drums (A8TZ-1125-A), so these are a different part from the car drums., [Ford-Trucks forum](https://www.ford-trucks.com/forums/1303203-53-56-brake-drum-question.html); [CG Ford Parts A8TZ-1125](https://cgfordparts.com/front-brake-drum-53-63-f-100-11-a8tz-1125.html)
- **[NEW][RESOLVES AD-2061 side: leans RH]** Wheel cylinders (1949-56): front RH AD-2061 / LH AD-2062. A third source now agrees with the vendors (RH) against econoline.org (LH), rear RH 8A-2261 / LH 8A-2262. The front rebuild kit 8M-2221 is listed as a **1-1/8" bore**. The catalog gives no rear bore., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW fact; URL in repo as an ordering source only]** Ford engineering drawing "Piston - Front Wheel Brake Cylinder (1 1/8)", Ford/Lincoln, dated November 2, 1953, supports a 1-1/8" front bore., [The Henry Ford collections](https://www.thehenryford.org/collections/explore/artifact/465160)
- **[NEW, conflicts with REPO]** Midwest lists master cylinder B5A-2140-A (1952-56; the catalog gives no bore), filler cap AB-2162, outlet fitting AB-2076., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW]** Brake hoses: rear AB-2078-C (1952-56). Front B4AZ-2078 (1954-56), new for 1954, which is consistent with the 1954 change to ball-joint front suspension. Line connectors: 8A-2074 (rear) and 8A-2075 (front). The catalog excerpt lists only 1949-51 line kits., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- **[NEW]** Power brakes were a 1954 option at $41., [Over-Drive Magazine 1954 Ford fact sheet](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- Brakes are 4-wheel hydraulic drums., [Classic Car Database](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- **[NEW]** Kanter sells a "1954 Ford cars with manual brakes" master cylinder and shoe kit (BOKDFOR540)., [Kanter](https://www.kanter.com/products/1954-ford-cars-with-manual-brakes-master-cylinder-shoes-deluxe-brake-overhaul-kit-bokdfor540-kanter-auto)

- **[REPO]** Mac's sells B5A-2140-B as a "1952-1956 Ford and Mercury master cylinder for manual drum brakes, 1 in bore"., [Mac's](https://www.macsautoparts.com/1952-1956-ford-and-mercury-master-cylinder-for-manual-drum-brakes-1-bore-49-27092-1.html). The -A suffix (Midwest) and the -B suffix (Mac's) may be two versions of the same base part. A 1" bore is plausible but has a single source.

#### Status of the repo's open conflicts
- **Front drum size: RESOLVED with direct evidence.** The answer is 10" for 1952-54 non-wagon cars and 11" for wagons. Two independent sources say so: Midwest shoe listings and the Classic Car Database spec sheet. Before this, the repo had only indirect evidence.
- **AD-2061 side: leans RH.** Midwest Early Ford now joins the vendors. econoline.org (a 1961-63 reference) remains the only source saying LH.
- **Distributor FAE-12127-A vs B4A-12127-A: still open.** No new source was found.
- **239 tune-up: still open.** The AMA sheet was unreadable and no new 1954 V8 source was found.
- **Capacities: partly resolved** for the six (fuel 17 gal, oil 4 qt, cooling 15 qt, transmission 3 pt, axle 3.5 pt, from the 1954 spec sheet). V8 and Ford-O-Matic capacities remain 1955-only.

### Inferences
- For a 1954 Crestline sedan, Victoria, or Sunliner, model the drums as **10" diameter front and rear, with a 2-1/4" front and 1-3/4" rear shoe width**. Use 11" only if the car is a station wagon, or for 1955-56 cars and Mercury.
- The drums are duo-servo, self-energizing Bendix-type, which is typical of Ford in this period. No fetched source described the design explicitly, so it needs confirmation.

### Gaps
- Master cylinder bore (often quoted as 1" for manual brakes) was not found in a fetched source.
- Rear wheel cylinder bore was not found.
- The power brake booster make and model was not confirmed. "Master-Vac" (a Midland/Bendix name) could not be verified for 1954 Ford, and no source described the 1954 booster.
- Brake line diameter (typically 3/16" steel) and routing were not found. Parking brake cable part numbers and the pull-handle design were not retrieved.
- The total lining area was not found.

## Engine (223 I-6 and 239 Y-block: tune-up, torque, capacities, weaknesses)

### Takeaway
For 1954, Ford offered the 223 OHV I-6 (115 hp) and the 239 Y-block OHV V8 (130 hp); both were new that year. Six-cylinder tune-up specs from sources covering 1954-59 are solid. Most V8 tune and capacity figures found come from 1955 (272) sources and should be flagged as such. The Y-block's known weakness is poor top-end (rocker shaft) oiling.

### Cited Findings
- **223 I-6:** 115 hp @ 3900 rpm, 193 lb-ft @ 2200 rpm, bore and stroke 3.62 x 3.60 in, 7.2:1 compression, 1-bbl Holley carburetor, 4 main bearings, mechanical lifters., [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); same values (223.5 ci, 3-5/8 x 3-39/64) in [Classic Car Database](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- **239 V8:** 130 hp @ 4200 rpm, 3.50 x 3.10 in bore and stroke, 7.2:1 compression, 2-bbl Holley carburetor, 5 main bearings., [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- **Torque conflict for the 239:** 214 lb-ft @ 2200 rpm, [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); 214 lb-ft @ 1800 rpm, [Wikipedia Ford Y-block](https://en.wikipedia.org/wiki/Ford_Y-block_engine)
- A 256 "Police" V8 is also listed for 1954 (160 hp)., [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/). This is unusual and unconfirmed by a second source.
- **[REPO]** **223 tune-up (1954-59):** point gap 0.025", cam angle (dwell) 35-38°, timing 4° BTDC in neutral (manual) or 6° BTDC in drive (automatic) with vacuum disconnected, plug gap 0.035" (Autolite BTF6), compression 150 psi, idle 500 rpm in neutral or 485 rpm in drive, fuel pump pressure 3.5-5.5 psi., [MercuryStuff six-cylinder specs](https://www.mercurystuff.com/54-67-6cylinder-specs.html)
- **[REPO]** **223 per the 1955 shop manual:** points 0.024-0.026", dwell 35-38°, timing **3° BTDC** (conflicts with 4° above), plugs Champion 870 / Autolite 2954 (18 mm) gapped 0.032-0.036" and torqued to 15-20 lb-ft, valve lash **hot 0.015" intake / 0.019" exhaust**, firing order **1-5-3-6-2-4**, oil 5 qt with filter (4 + 1), coolant 16 qt (15 + 1 heater), fuel tank 17 gal (19 gal for wagon)., [1955-ford.com shop manual tune-up page](https://1955-ford.com/1955-ford-shop-manual-tuneup-oil-change.html) (1955 data)
- **[REPO]** **Y-block V8 per the 1955 shop manual (272, not 239):** points 0.024-0.025", dwell 26-28.5°, timing 3° BTDC (manual) or 6° BTDC (Fordomatic), plug gap 0.032-0.036", valve lash hot 0.018" intake and exhaust, firing order **1-5-4-8-6-3-7-2**, oil 6 qt with filter, coolant 20 qt, Fordomatic 9.75 qt Type A., [1955-ford.com](https://1955-ford.com/1955-ford-shop-manual-tuneup-oil-change.html) (1955 data; the firing order is the same for all Y-blocks)
- **[NEW][RESOLVES 1954 capacities, six-cylinder]** **Capacities, 1954 six:** fuel 17 gal, engine oil 4 qt, transmission 3 pints, cooling system 15 qt, rear axle 3.5 pints., [Classic Car Database](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954). Its 4 qt oil figure (without filter) is consistent with 1955's 4 + 1.
- 1954 239 camshaft B4A-6250-A. One forum member claims a 1955-up cam won't fit a 1954 block because of a larger cam bore; another disputes this. Fuel pumps B4A-9350-D / -E., [Ford-Trucks forum](https://www.ford-trucks.com/forums/1102430-1954-239-ohv-engine-specs.html)
- **Y-block top-end oiling weakness:** rocker shafts are fed through a passage from the center cam bearing, which clogged with low-detergent oils of the period. Ford's fix was an external tube feeding oil from the main gallery to the rocker shafts. The heads are also known as poor breathers (stacked intake ports), and the block is heavy (deep skirt)., [Wikipedia Ford Y-block](https://en.wikipedia.org/wiki/Ford_Y-block_engine); see also [EngineLabs historic Y-block](https://www.enginelabs.com/news/historic-engines-the-ford-y-block-v8-of-the-1950s/)
- **[REPO]** **Transmissions:** 3-speed (2.79 / 1.614 / 1.00, reverse 3.635); overdrive approximately 0.70; Ford-O-Matic (2.44 / 1.48 / 1.00, reverse 2.00)., [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- **[REPO]** **Rear axle ratios, V8:** Ford-O-Matic 3.54 (optional 3.31), manual 3.90 (optional 4.10), overdrive 4.10. **Six:** Ford-O-Matic 3.30, manual 3.90, overdrive 4.10., [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)

### Inferences
- For the database, mark 1955-sourced values (V8 lash 0.018" hot, V8 dwell 26-28.5°, V8 oil 6 qt with filter) as "1955 Y-block, presumed same for 1954 239". Verify them against the 1954 shop manual.

### Gaps
- Exact 1954 239 point gap, timing, and capacities (coolant, oil) were not found in a 1954-specific source.
- No source gave torque specs (head bolts, main and rod caps, intake manifold) for the 223 or 239.
- Fordomatic and overdrive fluid capacities are 1955 values only. The 1954 manual transmission figure (3 pints) comes from the six-cylinder sheet.

## Suspension and steering

### Takeaway
1954 was Ford's first year of ball-joint front suspension, replacing kingpins. Steering is worm-and-roller, and power steering was a $134 option. No 1954 alignment specs were retrieved.

### Cited Findings
- The front suspension uses ball joints in place of kingpins (new for 1954)., [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- **[NEW][fills REPO gap for steering gear type]** Steering is worm and roller., [Classic Car Database](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- 1954 options: power steering $134, power seat $64, power windows $102., [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- A new 1954-56 front brake hose part (B4AZ-2078) is consistent with the 1954 front suspension redesign., [Midwest Early Ford catalog](https://midwestearlyford.com/wp-content/uploads/49_56-Catalog.pdf)
- The 1954 Ford Service Specifications include a "Wheel Alignment" section, but its content was not accessible., [AutomotiveTimelines](https://www.automotivetimelines.com/literature/manuals/ford/1954-ford-specifications.php)
- Fordification's alignment page covers only 1960s F-series trucks, so it does not apply., [Fordification alignment](https://cars.fordification.com/tech/alignment.htm)

### Gaps
- No 1954 source gave caster, camber, toe-in or ball-joint inclination, steering gear ratio, or ball joint part numbers. The 1954 car front suspension is commonly described as sharing its design with 1955-56, but that was not verified here.

## Dimensional data and 3D modeling resources

### Takeaway
Key dimensions: 115.5" wheelbase, 198.3" length, 74.2" width, 58" front and 56" rear track, 6.70x15 tires. Height varies by source. A free CC BY 4.0 four-view GIF (1954 Victoria) exists on getoutlines, but at low resolution. A paid vector 1953 Crestline is on the-blueprints.com, a paid 1954 Sunliner mesh is on RenderHub, and a 1952 Crestline photogrammetry scan is on ArtStation. No frame dimension chart was found online.

### Cited Findings
- Wheelbase 115.5", length 198.3", width 74.2", front track 58.0", rear track 56.0", tires 6.70 x 15 4-ply tubeless., [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); wheelbase, length, width and treads match [Classic Car Database](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- **Height conflict:** 62.3", [Over-Drive Magazine](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); 64.1", [Classic Car Database](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954). This likely reflects different body styles or loading conditions.
- Weight 3,294 lb (six; body style not stated)., [Classic Car Database](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- The 1954 Ford Service Specifications include a "Frames" section, likely containing the frame dimension diagram, but it was inaccessible., [AutomotiveTimelines](https://www.automotivetimelines.com/literature/manuals/ford/1954-ford-specifications.php)
- **[REPO]** **getoutlines.com, 1954 Ford Crestline/Victoria Hardtop Coupe:** a free raster GIF with front, top, rear and side views, 384x132 px, licensed **CC BY 4.0**. A vector version must be requested or bought., [getoutlines 1954 Victoria](https://getoutlines.com/blueprints/4687/1954-ford-crestline-victoria-hardtop-coupe-blueprints). Pages for 1953 Crestline Victoria variants also exist: [getoutlines 1953 #25165](https://getoutlines.com/blueprints/25165/1953-ford-crestline-victoria-hardtop-coupe-coupe-blueprints). Open requests exist for the 1954 Fordor ([request](https://getoutlines.com/requests/14847/1954-ford-crestline-fordor-drawings)).
- **[NEW, the 1953 #26351 vector; repo has 1954 Customline only]** **the-blueprints.com, Ford Crestline (1953):** front, top, rear and side vector drawings at 1:25 scale in AI, EPS, PDF, SVG, DWG and DXF, for $25 or 14 credits. The page states no specific license; it links to a royalty-free page and the Terms of Use., [the-blueprints.com #26351](https://the-blueprints.com/vectordrawings/show/26351/ford_crestline). A Crestline Sunliner vector also exists: [#25088](https://the-blueprints.com/vectordrawings/show/25088/ford_crestline_sunliner) (details not fetched).
- **[REPO, adds price and license]** **RenderHub, "Ford Crestline Sunliner 1954" by BUG-IRL:** $89, 861,453 polygons, in .3ds, .c4d, .fbx, .max and .obj formats. Licensed under the Extended Use License (IP Restricted) with an **Editorial Use Only** restriction. Published July 28, 2020., [RenderHub](https://www.renderhub.com/bug-irl/ford-crestline-sunliner-1954)
- **[REPO]** **ArtStation (Renafox3D), "1952 Ford Crestline (Asset from 3D Scan)":** a photogrammetry scan of a car at Old Car City USA, retopologized into a game-ready low-poly model. The raw scan is viewable. Marked "All rights reserved" with no usage terms stated (see their store). It is a 1952, so trim and grille differ from 1954., [ArtStation](https://renafox3d.artstation.com/projects/q4EBN)
- Sketchfab search turned up an item titled "1954" ([sketchfab](https://sketchfab.com/3d-models/1954-00-24b8cc03fc7248a29bd000e0cfd4d25c)) and another model ([sketchfab db922e…](https://sketchfab.com/models/db922e6627194f35994e41f4e95bb58c)). Neither was verified as a 1952-54 Ford.

### Inferences
- For scale-accurate modeling, the best available path is to buy the 1:25 1953 Crestline vector from the-blueprints and adjust it with 1954 trim changes (grille, side trim). Calibrate it against the cited wheelbase, length, width and track. Body sheet metal is shared across 1952-54.
- The ArtStation scan is useful for visual reference only. Its "all rights reserved" status means it should not be used as a source mesh without a license.

### Gaps
- No frame dimension (X-check) chart for 1952-54 Ford was found online.
- GrabCAD, Thingiverse, TurboSquid and CGTrader were not searched individually. The general search returned no 1952-54 Ford hits on CGTrader.
- drawingdatabase.com was not checked.
- No verified free, permissively licensed 3D model of a 1954 Ford was found.

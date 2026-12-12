# 1954 Ford Passenger Car (Crestline focus): Specifications, Variants, Production

Source abbreviations used below (full URLs in every line):
- ODM = Over-Drive Magazine 1954 Ford fact sheet, https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/ (secondary; figures closely match Standard Catalog-style data, but it does not name its source)
- CCD-Sunliner = classiccardatabase.com 1954 Crestline Sunliner 76B, http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344
- CCD-Ranch = classiccardatabase.com 1954 Mainline Ranch Wagon 59A, https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954
- CCZ = Conceptcarz 1954 Crestline specs, https://www.conceptcarz.com/s2033/ford-crestline.aspx
- HSW = HowStuffWorks 1954 Crestline Sunliner, https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm
- WP-Crest = Wikipedia Ford Crestline, https://en.wikipedia.org/wiki/Ford_Crestline (lead only)
- WP-1952 = Wikipedia 1952 Ford, https://en.wikipedia.org/wiki/1952_Ford (lead only)
- NZCC = New Zealand Classic Car "Options and more options: the 1954 Fords" (PressReader), https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298
- TPOCR = 1946-64 Ford & Mercury tune-up specifications, https://www.tpocr.com/ford.html

NEW vs REPO: I compared these notes against the existing research in /home/user/3d-car-platform/research/ (README.md, engines-specs.md, codes-electrical.md, tech-specs-knowledge.md, systems-parts.md). Each finding below is tagged **[NEW]** (not in the repo) or **[REPO]** (already in the repo; repeated here only for context or because it adds a new source).

Status of the approved leads (fetched 2026-12-11):
- **1954 AMA spec sheets PDF** (https://over-drive-magazine.com/wp-content/uploads/2025/10/1954-Ford-I-6-and-V-8-AMA-1-25.pdf): WebFetch returned "This PDF is empty or contains no machine-readable text". It is an image-only scan.
  - A direct download for OCR was refused by the session proxy (HTTP 403, host not allowed).
  - **Nothing could be extracted.** The PDF is still the best single lead for torque rpm, capacities, tune-up values and drum size. A human needs to read it, or the host must be allowed so it can be OCR'd.
- **C&G 1932-56 car catalog PDF** (https://cdn.shopify.com/s/files/1/0698/4879/3225/files/CG-32-56-Car-Catalog.pdf?v=1756120375): the text was read. Findings are in section 5 under "C&G catalog".
  - It does **not** list AD-2061.
  - It has **no front drum entry covering 1954 Ford** passenger cars.

Open-conflict scorecard (README's list):
- Wheelbase: still open. There is more support for 115.5 in.
- Torque rpm: still open. A second source agrees on 2200 rpm for both engines.
- Tune-up: still open. A new third source (TPOCR) gives 1954 values.
- Capacities: still open. A new 1954-labelled source gives oil, coolant and fuel figures.
- Front drum size: still open. New negative evidence from the C&G catalog.
- AD-2061 side: still open. Not in the C&G catalog.

Reliability note: no primary Ford document (1954 Facts book, shop manual, brochure) was fetched in this pass. All values below are secondary/aggregator data; treat as "sourced but unverified against Ford primary literature."

## 1. Series, body styles and body codes

### Takeaway
1954 had three series (Mainline, Customline, Crestline). Crestline covered the Fordor sedan, Victoria hardtop, Skyliner glass-roof hardtop, Sunliner convertible and Country Squire wagon. The Fordor sedan and Skyliner were new to Crestline for 1954. Only three body codes were confirmed by a source: 59A, 73B and 76B.

### Cited Findings
- Mainline bodies: 2-door sedan, 4-door sedan, 2-door business coupe, 2-door Ranch Wagon, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- Customline bodies: 2-door Club Coupe, Tudor sedan, Fordor sedan, 2-door (Deluxe/Custom) Ranch Wagon, 4-door Country Sedan wagon, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- Crestline bodies: Fordor sedan, Victoria 2-door hardtop, Skyliner (Plexiglas roof), Sunliner convertible, Country Squire wagon, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
- Crestline Fordor sedan and Skyliner were added for 1954. The Skyliner's front roof section is a tinted acrylic panel, [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline)
- New for 1954: a 2-door Ranch Wagon in the Customline series and a 4-door sedan in the Crestline series. The Skyliner debuted in 1954 as a Victoria 2-door hardtop with a Plexiglass roof insert, [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm)
- Body codes confirmed by source:
  - 76B = Crestline Sunliner convertible, [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
  - 59A = Mainline Ranch Wagon (2-door), [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
  - 73B appears on a 1954 Customline 4-door sedan data plate. It is one owner's plate reading, not a decode table, [Jalopy Journal forum](https://www.jalopyjournal.com/forum/threads/1954-ford-data-plate-identification.199160/)
- The Country Squire wagon changed from real wood to fiberglass panels and was the most expensive Ford, [WP-1952](https://en.wikipedia.org/wiki/1952_Ford)

### Inferences
- The 73B and 76B codes follow Ford's usual pattern, where the "B" suffix marks a higher trim than "A". This is pattern inference, not sourced.

### Gaps
- No fetched source gave the body code for the Mainline/Customline Tudor, the business or club coupe, the Crestline Fordor, the Country Sedan or the Country Squire. 79C for the Country Squire is commonly cited but UNVERIFIED.

### Repo status
- **[NEW]** Ranch Wagon body code 59A, and the per-series body-style lists.
- **[REPO]** 76B, 73B, 60B (Victoria) and 60F (Skyliner) are already in /home/user/3d-car-platform/research/codes-electrical.md, sourced from dealer plates. The repo's codes resolve the 60B/60F question above.

## 2. Production numbers

### Takeaway
Total 1954 model-year production was 1,165,942 per ODM. Crestline totalled 254,767 per CCZ (using a 33,685 Sunliner figure). The Sunliner figure conflicts between sources: 33,685 vs 36,685.

### Cited Findings
- Total 1954 Fords: 1,165,942, of which about 863,000 had V8s, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- Customline series total: 674,295, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- Crestline Fordor sedan: 99,677, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
- Crestline Victoria: 95,464, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
- **CONFLICT – Crestline Sunliner:**
  - 33,685, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
  - 36,685, [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm); [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
- **CONFLICT – Crestline Skyliner:**
  - 13,144, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx); [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline)
  - 13,344, [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298) (likely a typo)
- Crestline Country Squire: 12,797, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx); [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)
- Crestline total: 254,767, [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
- Customline Tudor sedan: 293,375, the most popular 1954 body, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)
- Customline Fordor sedan: 262,499, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)
- Customline Club Coupe: 33,951, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- Customline Country Sedan: 48,384, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- Customline (Custom) Ranch Wagon: 36,086, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- Mainline Business Coupe: 10,665, [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)
- Mainline Ranch Wagon (59A): 44,315, six and V8 combined, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)

### Inferences
- The Crestline sum checks out: 99,677 + 95,464 + 33,685 + 13,144 + 12,797 = 254,767. CCZ's total therefore uses the 33,685 Sunliner figure.
- The Customline sum also checks out: 293,375 + 262,499 + 33,951 + 48,384 + 36,086 = 674,295, which matches ODM's series total.
- The Sunliner gap is exactly 3,000 (one digit, 3 vs 6), so it is likely a transcription error in one lineage. The Standard Catalog of Ford is the tiebreaker.
- ODM's total minus Customline minus Crestline (1,165,942 − 674,295 − 254,767) leaves 236,880 for Mainline. This is derived, not sourced.

### Gaps
- Mainline Tudor and Fordor production was not found.

### Repo status
- **[NEW]** All per-body production figures, the Sunliner conflict (33,685 vs 36,685), and the Customline and Crestline series totals with their arithmetic checks.
- **[REPO]** The total of 1,165,942 only (tech-specs-knowledge.md).

## 3. Engines

### Takeaway
There were two new OHV engines: the 223 cu in "Mileage Maker" six (115 hp @ 3900, 193 lb-ft @ 2200) and the 239 cu in Y-block V8 (130 hp @ 4200, 214 lb-ft @ 2200), both at 7.2:1 compression. Carburetor IDs conflict between sources.

### Cited Findings
- **223 six:**
  - Bore and stroke 3.62 × 3.60 in; 7.2:1 compression; 115 hp @ 3900; 193 lb-ft @ 2200; 4 main bearings, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
  - Cam duration 261° intake / 257° exhaust, 35° overlap; lift 0.329 in intake / 0.328 in exhaust, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
  - Displacement stated as 223.5 cu in, bore × stroke 3 5/8 × 3 39/64 in; 193 lb-ft @ 2200; mechanical lifters; single downdraft Holley; engine serials start at A4-100001, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- **239 V8:**
  - Bore and stroke 3.50 × 3.10 in; 7.2:1 compression; 130 hp @ 4200; 214 lb-ft @ 2200; 5 main bearings, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
  - Cam duration 232°/232°, 13° overlap; lift 0.331 in, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
  - Engine serials start at U4-100001, [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
- The 239.4 cu in Y-block had the same displacement as the old flathead and made 130 hp, 20 more than the flathead, [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm)
- **CONFLICT – carburetor IDs:**
  - Six: Holley single-barrel EBP-A (manual) or EBP-G (Fordomatic). V8: Holley two-barrel EBU-F (manual) or EBU-E (Fordomatic), [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
  - Six: Holley 1-barrel "1904F". V8: Holley 2-barrel "AA-1", [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
  - V8: "dual downdraft, Holley or Ford", [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
- 256 cu in police V8: 3.62 × 3.10 in, 7.5:1, 160 hp @ 4400, 238 lb-ft @ 2800, Holley EBY-G/EBY-H, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/). WP-1952 says this engine used a 4-barrel, [WP-1952](https://en.wikipedia.org/wiki/1952_Ford)
- Firing order: six 1-5-3-6-2-4; V8 1-5-4-8-6-3-7-2, with cylinders numbered right bank 1-2-3-4 and left bank 5-6-7-8, [TPOCR](https://www.tpocr.com/ford.html)
- Tune-up, six: plug gap .035; points .025; dwell 36°; timing 3° BTDC; valve lash .015 hot (intake and exhaust), [TPOCR](https://www.tpocr.com/ford.html)
- Tune-up, V8: plug gap .035; points .015; dwell 28°; timing 3° (manual) or 6° (Fordomatic) at the pulley mark; valve lash .019 hot, [TPOCR](https://www.tpocr.com/ford.html)
- **CONFLICT/UNCLEAR – fluid capacities:**
  - Six (Ranch Wagon): oil 4 qt; cooling 15 qt; transmission 3 pt; differential 3.5 pt; fuel 17 gal, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
  - V8 (Sunliner): oil 5 qt; cooling 20 qt; transmission 3 pt; differential 3.5 pt; fuel 17 gal, [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
  - It is unclear whether the oil figures include the filter. CCD does not say.
- Wrong figure in one source: NZCC gives the six as "233 cu in" and the V8 as "238 cu in". Both are wrong against all other sources, [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)

### Inferences
- Torque rpm: the repo's conflict is 2200 (Over-Drive) vs 1800 (Wikipedia, V8) and vs 1000 (enginefacts, six). This pass adds classiccardatabase as a second, independent-looking source for 2200 rpm on both engines. That raises the weight for 2200, but it is still not a primary source.
- Tune-up: TPOCR's V8 values (points .015, timing 3° manual / 6° Fordomatic, plug gap .035) match the repo's HAMB793300 forum figures and the 1955 manual timing. They do not match the forum-quoted service book (points .014-.016 is compatible; timing 10° BTDC and plug gap .025-.029 are not).
  - For the six, TPOCR gives 3° BTDC. That matches the 1955 manual and does not match mercurystuff's 4°/6°.
  - This makes the 3°/6° and .035 values the majority, but TPOCR cites no source.
- Capacities: classiccardatabase's V8 oil (5 qt) and coolant (20 qt) match the repo's 1955 factory figures (5 + 1 qt filter; 19 + 1 qt heater). That suggests the 1954 and 1955 figures are the same, but the classiccardatabase numbers may themselves be derived from 1955 data.

### Repo status
- **[REPO]** Bore, stroke, hp, compression, the Over-Drive cam and carburetor data, and the torque conflict.
- **[NEW]**
  - TPOCR 1954 tune-up table, including the firing orders.
  - classiccardatabase capacities for the six (oil 4 qt, cooling 15 qt) and V8 (oil 5 qt, cooling 20 qt), transmission 3 pt, differential 3.5 pt.
  - classiccardatabase clutch sizes and engine serial start numbers.
  - Conceptcarz carburetor IDs "1904F" (six) and "AA-1" (V8), which conflict with Over-Drive's EBP/EBU.
  - The 256 police engine specifications.

### Gaps
- Spark plug type, idle rpm, and whether the oil capacity includes the filter.
- The 1954 AMA spec PDF could not be read (image-only; proxy blocked the download for OCR).
- Ford part numbers for the carburetors.
- A primary-source confirmation of the tune-up values. TPOCR labels its rows only "6" and "V8".

## 4. Transmissions and rear axles

### Takeaway
The 3-speed manual was standard. Overdrive ($110) and Ford-O-Matic ($184) were optional. Base axle ratios were 3.90 (manual), 4.10 (overdrive), and 3.30 (six) or 3.54 (V8) with Ford-O-Matic.

### Cited Findings
- **3-speed manual:**
  - 2.79 / 1.614 / 1.00, reverse 3.635, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
  - 2.78 / 1.61 / 1.00, reverse 3.64, [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
- **Overdrive:** first gear 2.779; overdrive about 0.70:1, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- **Ford-O-Matic:** 2.44 / 1.48 / 1.00, reverse 2.00, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- **Axle ratios:**
  - Six: Ford-O-Matic 3.30 (optional 3.54); manual 3.90 (optional 4.10); overdrive 4.10 (optional 3.90 or 3.31), [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
  - V8: Ford-O-Matic 3.54 (optional 3.31); manual 3.90 (optional 4.10); overdrive 4.10 (optional 3.90 or 3.31), [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- **Clutch:**
  - Six: 9.5 in, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
  - V8: 10 in, [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
- **Rear axle:** semi-floating hypoid, [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)

### Gaps
- The overdrive's exact ratio. ODM gives it only as approximate.

## 5. Chassis, dimensions, brakes, electrical, options

### Takeaway
1954 introduced ball-joint front suspension. Wheelbase is 115.5 in in most sources but 115 in in two. Tires were 6.70 × 15, the electrical system was 6-volt, and the only brake-drum size found was 10 in.

### Cited Findings
- Ball-joint front suspension, already used by Lincoln, was adopted for 1954, [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm); [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)
- **CONFLICT – wheelbase:**
  - 115.5 in, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344); [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
  - HSW gives 115.5 in as "a half-inch extension" for 1954, kept through 1956, [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm)
  - 115.0 in, [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx); [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline); [WP-1952](https://en.wikipedia.org/wiki/1952_Ford). The Wikipedia infoboxes cover 1952-54 generically.
- **CONFLICT – length:**
  - 198.3 in, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx); [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
  - Country Squire 198.1 in, [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
  - 197.8 in, [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline)
- **CONFLICT – width:**
  - 74.2 in, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
  - 73.5 in, [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
  - 73.9 in, [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline)
- **CONFLICT – height:**
  - 62.3 in, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
  - 64.1 in, [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344); [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
  - 62.1 in, [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline)
- Track: 58.0 in front, 56.0 in rear, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
- **Tires:**
  - 6.70 × 15, 4-ply, tubeless, on all models, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
  - 7.10 × 15 optional, [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx)
- **Brakes:**
  - 4-wheel hydraulic drums, 10 in front and rear (Mainline Ranch Wagon), [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
  - Power brakes were optional at $41, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/); [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm)
- Kanter lists one rear drum (BD2801) for 1952-54 Ford Country Sedan, Country Squire and Ranch Wagon, and 1955-56 Ford cars. That listing implies wagons used a different rear drum from 1952-54 sedans. Kanter gives no diameter, [Kanter](https://www.kanter.com/products/brake-brake-drum-bd2801)
- **Electrical:** 6-volt battery; distributor-and-coil ignition, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- **Suspension:** coil springs front, longitudinal leaf springs rear; worm-and-roller steering, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- **Option prices:** Ford-O-Matic $184; overdrive $110; power steering $134; power brakes $41; power seat $64; power windows $102; radio $99; heater $71; chrome engine dress-up kit $25; whitewalls $27 (exchange), [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/). HSW confirms $184, $102, $41, $134 and $64, [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm)
- **Unpriced options:** Continental kit, tinted glass, windshield washers, wire wheel covers, two-tone paint, and others, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- The 4-way power front seat was new for 1954, [WP-1952](https://en.wikipedia.org/wiki/1952_Ford)
- 156 exterior color combinations and 23 upholstery patterns were offered, [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)
- Paint codes: A Raven Black, B Sheridan Blue, C Cadet Blue, E Dovetone Gray, F Highland Green, G Killarney Green, H Sea Haze Green, J Lancer Maroon, L Sandalwood Tan, M Sandstone White, N Cameo Coral, O Glacier Blue, R Torch Red, T Skyhaze Green, V Goldenrod, Z Sierra Brown. Midnight Blue is also listed without a letter, [ODM](https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/)
- The "Astra-Dial" speedometer let daylight in through a clear top to light the dial, [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm); [WP-1952](https://en.wikipedia.org/wiki/1952_Ford)

### Inferences
- The 115 in figures come from Wikipedia and Conceptcarz, which give generic 1952-54 values. HSW explicitly ties the extra half inch to 1954 and the ball-joint redesign. 115.5 in is therefore the better-supported 1954 value.
- The 64.1 in height in classiccardatabase looks like a template value: it is identical for the convertible and the wagon. Treat it with caution.

### Gaps
- **Front drum size: still OPEN.**
  - classiccardatabase says "10 in front and rear", but on the Ranch Wagon page. The C&G catalog lists the 10 in AB-1126 rear drum for "49-54 Pass ... except wagon and sedan delivery", so wagons had a different, larger rear drum. That means the classiccardatabase drum value is probably a template value and is weak evidence.
  - The C&G catalog skips 1954 Ford front drums entirely. It lists 49-53 Pass 0A-1125 (10 in), 55-56 Pass B5A-1125 (11 in) and 52-54 Merc B5A-1125 (11 in).
  - That 1954 hole is consistent with a 1954-only part. It is not evidence for either size.
- Electrical ground polarity was not found in this pass. **[REPO]** The repo's forum sources say 6 V positive ground, without factory confirmation (codes-electrical.md).

### Repo status
- **[NEW]**
  - Dimension conflicts: width 74.2 / 73.5 / 73.9 in; height 62.3 / 64.1 / 62.1 in; length 198.3 / 197.8 in.
  - Track 58/56 in.
  - Conceptcarz's optional 7.10 × 15 tire.
  - classiccardatabase's 10 in drums (weak; see the Gaps entry above).
  - Option prices, paint letter codes from Over-Drive, and 156 color combinations / 23 upholstery patterns.
- **[REPO]**
  - Ball joints and the 115.5 in wheelbase from HSW.
  - The 115 vs 115.5 conflict. This pass adds three more sources: classiccardatabase ×2 for 115.5, Conceptcarz for 115.
  - 6.70 × 15 tires and 6 V.
- Shipping/curb weights by body, apart from those below.
- Part AD-2061 and which side it fits: not in the C&G catalog, and no other source found. Still OPEN.

### C&G catalog (1932-56 car catalog PDF, brakes section, pp. 27-33 per the printed footers), https://cdn.shopify.com/s/files/1/0698/4879/3225/files/CG-32-56-Car-Catalog.pdf?v=1756120375
- Rear drum "49-54 Pass AB-1126, 10\", except wagon and sedan delivery". **[REPO]**, already in the repo from C&G's website.
- Front drum: no 1954 Ford passenger entry. It lists "49-53 Pass 0A-1125, 10\" drum", "55-56 Pass B5A-1125-USA, 11\" drum" and "52-54 Merc B5A-1125-USA, 11\" drum". **[NEW]** (the C&G website front-drum listing was already in the repo).
- Master cylinder: "52-56 Pass B5A-2140, without power". Rebuild kit: "52-56 Pass B5A-2004, without power". Filler cap: "52-56 Pass AB-2162-C, metal". B5A-2140 is **[REPO]** (Mac's B5A-2140-B); the kit and cap are **[NEW]**.
- Wagon-specific brake parts: "49-56 Pass 8A-1225/1180, except wagon and sedan delivery" vs "49-56 Wagon 8M-1225-A/1180". Also "49-56 Pass 8A-1177-A ... 1-3/8\" I.D." vs "49-56 Wagon B7A-1177-A, 1-1/2\" ID". **[NEW]**. The extraction lost the item headings: 1180/1225 are rear hub/drum-assembly-group numbers and 1177 is a grease seal by Ford basic-number convention, but this is inference.
- Front wheel bearing numbers 8A-1201, 8A-1202, 8A-1216 and 8A-1217 for "49-54 Pass". **[REPO]**
- AD-2061: **not present** in the catalog.

## 6. Prices and weights

### Cited Findings
- Sunliner: $2,164 (six) and $2,241 (V8), [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm). Classiccardatabase gives $2,043 base, 3,334 lb (V8), [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344). **CONFLICT.**
- Mainline Ranch Wagon 59A (six): $1,846, 3,294 lb, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- Conceptcarz gives two internally inconsistent sets of Crestline figures, [CCZ](https://www.conceptcarz.com/s2033/ford-crestline.aspx):
  - Sedan: $1,900 / 3,160 lb
  - Victoria: $2,130 / 3,300 lb, or $2,060 / 3,190 lb
  - Skyliner: $2,240 / 3,330 lb, or $2,165 / 3,200 lb
  - Sunliner: $2,240 / 3,350 lb, or $2,165 / 3,235 lb
  - Country Squire: $2,415 / 3,685 lb (8-passenger), or $2,345 / 3,565 lb (6-passenger)
  - The two sets probably correspond to V8 and six-cylinder versions. This is inference.

### Gaps
- Mainline and Customline sedan and coupe prices: not found.

### Repo status
- **[NEW]** All per-body prices and weights here, and the Sunliner price conflict ($2,043 vs $2,164 six / $2,241 V8).

## 7. VIN / serial and data plate decoding

### Takeaway
The serial has 10 characters: engine letter, year digit "4", assembly plant letter, body/series letter, then a six-digit unit number starting at 100001. "A" marks the six and "U" the V8. The plate is on the left front door pillar.

### Cited Findings
- Format: digit 1 = engine; 2 = model year; 3 = assembly plant; 4 = series and body style; 5-10 = production number. The plate is on the left front door pillar, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954); [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
- Engine prefixes: six starts at A4-100001; V8 starts at U4-100001, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954); [CCD-Sunliner](http://www.classiccardatabase.com/specs.php?series=5092&year=1954&model=26344)
- Plant letters with ending serials (six), as given by the source: A 165959; B 161398; C 165497; G 196269; D 202233; E 188571; K 173157; L 162069; U 166654; M 168505; N 174160; R 149189; S 172860; P 178501; F 235822, [CCD-Ranch](https://w.classiccardatabase.com/specs.php?model=26328&series=5088&year=1954)
- The 1953 equivalent (same scheme): in B3FC123456, B = 239 V8, 3 = 1953, F = Dearborn, C = convertible, 123456 = unit number. Engine letters ran from A (base six) to P (police), [Old Cars Weekly](https://www.oldcarsweekly.com/features/its-all-in-the-numbers-fords-serial-numbers-1950-1980)
- Real plate example: body 73B, color M-C, trim AM, production code "1K 82A", serial U4AG-164461 (Customline Fordor). The owner was unsure what "82" meant, [Jalopy Journal](https://www.jalopyjournal.com/forum/threads/1954-ford-data-plate-identification.199160/)
- Other real VINs: U4RG122722 (Customline 4-door sedan), [classic.com](https://www.classic.com/veh/1954-ford-customline-4-door-sedan-u4rg122722-WYgJRG4/). U4GF106226 (Skyliner), per the search-result title only; the page was not fetched, [classic.com](https://www.classic.com/veh/1954-ford-crestline-victoria-nw70vVn/)

### Inferences
- The Old Cars Weekly example shows F = Dearborn in 1953. In the 1954 examples the 4th letter "G" appears on Customline Fordors (U4AG, U4RG), which suggests G = Customline Fordor. This is unverified.

### Gaps
- No sourced table maps plant letters to cities for 1954, apart from F = Dearborn in 1953.
- No sourced 1954 table for the 4th-character body/series letters, trim codes, or production date codes.

### Repo status
- **[REPO]** The serial format, plant codes and body letters. The repo's codes-electrical.md is more complete and has already resolved G = Mainline/Customline sedans and coupes.
- **[NEW]** classiccardatabase's per-plant ending serial numbers for the six (A4 prefix).

## 8. Changes 1952 → 1953 → 1954

### Cited Findings
- 1952: new body with a one-piece curved windshield and large glass areas. Crestline launched as the top trim with the Victoria, Sunliner and Country Squire. The V8 was the flathead, [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline); [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)
- 1953: minor styling and trim changes only, [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline)
- 1954 changes:
  - Facelift with the central "bullet" grille, [NZCC](https://www.pressreader.com/australia/new-zealand-classic-car/20180326/282093457271298)
  - OHV Y-block V8 replaced the flathead; the six grew to 223 cu in; ball-joint front suspension; wheelbase 115.5 in (+0.5 in), [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm)
  - Skyliner and Crestline Fordor added; Customline 2-door Ranch Wagon added, [HSW](https://auto.howstuffworks.com/1954-ford-crestline-sunliner-convertible.htm)
  - Country Squire changed to fiberglass panels, [WP-1952](https://en.wikipedia.org/wiki/1952_Ford)
- The Crestline name was replaced by Fairlane for 1955, [WP-Crest](https://en.wikipedia.org/wiki/Ford_Crestline)

### Gaps
- Exact 1952-53 six specifications (215 cu in, 101 hp) and flathead V8 specifications (110 hp) were not fetched. Those figures are model knowledge and UNVERIFIED.

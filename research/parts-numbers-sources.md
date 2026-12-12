# Ford part numbers and 1954 parts data sources

Researched 2026-12-04 by web search. URLs at bottom were all seen by the researcher.

## 1. Part number structure
**prefix-basic-suffix** (fordification).
- **Prefix:** decade letter (A 1940s, B 1950s), year digit, car line (A Ford car, M Mercury). In 1954 it is 3 characters: **B4A = released for the 1954 Ford car**. The 4th (engineering office) letter started in 1959. Carryover parts keep their original prefix (8A 1949, 1A 1951, B2A 1952, B5A 1955).
- **Basic number:** what the part is, not what it fits. Left/driver side odd, right side even.
- **Suffix:** revision, A first, skips I.
- Engineering numbers (castings/drawings, e.g. ECG-6015, EBU) are a separate system from service numbers. No authoritative ECG/EBU decode found.
- Body panels/trim prefix the basic number with a body-style code (B8A-6304290). Hardware uses S suffix (353577-S).
- **Earlier year prefixes** (MAFCA Tech Q&A "Ford Part Numbers", Rick Black, read 2026-12-11 at https://archive.mafca.com/tqa_partnumbers.html because mafca.com now returns 404): T to 1927, A 1928-31, B 1932 (4 cylinder), 18 1932, 40 1933, 48 1935, 68 1936, 78 1937, 81A 1938, 91A 1939, 01A 1940, 11A 1941, 21A 1942, 69A 1946, 79A 1947, 89A 1948. The table lists 18 and 40 twice with different ranges (18 1932-33 and 1932; 40 1933-34 and 1933); the code uses the first year. It notes the 1937-41 V8-60 used different prefixes than the V8-85. Carryover applies here too: 68-3571 is a 1936-released part still fitted in 1954.

**Basic number groups** (fordification, written for 1964-72 trucks, blocks date to 1940s):

| Range | Covers |
|---|---|
| 1000s | wheels, hubs, drums |
| 1500s | tires |
| 2000s | brakes |
| 3000s | front axle, front suspension, steering |
| 4000s | rear axle, driveshaft |
| 5000s | frame, springs, exhaust |
| 6000s | engine |
| 7000s | transmission, clutch |
| 8000s | radiator, grille, water pump, fan |
| 9000s | fuel, manifolds, carburetor, air cleaner |
| 10000s | generator, regulator, battery, instruments |
| 11000s | starter, ignition switch, light switch |
| 12000s | coil, distributor, plugs |
| 13000s | lamps, horn |
| 14000s | wiring |
| 15000s | clock, lighter, accessory lamps |
| 16000s | fenders, hood |
| 17000s | speedometer, wipers, mirrors, bumpers |
| 18000s | shocks, heater |
| 19000s | radio, accessories |

## 2. Sources
| Source | 1954 coverage | Structure | Free? | Terms |
|---|---|---|---|---|
| Concours Parts 1949-59 PDF | Strong (brakes p.24) | Ford-style + vendor suffixes (-K, -R, -RK), years, exclusions, illustrations | Free PDF | **Forbids copying and automated collection** (sec. 3.1, 5) |
| Bob Drake (Shopify) | Mostly 1932-48; 124 items tagged 1954 | Ford-style SKUs | Browse free; structured JSON | ToS not found |
| Mac's Auto Parts | 49-59 Ford/Merc, 10k+ parts | Own SKU + "legacy #" (sometimes later-year) | Browse free | Affiliate paused |
| C&G Ford Parts | 1932-56 car PDF | Own SKUs, no Ford cross-ref | Free PDF | Terms not read |
| Dennis Carpenter | Sells 1952-56 car parts online (e.g. BA-7603110-D windshield seal, 1954 Skyliner and 1952-54 Victoria/convertible); the PDF checked earlier had none, see 2026-12-11 notes | Original Ford numbers | Free PDF | |
| The Henry Ford drawings | 1903-57 engineering drawings by part number | No online index (except Model A/T) | $30/drawing | No reproduction rights conferred |
| Factory 1949-59 parts books | Authoritative master list | Text + illustrated | Paid | Copyright unclear |

No free structured database of 1950s Ford service numbers exists. No vendor data feed.

## 3. Worked example: 1954 front brake, one wheel (Concours 2026, excl. wagon/sedan delivery)
| Part # | Description | Years |
|---|---|---|
| 8A-2001-154-K | Front shoes and linings (kit) | 49/54 |
| 8A-2035 | Shoe retracting spring | 49/54 |
| 8A-2041 | Adjusting screw | 49/54 |
| 8A-2049 | Adjusting screw spring | 49/54 |
| 8A-2A094 | Hold-down kit | 49/59 |
| AD-2061 / AD-2062 | Front wheel cylinder RH / LH, 1-1/8" | 49/56 |
| 2127 | Wheel cylinder rebuild kit | 49/59 |
| B4A-2078 | Front brake hose, 14-1/4" (new 1954) | 54/56 |
| 2149, 2150-R | Hose gasket, connector bolt | |
| 2814 (8A-2814-B) | Hose clip to frame | |
| 2092 | Adjusting hole cover | |
| B4A-1193-R | Front brake baffle gasket | 54/56 |
| 8A-1201-B, 8A-1202, 8A-1216-A, 8A-1217 | Front wheel bearings and cups | 49/54 |
| 1102-RK | Front hub kit | 54/59 |
| APK-260 | Wheel cylinder to backing plate hardware | |
| B4A-2002-AK | 1954 brake overhaul kit | 54 |

Missing: backing plate, drum, anchor pin. C&G 154-2001-A front shoes are 10" x 2-1/4". Mac's 49-37174-1 (11") is 1955-58, does not fit 1954.

## Takeaways
1. Key on the **basic number**; store prefix and suffix. B4A only means "released 1954"; most 1954 parts are 8A/1A/B2A carryovers.
2. Vendor numbers are Ford-like, not Ford. Keep vendor SKUs in a separate cross-reference table.
3. The factory 1949-59 parts book is the only complete source.
4. Data entry is manual or licensed. Concours forbids scraping; others unverified.
5. 1954 is a split year: new ball-joint front end parts (B4A) plus 1949 carryover brake internals. Fitment needs year ranges and body-style exclusions.

## URLs
https://www.fordification.com/tech/partnumbers_overview.htm · https://fordification.com/tech/partnumbers_regular.htm · https://www.oldcarsweekly.com/features/ford-by-the-part-numbers · https://mafca.com/tqa_partnumbers.html · https://www.ford-trucks.com/forums/304332-what-does-ecg-mean.html · https://concoursparts.com/pdf-catalogs/ · https://concoursparts.com/wp-content/uploads/2026/03/2026-49-59-catalog.pdf · https://concoursparts.com/terms-and-conditions/ · https://cgfordparts.com/pages/catalogs · https://cgfordparts.com/front-brake-shoes-49-70-pass-10-drum-x-2-1-4-wide-see-list-154-2001-a.html · https://www.macsautoparts.com/1952-1954-ford-and-mercury-brake-shoe-hold-down-kit-49-26440-1.html · https://www.macsautoparts.com/relined-front-brake-shoes-11-x-2-1-4-ford-except-station-wagon-sedan-delivery-49-37174-1.html · https://www.cuelinks.com/campaigns/macsautoparts-affiliate-program · https://bobdrake.com/collections/1954?page=3 · https://www.nexpart.de/eshops_allgemein/downloads/katalog_DCA-CAR-TRUCK.pdf · https://www.thehenryford.org/collections-and-research/digital-resources/popular-topics/ford-parts-drawings

Not checked: C&G 1932-56 PDF, Early Ford Store, Bob's Classic Auto Glass, Bob Drake and Mac's terms.

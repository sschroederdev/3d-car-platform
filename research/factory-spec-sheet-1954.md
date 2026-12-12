# Ford's 1954 specification sheet

Read 2026-12-11 from https://over-drive-magazine.com/wp-content/uploads/2025/10/1954-Ford-I-6-and-V-8-AMA-1-25.pdf (25 page images; PDF page numbers match the printed ones). Facts only are recorded here. The scan is not in the repo.

## What it is
The Automobile Manufacturers Association's Consolidated Specification Questionnaire, filled in by Ford Division, Ford Motor Company, for the Customline six and V8. Dated January 5, 1954, revised January 15 and March 1954.

- It is Ford's own data for 1954, so the app marks it `factory`. It is not a parts book or a shop manual.
- It covers the Customline four-door sedan or equivalent. There is no Crestline column. Weights, body dimensions and body equipment may differ on a Crestline and are not used in the app.
- A model read the page images. Every value entered in `data/` was read twice, the second time at a larger size. It holds no wiring connections and none were derived from it.

## What it settles

| Question | Answer | Page |
|---|---|---|
| Voltage and ground | 6 V, positive terminal grounded | 8 |
| Wheelbase | 115.5 in | 1 |
| Torque rpm | Ranges: six 193 lb-ft at 1000-2200, V8 214 at 1800-2200. Both numbers quoted on the web are ends of the range | 1 |
| Generator, regulator, starter | FBC-10000-A (V8), FAA-10000-A (six); FAC-10505-A1 or A2, 34-36 A; FAC-11001-B | 8 |
| Coil, distributor | 8BA-12029; FAE-12127-A (V8), FAA-12127-C (six) | 9 |
| Spark plugs | Champion H-10, 14 mm. The 18 mm plugs shown before were 1955 data | 9 |
| V8 points and timing | 0.014-0.016 in, 6 BTDC | 9 |
| Drums | 10 in front and rear | 15 |
| Fuel tank | 17 gallons | 6 |
| Coolant, oil, Fordomatic | V8 21 qt with heater, 5 qt without filter, 19 pt | 6, 7, 14 |
| Water pumps on the V8 | One. The app said two | 7 |
| Oil pressure | Warning lamp | 10 |

## Where it disagrees with itself
- Standard axle with Fordomatic: page 1 gives 3.31 for both engines, page 15 gives 3.31 for the six and 3.54 for the V8.
- Overall steering ratio: 25.4 on page 1, 25.3 on page 17. The app gives neither.
- Normal oil pressure: "45-55 @ 30-40" on page 6 in a column headed rpm. The unit is unclear, so the app leaves it out.

## Not in the sheet
Battery group, wire colors or routing, drum and shoe numbers, brake line routing, paint and trim codes, serial plate location.

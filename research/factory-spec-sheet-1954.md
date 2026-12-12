# Ford's 1954 specification sheet

Read 2026-12-11 from https://over-drive-magazine.com/wp-content/uploads/2025/10/1954-Ford-I-6-and-V-8-AMA-1-25.pdf (25 page images; PDF page numbers match the printed ones). Facts only are recorded here. The scan is not in the repo.

## What it is
The Automobile Manufacturers Association's Consolidated Specification Questionnaire, filled in by Ford Division, Ford Motor Company, for the Customline six and V8. Dated January 5, 1954, revised January 15 and March 1954.

- It is Ford's own data for 1954, so the app marks it `factory`. It is not a parts book or a shop manual.
- It covers the Customline four-door sedan or equivalent. There is no Crestline column. Weights, body dimensions and body equipment may differ on a Crestline. The parts database does not use them. The 3D model does, because nothing better is published, and the viewer says so next to each shape.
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

## 239 V8 parts taken from it

Read again 2026-12-11 for the engine, fuel and cooling parts, each value twice, the second time enlarged.

| Part | Values | Page |
|---|---|---|
| Layout | 90 degree V, right bank 1-2-3-4, left bank 5-6-7-8, two side mounts in front and one at the transmission extension | 2 |
| Heads, pistons | Cast iron, 7.2 to 1, no optional head. Aluminum flat head pistons, 17.78 oz | 2 |
| Rings, pins, rods | Three rings. Pin 0.9120-0.9123 x 2.979-2.985 in. Rod 6.320-6.324 in center to center | 3 |
| Crankshaft | 49.50 lb, five mains, journal 2.4980 in, crankpin 2.1880-2.1888 in. No vibration damper on the V8, timing marks on the crank pulley | 3, 4 |
| Cam drive | Chain, 56 links, 1.00 in wide, 0.375 in pitch, cast iron sprockets | 4 |
| Valves | Intake head 1.642-1.652 in, exhaust 1.505-1.515 in, rocker ratio 1.4272, solid tappets | 4, 5 |
| Exhaust | Single with crossover, reverse-flow muffler, 2 in pipes | 6 |
| Fan and belt | Three unequally spaced blades, 18.50 in. One belt for fan, pump and generator, 44.0 in outside | 7 |

Page 10 also places the ignition switch at the lower left of the instrument panel and the dimmer on the toe board, and says charge and oil are lamps while temperature and fuel are electric gauges. That is useful for an interior view.

## Chassis and body figures used in the 3D model

Read 2026-12-11 and 2026-12-12. Chassis figures are on pages 12 to 18, body figures on pages 20 to 22. The model in `scripts/car/` follows these.

| Part | Values |
|---|---|
| Clutch (V8) | 10 in outside, 6-3/4 in inside, facings 0.125 in thick |
| Drive shaft | 2.75 in diameter, 53.06 in long, 0.065 in wall |
| Flywheel and starter pinion | 146 and 9 teeth |
| Wheels and tires | 15 x 5K, five 1/2-20 studs on a 4-1/2 in circle, 6.70 x 15, 753 revolutions per mile |
| Drums and linings | 10 in. Front 10.85 x 2.25 x 0.187 and 0.232 in, rear 10.85 x 1.75 x 0.187 in |
| Cylinders | Front 1.125 in, rear 0.875 in, master 1.00 in |
| Front coil spring | 15.24 in free, 9.9 in loaded, 4.03 in inside diameter |
| Rear leaf spring | 53 x 2 in, five leaves |
| Steering | Worm and two-tooth roller, 20.1 to 1. Wheel 18 in, its center 15.0 in from the center of the car |
| Overhang | Front 35.1 in, rear 47.6 in |
| Bumpers above the road | Front 14.3 in (guards 13.4), rear 12.8 in (guards 12.0) |
| Glass | Windshield 56.0 in wide, 44 degrees from upright. Rear window 56.9 in wide, 43 degrees |
| Trunk opening | 50.1 in wide at the top, 44.0 at the bottom, 22.3 high |
| Front seat | Edge 13.0 in above the floor, cushion 18.2 in deep, wheel to seat back 13.8 in |
| Rear seat | Edge 13.5 in above the floor, cushion 19.0 in deep |
| Pedals | 6.5 in of travel |

The battery case in the model is BCI group 2, 10 3/8 x 7 1/8 x 9 3/8 in, from the [BCI size chart](https://batterycouncil.org/wp-content/uploads/2023/10/BCI-Group-Sizes.pdf), page 9.

## Where it disagrees with itself
- Standard axle with Fordomatic: page 1 gives 3.31 for both engines, page 15 gives 3.31 for the six and 3.54 for the V8.
- Overall steering ratio: 25.4 on page 1, 25.3 on page 17. The app gives neither.
- Normal oil pressure: "45-55 @ 30-40" on page 6 in a column headed rpm. The unit is unclear, so the app leaves it out.

## Not in the sheet
Battery group, wire colors or routing, drum and shoe numbers, brake line routing, paint and trim codes, serial plate location.

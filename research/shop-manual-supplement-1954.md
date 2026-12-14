# Ford's 1954 shop manual supplement: specification tables

Form 7098-54, January 1954, pages 151 to 159. Scan: [sources/ford-7098-54-shop-manual-supplement-scan.pdf](sources/ford-7098-54-shop-manual-supplement-scan.pdf), PDF pages 48 to 52. Read 2026-12-13. Every value used in `data/` was read twice, the second time enlarged. `source_ref` format: `Ford 7098-54 p.153 (scan PDF p.49)`.

The part records in `data/1954-ford/parts/` carry the clearances and torques. The torque list is in the knowledge article `kb-torque`. This file keeps the part numbers, what changed and what is still unclear.

## Part numbers

| Part | Number as printed | Page |
|---|---|---|
| Wheel | 8A-1015-D | 151 |
| Brake assembly, passenger car | front OA-2010-11, rear AB-2209-10 | 151 |
| Brake assembly, wagon and Courier (11 in) | front MA-2010-11A, rear MA-2209-10C | 151 |
| Steering gear | AB-3504 | 152 |
| Front coil spring | AD-5310-D, -E, -F, -G, -H, -J | 153 |
| Rear spring | standard AD-5560-A, service -B; heavy duty AB-5560-G, service -H; wagon AB-5560-L, service -M | 153 |
| Cylinder block | V8 EBU-6010, six EBP-6010 | 154 |
| Cylinder head | V8 EBU-6085, six EBP-6085 | 154 |
| Camshaft | EBU-6250, EBP-6250 | 154 |
| Valves | EBP-6505 for both engines | 154 |
| Main bearings | EAG-6331, 1CM-6331 | 154 |
| Valve spring | EAA-6513 | 155 |
| Clutch disc | V8 AE-7550-B, six 8HA-7550-B | 155 |
| Pressure plate | V8 AE-7563-A, six 1A-7563-A | 156 |
| Radiator | AD-8005-G-J and AD-8005-H (15 qt), AE-8005-G-H (20 qt), AE-8005-J (19.5 qt) | 157 |
| Belt | EAA-8620-B, EBU-8620-A | 157 |
| Water pump impeller | EBU-8512, EAA-8512 | 157 |
| Thermostat | EAA-8575-A, EAA-8575-B, EBR-8575-A | 157 |
| Carburetor | EBU-9510, EBP-9510 | 157 |
| Fuel pump | EAN-9350-A, EAN-9350-B | 157 |
| Fuel tank | EBU-EBP-9002-C (17 gal), 9002-B for Ranch Wagon and Courier (19 gal) | 157 |
| Generator | six FAA-10000-A, V8 FBC-10000-A; service FAA-10002-B and FAA-10002-A | 157 |
| Regulator | FAC-10505-A | 158 |
| Battery | FDA-10655-A, -D, -G | 158 |
| Starter, drive, brushes | FAC-11001-B, 1CM-11350-G, 18-11055 | 158 |
| Distributor | V8 FAE-12127-A, six FAA-12127-C | 158 |
| Coil | 8BA-12029 | 158 |
| Condenser | V8 FAB-12300-A, six 7RA-12300-C | 158 |
| Spark plug | 7RA-12405, H-10 | 158 |
| Horns | high FAB-13832-E, FAC-13832-A, -B; low FAB-13833-B, -C, FAC-13833-E | 159 |

## What it changed
- **V8 timing.** 6 BTDC is for the automatic. Standard and overdrive cars take 3 BTDC, up to 6 on higher octane regular (page 158). The specification sheet gives 6 without naming a transmission, and the app repeated that.
- **Tires by body.** A Victoria or convertible with the automatic takes 7.10 x 15 at 24 front and 21 rear. The app gave 6.70 x 15 for every car.
- **Vacuum booster.** The combination fuel pump was standard with Overdrive or Fordomatic (page 52), not just optional.
- Numbers from Ford replaced vendor or forum numbers on the block, camshaft, fuel tank and both clutch discs. The old numbers stay in `notes`.

## Where it disagrees with the specification sheet
| Item | Supplement | Sheet |
|---|---|---|
| Camber | +1/4 to +1 1/4 | 0 to +1 |
| Generator current limit | 34-38 A | 34-36 A |
| V8 rod bearing clearance | 0.0005-0.0021 in | 0.0007-0.0025 in |
| Piston ring gap | 0.010-0.027 in, headed "max" | 0.010-0.020 in |
| Coil draw | 5.0-5.5 A stopped, 2.75-3.0 A idling | 5 A, 3 A |

## Still unclear in the tables
- Which car takes which front spring. AD-5310-E has the sheet's 15.24 in free height.
- Which engine each main bearing number and each fuel pump number fits.
- EBP-6505 sits under "6505-6507 Valves" without saying intake or exhaust.
- The starter drive table prints FAG-11001-B where the starter table prints FAC-11001-B, likely a misprint.
- The idle speeds on page 159 (475-500 standard, 425-440 automatic in Drive) sit among the Interceptor carburetor tables, so the automatic figure is not in the app.
- Brake lining wear limit: the fraction is blurred in the scan. It looks like 1/32 in above the rivets. Not in the app.
- The V8 oil pump table lists a driven gear and no rotor, which supports the sheet's gear pump. It gives no pump number, so B5AE-6600-A is still open.

## Not in the scanned pages
Wiring diagram, brake drum, shoe and cylinder numbers, shock numbers, paint and trim codes. Pages 6-37 (V8 and six overhaul) and 116-150 are not in the scan; if the book has them, they are worth scanning.

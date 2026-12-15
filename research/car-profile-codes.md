# Codes on the car: engine, castings and part tags

Researched 2026-12-14 by WebSearch/WebFetch for the car profile (`data/1954-ford/profile.json`, decoders in `src/lib/codes.ts`). Plate codes (serial, body, paint, trim, production date) are in [codes-electrical.md](codes-electrical.md) section 1 and are not repeated here. Every value comes from a fetched page or Stefan's 7098-54 scan. Certainty: **H** factory; **M** two or more agreeing secondary sources; **L** one forum post or other-year data.

## Date codes

| Fact | Source | Type | Cert. |
|---|---|---|---|
| Ford date codes read year digit, month letter, day. Month letters A to M with I skipped (A Jan ... H Aug, J Sep ... M Dec). Example on the page is from the 1970s | https://fordification.com/tech/datecodes.htm | enthusiast | M as a Ford scheme, L for 1954 |
| Y-block timing cover: date stamped on the flat spot on top, e.g. 5B16 = Feb 16 1955, same month letters | https://www.ford-trucks.com/forums/384545-1955-239-a-54-or-a-55-a.html | forum (truck) | L |
| A block date is also cast into the side of the block near the starter. One poster describes a different block code (year, month 1-9/0/A/B, day letter, line) and cites a service bulletin | same thread | forum (truck) | L, the decoder does not use it |
| Plate production month letters seen on 1954 cars: B, C, G, H with the dealer's reading | codes-electrical.md 1.7 | dealer plates | M |

The decoder marks any month letter not yet seen on a 1954 plate, and every casting date, as a pattern to check on the car.

## Casting numbers and engine plant

| Fact | Source | Type | Cert. |
|---|---|---|---|
| EBU = 239 V8, 1954 cars only, Dearborn and Cleveland versions. EBV = 239 1955 truck (small cam bearings). EBY = 256 1954 Mercury. EBP = 223 six 1954 on. EAA = 215 six 1952-53, 223 in 1954. ECG 272, ECZ 292/312 (1956-57) | https://www.jalopyjournal.com/forum/threads/y-block-engine-id-casting-numbers-fyi.789702/ (John Mummert's list, reposted) | forum citing a Y-block reference | M |
| Casting ID location: Cleveland blocks on the side above the oil filter; Dearborn blocks near the distributor, above the generator | same | forum | L |
| Block casting number EBU-6015; EBU-6010-E is the block part number | https://www.ford-trucks.com/forums/384545-1955-239-a-54-or-a-55-a.html | forum | L |
| Block EBU-6010, head EBU-6085, cam EBU-6250, carburetor EBU-9510 | Ford 7098-54 p.154, p.157 | factory | H |
| Intake manifold basic number 9425 (ECZ-9425-A on a swapped engine) | https://www.ford-trucks.com/forums/1643396-y-block-year-identification.html | forum | L |
| Water pump body casting EBU-8505-A | https://marvelousparts.com/products/1954-ford-and-mercury-239ci-256ci-v8-ebu-8505a-rebuilt-water-pump-4-impeller-1 | vendor | L |
| CF mark at the top rear of the block near the distributor = Cleveland. Early 239s were Dearborn only; production moved during the 1954 model year; switch date not found | https://www.ford-trucks.com/forums/384545-1955-239-a-54-or-a-55-a.html | forum | L |
| Dearborn 239: 13-tooth distributor gear, cam journals about 2.05 in. Later: 14-tooth, about 1.9255 in. Head gaskets differ | same; engines-specs.md | forum | M |
| Where the engine serial number is stamped on a 1954 Y-block | not found | | gap |

## Part tags

| Part | Fact | Source | Type | Cert. |
|---|---|---|---|---|
| Distributor | No casting number. A Ford ID is stamped on the curved part of the base | https://www.ford-trucks.com/forums/814217-help-with-y-block-dist-identification.html | forum | L |
| Distributor | FAE-12127-A (V8), FAA-12127-C (six) | Ford 7098-54 p.158; AMA sheet p.9 | factory | H |
| Distributor | B4A-12127-A, 14-tooth, also listed for the 1954 239 | https://www.ford-trucks.com/forums/1102430-1954-239-ohv-engine-specs.html | forum | L |
| Carburetor | EBU is cast into the float chamber; Holley's manuals list several versions by transmission | https://www.jalopyjournal.com/forum/posts/12721095/ | forum | M (several posters agree) |
| Carburetor | EBU was introduced for the 1954 239 and carried into early 1955. Venturi size is on the back: 1 in on the EBU, 1 1/16 in on the ECG | https://www.fordbarn.com/forum/showthread.php?p=1931031 | forum | L |
| Carburetor | EBU-F with standard transmission, EBU-E with Fordomatic. Overdrive not stated | https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/ | magazine | M |
| Rear axle | A tag is held by a cover bolt and shows the ratio or tooth counts; often lost | https://www.ford-trucks.com/forums/55565-what-rearends-are-stock-for-1954-a.html | forum (1954 truck) | L for cars |
| Rear axle | 1954 car ratios by engine and transmission: see engines-specs.md 3. Ford's sheet disagrees with itself on the V8 Fordomatic standard ratio (3.31 p.1, 3.54 p.15) | Over-Drive; AMA sheet | magazine, factory | M |

## Plate and block, second pass (2026-12-15)

| Fact | Source | Type | Cert. |
|---|---|---|---|
| 1952-54 serial plate: driver's side door pillar (also lists door jamb and firewall plate as places to look) | https://www.jegs.com/tech-articles/decoding-ford-vin-numbers-a-complete-guide-for-cars-and-trucks-from-1946-to-today/ | vendor article | L (Old Cars Weekly puts 1952 on the right pillar) |
| A car 239 reads EBU on the left side of the block; truck 239s (from 1955) read EBV | https://www.ford-trucks.com/forums/1128836-engine-number.html | forum | L |

## Still open
- A 1954 factory source for the warranty plate location (two secondary sources say the driver's door pillar).
- Engine serial stamping location and whether it matches the car serial.
- A Ford source for the axle tag format on 1954 cars.
- Which carburetor letter overdrive cars used.

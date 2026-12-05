# OCMP 1954 Ford service bulletins: detail pass (2026-12-05)

Result: **no bulletin content could be read.** The site blocks automated fetching (robots_disallowed) for everything except a few pages already in the search index, and the scanned JPEGs themselves are blocked. No technical facts were extracted, so the facts table is empty. No values below come from memory.

## What was tried
| URL | Result |
|---|---|
| https://oldcarmanualproject.com/manuals/Ford/1954/Service%20Bulletins/index.html | Fetched. Plain text only, no hrefs exposed. Only date: "updated April 26, 2013" |
| .../Service%20Bulletins/index1.html | Blocked (robots_disallowed) |
| .../Service%20Bulletins/ (directory) | Blocked (robots_disallowed) |
| https://oldcarmanualproject.com/robots.txt | Blocked |
| .../Service%20Bulletins/image8.html (guessed) | Blocked |
| .../Service%20Bulletins/images/n_1954%20Ford%20Service%20Bulletins%20(007).jpg (guessed image path) | Blocked |
| https://web.archive.org/web/2023/https://oldcarmanualproject.com/manuals/Ford/1954/Service%20Bulletins/index1.html | Blocked (permission prompt not answered) |
| image7, image111, image294, image320 .html (found via search) | Fetched. Navigation text and image filename only; scan not visible to the fetcher |

## (1) Gallery structure (confirmed) and corrected bulletin table

Confirmed from fetched pages:
- Per-page URLs follow `https://oldcarmanualproject.com/manuals/Ford/1954/Service%20Bulletins/imageN.html`, N = 1 to 325 ("image 7 of 325" on image7.html).
- Two scan sets. Image 7 = `n_1954 Ford Service Bulletins (007).jpg`; image 111 = `(111)`; image 294 = `n_1954 Ford Service Bulletins 2 083.jpg`; image 320 = `... 2 109.jpg`. So set 2 likely starts at image 212 (= "2 001"). Inferred from two data points, **uncertain**.
- Gallery pages dated "November 7, 2012"; index page "updated April 26, 2013".
- Other indexed pages not opened: image279.html, image290.html, image304.html (same structure expected).

Which image numbers belong to which bulletin: **unknown**. The mapping needs the scans to be viewed. Every bulletin URL stays the index page until then.

Index corrections (from re-reading index text, entry numbers as shown on the page):
| Index entry | Number | Correction | Certainty |
|---|---|---|---|
| 25 | 54-G-33 | Entry ends with a colon and no subject. Entry 26 is most likely its subject line (truck auxiliary transmission lubricant capacity, series 700-800 tandem; ten "musts" for engine overhaul). Merge `ocmp-unnumbered-26` into 54-G-33 | probable, not verified on scan |
| 27 | 54-G-54 | Index text literally reads "54-G-54". No 54-G-34 entry exists on the page. Numbering sequence (33 before it, no other 50s) suggests 54-G-34, but only the scan can settle it. Keep as listed, flag `possible_misprint: 54-G-34` | unresolved |
| all | dates | No bulletin dates on the index page. All stay `unknown` | confirmed |

All other rows in `research/ocmp-bulletins-index.md` match the index page; no changes.

## (2) Facts table
| system | fact | value | bulletin | page URL | certainty |
|---|---|---|---|---|---|
| (none) | No scan content was readable | | | | |

No conflicts with `research/tech-specs-knowledge.md` can be checked, since no facts were extracted.

## (3) Gaps and next steps
1. Scans are not reachable by WebFetch. Needs a human (or an approved browser tool) to open `image1.html` to `image325.html`, or the thumbnail index, and record first-page image number per bulletin.
2. Highest-value scans to read first for the 1954 Ford car: 54-G-28 (power seat/window/top motor wiring), 54-G-32 (239 block/head/gasket combinations), 54-G-20 (valve lash), 54-G-13 and 54-G-18 (239), 54-G-12 (Ford brakes, electric wipers, camshaft), 54-G-54/34 (1954 power brakes), 54-G-19 (power windows), 54-G-17 (1954 convertible top).
3. Wayback Machine route was not tried to completion (permission prompt unanswered). Approving web.archive.org may unlock index1.html and image JPEGs.
4. Copyright: per `decisions/copyright.md` (not read in this pass), store facts and links only, not scan images.

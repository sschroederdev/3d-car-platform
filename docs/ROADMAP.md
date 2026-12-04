# Roadmap

## MVP: 1954 Ford wiring (30 days, ~60-80 hrs)

| Week | Work | Done when |
|---|---|---|
| 1 | Source an original 1954 sheet, scan it; fill voltage and ground polarity from the shop manual; full electrical parts list in `parts/electrical.json` | No PLACEHOLDER electrical parts |
| 2 | Every wire in `connections/electrical.json` with page refs; trace SVG in Inkscape with ids | `npm run validate` passes, no PLACEHOLDER wires |
| 3 | Deploy to Cloudflare Pages; wire up report endpoint and analytics | Works on your phone at the car |
| 4 | Claude crop-by-crop check; meter 3-5 circuits; 10-20 KB entries; pre-order button; forum post | Post live |

If week 2 slips: ship charging, starting, ignition, lighting first.

## Success metric (30 days after post)
- 50 visitors who highlight a circuit
- 5 owner corrections
- 10 signups for "1952-53 next", 3 pre-order clicks

**Stop** if under 50 engaged users and zero payment intent. **Widen** to 1949-59 Ford cars and trucks if adjacent-year requests show up.

## Not yet built
- [x] Pre-order button (set VITE_PREORDER_URL)
- [x] "1952-53 next" signup link (set VITE_SIGNUP_URL)
- [x] Report endpoint: functions/api/report.ts (bind KV REPORTS)
- [ ] KB entries linked to components
- [ ] Multi-vehicle routing
- [ ] PWA offline cache

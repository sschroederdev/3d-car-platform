# Notes for Claude

- Read `docs/ARCHITECTURE.md` first.
- Data lives in `data/<vehicle>/`; never invent wire colors, gauges or connections. Unknown facts stay out or are marked `unverified` with a `source_ref`.
- Never let a vision model produce the netlist. Use it only to check hand-entered rows against a cropped region and report disagreements.
- Run `npm run build` (includes validation) and `npm test` before calling work done.
- No Claude attribution in commits or PRs.
- No em dashes in docs or UI copy.

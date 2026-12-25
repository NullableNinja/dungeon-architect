# 20261225-claude-chatgpt-int-share-001 — the share card on Remodel's layout code

- Change ID: 20261225-claude-chatgpt-int-share-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- Task: queue item 8 (doc 33 §C5) after merging #41 (base 6af5b2b; new `src/v04/share/` and `tests/share-card.test.ts`, 8 passed).
- **Wired (small):** `ui/FranchiseEditor.tsx` ShareSection draws the card ahead of the tap (`useShareCard`: route chits from the draft floor plan, `tileCode` glyphs, a tone per kind, Tiles and Traps stats) and shows **Share card** once it is ready: the native share sheet with the PNG and the code where file sharing works, else a PNG download. The button stays hidden where a canvas cannot draw (tests, old browsers).
- New `tests/share-card-remodel.test.ts` (1).
- **Evidence:** tsc 0; share-card-remodel, v09-remodel, v08-franchise-ui: 31 passed. Native share on a phone not tested (no device).

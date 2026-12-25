# 20261225-claude-chatgpt-int-town-001 — the Town wears doc 59's art

- Change ID: 20261225-claude-chatgpt-int-town-001
- Date: 2026-12-25 UTC. Actor: Claude (integration engineer sub-agent, ChatGPT backlog). Branch `chatgpt-int` from `claude/focused-ptolemy-0g8hln` f3d6f58 (v0.16.0). Not pushed.
- Task: queue item 17 wiring (doc 59 §4) after merging #68 (T1), #70 (T2) and #73 (T3).

## Reviews and merges
- #68 base `claude/focused-ptolemy-0g8hln`@6a32b1c; #70 base `codex/town-t1`@31f5af6 (contains #68's head); #73 base `codex/town-t2`@817353b (contains #70's head). Each diff stays inside `art-source/town-library/`, `src/v04/art/v05/town/`, the ledger and Codex work logs.
- Validator after each merge: T1 PASS 33, T2 PASS 31 (cumulative 64), T3 PASS 30 (cumulative 94). Ledger conflicts: both sides kept.
- Galleries reviewed (t1/t2/t3 street, motion, interiors). Creative notes: the lit windows read as warm paper rather than glow; the facades have alpha 253 inside (not 255), invisible on screen.

## Wiring
- `tools/process-v05-art.py` new `town` step (masters -> `town/`): base layers full canvas (lossless, then baked), lit layers as an overlay of only the pixels that differ from the base (3 px margin) cropped to their box, animated parts cropped to the part's common box, strips full size (sky opaque q80, ridge/road/bunting alpha q86), interiors opaque q80. Boxes and each piece's art `top` go to `artLibrary.json` `town`.
- `tools/bake-paper-outline.py`: the Town base layers of buildings and props (20 files) get the 9 px edge on their 2× canvas; the canvas is padded, baked and cropped back, so the edge is cut flat at the ground line and at a signpost's arrow tip. Not listed in the runtime `paper-baked.json` (the Town draws no CSS outline).
- `art-source/town-library/validate.py`: the delivery checks now run on the PNG masters; the runtime file is either Codex's lossless handoff (checked as before) or the processed output (base: same size, baked bytes match the lock, the edge removes no art; overlays no larger than their canvas). It still passes on #73's untouched tree.
- `src/v04/ui/town/`: `TOWN_ART` drops the stand-ins and names each part's motion (cycle, busy, smoke, state); facade states pick the state frames (Treasury crates by supply crates affordable, Boardroom envelope sealed while one waits, Training desks, Notice Board notes left today, Shareholders portraits by buyouts). The facade draws base + lit overlay (fades in while the building is in the middle or has something waiting) + parts. Sky strip with the lava pulse per tile on the far layer, ridge strip on the mid layer, road and bunting strips, signposts with the district on the board, a bench per district, lamp posts (lit) in front of every other gap, the lot art for closed departments, the directory shows each facade. Signs and tags hang from the art's top.
- `town.css`: the CSS facades, fence, smoke puffs, towers, volcano and kerb are gone. Motion is opacity and transform only: step swaps (`tw-f2`, `tw-f3`), smoke rise-and-fade, the lava pulse; parts animate only on buildings within two of the middle; Reduced motion stops every part on frame 1.

## Evidence
- `npx tsc --noEmit` 0. `vitest` v1-town, v1-system-lint, v1-a11y, v10-navigation: 70 passed. `python3 -I tests/test_art_processor.py` OK. Town validator PASS 94 (and per batch 33/31/30). `bake-paper-outline.py --check` 612/612 baked.
- `npm run build` OK; dist 46,092,425 -> 46,910,230 bytes (+817 KB, the Town art); entry chunk 1,739,457 -> 1,751,936 bytes.
- Screenshots 390 × 844 at DSF 3 (Chromium, local preview on port 4827): street, the Forge lit, a frame later, Uptown.

## Issues found
- **sky-base.png wrap smear (art):** the outer ~150 px of the sky strip were smeared to make it wrap; the 4 px check passes but the streaked cloud and glow band are visible at each tile seam on the phone. Ask Codex for a sky strip that tiles by design.
- The six interior bands are processed (`town/interior-<id>-base.webp`) but have no screen seam yet.

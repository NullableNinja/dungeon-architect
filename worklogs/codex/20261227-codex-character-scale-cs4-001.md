# 20261227-codex-character-scale-cs4-001

- Change ID: 20261227-codex-character-scale-cs4-001
- Date/time 2026-12-27 UTC
- Actor Codex, with independent visual verification of Spider HR and Gremlin IT by Career Copy
- Topic `codex/character-scale-cs4`, target `claude/v1-a1`
- Base `ea3c48323d40b1febd57f9897ad8dfb01f0d2aa3`
- Status ready for review

## Scope and decision

CS4 continues Tommy’s papercraft rollout with four recognizable small or tiny crew members. We checked each existing A1 appearance, identifying props and neutral presentation tag before drawing the same look. The canonical first Spider HR look is `spider_hr_a_01`.

| Look | Recognizable details and action | Idle height | Action height |
|---|---|---:|---:|
| `hellhound_courier_01` | Burgundy messenger cap and scarf, leather satchel, open-jawed lunge | 295 px | 276 px |
| `spider_hr_a_01` | Gold cat-eye glasses, plum abdomen and blank clipboard, lime approval cue | 295 px | 295 px |
| `gremlin_it_01` | Swept blond quiff, red headset and rust laptop, crouched by the wired router | 190 px | 183 px |
| `gargoyle_night_guard_01` | Slate wings, terracotta horns, key ring and brass badge, stone-fist counter | 295 px | 294 px |

Every pose rests at exclusive bottom y720, with a clean transparent surround and zero painted near-white edge run. Spider HR’s small lime diamond is a separate paper piece, matching the existing action cue. Gremlin IT’s amber signal remains part of the router silhouette.

## Evidence

- `python3 -I art-source/character-scale/validate.py --batch CS4` passed four looks. The unchanged source validator also passed a scratch union of 23 looks from CS1 through CS4.
- The official `tools/process-v05-art.py --root <isolated art tree>` encoded four 512 × 256 RGBA WebP strips with no anomalies. The four measured runtime idle bottoms all sit at 0.9375 of a cell.
- The official outline bake completed four files with zero skips. The resulting runtime strips total 32,972 bytes and match their outline lock hashes. The full checkout’s `python3 -I tools/bake-paper-outline.py --check` returned zero unbaked files out of 642 targets, with two existing CSS fallbacks outside CS4. Visual review of the baked strips over both backgrounds confirmed the small pose cues survive at display scale.
- `python3 -I tests/test_character_scale.py` passed both tests covering source geometry and the processor replacement path.

See the [idle lineup](../../art-source/character-scale/gallery/cs4-lineup.webp) and [idle/action contact sheet](../../art-source/character-scale/gallery/cs4.webp). Both use the 420 px CS1 Knight as the human reference against cream and basalt. Evidence covers source geometry and installed native runtime art. In-encounter captures were outside this batch’s evidence.

## Integration

Integrate after CS1 #98, CS2 #100 and CS3 #102. Keep the four batches in manifest order, retain both sides’ ledger entries and preserve the changed derived registry entries by exact look. The edited registries are `src/v04/art/v05/.process-cache.json`, `src/v04/engine/lookMetrics.json` and `tools/paper-baked.lock.json`. Check each source batch and the combined outline lock after integration.

## Commit record

- Ledger marker `<!-- change: 20261227-codex-character-scale-cs4-001 -->`

# 20261227-codex-character-scale-cs3-001

- Change ID: 20261227-codex-character-scale-cs3-001
- Date/time 2026-12-27 UTC
- Actor Codex, with Career Copy on Skeleton Clerk and Goblin Shaman
- Topic `codex/character-scale-cs3`, target `claude/v1-a1`
- Base `ea3c48323d40b1febd57f9897ad8dfb01f0d2aa3`
- Status ready for review

## Scope and decision

CS3 continues Tommy’s approved papercraft roster rollout with four existing looks. The artists checked the shipped artwork, role cues and neutral presentation tags before redrawing each pose. The gallery shows both poses on the shared floor with the CS1 Knight as the 420 px reference.

| Look | Recognizable details and action | Idle height | Action height |
|---|---|---:|---:|
| `goblin_shaman_a_01` | Feather crown, striped staff and purple spiral cast | 295 px | 295 px |
| `skeleton_clerk_a_01` | Flat cap and ledger with a pressed green leaf, opened forward | 420 px | 420 px |
| `mummy_records_clerk_01` | Square brass spectacles and hardbound record book, bandage lash | 420 px | 420 px |
| `orc_union_rep_01` | Burgundy cap and work suspenders, raises a blank studded sign | 590 px | 650 px |

Every pose rests at exclusive bottom y720. The Orc keeps the same drawing scale when the sign rises. Each production source cell has a transparent surround and zero near-white edge run.

## Evidence

- `python3 -I art-source/character-scale/validate.py --batch CS3` passed all four looks. The unchanged validator also passed a scratch union of all 19 CS1, CS2 and CS3 entries.
- The official `tools/process-v05-art.py --root <isolated art tree>` encoded four 512 × 256 RGBA WebP strips with zero anomalies. The Orc’s measured runtime idle bottom is 239/256 after the processor’s alpha threshold. The other three measure 240/256. The true-scale renderer uses each measurement to anchor the art.
- The official outline bake completed four files with zero skips. The resulting runtime strips total 54,034 bytes and match their lock digests. The full checkout’s `python3 -I tools/bake-paper-outline.py --check` returned zero unbaked files out of 642 targets, with two existing CSS fallbacks outside CS3.
- `python3 -I tests/test_character_scale.py` passed both tests, covering the geometric source gate and the processor replacement path.

See the [idle lineup](../../art-source/character-scale/gallery/cs3-lineup.webp) and [idle/action contact sheet](../../art-source/character-scale/gallery/cs3.webp) on cream and basalt. Evidence covers source geometry and installed native runtime assets. Native encounter screenshots were outside this batch’s evidence.

## Integration

After CS1 #98 and CS2 #100, keep the manifest entries in CS1, CS2, CS3 order and preserve the derived registry entries by exact look. The edited registries are `src/v04/art/v05/.process-cache.json`, `src/v04/engine/lookMetrics.json` and `tools/paper-baked.lock.json`. Preserve the separate ledger entries and galleries. Validate each batch and recheck the outline lock after integration.

## Commit record

- Ledger marker `<!-- change: 20261227-codex-character-scale-cs3-001 -->`

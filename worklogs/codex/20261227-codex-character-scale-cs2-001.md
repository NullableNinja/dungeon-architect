# 20261227-codex-character-scale-cs2-001

- Change ID: 20261227-codex-character-scale-cs2-001
- Date/time 2026-12-27 UTC
- Actor Codex, with Career Copy on Mimic Accountant and Kobold Trap Technician
- Topic `codex/character-scale-cs2`, target `claude/v1-a1`
- Base `ea3c48323d40b1febd57f9897ad8dfb01f0d2aa3`
- Status ready for review

## Scope and decision

Tommy approved the wider rollout and the second papercraft lineup. CS2 redraws four exact existing look IDs using the approved costume, prop, facing and color for each. The project’s art pipeline encodes their shipping sprites and supplies the same white outline used elsewhere. The source gallery shows both poses of these four monsters with the CS1 Knight as the 420 px reference.

| Look | Distinguishing detail | Idle height | Action height |
|---|---|---:|---:|
| `mimic_accountant_a_01` | Burgundy ledger chest and unfurling receipt | 190 px | 190 px |
| `kobold_trap_technician_01` | Tool belt, wrench and spring trap | 295 px | 295 px |
| `minotaur_middle_manager_01` | Gray shirtsleeves, pale tie and braced clipboard | 590 px | 527 px |
| `dragon_cfo_01` | Folded wings, pocket watch and abacus | 690 px | 682 px |

Each pose rests at exclusive bottom y720. The Dragon uses at least 30 px clear overhead and 33 px at the action cell sides. The extra side space gives the 9 px outline enough clearance after resizing.

## Evidence

- The canonical `python3 -I art-source/character-scale/validate.py --batch CS2` passed four looks. A scratch union of the CS1 and CS2 source manifests passed all 15 look checks.
- The official `tools/process-v05-art.py --root <isolated art tree>` produced four 512 × 256 RGBA WebP strips with zero anomalies. The final verification used three processor cache hits and re-encoded the adjusted Dragon. The pre-outline idle bottoms are all 0.9375 of a cell.
- The official outline bake completed four files with zero skips. The resulting runtime strips total 57,804 bytes and match their lock digests byte for byte. The full checkout’s `python3 -I tools/bake-paper-outline.py --check` returned zero unbaked files out of 642 targets, with two existing CSS fallbacks outside CS2.
- `python3 -I tests/test_character_scale.py` passed both tests, covering the validator rejection cases and the established processor replacement path.

See [idle lineup](../../art-source/character-scale/gallery/cs2-lineup.webp) and [idle/action contact sheet](../../art-source/character-scale/gallery/cs2.webp). Visual review covered both cream and basalt. Native encounter screenshots were outside this batch’s evidence.

## Integration

Coordinate with CS1 PR #98. Keep CS1 followed by CS2 in the canonical source manifest and preserve both libraries, galleries and ledger histories. Retain each branch’s derived changes in `src/v04/art/v05/.process-cache.json`, `src/v04/engine/lookMetrics.json` and `tools/paper-baked.lock.json` by look ID. Validate CS1 and CS2 individually and run the outline bake check after integration.

## Commit record

- Ledger marker `<!-- change: 20261227-codex-character-scale-cs2-001 -->`

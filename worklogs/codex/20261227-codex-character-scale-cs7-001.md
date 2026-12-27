# 20261227-codex-character-scale-cs7-001

- Change ID: 20261227-codex-character-scale-cs7-001
- Date 2026-12-27 UTC
- Actor Codex, original art and production verification
- Branch `codex/character-scale-cs7`
- Target `claude/v1-a1` at `b0fa028a`

## Work performed

- Redrew 32 existing hero looks, four each for Knight, Mage, Cleric, Rogue, Ranger, Barbarian, Bard and Paladin. Used each current two-pose sprite as the identity, gear, color and choreography reference and the approved CS1 masters as the matte cut-cardstock reference.
- Reviewed the new sheets alongside the original pairs. The new figures retain the individual faces, ages, costumes, hero kits and expressions. Palettes and symbols preserve differentiation between the existing variants. All poses face left.
- Centered each pair on two transparent 768 × 768 cells, with a 420 px visible height and an exclusive bottom of 720 at alpha >40. Kept the separate gestures where shown in the originals and left white die cutting to the official runtime baker.
- The Bard sheet had partially transparent backing from generation. I recovered alpha from the incoming mask and checked the clean silhouettes on cream and basalt.
- The gallery uses display-scale samples on cream and basalt. CS7 follows the 31 approved entries already on A1. The rest of the hero roster belongs to later batches. Claude owns merge and in-game acceptance.

## Verification

- The canonical source validator reported `PASS: 32 looks` for CS7 and `PASS: 63 looks` for the assembled prior and new masters. All 64 new frames measured exactly 420 px high and centered at the exclusive floor y=720. The smallest horizontal margin was 116 px. The near-white edge run was zero in every frame.
- The official scoped processor wrote all 32 strips without anomalies. The official outline bake baked all 32 with zero skips. The final WebPs total 468,916 bytes compared with 618,094 for the originals at these same IDs. All strip dimensions are 512 × 256 RGBA and both poses have clear runtime gutters.
- All 32 measured idle metrics are `[0.3906, 0.9375]`. The refreshed A1 base added 25 upstream outline-lock entries. The scope check preserved all of them, all earlier character batches and every other cache/metric/lock key. Each updated runtime digest matched its lock.
- `python3 -I tests/test_character_scale.py` passed 2 tests and `python3 -I tests/test_art_processor.py` passed 4.
- The final checkout outline check reported 667 of 667 sprites registered with zero waiting to bake. Two existing sprites retain the CSS fallback.
- The combined optional bundle runner crossed its fixed 180-second timeout at 187.6 seconds on the shared workspace. It reported entry JS 552,964 / 575,000, entry CSS 102,703 / 108,000, live JS 825,167 / 950,000, all JS 952,200 / 1,100,000, all CSS 147,277 / 156,000 and largest lazy chunk 61,125 / 80,000 bytes gzip. An isolated repeat was started.

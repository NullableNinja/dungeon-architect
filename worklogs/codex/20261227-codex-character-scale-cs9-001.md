# 20261227-codex-character-scale-cs9-001

- Change ID: 20261227-codex-character-scale-cs9-001
- Date 2026-12-27 UTC
- Actor Codex, original art and production verification
- Branch `codex/character-scale-cs9`
- Target `claude/v1-a1` through CS8 `33f10b80`, itself based on A1 `b0fa028a`

## Work performed

- Redrew 32 existing hero looks, four each for Knight, Mage, Cleric, Rogue, Ranger, Barbarian, Bard and Paladin. Used each current two-pose sprite as the identity, gear, color and choreography reference and the approved CS1 masters as the matte cut-cardstock reference.
- Reviewed the new sheets alongside the original pairs. The new figures retain the individual faces, ages, costumes, hero kits and expressions. Palettes and symbols preserve differentiation between the existing variants. All poses face left.
- Centered each pair on two transparent 768 × 768 cells, with a 420 px visible height and an exclusive bottom of 720 at alpha >40. Kept the separate gestures where shown in the originals and left white die cutting to the official runtime baker.
- The gallery uses display-scale samples on cream and basalt. CS9 follows the 72 character-scale entries present in the CS8 predecessor. The rest of the hero roster belongs to later batches. Claude owns merge and in-game acceptance.

## Verification

- The canonical scoped source validator reported `PASS: 32 looks`. All 64 frames have an exact 420 px visible height, common exclusive floor y=720, at least 106 px horizontally clear, and zero near-white edge runs.
- Reviewed the exact 64-pose gallery with the approved CS1 knight on the common floor on cream and basalt. The 32 original runtime strips for these look IDs total 627,148 bytes on the CS8 predecessor.
- The cumulative source validator reported `PASS: 104 looks` across the 72 predecessor masters and these 32 exact sources.
- The canonical processor encoded all 32 strips, 576,798 bytes before bake, with no anomalies. Baked all 32 outlines with zero skips. The 32 final 512 × 256 RGBA WebPs occupy 487,432 bytes together and match the 32 lock digests and all owned processor keys.
- Verified zero waiting to bake across 667 registered sprites with the two existing CSS fallbacks. All 32 new idle metrics are [0.3906, 0.9375]. The 72 earlier entries and other registries match the CS8 predecessor. The app code and dependencies are byte-identical; all metrics tables, actor keys and numeric-pair shapes match the predecessor.

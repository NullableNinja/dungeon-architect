# 20261227-codex-character-scale-cs11-001

- Change ID: 20261227-codex-character-scale-cs11-001
- Date 2026-12-27 UTC
- Actor Codex, original art and production verification
- Branch `codex/character-scale-cs11`

## Work performed

- Redrew 32 existing hero looks, four each for Knight, Mage, Cleric, Rogue, Ranger, Barbarian, Bard and Paladin. Used each current two-pose sprite as the identity, gear, color and choreography reference and the approved CS1 masters as the matte cut-cardstock reference.
- Reviewed the new sheets alongside the original pairs. The new figures retain the individual faces, ages, costumes, hero kits and expressions. Palettes and symbols preserve differentiation between the existing variants. All poses face left.
- Centered each pair on two transparent 768 × 768 cells, with a 420 px visible height and an exclusive bottom of 720 at alpha >40. Kept the separate gestures where shown in the originals and left white die cutting to the official runtime baker.
- The gallery uses display-scale samples on cream and basalt. The CS11 registry entries will follow the complete CS10 predecessor. The rest of the hero roster belongs to later batches. Claude owns merge and in-game acceptance.

## Verification

- The canonical scoped source validator reported `PASS: 32 looks`. The 64 source frames register at exactly 420 px high and y=720, with at least 113 px horizontal clearance and zero near-white edge runs. The Barbarian render included a 1–3 alpha haze. The extraction dropped it while retaining the approved silhouettes.
- The official encoder resumed from 25 fully decoded outputs at their original canonical cache keys and encoded the seven remaining. Its scoped output had no anomalies and all 32 outlines baked without skips.

- Immediate predecessor `53b7a826` on `codex/character-scale-cs10`.
- The canonical scoped source gate passed 32 looks. The official processor and outline bake ran on the exact same masters. The whole checkout has zero sprites waiting to bake. All 32 runtime SHA-256 digests and the expected cache and metrics rows matched.
- The 32 final 512 × 256 WebP strips occupy 478,454 bytes. Their previous versions occupied 636,886 bytes. The 152 earlier character-scale entries were preserved. App code, dependencies and metrics table/actor keys and value types match the predecessor.

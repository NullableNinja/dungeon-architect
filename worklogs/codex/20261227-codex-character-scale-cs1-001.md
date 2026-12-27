# 20261227-codex-character-scale-cs1-001

- Change ID: 20261227-codex-character-scale-cs1-001

Codex · 2026-12-27 UTC · Queue 44 · `codex/character-scale-cs1` for `claude/v1-a1` · base `ea3c4832`

## Source artwork

The canonical CS1 batch covers Slime Intern, Goblin Grunt, Ogre Bouncer and one existing look from each of the eight hero classes. All 11 strips have two 768 × 768 RGBA cells and the y720 floor. Both galleries put every species and class on the same floor with the approved Knight as the human reference.

The five already approved strips are copied byte-for-byte into the official character-scale library. The approved burgundy-shield Knight design supplies the new Knight pose pair. Five new hero pairs retain their existing presentation and class props.

| Look | Source | Presentation |
| --- | --- | --- |
| `slime_intern_a_01` | Approved exact strip | n |
| `goblin_grunt_a_01` | Approved exact strip | n |
| `knight_a_01` | Approved burgundy-shield reference redrawn as transparent cells | f |
| `mage_a_02` | New square-wand and grimoire poses | m |
| `cleric_a_01` | Approved exact strip | f |
| `rogue_a_01` | New hood and twin-dagger poses | f |
| `ranger_a_02` | New leaf mantle and bow draw poses | m |
| `barbarian_a_06` | New fur-clasp and double-axe poses | n |
| `bard_a_02` | New feathered cap and lute poses | m |
| `paladin_a_01` | Approved exact strip | f |
| `ogre_bouncer_a_01` | Approved exact strip | n |

This is the standard CS library delivery. It does not change the size table, presentation registry, feature flags or scene layout. The runtime uses the canonical 512 × 256 generated strips, the existing die-cut bake, and generated true-scale metrics. PR #96 is a separate full-resolution battle-art overlay on its five exact IDs. Queue item 37’s Monster Mixer remains in PR #93.

## Evidence

- `python3 -I art-source/character-scale/validate.py --batch CS1` validates all exact IDs, both poses, painted heights, clear margins and the unbaked paper edge.
- All six newly drawn heroes have 420 px idle height. In action, the original drawing scale is retained as the fighter crouches or extends a prop. Every new and reused pose has the y720 exclusive alpha baseline.
- View the delivered [idle lineup](../../art-source/character-scale/gallery/cs1-lineup.webp) and [idle/action gallery](../../art-source/character-scale/gallery/cs1.webp).
- The standard art processor on an isolated source tree wrote 11 WebPs and reported no anomalies. The standard outline pass baked 11, skipped zero, and its repeat `--check` found zero pending outputs.
- The 11 installed WebPs total 145,378 bytes. Each is a 512 × 256 RGBA strip with both poses populated. The installed bytes match their outline lock digests. Only these IDs changed in the compiled asset cache, outline locks, and generated look measurements.

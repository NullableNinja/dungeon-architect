# 20261227-codex-row2-foundry-001

- Change ID: 20261227-codex-row2-foundry-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and stage integration QA
- Branch: `codex/row2-foundry-backgrounds`
- Base: `codex/row2-sewer-backgrounds` at `7c1ba4660bdef42ce6f4976c2d6bbbee415a1baa`
- Status: ready for Claude’s review

## Artwork

The Forge Floor sits beside its shift-transfer desk and a crane claw holds a crooked inspection tag. The Casting Line uses a split mold, sample dies and a lever press. The Slag Yard’s tipping cart feeds a scrap-sorting screen. The Tool Crib holds the return wicket and a row of tool hooks. The Crucible Pour keeps the Foundry’s folded Heart inside a ribbon of molten metal above a casting cup and the overtime clerk’s filing desk.

The ordinary v1 painting uses a dedicated source that feeds the existing `foundry-battle` runtime ID. Dungeon 5’s selected final gate uses the repainted `foundry-boss_final-v3` source at its established ID. The dry foreground is clear across all five scenes. Legacy Foundry art and portrait stages remain available at their existing paths.

## Evidence

- The checked-in art writers checked 32 distinct Foundry output slots and emitted five changed 960 × 640 WebPs. The original Forge Floor, old Heart furnace and v0.4 fallback retained their SHA-256 hashes.
- The checked-in `art-source/biome-library/stages/validate.py --biome foundry`, run against the exact delivery sources, passed all 16 slots and refreshed the Foundry and shared final-gate contact sheets. The measured room and Heart floors are 637, 638, 647, 632, 636. The largest strong open-floor edge share is 0%, and the smallest ordinary room thumbnail difference is 27.84/255.
- The actual stage resolver returned four ordinary IDs among staffed D5 rooms and the established `foundry-boss_final-v3` for its final gate.
- Chromium at 390 × 844 loaded the game assets and matched their server SHA-256 values to the checkout. Both comparisons use an isolated copy of `tests/fixtures/saves/8h.json` staffed by the game engine. The ordinary fight uses its real roll from tile 0 to tile 2 with seed `row2-foundry-room:0`. The final gate uses a real roll across the alarm threshold at turn 30 with seed `row2-foundry-crucible-pour`, with an action pose visible. The previous and painted backgrounds differ only inside their respective arena boxes.

## Review

This topic targets Sewer [#107](https://github.com/NullableNinja/dungeon-architect/pull/107) after Vault [#104](https://github.com/NullableNinja/dungeon-architect/pull/104), Crypt [#101](https://github.com/NullableNinja/dungeon-architect/pull/101) and Basement [#97](https://github.com/NullableNinja/dungeon-architect/pull/97). Retarget once those batches reach `claude/v1-a1`. A merge preview against `claude/v1-a1` at `bc77628a` surfaced a conflict in `PROJECT_LEDGER.md`. Claude’s relocated look JSONs, renderer and true-scale code kept their upstream blobs in that preview.

## Commit record

`<!-- change: 20261227-codex-row2-foundry-001 -->`

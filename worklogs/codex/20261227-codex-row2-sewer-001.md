# 20261227-codex-row2-sewer-001

- Change ID: 20261227-codex-row2-sewer-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and stage integration QA
- Branch: `codex/row2-sewer-backgrounds`
- Base: `codex/row2-vault-backgrounds` at `111a29f646984097e3cab5b1cf74428e760eca81`
- Status: ready for Claude’s review

## Artwork

Valve Junction now serves as a shift dispatch desk. Wastewater workers compare samples at the Overflow Channel, recover screenings and a lost umbrella in the Grate Gallery, and file stray rubber ducks in the Lost Ducks Office. Deep inside the Treatment Plant, a folded green Heart powers the filtration equipment and the final discharge desk. All four rooms keep their work surfaces and water behind a dry open actor floor.

The ordinary v1 painting uses a dedicated source. The existing art processor gives it precedence at `sewer-battle`. Dungeon 4’s active final gate keeps the `sewer-boss_final-v4` ID, including its existing dedicated source path. All biome-library legacy assets and portrait walks retain their current source files and runtime wiring.

## Evidence

- The checked-in art writers checked 32 distinct Sewer output slots and emitted five changed 960 × 640 WebPs. The original valve junction, old Heart pumpworks and v0.4 fallback retained their SHA-256 hashes.
- The checked-in `art-source/biome-library/stages/validate.py --biome sewer`, run against the exact delivery sources, passed all 16 slots and refreshed the Sewer and shared final-gate contact sheets. The measured room and Heart floors are 614, 635, 620, 614, 617. The largest strong open-floor edge share is 0.0526%, and the smallest ordinary room thumbnail difference is 24.30/255.
- The actual stage resolver returned four ordinary IDs among staffed D4 rooms and the established `sewer-boss_final-v4` for its final gate.
- Chromium at 390 × 844 loaded the game assets and matched their server SHA-256 values to the checkout. Both comparisons use an isolated copy of `tests/fixtures/saves/8h.json` staffed by the game engine. The ordinary fight uses its real roll from tile 21 to tile 1 with seed `row2-sewer-room:0`. The final gate uses a real roll across the alarm threshold at turn 27 with seed `row2-sewer-treatment-plant`, with an action pose visible. The previous and painted backgrounds differ only inside their respective arena boxes.

## Review

This topic targets Vault [#104](https://github.com/NullableNinja/dungeon-architect/pull/104), after Crypt [#101](https://github.com/NullableNinja/dungeon-architect/pull/101) and Basement [#97](https://github.com/NullableNinja/dungeon-architect/pull/97). Retarget when those changes reach `claude/v1-a1`. A merge preview against `claude/v1-a1` at `bc77628a` surfaced a conflict in `PROJECT_LEDGER.md`. Claude’s relocated look JSONs, renderer and true-scale code kept their upstream blobs in that preview.

## Commit record

`<!-- change: 20261227-codex-row2-sewer-001 -->`

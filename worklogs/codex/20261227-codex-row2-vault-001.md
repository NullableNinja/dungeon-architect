# 20261227-codex-row2-vault-001

- Change ID: 20261227-codex-row2-vault-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and stage integration QA
- Branch: `codex/row2-vault-backgrounds`
- Base: `codex/row2-crypt-backgrounds` at `b7260feeaec140e5f137ceb8bb626f4351463a67`
- Status: ready for Claude’s review

## Artwork

Tommy’s row 2 direction makes the dungeon feel like a workplace. A jammed night deposit pouch links the existing vault door to an everyday bank chore. The Counting House has a hand-cranked mechanical sorter and stacked coin tracks. Deposit Box Corridor is the place where keys and claim slips are reconciled. The Coin Laundry feeds blank bills through copper rollers and hangs them to dry. The Infernal Audit suspends an oxblood paper Heart over a tall counting scale and confiscation drawers.

Vault’s ordinary and final v1 paintings resolve to `vault-battle` and `vault-boss_final`. The art processor now lets a dedicated variant-one source compile its output once, including the floor metadata. The original source files, v0.4 runtime backdrop and portrait walks retain their existing files and hashes. All four ordinary variants use the established stage table, and Dungeon 3’s final gate selects v1.

## Evidence

- Both official art writers checked 32 distinct Vault output slots. Five runtime WebPs were encoded at 960 × 640. The repeated processor run found zero changed outputs. The original strongroom source, original Heart source and v0.4 battle fallback retained their SHA-256 hashes. The art-wire regression `python3 -I tests/test_art_processor.py ArtWireStepsTest` passed.
- `python3 -I art-source/biome-library/stages/validate.py --biome vault` passed all 16 slots and refreshed the Vault and shared final-gate contact sheets. The measured room and Heart floors are 659, 626, 638, 608 and 649. The largest open-floor edge share is 0.001%, and the smallest ordinary-room thumbnail difference is 25.53/255.
- The current resolver returned four ordinary IDs across staffed Dungeon 3 rooms and `vault-boss_final` for its final gate.
- Chromium at 390 × 844 loaded the two real game assets and matched their server bytes to the checkout. The ordinary fight uses a real `rollDie` from tile 6 to staffed room 8 with fresh carried health and seed `row2-vault-room:0`. The final-gate test uses `previewGateBattle` with seed `row2-vault-audit` and captures a real combat action. Both use an isolated copy of `tests/fixtures/saves/raid-memo.json` and keep the same held battle frame across the previous/repaint pair. Both pairs are pixel-identical outside the arena.

## Review

This topic currently depends on Crypt [#101](https://github.com/NullableNinja/dungeon-architect/pull/101), whose base is Basement [#97](https://github.com/NullableNinja/dungeon-architect/pull/97). Retarget to `claude/v1-a1` after the earlier stages reach the integration branch.

## Commit record

`<!-- change: 20261227-codex-row2-vault-001 -->`

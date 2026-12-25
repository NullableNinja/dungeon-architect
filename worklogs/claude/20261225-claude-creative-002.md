# 20261225-claude-creative-002

- Change ID: 20261225-claude-creative-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude (Creative Director sub-agent), Tommy's battle-scene and new-dungeon requests
- Task ID and branch: `cd-battle-scenes`, fresh from origin/claude/focused-ptolemy-0g8hln at 0eb38e5 (v0.11.1 live record). One commit; not pushed (the lead merges and pushes).
- Base commit / target branch: 0eb38e5 / claude/focused-ptolemy-0g8hln
- Scope / owned paths: docs/56_BATTLE_SCENES.md (new), docs/57_NEW_DUNGEONS.md (new), docs/CHATGPT_QUEUE.md (items 14, 15), docs/style/character-audit/10-stages.webp (new), this work log, PROJECT_LEDGER.md. No product code.
- Status: ready for review

## Work performed
- Doc 56: an art request for 4 scenes per fight type per biome (8 × 4 × 4 = 128). Checked the 29 biome-library stages and the three v0.4 battle backdrops against the charter and an open-floor measure; kept 31 as variant 1, replaced the Basement v0.4 battle (floor too busy); 97 new scenes with places, cameras, grandeur ladder, file names, manifest with floor bands, validator, a session prompt and one block per biome (SC-1 to SC-8).
- Doc 57: seven new HQ dungeons (13 HQ themes + 2 Divisions = 15): Level B13, The Hold Line, The Server Pits, Inhuman Resources, The Brand Pit, Hall of Litigation, The Executive Floor; each with biome, landmark, shapes per visit, Lord (directors.json fields, ability ideas without numbers), supervisor, hero parties, the 16 battle places, the 27-file art list, the themeFor slotting and the batch plan.
- Queue: item 14 GO (SC-1..8), item 15 GO for ND-1 and ND-2, ND-3..7 HOLD.

## Evidence & reproducible steps
- Contact sheet of all stages (looked at): `docs/style/character-audit/10-stages.webp` (built with Pillow from src/v04/art/v05/stages and src/v04/art/backgrounds).
- Open-floor measure: luminance |dx| + |dy| > 24 share in the floor band below `floorBand.y + 16`, middle 80% of width, on the 1536×1024 sources: kept stages 0.002–0.043; v0.4 battle Basement 0.052–0.054, Crypt 0.034–0.037, Vault 0.023–0.027. Horizon of the v0.4 backdrops by max mean |dy| (blur 3): Basement 604, Crypt 603, Vault 552 (steps; manifest estimate 620).
- `python3 scripts/check_ledger.py --staged`: see the ledger entry.

## Outstanding decisions / defects / handoff
- Lead: how the battle picks a variant (proposal: per room slot by hash(dungeon, tile index)); the processor and art-library `variants`; `THEME_IDS` extension, `heroes.ts` reading the stored theme, the depth table with a 13-cycle.
- Tommy: approve the seven dungeons (ND-3..7 wait); the Board of Directors has six seats for thirteen Lords (bigger boardroom or rotation).
- Copy pass / narrative owner: every name and line in doc 57 is draft.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-creative-002 -->`
- Commit message contains the change ID.

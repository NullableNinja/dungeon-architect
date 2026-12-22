# 20261222-claude-v07-art-plumbing-001

- Change ID: 20261222-claude-v07-art-plumbing-001
- Date/time (timezone): 2026-12-22 23:35 (America/Chicago)
- Actor / role: Claude, front-end and tooling engineer (v0.7 asset integration plumbing, parallel worktree)
- Task ID and branch: V05-RAID-BOARD (DEC-038), doc 29 §14; worktree branch off claude/focused-ptolemy-0g8hln
- Base commit: b41e869
- Status: see ledger entry

## Work performed
- Processor (`tools/process-v05-art.py`): `--root DIR` for fixture trees; ids read from `src/v04/engine/types.ts` (`MONSTER_IDS`, `THEME_IDS`) instead of a hard-coded eight; monster looks from `art-source/v05/monster-library` and `art-source/roster-library` (look ids must be `<monsterId>_01`..`_06`; per-library `monsterCounts` checks), so `monsterLooks.json` now lists all 32 types (24 empty until batch 1); new `directors` step (director-library: 512 px idle/action cells to 1024×512 strips, portraits to 256) and `company` step (company-library entries by kind: stages/scenes 960×640, backgrounds 640×960, icons/badges/tabs/objectives 128, card frames 384×576, stamps 384×192, vignettes 512×384, two-pose investors 512×256). Every library is optional; missing ones are skipped; stats printing tolerates empty groups. Real-repo run: 515 images unchanged, anomalies none; only `monsterLooks.json` changed (24 empty keys).
- fx-library validator: batch 1 required, batch 2 (`fx_career_01`: grade_up, rarity_promotion, career_renewal; impact, magic, fps 12) optional but complete; entry/frame/empty-cell counts follow the batches present.
- Text loaders: `src/v04/engine/content07.ts` (light: merge/validate functions for directors, talents, careers, caseFiles, daily, audit, buyout, divisions; doc 29 hard length limits; `{placeholder}` whitelists per field; divisions loaded here so content05's tile text reads them) and `src/v04/engine/text07.ts` (placeholders built from the code strings, accessors, `TEXT07_SOURCE`). Files are read with the same eager `?raw` glob as content.ts; absent = placeholders, invalid JSON = one problem, invalid entries keep placeholders and are logged in dev. Counts: id sets are exact, line lists need one valid line at runtime (doc 29's "at least N" stays ChatGPT's delivery check).
- `monsters.json`: `salvageMonsters` keeps the file when only roster entries fail; each bad one falls back to roster07Text.ts.
- Name lookups now loader-backed: Director ability names (BattleView special banner, Directors screen, Chair blurb), Strategy Board branch names/blurbs/node titles, career grade titles (Legendary Distinction keeps its number) and path names, Case Files page names, division names (divisionTabs) and division tile text (tileText). `objectiveText` stays plain; daily.json lines show as a subtitle only when delivered.
- Art: `art05.tsx` gains `directorStripUrl`, `directorPortraitUrl`, `companyArtUrl`, `auditStageUrl`, `gradeBadgeUrl` (cell capped by `gradeBadgeCell`, careers.ts), `renewalStarUrl`, `DirectorSprite` (falls back to the crowned stand-in with identical markup) and `hasDirectorArt`. BattleView: optional `stage` URL prop (over boss and theme stages) and a Director branch (no CSS crown once the art exists). AuditView passes the item's stage (slot, or absurd). DirectorPortrait uses the portrait art when present. GradeBadge uses the badge art when present.
- Careers fx: `src/v04/ui/CareerFx.tsx` (`careerMomentBetween`, `useCareerMoment`, `CareerBurst`, `CareerMoments`): plays `grade_up` / `rarity_promotion` / `career_renewal` via FxSprite once in fx.json, else the existing `.v61-promo` confetti burst; mounted in CareerPanel.
- Save repair (decision: at load, not at render): `repairLook` in save.ts re-picks a look when it equals the bare type id and the type now has looks, keyed `${seed}:${uid}` (rollIdentity's key), so save, battle units and every screen agree and reloads are stable.
- Not touched: V04App, HomeScreen, RaidView, CrewScreen, GearScreen, CompanyScreen; no restyle (inline sizes only on new art images and the burst anchor).

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run`: 54 files / 644 tests passed (baseline 53 / 624 at b41e869). New tests/v07-art-plumbing.test.tsx (20): placeholders with no files, absent and broken JSON, good/bad fixtures for all eight files (tests/fixtures/v07-content/), monsters.json salvage, line helpers, look repair (direct and through decodeSave, idempotent), URL resolvers undefined, DirectorSprite/DirectorPortrait/BattleView stand-ins (one crown), BattleView stage override, audit stage choice, badge cell cap, career moment detection and confetti fallback.
- `python3 -I tests/test_art_processor.py`: 4 tests OK (processor on a generated fixture tree: roster looks, a rejected look id, director strip 1024×512 and portrait 256, company stage 960×640 and badge 128, all 32 types in monsterLooks.json, second run encodes 0, removing libraries removes their files; fx validator batch 1 alone, batch 1 + 2, incomplete batch 2 fails).
- `python3 art-source/fx-library/validate.py` and `python3 art-source/v05/monster-library/validate.py`: PASS. `python3 -I tools/process-v05-art.py`: encoded 0, unchanged 515, anomalies none. `npx vite build`: built.

## Outstanding decisions / defects / handoff
- Batch steps: validate, process, test, view at 390×844 (doc 29 §14.1).
- Not wired (other agents' screens or not built): biome-library processing/display (batch 4 realm kits), Strategy Board node icons and background, Case Files frames/binder/tabs/stamp, Briefing clipboard and objective icons, audit stamp, investors and certificate (no ceremony UI), Senior Auditor stage tint. Resolvers exist (`companyArtUrl(id)`).
- Flavour text (bios, lines, floor names, blurbs) has accessors but no UI yet beyond the daily subtitle.
- doc 29 §8.2's example page title is 30 characters (limit 28); the loader enforces 28.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v07-art-plumbing-001 -->`

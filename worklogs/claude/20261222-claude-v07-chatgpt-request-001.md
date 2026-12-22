# 20261222-claude-v07-chatgpt-request-001

- Change ID: 20261222-claude-v07-chatgpt-request-001
- Date/time (timezone): 2026-12-22 16:57 (America/Chicago)
- Actor / role: Claude, request-writer sub-agent for the production coordinator
- Task ID and branch: V05-RAID-BOARD (DEC-038), v0.7 content request; worktree-agent-a6ad50c7a24cfa1b7
- Base commit: 2155031
- Status: see ledger entry

## Work performed
- Read doc 25 (§D, §E), doc 24 (request model), doc 22 (art brief) and the v0.7 design.
- Inspected the consuming code: art05.tsx, art.tsx, tools/process-v05-art.py, art-source/v05/monster-library and fx-library manifests and validators, directors.ts, talents.ts, data07.ts, roster07Text.ts, careers.ts, album.ts, daily.ts, audit.ts, buyout.ts, content.ts, Directors.tsx, DailyBriefing.tsx, CaseFiles.tsx, AuditView.tsx, BattleView.tsx, the content JSON files.
- Wrote docs/29_V07_CHATGPT_REQUEST.md (boxed prompt, rules, four batches, D1–D9 specs, text schemas, acceptance, integration notes).
- Updated docs/25_CHATGPT_RESOURCE_LIST.md §D: D1–D9 READY with batch numbers and a pointer to doc 29.

## Decisions (judgment calls for review)
- Batches: 1 Directors + looks 01–02 of the 24 types (+ directors.json, monsters.json); 2 Strategy Board, career badges and promotion fx, Case Files (+ talents, careers, caseFiles JSON); 3 looks 03–06, Daily Briefing, Item Audit (+ daily, audit JSON); 4 boardroom/investors and the two Division realm kits (+ buyout, divisions JSON).
- Director full-body cells are 512 px (bosses), portraits 256 px; new monster looks use the v0.5 monster-library format exactly, ids `<monsterId>_01..06`, in a new top-level `art-source/roster-library`.
- Promotion effects go into fx-library batch 2 so FxSprite plays them by id with no new loader.
- Case Files frames vary by card kind (class card, story, champion) because cards have no rarity in code.
- Talent nodes have no ids in code: keyed by branch id + node number. Investor ids (`investor_01..06`) and realm ids (`postal`, `kitchen`) are fixed in the doc as provisional, since no code exists for them.
- Director names follow dungeons.json `lordName`, not the stale names in design §3.

## Evidence & reproducible steps
- Ids and effect texts were taken from the code; the career-path effect text and roster specs were printed with a throwaway vitest file (deleted, not committed).
- `python3 scripts/check_ledger.py --staged` exit 0.

## Outstanding decisions / defects / handoff
- Integration blockers (doc 29 §14): no Director art loader; processor hard-codes the 8 common types and only the v05 monster library; saved new-type monsters keep the bare type id as look; no loaders for the eight new text files; AuditView hard-codes the tower stage; no buyout UI or investor roster; no Divisions engine or ids.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v07-chatgpt-request-001 -->`

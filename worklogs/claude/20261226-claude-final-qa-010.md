# 20261226-claude-final-qa-010

- Change ID: 20261226-claude-final-qa-010
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead; the lead asked for the open Mediums fixed before the cut)
- Task ID and branch: FQ-01 · `claude/v1-final-qa`
- Base commit / target branch: a65c471 · hand-back to the lead
- Scope: `src/v04/ui/help/seen.ts`, `src/v04/ui/help/handbook.ts`, `src/v04/ui/help/handbookCore.ts` (comment), `src/v04/content/handbook.json` (three pages' numbers); test `tests/v1-explain.test.tsx`.
- Status: ready for review.

## Cause
B7 wrote Package A's split pages (`stars`, `hostile_takeover`, `overtime_shifts`) ahead of the feature. They were hidden until FeatureIds `stars` / `projects` / `overtime` joined `FEATURE_IDS`, which never happened: Package A gates itself (`projectsOpen`, `STARS.rewardsFrom`). So the Handbook showed only Package A's own engine-read drafts, `performance_stars` and `special_projects`.

On reading both sets: the split pages are lead drafts too (`handbook.json › drafts` lists them), not ChatGPT's house voice. Their numbers were from before doc 44's tuning:
- reviews at 6, 15 and 24 stars, where the engine has 9, 18 and 27;
- no mention that reviews start at Dungeon 4;
- Takeover crates "supply, rare and legendary", where the engine has 3 supply, then 2 rare;
- an Overtime example that implied pay grows each floor (it is flat, with a crate every 8th floor).

The existing number check could not catch this, because both the fallback and the JSON carried the same stale numbers.

## Fix
- **Visibility:** the split pages show, as the lead asked: one page per system, with an example line.
  - Stars is always open; stars count from the first raid.
  - Hostile Takeover and Overtime shifts show "Opens after Dungeon 6" until the Special Projects clear (`PROJECTS.opensAt`).
  - `PENDING_PAGE_FEATURES` and `pendingFeatureOf` are removed.
- **Numbers:** the fallback text in `handbook.ts` now reads every number from `STARS` and `PROJECTS`. `handbook.json` carries the same corrected sentences, so the voice is kept and the numbers are fixed.
- **Retired:** the weaker duplicates `performance_stars` and `special_projects` are hidden (`RETIRED_PAGES`). Their ids stay valid, so old links and seen marks still resolve. `petty_cash` has no duplicate and stays.
- The `PENDING_TOURS` lines are unchanged (no Show me tour without a FeatureId).
- No rule or value change.

## Evidence
- `tests/v1-explain.test.tsx` "FQ-01 …" (replaces "Package A pages stay hidden …"):
  - failed before (`stars: expected true to be false`) and passes after;
  - checks the rows on the 20 h Contents, the retired duplicates, the locks on a fresh company and after the D6 clear, and that each page's numbers are the engine's (`STARS.reviews`, `STARS.chests`, `STARS.rewardsFrom`, the Takeover laps and milestones, no "legendary", the ticket cap).
- The 19 test files that touch the Handbook: 449/449.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-010 -->`

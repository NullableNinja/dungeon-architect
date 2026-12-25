# 20261225-claude-v1-explain-001

- Change ID: 20261225-claude-v1-explain-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (cloud session handed B7 and B8 by the lead)
- Task ID and branch: v1.0 B7 (C6) and B8 (C7), `claude/v1-v1-explain`
- Base commit / target branch: a32660e (on 7b14ee7, the unreviewed WIP snapshot) / `claude/v1-v1-explain`
- Scope / owned paths: `src/v04/content/handbook.json`, `src/v04/ui/help/handbook.ts` (content and page registration), `src/v04/ui/help/seen.ts`, `src/v04/ui/help/Help.tsx` (one line), `src/v04/engine/unlocks.ts`, `src/v04/ui/guide/tours.ts`, `src/v04/ui/polish/memoLog.ts`, `src/v04/ui/rooms.ts` (one line), `src/v04/ui/reward/*`, `src/v04/ui/juice/revealCues.ts`, `src/v04/ui/InterimSupervisor.tsx`, `src/v04/ui/empire/BranchOffices.tsx`, `src/v04/ui/V04App.tsx` (ceremony cues, baseline hook), `art-source/ui-kit/validate.py`, tests, `docs/68_JUICE_CHECK.md`, ledger, this log
- Status: READY FOR REVIEW

## Work performed

- **Reviewed the WIP snapshot (7b14ee7).** It type-checked and its own test file passed (16/16). Kept all of it: 12 Handbook pages (9 for live systems, 3 for Package A), the explain-only memos, the old-save silent baseline (`EXPLAIN_MARK`), the tours, the permanent-supervisor moment, the promotion cues and the Settings-aware reduced motion in the shared reveal.
- **Fixed what the WIP broke.** The full suite had 6 failures: the four explain-only memos sat in the middle of `FEATURE_UNLOCKS`, which moved the schedule order other suites pin (`v09-red-tape`, `v10-battle-controls`, three in `v08-unlocks`), and `v06-help` expected every Handbook title in a company-less Contents, including Package A's hidden pages. Moved the explain-only entries to the end of the schedule (each still shares the one memo of its moment), updated the three `v08-unlocks` expectations to include them, excluded explain-only entries from the monotonic-milestone check and skipped hidden pages in `v06-help`.
- Repointed the WIP's dangling `docs/65` references to docs/43 C6 (doc 65 does not exist on this branch).
- **B8 audit:** added a per-save block to `tests/v1-explain.test.tsx` (fresh, 3h, 20h): chest, merge, Case File and permanent-supervisor reveals sound in full and reduced motion, animate in full only; the next promotion letter plays its cue plan in both modes. Wrote `docs/68_JUICE_CHECK.md`.
- Draft copy for the narrative owner is marked in `handbook.json › drafts` (all 12 pages) and in comments.

## Decisions

- Competitor Analysis meta (Intel Division, Market Research, Contract Terms, Hall of Records): Handbook pages only, opening with `site_visits`; no memo or tour inside `siteVisit/**` (copy team).
- Package A (Stars, Hostile Takeover, Overtime shifts): pages hidden until `FEATURE_IDS` has `stars` / `hostile_takeover` or `projects` / `overtime` or `projects`; tours wait in `PENDING_TOURS` for `data-spot="star-track"` and `data-spot="projects"`. Package A must add those ids and spots.
- The permanent-supervisor moment reuses the shared `RewardReveal` (an existing ceremony component) with sound pack 2's `review_stamp`; no new overlay.

## Evidence & reproducible steps

See the ledger entry for the gate results (tsc, vitest, LONG_GUARDS balance, build, validators, phone e2e).

## Risks / handoff

- Package A ids and spots above; if Package A picks other ids, edit `PENDING_PAGE_FEATURES` (seen.ts) and `PENDING_TOURS` (tours.ts).
- `RewardHost` is not on `useOverlay` yet (pop-up family).
- Copy is draft; numbers in the json are checked against the engine-read fallback by `tests/v1-explain.test.tsx`.

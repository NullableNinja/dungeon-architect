# 20261225-claude-crew-econ-003

- Change ID: 20261225-claude-crew-econ-003
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, game systems engineer (Crew economy)
- Task ID and branch: soak bot findings A and B (lead's request mid-build); worktree branch on top of 20261225-claude-crew-econ-002
- Status: fixed, not pushed

## Findings
From the soak report `docs/audits/soak/2026-12-25-4c8f199.md` (soak bot worktree), pinned repros `pinned-automerge-cross-division.json` and `pinned-automerge-audit-crew.json`.
- A: `promoteMonster` (roster.ts) used a local `posted` over `c.dungeons` only. A keeper posted in a parked division counted as unposted and inherited a donor's active post: two posts, one silently dropped on reload.
- B: `promoteDonors` excluded `lockedByRaid` only; the open audit's `crew` could be consumed; `repairAudit` then ends the run as fallen.

## Fix
- `roster.ts`: `onAuditCrew(c, uid)`; `promoteDonors` filters it out; `promotePreview` refuses an audit-crew donor; `promoteMonster` uses `divisionPostOf` for "has a post" and inherits only an active-track post.
- `staffing.ts` `autoMergeMonsters`: `eligible` excludes the audit crew (never keeper or donor). Its `posted` already used `divisionPostOf`, so "keep the strongest" ties and the final stationBest were already division-aware.

## Tests
- Fixtures: `tests/fixtures/soak/automerge-cross-division.json`, `automerge-audit-crew.json` (source, message, action, stateBefore).
- `tests/merge-soak-fixes.test.ts`: before the fix 3 of 6 failed (m:736 at 2 posts after a manual Merger; m:30 offered and used as a donor; an auditor accepted as a donor); after, 6 of 6 pass.

## Evidence
- `npx tsc --noEmit` 0.
- `npx vitest run --maxWorkers=2` (machine loaded by two simulator runs): 109 files passed, 1,721 tests passed, 75 skipped; 4 failed, all load: two 5 s UI timeouts in v10-guidance (and one follow-on), route-balance timeout, the 30 ms `v08-threat-advice` wall-clock bound. Rerun alone: v10-guidance, route-balance and merge-soak-fixes pass; the 30 ms bound read 32 ms with one simulator still running (it passed at the f6cfd0c baseline on a quiet machine). Re-checked quiet before hand-back: see 20261225-claude-crew-econ-004.

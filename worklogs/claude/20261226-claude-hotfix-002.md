# 20261226-claude-hotfix-002

- Change ID: 20261226-claude-hotfix-002
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, hotfix engineer (sent by the lead developer)
- Task ID and branch: v0.31 hotfix bug 2 → claude/hotfix-v031
- Base commit / target branch: 26d4af4 / claude/hotfix-v031
- Scope / owned paths: src/v04/engine/siteVisit.ts, src/v04/ui/siteVisit/FieldReport.tsx, tests/hotfix-v031.test.tsx, tests/v2-site-visit-build.test.ts, PROJECT_LEDGER.md, this log
- Status: done

## Cause
- `foeCombatant` (siteVisit.ts) named an enemy unit `f.name ?? f.type`. The rival's ordinary staff carry no name, so the battle unit was called by its monster id ("chimera_liaison"). `noteMoment` stores that unit name as the best moment's `foe`. The Field Report's "Best moment" line and the share card (both through `momentLine`) then printed it, and so did any battle-log line built from `u.name`. SideScrollBattle already fell back to `monsterText(type).name` itself, which is why the fight looked right while the report did not.
- The day note's fallback (`… ?? lead.type`) could leak an id the same way.

## Fix
- New `foeName(f)` = `f.name ?? monsterText(f.type).name`, used by `foeCombatant` and the day note.
- New `foeLabel(s)` maps a stored monster id to its display name. `momentLine` uses it, so a report already filed in an older save (`siteVisits.last.moment.foe = "chimera_liaison"`) reads correctly on the report and the share card.
- Checked: the timeline is letters plus KIND_NAME labels (no ids); the loss story already used CONTENT names; the visit's notes contain no ids (guarded by a test).
- No balance or rule change. Only names in the fight result changed: tests/v2-site-visit-build.test.ts's P6 replay corpus fingerprints whole results (names included), so 85/85 fingerprints changed. With display names mapped back to ids, all 85 match event for event. The test now does that mapping, with a comment; the fixture is unchanged.

## Evidence & reproducible steps
- tests/hotfix-v031.test.tsx "hotfix-002": every FOE_POOLS tier (31 types) fights under its display name. A FieldReportV2 render and the share-card layout, with a best moment against each type (from a fight and from an older save's raw id), contain no snake_case id. The visit's notes contain no ids. The first two failed before the fix ("Arcane Memo hit goblin_grunt for 1.2K"); all pass after.
- Full `npx vitest run` with this change: the only failures were the hotfix-003 tests, written next and not yet fixed (2546 passed).
- npx tsc --noEmit: 0.

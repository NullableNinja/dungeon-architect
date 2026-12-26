# 20261226-claude-final-qa-003

- Change ID: 20261226-claude-final-qa-003
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead, final frozen-build re-check, doc 65 wave 3)
- Task ID and branch: REX29-01 (Rex v0.29 re-check) · `claude/v1-final-qa`
- Base commit / target branch: `claude/v1-next` 6800d7e (v0.29.0) · hand-back to the lead
- Scope: `src/v04/ui/dungeons/BoardStaff.tsx`; test `tests/v20-dungeons-first.test.tsx`.
- Status: ready for review.

## Cause
The Dungeons board's Undo pill (after Best team, Upgrade posts or a tap/drag post) was cleared only when another dungeon came on screen. If the posts then changed by another path (Rex: the goal "Post all 9 idle monsters" on the 8 h save), "Undo · Best team" stayed up, and tapping it restored D6's old guards with `station`, which takes monsters from any post: five monsters left D5 posts the goal had just filled. Nothing was lost or duplicated; fixable by hand. Severity Medium; fixed because it is small.

## Fix
The Undo remembers every dungeon's posts as its own change left them (`after`, captured on the first render after the change); when the posts differ from that, the pill goes away. No rule or value change.

## Evidence
- New test `REX29-01 Undo goes away when the posts change by another path after it` (Best team on D6, then the engine's `staffAll` through `act`): failed before (the Undo button was still there), passes after. `tests/v20-dungeons-first.test.tsx` 13/13.
- e2e `dungeons-first` and `staffing-drag` 18/18 on the rebuilt dist (local config, `vite preview --port 4873`), including the tap-tap and Upgrade posts Undo cases.

## Outstanding
- None for this item.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-003 -->`

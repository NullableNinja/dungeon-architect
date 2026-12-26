# 20261226-codex-narrative-pass-001

- Change ID: 20261226-codex-narrative-pass-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Codex, narrative copy and verification
- Task ID and branch: queue item 29, `codex/narrative-pass`
- Base / target: `1d7e3766`, `claude/focused-ptolemy-0g8hln`
- Scope: Handbook, raid memos, dialogue pools, promotion and desk cameos, and the code-copy handoff
- Status: ready for review

## Work performed

- Revised the 12 flagged Handbook drafts, 6 raid memo bodies, 21 core lines, 16 Incident captions and 36 staff cameo lines. Previous authored copy, current control labels, numeric facts and identifiers were retained.
- Added 36 retry variants to bring all 24 retry subpools to four unique entries. The existing pool lengths and 60 previous retry lines remain.
- The [handoff](../../docs/copy/narrative-pass.md) gives current sources and proposed replacements for 45 tours and Spotlights, seven premise and hand-play cues, 12 unlock memos, 21 Handbook pages, 22 glossary terms and eight explainers. Claude owns UI and engine integration.

## Verification

- TypeScript and production build passed. Content, system and guidance tests passed 139/139.
- The Handbook, line-pool and memo interaction checks passed. UI-kit validator passed 28 sheets, 72 entries and 7 extras.
- The existing Competitor Copy checker passed 224 entries. Its apply check exited 0 with 865 matches and the same pre-existing holds as the base.
- Text shape checks, worktree scope, staged whitespace and ledger checks passed.

## Commit record

- PROJECT_LEDGER.md marker `<!-- change: 20261226-codex-narrative-pass-001 -->`.

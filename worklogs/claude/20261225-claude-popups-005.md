# 20261225-claude-popups-005

- Change ID: 20261225-claude-popups-005
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (pop-up family, cloud sub-agent of the lead)
- Task ID and branch: merge claude/v1-next into claude/v1-popups at the lead's request; branch claude/v1-popups
- Base commit / target branch: fba70d9 + origin/claude/v1-next f272692 / claude/v1-popups
- Scope / owned paths: the conflicted files (AwayGoals.tsx, V04App.tsx, empire/BranchOffices.tsx, reward/RewardReveal.tsx, paper.css, theme09.css, v04.css, v06.css, css-baseline.json, PROJECT_LEDGER.md), shell/Popup.tsx (Takeover `frameRef`), results/Stars.tsx and results/stars.css (the review letter), docs/66_POPUP_FAMILY.md
- Status: done

## Work performed
- `git merge origin/claude/v1-next` (no rebase). Ten conflicts.
- RewardReveal: took v1-next's ladder body and swapped its hand-made dialog root (own Back and focus) for the family `Takeover`; the ladder's `box` ref is now the Takeover's frame (`frameRef`), so `paceCss`, the tier haptic and the gold collect beat still find their elements. `.ds-letter` on the sheet kept.
- V04App: kept `PROMOTION_CUES` exports and the ladder (`useLadder('H')`, `ladderRoot`) on the `Takeover`; dropped the reintroduced `SettingsSheet` and `.v4-confetti` markup (their CSS was deleted; the FX confetti burst remains).
- AwayGoals: family button classes, v1-next's `collectNow` handler.
- BranchOffices: family `Popover` imports plus v1-next's reward imports; removed the now-unused `useBack`/`useOverlay` imports.
- CSS: a resolver kept only the selectors present on both sides of each conflicting list; the one paper.css rule block keeps `.v7-stats dd` (both kept), drops `.v4-ceremony`/`.v4-confetti` (deleted here) and `.v61-rename` (deleted there).
- Baseline: per-sheet minimum of both sides; the ratchet then showed only further shrinkage; regenerated.
- Package A's ReviewCeremony used `.v4-ceremony v1-ceremony`, whose frame rules this work removed: converted to `Takeover` (origin kept, `useDrawerHold(true)` kept so Auto-continue still waits while it queues); dropped its now-dead `.pa-review .v4-secondary` rule.
- Checked v1-next's new UI for pop-ups: hq/HqDesk (none), crew/MonsterFile (Drawer), crew/Popover (already the family's look and behaviour, listed), results/Projects overlay (listed).

## Evidence
- tsc 0; vitest 2378 passed / 78 skipped / 0 failed; LONG_GUARDS v10-balance 54/54; build OK; 16 validators PASS; phone e2e 54/54.
- Screenshots: scratchpad shots/merged (promotion-takeover, chest-reward-takeover, treasury-grid-takeover, away-sheet).

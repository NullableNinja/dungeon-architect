# 20261226-codex-board-shape-review-001

- Change ID: 20261226-codex-board-shape-review-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Codex and subagents, board game balance review
- Task ID / branch: queue item 26, codex/board-shape-review
- Base / target: 652a5c6c, claude/focused-ptolemy-0g8hln
- Scope: paired report and save codes, opt-in probes and reproduction tool
- Status: ready for Claude review

## Work performed

- Ran the live-engine paired-raid study at D4, D8, D13 and D20 on all eight shapes, with four roaming progression seeds and 24 raids per seed. Compared win and income against the ring, recorded exact rates and identified 17 threshold flags across 14 pairs.
- Validated 14 matched native save-code pairs and included deduplicated starting codes. Added a deterministic exporter that tests the Settings import, opening state and full replay for each arm.
- Confirmed a Renovate fire-code issue and low-wallet first-lap ticket farming via the opt-in game probes. The two findings have seeds, exact reproduction steps and three native save codes. [Report](../../docs/audits/63_BOARD_SHAPES.md).

## Verification

- Official paired command completed at all four requested depths with four seed states each.
- Content and system lint tests passed 119/119. All 11 gameplay probes were skipped by default and passed with PROBES=1. All 25 linked save-code files are present.
- TypeScript and production build passed. The targeted simulation exporter type check passed. The broad simulation-only config still encounters existing out-of-scope goldfind proposal import errors.
- Staged ledger, scope and whitespace checks passed. The specifically requested tests/audit-probes path is outside Doc 67 §1.2's self-merge allowlist.

## Commit record

- PROJECT_LEDGER.md marker <!-- change: 20261226-codex-board-shape-review-001 -->.

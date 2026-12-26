# 20261226-claude-redesign-orch-037

- Change ID: 20261226-claude-redesign-orch-037
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 orchestrator
- Task ID and branch: Redesign v2 kit fix and review exemptions · claude/redesign-v2
- Base commit / target branch: 10e978a / claude/redesign-v2
- Scope / owned paths: docs/proposals/redesign-v2/kit/{kit.css,tools/review.cjs}, PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- kit.css: icons in a tile foot or price stay 16 px (the Store found .k-tile img enlarging them).
- review.cjs: lane5/moved and lane3/wallet, which exist to explain retired words, are exempt from the banned-word scan (lane 5 request).

## Evidence & reproducible steps
- node --check review.cjs; check_ledger --staged PASS.

## Outstanding decisions / defects / handoff
- Skin round merges follow.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-orch-037 -->`

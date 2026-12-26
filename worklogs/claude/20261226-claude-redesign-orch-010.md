# 20261226-claude-redesign-orch-010

- Change ID: 20261226-claude-redesign-orch-010
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 orchestrator
- Task ID and branch: Redesign v2 glossary rulings for lane 5; kit shell variants · claude/redesign-v2
- Base commit / target branch: 89048ff / claude/redesign-v2
- Scope / owned paths: docs/proposals/redesign-v2/{LANGUAGE.md,kit/kit.css,kit/kit.js,kit/tools/*.cjs}, PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- Glossary: Item Audit, Directive, Mastery; Intel, Travel Voucher, Board approval, Division and Overtime retired by the merge map.
- Kit §23: .k-titled and .k-nobar body-host variants, .k-nohud (lane 5 request); note that .ds-bar fills by --v.
- ROOM.superseded: the panel marks a room folded by the merge map; the gallery lists such rooms as reference only, outside the room count.

## Evidence & reproducible steps
- node --check on kit.js and both tools; check_ledger --staged PASS.

## Outstanding decisions / defects / handoff
- Lane 5 bugs relayed to the lead (Settings copy at V04App.tsx:564, raw chimera_liaison id, opened-unanswered Board letter dropping off).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-orch-010 -->`

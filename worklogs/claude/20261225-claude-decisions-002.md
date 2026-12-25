# 20261225-claude-decisions-002

- Change ID: 20261225-claude-decisions-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, lead developer (design decisions delegated by Tommy)
- Task ID and branch: claude/focused-ptolemy-0g8hln
- Base commit / target branch: 42b8924 / claude/focused-ptolemy-0g8hln
- Scope / owned paths: docs/43_V1_PLAN.md (decisions log rows), PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- Read doc 58 §1.2 (C1, C2) and the Package B proposal's merge and economy findings; logged C1, C2 and the keep-the-strongest merge rule as yes, and held Lite + R6 for the simulator.
- Created artifact pages for Package B and Competitor Analysis v2 (Package B's font paths fixed in the copy; the v2 page's shared v1 files copied in); 0 failed requests on every page.

## Evidence & reproducible steps
- `python3 scripts/check_ledger.py --staged` exit 0.

## Open
- The core-loop build team is told to use C1 and C2.

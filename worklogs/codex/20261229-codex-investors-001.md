# Scope review and investor prestige

- Change ID: 20261229-codex-investors-001
- Owner: Codex · codex/foldhaven-review-1228 · PR #179
- Date: 2026-12-29 (America/Chicago)
- Scope: DESIGN.md, README.md, claude/README.md and claude/GAMEPLAY_AND_ECONOMY.md under docs/foldhaven, ledger and this work log.

Tommy requested a four-mode review and explicitly preserved investors. DA-059 records the premise. Tommy also agreed to keep the reset inside Enterprise and preserve all three other modes (DA-060). The order of work, reductions, expansion features, sample bonus and carryover of business assets need design review. Keep older prototypes, the runtime and saved progress intact.

## Sources and limits

Matched the five existing documentation files and the ledger guard by blob ID against 08736c1. Reviewed the existing investorBuyout and shareMult logic in src/v04/engine/buyout.ts. The Enterprise plan's acquisition fixture omits resets. This does not settle the scope of the full mode. Business asset retention and balance need review before migration.

## Review evidence

- Reviewed six staged Markdown paths. Both git diff --cached --check and python3 scripts/check_ledger.py --staged exited 0. Local checks retained all 58 earlier ID and status pairs and found exactly two new agreed rows. Checked 77 handoff references, the register links and four groups of keep, simplify, expansion and test recommendations.
- An arithmetic check verified 3,000 / 100 = 30 minutes and 3,000 / 150 = 20 minutes at equal production. The prior account balances, three acquisition scenarios and 12 optional connections still reconcile. No multiplier is approved. No gameplay, save, migration or mobile tests were performed. Claude owns implementation following review.

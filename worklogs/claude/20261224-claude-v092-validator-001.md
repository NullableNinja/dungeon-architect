# 20261224-claude-v092-validator-001

- Change ID: 20261224-claude-v092-validator-001
- Date/time (timezone): 2026-12-23 08:50 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: cff2224
- Status: see ledger entry

## Work performed
- The clean-copy release check found art-source/ui-kit/validate.py hard-codes the handbook explainer ids; v0.9.2's R-016 added a 'forge' explainer (the Forge now opens at the D1 clear). The expected list now includes it; every other handbook rule is unchanged.

## Evidence & reproducible steps
- All art-source validators PASS.

## Outstanding decisions / defects / handoff
- Publish v0.9.2 from this commit.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-v092-validator-001 -->`

# 20261224-claude-audit-roadmap-001

- Change ID: 20261224-claude-audit-roadmap-001
- Date/time (timezone): 2026-12-23 UTC (overnight audit batch, dated 2026-12-24)
- Actor / role: Claude sub-agent as senior producer, compiling the overnight audit panel for Tommy
- Task ID and branch: overnight game audit, compile and rank (Tommy: "compile the findings and rank them for me to determine the best path forward"); worktree branch `worktree-agent-ad3b439bd44d384d6`, reset to `origin/claude/focused-ptolemy-0g8hln`
- Base commit: 5110bae
- Status: see ledger entry

## Work performed
- **Inputs, each read in full:**
  - the six audits in `docs/audits/2026-12-24-*.md` (Rex, Vera, Marcus, Priya, Jun, Dana);
  - docs/38;
  - docs/35;
  - docs/40, read from `v10-int` with `git show`.
- **Wrote `docs/41_AUDIT_ROADMAP.md`:**
  - an executive summary;
  - 102 deduplicated master items, ranked by (impact × reach) ÷ effort, with marked overrides for data loss, overflow, hangs, the balance keystone, the first-session peak and the accessibility blockers;
  - a table of where the auditors disagree, with a recommendation for each;
  - the items grouped by category;
  - a release plan for v0.9.2, v0.10, v0.10.1, v0.10.2, v0.11 and v0.12+, each with its items, why they are grouped, effort units and success metrics;
  - 15 decisions for Tommy;
  - the five-point "X factor" synthesis;
  - a full traceability appendix.
- **New measurement for the release plan:** a scratch worktree merging `v10-int` (`a0487f7`) onto `5110bae`. Only `PROJECT_LEDGER.md` conflicted. It was resolved to ours in the scratch only, then aborted and removed.
- **Docs only;** no app code changed.

## Evidence & reproducible steps
- **Scoring check:** a Python pass over the 102 master rows recomputed every score from I, R and E (S = 1, M = 3, L = 8). There were 0 mismatches. It also counted rows per category: Bug 15, Exploit 5, Sec 2, Bal 17, UI 14, UX 13, A11y 8, Juice 10, Feat 13, Tone 5, a total of 102.
- **Traceability check:** a shell loop confirmed that all 121 numbered source IDs and all 102 master IDs appear in the appendix:
  - REX-01–16, VERA-01–11, MARCUS-01–18, PRIYA-01–26, JUN-01–30 and DANA-01–20;
  - R-001 to R-102.
- **v0.10 merge check** (scratch worktree, `node_modules` symlinked from the main checkout):
  - `git merge v10-int --no-commit`, then `npx vitest run`;
  - result: 1 failed, 1,295 passed, 52 skipped;
  - the failure is `tests/v05-economy.test.ts` › "keeps the first hours on the designed curve": monster #20 at 3.41 h, against a guard of ≤ 3.05 h;
  - `tests/v091-polish.test.tsx` could not start because `jsdom` is missing from the shared `node_modules`. That is an environment gap, so the file was excluded and the suite re-run.
  - `npx vitest run tests/v05-economy.test.ts` on `5110bae` alone: 2/2 passed.
- `python3 scripts/check_ledger.py --staged`: exit 0 (see the commit).

## Outstanding decisions / defects / handoff
- **Tommy:** the 15 decisions in docs/41 §5. The most urgent are #1 (the v0.9.2 exploit pack), #2 (the overflow clamp) and #3 (the balance keystone).
- **Lead developer:** the v0.9.2 "must" list in docs/41 §4. v0.10 starts with T-1: integrate `v10-int` and resolve the monster #20 guard with evidence, without loosening it.
- **Not verified here:** effort units are estimates. The success metrics name the probes and scripts that already exist in the audits.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-audit-roadmap-001 -->`

# 20261225-claude-qa-vera-002

- Change ID: 20261225-claude-qa-vera-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, QA engineer (Vera's half of doc 65 B2)
- Task ID and branch: doc 65 B2 → `claude/v1-qa-vera` (no PR)
- Base commit / target branch: cf5d09d (20261225-claude-qa-vera-001) / claude/focused-ptolemy-0g8hln
- Scope / owned paths: src/v04/engine/siteVisitAgents.ts (`recruitHero`, `copyFiled`, `copyPays`), src/v04/engine/siteVisitCore.ts (`FieldAgent.copies`), src/v04/engine/siteVisitSave.ts (repair of `copies`), src/v04/ui/siteVisit/FieldAgents.tsx (applicant label and the Recruit button), tests/v022-qa-vera-02.test.ts, tests/v2-site-visit-agents.test.ts (two existing tests now give their "Case Files" heroes a Case Files card), PROJECT_LEDGER.md, this log
- Area owner touched: Competitor Analysis Field Agents (engine + one sheet); not the Auto-pick presets
- Status: done

## Finding VQ-02 (High): free Training Records by re-recruiting applicants
- `recruitHero` paid +1 Training point whenever an applicant's class and look family matched a held agent and the card differed. Nothing recorded the card as paid, and nothing was spent. The three applicants re-deal each visit, and walk-ins (no Case Files card) come from an endless pick of looks.
- Probe loop: recruit all 3 applicants, start a visit, clock out at once, file (no pay, no voucher). 30 loops: 87 recruits, 71 duplicates, 71 points; one Seniority-0 agent then filed all five records. Normally a point comes every 2 Seniority levels (Seniority 10 = 825 days on file).

## Fix (no value changed; docs/58 §5.1 already says agents come from Case Files)
- A second copy pays its point once per card (`FieldAgent.copies` lists the cards paid; saved and repaired), and only for a card in Case Files (`album[card] ≥ 1`). A referral still pays (it spends a referral).
- Field Agents shows "Copy: +1 Training" only when it pays ("Copy: no point" otherwise) and disables Recruit for a copy that would not pay.

## Evidence
- tests/v022-qa-vera-02.test.ts: 2 tests; both failed before the fix (71 points from walk-ins), pass after. Walk-ins pay 0; Case Files copies pay once each, never more than the distinct cards on file; a paid copy is refused after a reload.
- `v2-site-visit-agents` (15), `v2-site-visit-agents-ui`, `v022-qa-vera-01/02`: 21 tests pass in these four files; tsc 0. Full gates at the branch tip are in `20261225-claude-qa-vera-003`.
- Design note for Tommy: before this, duplicates of any look in the family paid; now only beaten heroes do, as doc 58 §5.1 describes. If walk-in copies should pay, that is a design call.

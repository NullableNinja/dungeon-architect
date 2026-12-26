# 20261226-claude-redesign-l4-005

- Change ID: 20261226-claude-redesign-l4-005
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 4 designer
- Task ID and branch: Redesign v2 Lane 4 → claude/redesign-v2-lane4 (merged origin/claude/redesign-v2 3637b58: LANGUAGE v1.1/v1.2, merge map, kit shell variants)
- Base commit / target branch: 38dc06b + merge f63b5fe / claude/redesign-v2-lane4
- Scope / owned paths: docs/proposals/redesign-v2/lane4/** , PROJECT_LEDGER.md, this log
- Status: Lane 4 rooms updated to the merge map; ready for review round

## Work performed
- Merge map (LANGUAGE §2b, orchestrator updates 1–2): Strategy Board moved into the Boardroom as a section (Directors · Strategy Board switch); strategy-board/ is now a redirect stub. Case Files and Daily Briefing marked superseded by lane5/memo and kept as input for Lane 5.
- HQ: four departments (Branch Offices, Boardroom, Buyout, Memo from the Board → lane5/memo with its claim count); the Silent Partners block (K.prestige, L5) under the rank card, mustard when the sale is worth it, lock chip (K.lock, L1) before Dungeon 5; Next card in the orchestrator's order (Ready → promotion → sell partners → Memo → good place to stop).
- Buyout: "partners" on every control; bones dropped (they fold into gold); the mustard "worth it now" block replaces the duplicate offer card when selling is worth it.
- Branch Offices: income by dungeon on a log scale (K.ladder, L6) with the next dungeon greyed as a draft projection; full ladder sheet.
- Buy buttons are paper, not mustard (LANGUAGE §6: mustard fills for claims; not tacky). Title-bar rooms use the kit's .k-titled / .k-nobar instead of a lane-local rule.

## Evidence & reproducible steps
- Kit live checks on every key state: C1 = 1 where an action exists (0 where the primary is disabled with its reason), HUD 52 px ≤ 2 stubs, 0 targets under 44 px, text ≥ 12 px; no console errors.
- Links: 450 data-goto-room targets across all states; 0 broken in lane4.
- Perf (audit-scripts/metrics-after.json): DOM hq 252, boardroom 277 (strategy 167), branch-offices 431 at 40 h incl. the ladder sheet, silent-partners 203, case-files 219, daily-briefing 137, remodel 365. No long task over 50 ms at 4× CPU on re-render except Remodel's place tap: 55, 58, 63, 65, 70 ms over 5 runs (the static prototype rebuilds all 40 tiles).

## Risks / open
- Economy designer's ladder numbers not in yet: the ladder's next-dungeon projection and any soft-wall lines are "draft"; no K.softwall shown because no current upgrade passes the 1 h rule on the golden saves.
- Rank-cap-by-dungeon (L1 "Rank cap 7 · rises at Dungeon 6") would change today's promotion rule (raids + 50 levels); not applied, the career sheet shows today's cap.

## Handoff
- Message to the orchestrator with paths, fixes, taps, perf and proposals.

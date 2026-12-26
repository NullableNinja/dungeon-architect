# 20261226-claude-redesign-l4-010

- Change ID: 20261226-claude-redesign-l4-010
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 4 designer
- Task ID and branch: Redesign v2, economy v2 option B2 in Lane 4 (draft numbers) → claude/redesign-v2-lane4
- Base commit / target branch: 8dabe0c / claude/redesign-v2-lane4
- Scope / owned paths: docs/proposals/redesign-v2/lane4/{shared/lane4.js,hq,silent-partners,branch-offices,shots/after}, PROJECT_LEDGER.md, this log
- Status: done; B2 pending Tommy

## Work performed
- shared/lane4.js `B2`: offer ⌊(D−3)^2.2⌋ at the deepest cleared dungeon (D ≥ 5), +3% a partner, worth it when the sale at least doubles the bonus; branch income ×1.9 per dungeon, D12 = 9.0M/h. Same shape as the engine's partnersView, so the rooms swap in place.
- Buyout: B2 numbers (20 h: +125 partners, +375%, ×4.75; 8 h: +4, wait, D6 offers 11), the "doubles your partners' bonus" advice, rule "+3% … draft"; a [Tommy] note with today's engine numbers (+52 at +2% = +104%, sell over +25%).
- HQ: prestige block, Next card and Buyout tile on B2; "Investors · Dungeon 5" lock before D5.
- Branch Offices: income ladder with a Today / Draft B2 switch (opens on B2).

## Evidence & reproducible steps
- review.cjs: every Lane 4 room 0 fails, 0 errors (case-files/daily-briefing 1 banned each: their superseded names). review outputs not committed.
- Note: the orchestrator's message gives 158 partners for the 20 h save (D13, the frontier); the engine's rule and this prototype use the deepest cleared dungeon (D12) → 125.

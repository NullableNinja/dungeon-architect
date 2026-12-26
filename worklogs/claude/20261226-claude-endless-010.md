# 20261226-claude-endless-010

- Change ID: 20261226-claude-endless-010
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, game designer for the Endless Dungeon and PvP
- Task ID and branch: Redesign v2: the economy ladder in the prototype → `claude/endless-pvp`
- Base commit / target branch: 07a2450 / `claude/endless-pvp`
- Scope / owned paths: `docs/proposals/redesign-v2/endless/**`; kit/, LANGUAGE.md and reference/ re-taken from `origin/claude/redesign-v2` @ ba8aa78 (which contains 10e978a); PROJECT_LEDGER.md; this log
- Status: done (draft numbers)

## Work performed
- Moved Overtime's pay onto doc 70's magnitude ladder (LANGUAGE §3b, draft). P(n) is D1 150; ×100 to D3; ×1,000 to D13; ×100 to D26; ×10 to D52; ×1.42 after. Floor gold = 10% × P(tier) × (1 + 4% per floor), at the tier one dungeon below the frontier.
  - A 20 h company (Tier D12) now banks ~1.98Dc for 11 floors.
- The HUD wallet stays the golden save's. The paid panel shows "Gold (draft numbers) 0 → banked" instead of a mixed before → after.
- The Ready card reads "It pays ×1,000 · raid 1 reads Fair" and still outranks Clock in.
- Pay lines are marked "draft numbers".

## Evidence & reproducible steps
- review.cjs: all six endless rooms report fails 0, banned 0, errors 0. A 390×844 screenshot of overtime#20h-paid shows 1.98Dc with no console errors.

# 20261225-claude-crew-econ-005

- Change ID: 20261225-claude-crew-econ-005
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, game systems engineer (Crew economy, Package B step 4)
- Task ID and branch: Package B step 4 (only with the flag on): Tavern bulk hiring, "Staff every desk", plain explanation lines; worktree branch on top of 20261225-claude-crew-econ-004
- Status: built, not pushed

## Decisions
- Bulk hires take the cheapest seat each time (then the left-most). Rarer recruits stay on their seats for a single tap. A held Exit Interview voucher pays first.
- Max hires the open desks the idle monsters can't fill, so it never over-hires; ×10 is all or nothing and names the shortfall.
- The batch is posted once (`staffAll` with the new uids: the strongest recruit to the most important open desk), not hire by hire. Prices don't depend on posting, so the quote is exact.
- "Staff every desk" lives at the top of Crew's Staffing plan, one tap from Crew. A button on the Crew list itself moved the filter chips under the Personnel drawer's edge on both phone sizes (axe target-size: a 12–13 px sliver), so the Crew list keeps its layout.
- The rate card shows the real next price (8 h: 107, the frontier's last price), not the 4%-of-pot rate (58), which only wins from about D9.
- Explanation lines: the Tavern rate line (above) and the Forge line from step 1.

## Files
- `src/v04/engine/actions.ts` (`hireUnplaced`, `replacementFor`), `bulk.ts` (hiring), `roster.ts` (`priceContext` cache).
- `src/v04/ui/TavernScreen.tsx` (`RateCard`, `BulkHire`, `HireReveal`), `StaffingPlan.tsx` (`StaffEveryDesk`), `bulk/bulk.css`. No older stylesheet changed.
- `tests/pkgB-hire.test.tsx` (new, 5).

## Numbers (8 h golden save)
- ×1: 107 gold. ×10: about 1.4K. Max: 60 hires, about 10.1K (the cheapest seat as rolled; 60 commons would be 6,420). Staff every desk: post 9 idle, then hire 50 (8.7K) when the gold is there; with the save's own 1,167 gold, 7 of the 60.
- Timing (desktop, before the cache): Staff every desk quote at 20 h 359 ms → 86 ms (quote without hiring) → 44 ms (price cache); Max quote 183 → 25 ms. The Staffing plan quotes a frame after it opens.

## Evidence
- `npx tsc --noEmit` 0; `npx vitest run --maxWorkers=2` 1,733 passed, 76 skipped, 1 failed (v10-guidance PWR glossary check), fixed and rerun 20/20.
- Build OK; `art-source/*/validate.py` 12 PASS; processor test, bake check OK.
- Phone smoke: 53 passed, 1 failed (tabs.e2e, 8 h save, small: an explainer still open); rerun `tabs.e2e.mjs a11y.e2e.mjs --repeat-each=2`: 100 passed. The same "explainer under the next tap" flake reproduced with the flag forced off (1 failure in 6 a11y runs) at a load average of ~16–28 from other sessions.
- Screenshots (390×844, DSF 2), `crew-build/step4/`: 11-tavern-top, 12-tavern-x10, 13-tavern-max, 14-tavern-reveal, 15-tavern-after, 16-crew-staff-every-desk, 17-crew-after-staffing, plus 01–10 (Forge, Treasury, merge). Fixed after looking: the rate card showed 58 while the price was 107; the reveal cut "Uncommon" and type names (3 columns now); the rarity mix replaces "0 rare or better"; Staff every desk was a second tomato button (now the gold "buy" style). 0 text under 12 px. Small targets left: the PWR glossary links (29×14) in the Staffing plan's break room, which `v10-guidance` requires as `<Term>` (pre-existing).

# 20261225-claude-site-visit-build-001

- Change ID: 20261225-claude-site-visit-build-001
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (principal game engineer sub-agent, Competitor Analysis core loop)
- Task ID and branch: Competitor Analysis v1 core loop (doc 54 §9 P1 + P2, parts of P3); worktree branch from `claude/focused-ptolemy-0g8hln`
- Base commit / target branch: started at db38f4c, rebased onto f6cfd0c (doc 58, the C1/C2 decisions) before commit; target `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: new `src/v04/engine/siteVisit*.ts`, `src/v04/ui/siteVisit/`, `tools/sim/siteVisit*.ts`, `tests/v1-site-visit*.test.ts(x)`, `tests/e2e/site-visit.e2e.mjs`; mount points in `engine/company.ts` (two optional fields), `engine/save.ts` (repair), `engine/unlocks.ts` (`site_visits`), `ui/CompanyScreen.tsx` (row), `ui/rooms.ts` (HQ row, A to Z entry, `site_visit` section), `ui/guide/tours.ts`, `ui/help/handbook.ts`; `tests/v08-unlocks.test.tsx` expectations for the new department
- Status: ready for review (not pushed; version unchanged)

## Work performed
- **Engine** (`siteVisit.ts`, `siteVisitData.ts`, `siteVisitText.ts`): pure functions on CompanyState. The contractor is a Case Files hero (`applicants`: three a visit, one per class from your Case Files; walk-ins fill a short list), built as a solo D1 raiding hero with the doc's solo contract rates and seniority. The 30-day schedule (elites 10/20, Break Room 29, the Lord 30, endless Overtime repeating every 30), the d20 table (8/3/2/2/4/1 faces), Red Tape ±1 (start 1, +1 every 10 days, cap 3), the pacing guard (the day before an elite or the Lord is never a fight: fight faces read as Lost Property, the ambush as a Mystery). Level-ups and every pick source deal 1 of 3 from the 8 run skills, 17 run cards (cards.json ids) and 8 class signatures; 4 actives max; departments +10/+25%; 2 rerolls. Procurement, Lost Property, Break Rooms and the five mysteries per doc 54 §3.3. Fights call `simulateBattle` unchanged (contractor = crew side); the day stores the fight's inputs, and `dayBattle` replays it event for event for the screen.
- **Lead calls C1 and C2** (docs/43, doc 58 §1.2, received mid-task): chapter step ×1.08 (was ×1.4) with a monster tier every 4 chapters (`VISIT.chapterStep`, `tierEveryChapters`); the expense claim is capped at 1.25 RE a visit (`VISIT.reCap`; the report shows the earned and the paid claim).
- **Rewards**: gold = min(1.25, RE earned) × `raidPot(frontier, 1)`; souls 0.15 × the frontier's hourly soul rate per foe. With a Travel Voucher: day 20 pays a Supply Crate and Nemesis intel; the Lord pays a Supply Crate (lead call) and an Exit Interview referral. A voucher is spent only when the visit earned those. Intel removes `nemesis.counter`, so the Nemesis's next visit comes without its counter (no raid code touched: raid.ts already reads the counter from the company). Chapters open on a Lord win; best day per chapter and per contractor; seniority (level n at 15 × (1+…+n) days).
- **Travel Vouchers**: the Board Meeting pattern; one on the desk at unlock, one every 8 h, hold 3, the clock stops while full, never expire, no energy.
- **Unlock**: `site_visits`, 3rd win in D4, `where: 'company'`; memo line, a two-step Spotlight tour on `[data-spot="site-visits"]`, a Handbook page. `usedBefore`: `!!c.siteVisit || !!c.siteVisits`.
- **Determinism and saves**: visit seed from the company seed and `siteVisits.started`; streams `sv-day:d`, `sv-offer:d:n`, `sv-event:d`, fights `${seed}:d${day}`. Both fields optional and repaired (`repairSiteVisit`, `repairSiteVisits`); a visit is under 4 KB.
- **UI** (`src/v04/ui/siteVisit/`, a lazy chunk opened from HQ › Company and the HQ directory row): the prototype's layout and look (Anton display face, lined field notes, day track with icons and "…" to the next wall, slim stat strip, the d20 tumble and chip, Red Tape buttons when driving by hand, the side-scroll fight with HP bars, floating numbers, skill flights and fx, elite and Lord intro cards, the 1-of-3 pick with Auto-pick after 2.2 s unless tapped, Lost Property, Break Room, Procurement and Mystery sheets, the Field Report with its stamp, the menu with reduced motion, clock out and back to HQ). Auto, 1×/2×/4× and Next day; keys Space, 1–3, A. Reduced motion, 44 px targets, text ≥ 12 px (rem, so the text-size setting applies), the readable-text setting reaches the hand font, no emoji.

## Evidence & reproducible steps
- `npx tsc --noEmit`: exit 0 (also clean for the new files with `--noUnusedLocals`).
- `npx vitest run --maxWorkers=2` (after the rebase): exit 0, 109 files passed / 11 skipped, 1725 tests passed / 75 skipped.
- `npx vitest run tests/v1-site-visit.test.ts tests/v1-site-visit-ui.test.tsx`: 34 + 7 passed (engine: unlock, schedule, d20 shares, pacing guard, Red Tape, picks and pool, battle replay equals a direct `simulateBattle`, determinism and reload-between-steps, applicants, the voucher clock, spending rules, rewards and the cap, intel, losing costs nothing, seniority, Procurement, Non-compete, Suggestion Box odds, save round trips at every stage, junk repair, every golden save; the 240-visit guard. UI: entry rows, the applicants, a whole visit at 4× under Auto to the filed report, manual play with a waiting pick and Red Tape, Auto-pick after 2.2 s and tap to overrule, the controls and menu, CSS sizes; axe on each).
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts --maxWorkers=2`: 53 passed (404 s).
- `npm run build`: OK (the screen is its own chunk, SiteVisitScreen ~39 kB).
- `python3 art-source/*/validate.py`: all 11 PASS (ui-kit included).
- Phone smoke (local config importing `playwright.config.mjs`, `/opt/pw-browsers/chromium`, port 4793; not committed): 56 passed (5.1 min). A first run had 8 `tabs.e2e` failures: the walker taps the first button matching /Case Files/, and the new row's line said "Case Files hero"; the row copy no longer names Case Files. The new `site-visit.e2e.mjs` plays the 8 h golden save's first visit to the filed Field Report at 4× in 1.7 min (phone) and checks the layout on the small phone.
- **Study on this engine** (`SITE_VISIT=1 SITE_VISIT_SEEDS=60 npx vitest run --config tools/sim/vitest.config.ts tools/sim/siteVisit.sim.ts`, 480 visits a row, Auto, C1 and C2):
  - first visit: pass day 10 98.1%, day 20 86.7%, **beat the Lord 20.0%**, reach day 45 8.5%; level 7.5, 13.6 fights, 17.7 picks; RE earned 1.08, paid 0.93; 6.9 / 4.0 / 2.5 min at 1× / 2× / 4×; **0.14 / 0.23 / 0.37 RE a minute against a raid's 0.20 / 0.39 / 0.79**.
  - seniority 5: Lord 32.7%; seniority 10: 39.8% (day-60 Lord 13.8%), 0.12 / 0.20 / 0.32 RE a minute; chapter 2 at seniority 10: 35.6%; chapter 5 (a tier up): 16.0%.
  - Over 1,920 visits (240 seeds) the first-visit Lord rate is 19.7%; the proposal model gives 23.7% over the same 1,920 (its published 25.6% was 60 seeds). The gap is Auto declining the Non-compete Clause (doc 54 §7.3): with Auto signing it as the model's player does, this engine gives 26.2%. No tuning was changed.
- Screenshots (390×844, DSF 2, looked at against the prototype): session scratchpad `site-visit-build/` (department, walk, roll, battle, card pick, elite intro and fight, Lord intro and fight, Field Report, menu, filed).

## Outstanding decisions / defects / handoff
- **For Tommy / the lead**: first-visit Lord rate is ~20% under Auto (26% for a player who signs the pact). Raise it (e.g. a softer Lord) or accept: a balance call, not made here.
- Not built (doc 54 P3/P4 and doc 58): the Nemesis race's intro line in the main game, the day-20 Nemesis elite from chapter 2, card pinning (seniority 3) and the third reroll (seniority 6), narration pass, sound beyond the shared cues, walk frames, Benchmarking; Overtime-past-the-cap Intel (doc 58). Copy and the rival's name are drafts for the narrative owner.
- The intel removes the counter in the company state; a Nemesis that then escapes keeps no counter until it is beaten again (it gains one from how it was beaten).
- The board redesign team owns `src/v04/ui/board/`; nothing there was touched. The Package D redesign will move the HQ row.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-site-visit-build-001 -->`
- Commit message contains the change ID; hash recorded externally.

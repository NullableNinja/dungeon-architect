# 20261225-claude-adventurer-001

- Change ID: 20261225-claude-adventurer-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude (principal game designer-engineer sub-agent): design and prototype of a new mode from the adventurer's side (Tommy: "follow an adventurer as they go through the dungeon and watch their rolls").
- Task ID and branch: worktree branch reset to local `v1-int` at 882a6cb (0.11.0; not fetched over). One commit; not pushed; version unchanged.
- Base commit / target branch: 882a6cb / v1-int
- Scope / owned paths: new docs/54_ADVENTURER_MODE.md; new docs/proposals/adventurer-mode/ (index.html, assets/ copied unchanged from src/v04/art/v05 and @fontsource, sim/study.json); new tools/sim/proposals/siteVisit.ts and siteVisit.sim.ts. No shipping game code changed (src/ untouched).
- Status: proposal, ready for the lead's review and Tommy's decision (doc 54 §10).

## Work performed
- **Research** (web search and fetch, doc 54 §2): verified Capybara Go! chapter = 60 days, elites on days 25/40 and the boss on 60 in Chapter 1, 5 stamina per attempt, 1-of-3 level-ups, refresh from Chapter 2, angel/demon (max HP) deals, % shown on chance encounters, gold to talents; Rogue Legend 30 rolls then a boss, devil deal, 1-of-3 after a win, 5 stamina with a cap of 30, 4x speed behind a paid VIP card, gold kept after a loss; Soda Dungeon 2 optional auto and offline credits. Not verified: Card Guardians' run structure, Heroll beyond a dice board, exact event odds, session minutes. Looked at Tommy's two screenshots and the Rogue Legend montages.
- **Design** (doc 54): "Competitor Analysis" (not "Mystery Shopper": that is a Nemesis party name in nemesis.ts). A Case Files hero on a 30-business-day Site Visit through a rival's dungeon; a d20 morning roll (40/15/10/10/20/5%); elites on 10 and 20, the rival's Lord on 30, Overtime after; 25 shared skills (the 8 run skills with evolutions and 17 run cards) and 8 class signatures; departments (+10% / +25% skill damage); Red Tape on the roll; rewards in raid-equivalents; Travel Vouchers (1 per 8 h, hold 3) for chests, a referral and Nemesis intel; no energy; unlock at the 3rd win in Dungeon 4; Priya's five rules checked; the engineering plan with phases (15-20 days).
- **Prototype** (docs/proposals/adventurer-mode/index.html, copied to the session scratchpad `redesign/adventurer/`): 390x844, the game's art; side-scrolling rooms with department signs, the day track, d20 roll with Red Tape nudge, scene battles with damage numbers and fx, 1-of-3 picks with Auto countdown and reroll, chests, Procurement, the Suggestion Box, an elite and the boss with intro cards, the Field Report; a 10-day demo plays unattended; Auto, 1x/2x/4x, reduced motion, keyboard. The battle is a stand-in (the engine runs in the model).
- **Fixes after looking at the screenshots:** the second foe off-screen (now behind and right, its HP bar above), the XP text truncated, past "?" and mug icons invisible, the elite icon and intro image showing both sprite frames, the heal-sparkle sheet used as an icon, Red Tape buttons overflowing, numbers stacking (jitter), skill text running together, the day track empty at the end, the demo contractor dying to the elite (demo contractor at seniority 5, foes hit x0.85, faster levels).
- **Balance model** (tools/sim/proposals/siteVisit.ts): drives the real `simulateBattle` with the real classes, monsters, skills and rng; solo contract rates tuned so classes sit at 18-35% boss wins (were 0-40%); greedy, random, actives-first and passives-only pick policies; seniority 0/5/10, chapter 2; the main-raid comparison from `raidPot`.

## Evidence & reproducible steps
- `SITE_VISIT=1 SITE_VISIT_POLICIES=1 SITE_VISIT_SEEDS=60 SITE_VISIT_OUT=docs/proposals/adventurer-mode/sim npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisit.sim.ts`: 2 passed in ~16 s; the JSON is byte-identical to a second run (`cmp`).
  - First visit, Auto-pick: p10/median/p90 day 19/30/46; pass day 10 97.1%, day 20 87.7%; beat the day-30 Lord 25.6%; day 45 10.2%; 1.13 RE in 6.18 min (1x) / 2.45 min (4x).
  - Random 23.5%, actives-first 25.2%, passives-only 3.1% boss; seniority 5 41.9%, 10 52.7% (day-60 Lord 17.3%); chapter 2 at seniority 10 25.0%.
  - Main raid: 0.98 RE an attempt, 0.20 RE/min at 1x, 0.79 at 4x; the mode 0.18 / 0.46.
- `npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisit.sim.ts` (no env): 1 passed (seed replay), 1 skipped.
- `npx tsc --noEmit` exit 0; `npx tsc --noEmit -p tools/sim/tsconfig.json` exit 0.
- Screenshots at DSF 2 (Playwright 1.x global install, chromium headless; scratch script `adv/shoot.cjs`, not committed), looked at: 01-start, 02-onboarding-pick, 03-walking, 04-roll, 05-battle, 06-chest, 06b-chest-open, 07-levelup, 08-mystery, 09-elite-intro, 10-elite-battle, 11-merchant, 12-boss-intro, 13-boss-battle, 14-report, 15-rm-onboarding, 16-rm-redtape-nudge, 17-menu (session scratchpad `redesign/adventurer/screenshots/`). Runtime audit on the level-up screen: 0 buttons under 44 px, 0 text under 12 px; 0 page or console errors. The 10-day demo plays to an APPROVED Field Report unattended.
- The main test suite was not run: no file under src/ or tests/ changed, and `*.sim.ts` is outside the default vitest include.

## Outstanding decisions / defects / handoff
- Tommy (doc 54 §10): the mode, name and twist; 30 days and the d20 table; reward size, the voucher, Rare chest vs Supply Crate; the D4 3rd-win unlock; Intel removing the Nemesis's counter (a doc 50 rule).
- Known model gaps: tanks lag at seniority 10 (knight 33%, paladin 43% vs 57-72%); Auto-pick is only slightly better than random (people untested); souls, chests and intel are outside the RE figure; the raid side uses design times.
- Narrative owner: the rival company name ("Brimstone Solutions" placeholder), the Lords as the rival's Lords, all copy.
- Art (doc 48 candidate, not needed for an MVP): walk frames, a room-door divider, a day-track icon set.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-adventurer-001 -->`
- Commit message contains the change ID.

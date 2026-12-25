# 20261225-claude-v1-special-001

- Change ID: 20261225-claude-v1-special-001
- Date/time (timezone): 2026-12-24 UTC (v1.0 readiness batch, dated 2026-12-25)
- Actor / role: Claude (game designer-engineer sub-agent), the readiness audit's "make it special" moves #2 (a Nemesis that remembers you) and #3 (Board Meeting envelopes, R-061, Decision 10)
- Task ID and branch: worktree branch reset to local `v1-int` at 61fc435 (0.10.9). One commit; not pushed; version unchanged.
- Base commit / target branch: 61fc435 / v1-int
- Scope / owned paths: new src/v04/engine/nemesis.ts, boardMeeting.ts, src/v04/ui/special/ (Special.tsx, special.css), tests/v1-special.test.ts, tests/v1-special-ui.test.tsx, tools/sim/special.ts, special.sim.ts, docs/50; hooks in engine raid.ts (startRaid, fight, the trap landing, finishRaid), heroes.ts (a cast party), company.ts, save.ts, buyout.ts, unlocks.ts, simulate.ts; UI hooks in CompanyScreen, DungeonsScreen (statement), RaidJuice (the champion card's variant), RaidView (two header chips), HomeScreen (next party), CaseFiles (Rivalry file), V04App (badge, `boardTick`), rooms.ts (HQ row, index), guide/tours.ts, help/handbook.ts; tests v08-unlocks (re-ruled), v10-balance (a long guard); tools/sim/marcus.ts (4 policies); docs 35, 43. Avoided the other team's areas (BattleView, recommended-stance memoisation, theft and benched monsters, tab handover, shift report clock, away-sheet stacking).
- Status: ready for review

## Work performed
- **Nemesis** (doc 50 §1): one party per company from the root seed (8 names × 6 trios, always a front line and a healer or bard); raid 3 of every new HQ dungeon from D4 (never a replay, division or one-raid re-clear); +8% HP / +4% attack and +3% of each per defeat up to 2; remembers the last fight (`CompanyState.nemesis`) and brings a counter to what beat it (the trap that took ≥ 25% of its HP: half damage; else the last fight's stance: a stat). Lines quote the last fight. Intro = the champion card's variant (files itself under Auto-continue). Win: "Nemesis defeated" stamp, a Rivalry file in Case Files (once, on no page), a card on the HQ wall. Buyout keeps the memory.
- **Board Meetings** (doc 50 §2): rollout `board_meetings` at the D3 clear (memo, two-step Spotlight, Handbook page, glossary); an envelope every 12 h, hold 2, never expire, free; the seal breaks (`seal_crack` + `seal_break` fx; reduced motion: none) to three directives for the next 3 raids played to the end; seven directives tuned to trade win rate for pay; sticky note on the desk, raid header and statement row; HQ dot and badge; Auto-continue never waits.
- **Simulator**: `SimOptions.envelopes` ('first' / 'greedy' / an id) and `boardMeetingStep`; policies `real-env`, `real-env-greedy`, `real-idle-env`, `real-idle-env-greedy`; `NEMESIS.on` for paired before/after; tools/sim/special.ts (`nemesisStudy`, `pacingPair`, `directiveStudy`, `snapshots`).
- **Tuning steps** (doc 50 §1.3, §2.4): grudge cap 4 → 2 (30–40 h 65.8% → 69.8%); Training +75% XP / +10% attack → +60% / +15% HP (attack barely mattered: +0.3 points); Overtime +35% / +10% HP and attack → +25% / +15% HP and +10% attack; Lean −40% → −35%, Safety −25% → −30% gold.

## Evidence & reproducible steps
- Studies (session scratchpad output, not committed): `SPECIAL_STUDY=1 SPECIAL_PARTS=nemesis,pacing,directives,envelopes [SPECIAL_POLICIES=…] [SPECIAL_SEEDS=…] [SPECIAL_RAIDS=48] [SPECIAL_NEMESIS_OFF=1] SPECIAL_OUT=<dir> npx vitest run --config tools/sim/vitest.config.ts tools/sim/special.sim.ts`.
  - Nemesis raids, continuous, 4 seeds, 40 h: 72.8% won (147 attempts, 107 visits); the slot without it 71.3%; other frontier raids 69.8%. Idle: 75.7% (202 attempts), other frontier raids 81.5%.
  - Guards, Nemesis off → on: continuous 4 seeds 8–12 h 68.9 → 68.2%, 30–40 h 74.2 → 69.8%, ratio 1.07 → 0.87, D30 → D29; 8 seeds 71.6 → 71.0%, 73.1 → 72.3%, 1.07 → 1.00, D30 → D29.5; idle 94.3 → 92.6%, 71.6 → 66.3%, D41.5 → D40.
  - Envelopes (every one opened; Nemesis on): continuous 8 seeds first / greedy 71.0 / 72.6% at 8–12 h, 74.5 / 75.7% at 30–40 h, ratio 1.07 / 1.00, D30; idle 4 seeds 89.3 / 93.5%, 68.1 / 66.8%, D40.5, gold by day 35 ≤ 1.4 × 10¹⁰.
  - Directives, 48 paired frontier raids × 16 companies (6/12/20/40 h): win Δ −2.7 to +4.2 points; pay Δ −40% to +80% of one kind; none dominates or is dominated.
- Screenshots at 390×844 (looked at; session scratchpad `special/`): 0-hq-badge, 1-nemesis-intro, 2-nemesis-defeated-statement, 3a-envelope-sealed, 3b-envelope-opening, 4-envelope-choice, 5-directive-adopted. Saves built from tests/fixtures/saves/8h.json with a scratch script; driver a scratch Playwright script against `vite preview` on a free port (not committed).
- Checks on the final tree: see the ledger entry.

## Outstanding decisions / defects / handoff
- Tommy: both are new rules. The Nemesis's edge and counters, and the seven directives (doc 50 §2.4), are the numbers to approve.
- Lead: an arriving envelope is badged (HQ dot, directory badge), not toasted; a toast is the next step if Tommy wants a louder appointment (never a pause). The 8–12 h continuous window sits at 71–72.6% on 8 seeds, but so does the baseline (71.6%): the band edge is inside one raid's noise at that window.
- Narrative owner: party names, quotes and counter items (`nemesis.ts`), directive names and lines (`boardMeeting.ts`), the desk and letter copy (`ui/special/Special.tsx`), Handbook pages "Board Meetings" and "Your Nemesis", glossary "Directive" and "Nemesis".
- Art (doc 48 candidate): a framed Nemesis trophy and a "Nemesis defeated" stamp asset (CSS stand-ins now).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-v1-special-001 -->`
- Commit message contains the change ID.

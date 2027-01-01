# 104 — Dungeon Enterprise (M3): the engine's first slice

H1, 1 January 2027 (fh-h1-015), for the lead and Q2.

Scope: the lead's M3 queue item, per DA-058, DA-059 and DA-060 and the PR #179 docs:
- exponential growth;
- supervisors;
- offline;
- investor prestige that restarts only Enterprise;
- Revenue separate from Gold.

It's engine only, in `src/enterprise/`. There is no shell, no district screen and no feature flag yet. Regions, market share, rivals and acquisitions are M7 (docs/99), so they are left out.

## Rules

- **Businesses (`BUSINESSES`, 10 of them).**
  - Each level costs `growth` times the one before.
  - A cycle pays `revenue × level × investor multiplier`.
  - Milestone levels (10, 25, 50, … 1000) make the cycle twice as fast.
  - A new company owns one Slime Farm level and no Revenue.
  - Names are working copy and roles, and the numbers are this project's own.
- **Taps and supervisors.** A tap runs one cycle, which pays when it ends. A supervisor (bought with Revenue) keeps it cycling.
- **Time.**
  - Every action takes an explicit game time and settles first.
  - Online and away follow the same rule, capped at 8 hours (`ENTERPRISE.awayCapSec`).
  - The checkpoint moves once even when time is capped.
  - A clock rewind pays nothing and never moves the checkpoint back.
  - Reopening at the same instant adds nothing.
- **Investors (DA-059).**
  - Offer = ⌊10 × √(all-time earnings ÷ 1e8)⌋ less those held.
  - Each investor adds +2% profit.
  - Spending never lowers the offer.
  - `restart` starts only the businesses over; investors, all-time earnings and the restart count carry.
  - The same earnings can't be offered twice.
- **Isolation (DA-013, DA-058, DA-060).**
  - Its own state and save key (`da:enterprise:1`, checked by `readEnterprise`).
  - No import from Defense, Expeditions or the live game, and no Gold in the code (a test reads the sources).

## The curve (model player, `npm run sim:enterprise`)

The model player taps idle businesses half the time, and buys the best payback among a level and a supervisor (payback under an hour).

First run:
- first supervisor at 1.3 min;
- an offer worth ×1.5 at 22 min, ×2 at 34 min;
- Revenue/s at 10 / 30 / 60 / 90 min: 2.0e5, 2.0e6, 8.0e6, 1.5e7. It levels off by 90 min, with the offer near ×5 (the restart point).

Away 8 hours: about 4e11.

Second run, after restarting at ×1.5:
- every business opens about 40% sooner;
- Revenue/s at 60 min: 2.9e7.

## For Q2 and the lead

1. The early pace. The first supervisor comes at 1.3 min; docs/99 asks for deliberate times. Target times are needed for the first supervisor, the first offer worth taking, and the first restart.
2. The investor formula and +2% each (the PoC showed +10%).
3. The 8-hour cap.
4. Numbers are JavaScript doubles. They are exact enough into the 1e15 range, and fine for display far beyond. A reviewed big-number strategy (ENTERPRISE_PLAN) is still needed before "trillions and beyond".
5. The Portal Rail and Dragon Exchange never open in two hours: they are the long game, or the next restart's goal.

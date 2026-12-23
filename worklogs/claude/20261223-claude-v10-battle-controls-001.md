# 20261223-claude-v10-battle-controls-001

- Change ID: 20261223-claude-v10-battle-controls-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, game-systems engineer and combat designer (v0.10 subagent)
- Task ID and branch: v0.10 battle controls (Tommy: "more modes / tweaks / controls over auto battle ... once every 5 turns an event"), lead-approved; worktree branch off v09-int
- Base commit: c01fe32 (v09-int)
- Status: see ledger entry

## Work performed
- Read battle.ts (`simulateBattle`), raid.ts (`fight`, `resolveRaidBattle`), BattleView, RaidView, simulate.ts and tools/sim before changing anything.
- Measured battle lengths first. The median frontier fight is 7 to 24 actions, and fights hit the 120-action cap at p90 on D4. A "turn" is one fighter's action, the unit the log, the playback beats and Overtime already use.
- Tests first: tests/v10-battle-controls.test.tsx, red before the code.
- Battle stances (docs/40 §2):
  - Leaf tables in `engine/battleControls.ts`; company layer in `engine/stances.ts`.
  - `DungeonState.stances` (optional), repaired in save.ts.
  - Applied in `simulateBattle` through `BattleMods.stance`. ATK scales attack and magic. DEF divides the damage a hit does to the crew. Protect redirects 50% of each hero hit aimed at the boss to the healthiest other crew member. Focus healer goes for a healer, else the most wounded hero, through a taunt.
- Battle intro, in raid.ts:
  - `battleStanceOptions`, `chooseBattleStance` (saves the stance on the post and re-runs the waiting fight with the same seed) and `lockBattleStance`, which writes `raid.stanceLocked` at first playback, so a reload never reopens the picker.
  - Autopilot never changes a stance. The picker only shows with Autopilot Off or Auto-roll.
- Workplace Incidents:
  - `BattleMods.incidents`, its own rng stream (`v10-incidents` on the battle seed), telegraphed after turn 4, fired after turn 5, every 5 turns, at most 3 per battle.
  - The table has ten incidents. Sat-out turns cost no battle action.
  - `RaidState.incidents` is decided at raid start, from Dungeon 2 (rollout `incidents`, after the D1 clear).
- Red Tape complaint: once per battle, Autopilot Off, one token stuns the strongest hero for turn 1 (`redTapeStunTarget`, `serveRedTapeComplaint`, `raid.tapeStun`).
- Rollout: `incidents` (after D1) and `stances` (after D3) in unlocks.ts, with memo lines and grandfathering, and docs/35 rows. Schedule tests updated for the two new departments: v08-unlocks lists, and v09 red_tape index forge+2.
- UI:
  - `ui/BattleControls.tsx`: StanceChips (44 px radio chips), StanceRow in StaffPicker, BattleIntro (compact picker, complaint, Fight, 2.6 s ÷ speed countdown that holds on touch or an open drawer), and IncidentCard (the v0.8 event card).
  - `ui/v10-battle.css`: one `:root` token block.
  - BattleView: `paused` prop and the incident card; an incident beat holds 0.8 beats more.
- Simulator: tools/sim/battleControls.ts and .sim.ts, paired frontier raids per stance and incidents on/off, with an optional one-incident table. Tuned from the results (docs/40 §3):
  - DEF as damage taken: All-out was strictly dominant when DEF was a stat.
  - Focus healer −20% ATK, with the wounded fallback.
  - Protect −10% ATK.
  - Team-building 5% and weight 1, Walkout resets meters at weight 1, cap of 3 per battle, and sat-out turns are free.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean.
- `npx vitest run --maxWorkers=2`: 86 files passed, 2 skipped; 1,218 tests passed, 17 skipped. tests/v10-battle-controls.test.tsx: 32 tests.
- `EXPLOIT_PROBES=1 npx vitest run tests/exploit-probes`: 15/15.
- `npm run build` OK.
- Phone smoke 40/40 (`cd tests/e2e && npx playwright test --workers=2 --trace off`), with an uncommitted local config that sets executablePath /opt/pw-browsers/chromium. Run twice, the second time after the last UI change.
- Simulator: `BATTLE_STUDY=1 BATTLE_RAIDS=48 [BATTLE_SINGLES=1] npx vitest run --config tools/sim/vitest.config.ts tools/sim/battleControls.sim.ts`. Results table in docs/40 §3.
  - Stances: Δ raid win vs Balanced at D2 / D3 / D5 / D8:
    - Hold +1.6 / −4.2 / +5.7 / 0
    - All-out +2.1 / +6.2 / −3.1 / −0.5
    - Protect +1.1 / −2.1 / +3.7 / −1.5
    - Focus +1.1 / −6.3 / −5.7 / 0
  - Incidents: +0.6 / −1.1 / −3.1 / +0.5.
- Pacing guards: none loosened, all green.
  - The v0.8 WP-01 probe's HP at the final boss moved 54.6% → 61.9% (guard ≤ 66%). The first incident table gave 66.1% and failed. The move is save drift: with incidents off inside the probe raids it was 66.3%.
  - 18-seed clear-hour medians: D3 3.05 → 3.32 h, D5 7.22 → 7.51 h.
- 390×844 screenshots (production build, checked by eye), in /tmp/claude-0/s/497567161513/scratchpad/v10-battle/:
  - 02-stance-chip.png: Dungeon Heart StaffPicker, Protect chosen, five 68×44 chips.
  - 04-battle-intro.png: compact picker, Red Tape complaint, Fight with its timer.
  - 04b-intro-picked.png: Hold chosen, complaint served.
  - 05-incident-0.png: warning card with the NEXT TURN stamp.
  - 05-incident-1.png: "Performance review!" card, crimson edge, monster stunned.
  - No console errors.
  - Fixed after looking at them: chip text wrapping, the stamp clipped by the arena, and the dark-on-dark "Complaint served" line (the theme's `--paper` is a surface colour, not an ink).

## Outstanding decisions / defects / handoff
- Tommy and the lead: should autopilot fight Balanced whatever a post is set to? This build keeps the post's stance. Also: the intro countdown length, the 3-per-battle incident cap, and incident art (the memo tile icon for now).
- The While-you-were-away sheet is not a Drawer, so a battle under it already played before this change. The intro countdown also runs under it.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v10-battle-controls-001 -->`

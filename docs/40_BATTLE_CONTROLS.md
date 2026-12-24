# 40 — Battle controls: stances, Workplace Incidents, Red Tape complaint (v0.10)

**Change:** 20261223-claude-v10-battle-controls-001 · **Base:** `v09-int` c01fe32 · **Status:** built and tested; lead-approved for v0.10, awaiting Tommy's playtest.

Tommy asked: *"Should we have more modes / tweaks / controls over auto battle? Like maybe to sway the tides of battle we can shift up strategy or once every 5 turns an event happens that helps or hurts either the heroes or the villains."* The lead approved three pieces for v0.10:

1. **Battle stances**, one per post.
2. **Workplace Incidents** every 5 battle turns.
3. **The Red Tape complaint**, a once-per-battle manual intervention.

Battles are still simulated in full by `simulateBattle` (src/v04/engine/battle.ts) when the party arrives, then replayed by BattleView. Each control changes the inputs to that simulation, so the result stays deterministic and a reload replays the same fight.

## 1. Words used here

- **Turn:** one fighter's action. This is the unit the battle log, the playback beats and Overtime (action 60) already count in. "Stunned 1 turn" and "everyone's next 2 turns" therefore mean each fighter's own next action(s).
- **Post:** a minion room or a boss room (`postKey`: `room:<tile>`, `boss:mini|mid|final`).
- **The boss** of a boss room, for Protect: the seated Director if one fights there, else the first monster posted (desk 1).

## 2. Rules

### Stances
- Stored per post on the dungeon: `DungeonState.stances?: Record<postKey, StanceId>`. Absent, unknown, or not offered at that post means Balanced. Balanced is stored as absent, so an untouched save never changes shape.
- The tables live in `src/v04/engine/battleControls.ts` (a leaf module battle.ts can import). Company functions (`stanceAt`, `setStance`, `stanceOptions`, `repairStances`) live in `src/v04/engine/stances.ts`.
- New posts, Auto-path and Auto-continue use Balanced. Autopilot never changes a stance: a post fights in whatever the player set, and the stance picker on the battle intro is only shown when playing by hand (Off or Auto-roll). *Lead check:* if the brief meant that autopilot battles should always fight Balanced, whatever the post says, that is a one-line change in `RaidView`/`fight`.
- **Where you set them:**
  - Manage: the StaffPicker for every post shows a row of 44 px stance chips with the stance's one-line rule.
  - The battle intro: a compact chip row over the arena. Choosing a stance saves it on the post and re-runs the waiting fight with the same seed. The intro waits 2.6 s ÷ speed (at least 1.2 s), with a timer bar, then starts by itself. Touching it stops the countdown until Fight is tapped. The countdown also waits while a drawer is open.
- **No replay-peeking (docs/34):** the first playback calls `lockBattleStance`, which writes `raid.stanceLocked`. After that the stance and complaint are final. A reload shows the same fight without the picker. Under autopilot the lock happens as soon as the fight appears. The lock clears when the battle resolves. Leave is impossible mid-fight, as before.

| Stance | ATK (attack and magic) | DEF | Other | Offered at |
|---|---|---|---|---|
| Balanced | — | — | — | every post |
| Hold the line | −5% (v0.10.3 −10%, first −15%) | +35% (v0.10.3 +25%, first +20%) | — | every post. v1.0 readiness ([doc 44 §6.6](44_BALANCE_PASS.md)): All-out was the best stance in 12 of 16 party slots |
| All-out | +15% (was +20%) | −35% (was −15%) | — | every post (v1.0 readiness, doc 44 §6.6) |
| Protect the boss | −5% (was −10%) | — | the healthiest other crew member takes 50% of every hero hit aimed at the boss | boss posts |
| Focus the healer | −20% | — | crew attacks go to a hero healer (`heal_ally`, `cleanse`, `raise`) first, else the most wounded hero, through a taunt | every post |

**DEF works on damage taken.** A hit on the crew does ÷ (1 + DEF%) damage, as if DEF were their whole defence. The defence stat itself sits inside the 100 / (100 + DEF) curve. At the frontier, a +20% DEF stat was worth only 3–6% less damage, and the first tuning pass made All-out strictly better at every tier. Rounding: at least 1 damage.

### Workplace Incidents
- They open after the Dungeon 1 clear (Dungeon 2 onward, rollout id `incidents`). Whether a raid has them is decided once, at the start (`RaidState.incidents: true`), as Red Tape is.
- **Cadence:** an incident is drawn and telegraphed after turn 4 ("Fire drill next turn"). It fires after turn 5, and the cycle repeats every 5 turns. A battle has at most **3** incidents (turns 5, 10, 15).
  - Without the cap, a long fight had 14 incidents and they swamped the fight: a single-incident table moved win rates by up to 58 points.
  - Nothing is drawn once either side is down, or at the 120-action cap.
- **Determinism:** incidents come from their own stream, `createRng(battleSeed, 'v10-incidents')`, with one draw per incident. The battle seed is `${raidSeed}:b:${turn}:${gatesDone}`, which is the raid seed and fight index. The sequence never depends on the fight, the stance or the complaint. A Leave or reload cannot re-roll it: the battle is stored whole, and a new raid has a new seed for everything.
- A turn sat out for an incident (Fire drill) costs that fighter its turn, but it does not count toward the battle's action count, Overtime, the cap or the incident cadence. Counting it made Fire drill a hidden hero buff (−35 to −53 points), because it pushed crews into the 120-action stalemate loss.
- **UI:**
  - BattleView shows an incident card inside the arena. It reuses the v0.8 board event card (`event-card`, `EventArt`, the stamp).
  - The warning is neutral, with a NEXT TURN stamp. The incident card is good (green edge) when it helps your crew, bad (crimson) when it helps the heroes, and neutral otherwise.
  - The card stays up 2.4 s ÷ speed (at least 0.9 s). The beat where an incident fires holds 0.8 beats longer.
  - Skip still resolves at once.
  - The caption shows the incident's authored log line.

| Incident | Helps | Weight | Effect |
|---|---|---|---|
| Fire drill | nobody | 2 | everyone skips their next turn |
| Coffee break | crew | 2 | monsters heal 10% max HP |
| Team-building | heroes | 1 | heroes heal 5% max HP |
| HR complaint | crew | 2 | hero shields end, hero turn meters reset |
| Double shift | crew | 2 (was 1; v0.10 on v0.9.2, see §3) | every monster acts again right away |
| Walkout | heroes | 1 | your monsters' turn meters reset |
| Audit | crew | 2 | the strongest hero (higher of attack and magic) is stunned 1 turn |
| Performance review | heroes | 2 | your strongest monster is stunned 1 turn |
| Power cut | nobody | 2 | no critical hits on anyone's next 2 turns |
| Mandatory fun | nobody | 2 | everyone deals 10% less on their next 2 turns |

- **Departures from the example table:**
  - "Overtime" is renamed **Double shift**, since Overtime is already the battle's action-60 rule.
  - Walkout, Performance review and Team-building were added or retuned as hero-side mirrors, so the table can be near neutral.
  - Team-building heals 5%, not 10%. Hero HP carries across the whole board, so a hero heal undoes trap damage too. At 10% it was the strongest incident in the table (−18 to −34 points alone).
  - Heals are halved in Overtime, as every heal is.

### Red Tape complaint (optional piece, shipped)
- **When:** at the battle intro, once per battle, playing by hand with Autopilot Off, in a raid with at least one Red Tape token (Red Tape opens after Dungeon 2).
- **Effect:** spending 1 token serves the strongest standing hero (by base attack or magic) a complaint. They start the fight stunned for 1 turn, and the fight is re-run.
- **Persistence:** the target is kept in `raid.tapeStun` until the battle resolves. It survives a stance change at the intro, and the lock closes it.
- **Autopilot:** never spends it. The engine functions are `redTapeStunTarget` and `serveRedTapeComplaint` (raid.ts). Spending writes the existing `red_tape:used` mark.

## 3. Simulator results

Run with `BATTLE_STUDY=1 BATTLE_RAIDS=48 npx vitest run --config tools/sim/vitest.config.ts tools/sim/battleControls.sim.ts` (tools/sim/battleControls.ts). Add `BATTLE_SINGLES=1` for the one-incident tables.

- **Companies:** the simulator's own player at 1, 3, 6 and 12 h of play (`pace-a` to `pace-d`).
- **Raids:** 48 paired frontier raids per company, 192 per tier. Each pair has the same arranged company and raid counter, so the raid seed is the same.
- **Variants:** every post of the frontier dungeon on one stance with incidents off. Protect applies at boss posts only; rooms stay Balanced. The last variant is Balanced with incidents on.
- **Measures:** raid win rate, battle win rate, and hero HP removed in fights (% of the party's max HP, per raid).

| Age | Frontier | Variant | Raid win % | Δ vs Balanced (pp) | Battle win % | Hero HP removed in fights |
|---|---|---|---|---|---|---|
| 1 h | D2 | Balanced | 68.2 | — | 10.7 | 82.7 |
| | | Hold | 69.8 | +1.6 | 11.0 | 81.8 |
| | | All-out | 70.3 | +2.1 | 11.0 | 83.9 |
| | | Protect | 69.3 | +1.1 | 10.9 | 84.1 |
| | | Focus healer | 69.3 | +1.1 | 10.8 | 81.6 |
| | | Incidents on (2.0 per battle) | 68.8 | +0.6 | 10.8 | 83.2 |
| 3 h | D3 | Balanced | 59.4 | — | 9.4 | 72.3 |
| | | Hold | 55.2 | −4.2 | 8.9 | 70.0 |
| | | All-out | 65.6 | +6.2 | 10.5 | 74.3 |
| | | Protect | 57.3 | −2.1 | 9.2 | 70.8 |
| | | Focus healer | 53.1 | −6.3 | 8.6 | 73.7 |
| | | Incidents on (2.6) | 58.3 | −1.1 | 9.2 | 72.4 |
| 6 h | D5 | Balanced | 55.2 | — | 7.8 | 48.1 |
| | | Hold | 60.9 | +5.7 | 8.6 | 50.1 |
| | | All-out | 52.1 | −3.1 | 7.2 | 46.5 |
| | | Protect | 58.9 | +3.7 | 8.2 | 49.1 |
| | | Focus healer | 49.5 | −5.7 | 6.6 | 45.5 |
| | | Incidents on (1.8) | 52.1 | −3.1 | 7.2 | 47.4 |
| 12 h | D8 | Balanced | 63.0 | — | 2.1 | 13.8 |
| | | Hold | 63.0 | +0.0 | 2.2 | 14.0 |
| | | All-out | 62.5 | −0.5 | 2.0 | 13.8 |
| | | Protect | 61.5 | −1.5 | 1.9 | 12.9 |
| | | Focus healer | 63.0 | +0.0 | 2.1 | 13.7 |
| | | Incidents on (0.6) | 63.5 | +0.5 | 1.9 | 14.9 |

**Stances: no stance is dominant.** Each one wins somewhere and loses somewhere:
- All-out is best at D3 but worse at D5.
- Hold is best at D5 but worse at D3.
- Protect does better at D5 and worse at D3.
- Focus healer only pays against the right party. Across every party it is behind, which is the point of picking it at the intro.
- At D8 battles barely decide the raid (2% battle wins; the board does the work), so stances move little there.

The deltas swing by several points between company snapshots, so read them as signs, not exact values.

**Tuning history (same harness):**
- First pass, with DEF as a stat:
  - All-out +5, +8, +4 points at D2 to D4: strictly dominant.
  - Hold −3 to −7 everywhere.
  - Focus healer at −10% ATK never ahead.
- DEF as damage taken fixed Hold against All-out.
- Focus healer at no cost, healer only, was identical to Balanced (+0.0 at every tier), because clerics rarely decide a fight. The wounded-hero fallback then made it +11.5 / +7.3 / +2.1, so it carries −20% ATK.
- Protect at 0% / −5% / −10% ATK gave +4.2 / +3.1 / −2.1 points at D2. It ships at −10%.

**Incidents: net about neutral.**
- Win-rate deltas are +0.6, −1.1, −3.1 and +0.5 points, a mean of −0.8.
- Hero HP removed in fights moves by +0.5, +0.1, −0.7 and +1.1 points.
- Each incident alone (only that incident drawn, cap 3), in points of raid win rate at D2 / D3 / D5 / D8:

| Incident | D2 | D3 | D5 | D8 |
|---|---|---|---|---|
| Fire drill | +0.6 | +0.5 | +2.6 | +0.5 |
| Coffee break | +3.2 | +0.5 | +4.7 | 0 |
| Team-building | −6.2 | −7.3 | −28.1 | −11.4 |
| HR complaint | +5.2 | +6.7 | +5.7 | +2.6 |
| Double shift | +9.4 | +7.8 | +6.3 | +6.8 |
| Walkout | −4.7 | −3.1 | −6.2 | −2.1 |
| Audit | +5.2 | +1.0 | +4.2 | +8.4 |
| Performance review | −10.9 | −3.7 | −3.6 | −1.5 |
| Power cut | +1.1 | +0.5 | −4.2 | −0.5 |
| Mandatory fun | +1.1 | 0 | +3.7 | 0 |

The hero-side incidents hit harder than the crew-side ones, so the weights favour the crew side: 7 crew, 4 heroes, 6 neutral. About 41% of incidents help your crew, 24% help the heroes and 35% help nobody.

**v0.10 on v0.9.2 (20261224-claude-v10-int-001): Double shift weight 1 → 2.** On the v0.9.2 base, the `pace-a` guard ("monster #20 within 3.05 h") failed at 3.41 h (3.01 h with incidents off).
- Cause: monster hires cluster at dungeon clears (each clear's pot buys the next three or four), so #20 rides on the Dungeon 3 clear. On `pace-a`, incidents flipped two Dungeon 2 raids, so D2 cleared at 1.88 h instead of 1.53 h, D3 at 3.33 h instead of 2.90 h, and #20 followed. Across 18 seeds the D3 clear median moved 3.05 → 3.23 h: a small, real drag in the D2–D3 tier, where the hero-side incidents (Performance review −10.9, Team-building −6.2 points at D2) outweigh the crew side.
- Candidates, same harness (pace-a #20 / 18-seed D3 median / study Δ win at D2, D3, D5, D8): Performance review weight 1: 1.22 h / 3.14 h / +0.5, −2.6, −1.5, −0.5. Team-building heals 3%: 3.37 h / 3.23 h. Both: 3.11 h / 2.99 h / +0.5, −3.1, +0.5, 0.0. Double shift weight 2: 1.64 h / 2.99 h / −0.5, 0.0, −1.0, 0.0 (shipped: one number, D2 clear back on the no-incident 1.53 h, and the closest to neutral).
- Now 8 crew, 4 heroes, 6 neutral: 44% help your crew, 22% the heroes, 33% nobody. Paired study (192 raids a tier, incidents on vs off): −0.5 (D2), 0.0 (D3), −1.0 (D5), 0.0 (D8) points of raid win rate, a mean of −0.4.
- `pace-a` before → after (8 h, v0.9.2 base; incidents off in brackets): monster #20 3.41 → 1.64 h (3.01); rank 3 3.18 → 3.15 h (2.90). 18-seed clear medians: D1 0.64 → 0.64 h (0.64), D2 1.53 → 1.53 (1.50), D3 3.23 → 2.99 (3.05), D4 4.96 → 4.93 (5.24), D5 7.10 → 7.13 (7.22). No guard was loosened.

**Pacing guards (full suite).** Incidents change every battle after Dungeon 1, so every simulator save after that point drifts. All guards pass, with none loosened. Two numbers moved:
- **v0.8 WP-01 probe guard** (HP at the final boss ≤ 66%): 54.6% on v09-int → 61.9% now. With the first incident table (no cap; Team-building weight 2, 10%) it was 66.1% and failed. In that save, with incidents switched off in the probe raids, it was 66.3%. So the move is the 1 h / 3 h saves drifting, not incidents inside the probe raids.
- **Clear-hour medians,** 18 seeds (`exp-a` to `exp-l`, `pace-a` to `pace-f`), 8 h: D2 1.50 → 1.54 h, D3 3.05 → 3.32 h, D4 5.24 → 5.24 h, D5 7.22 → 7.51 h (+4%).
- The 10-seed D1 median guard and the D1 champion guard hold.

## 4. Rollout and saves

- **Rollout (docs/35):**
  - `incidents` opens after Dungeon 1. It is listed after the Forge and before Red Tape, since the schedule stays in dungeon order.
  - `stances` opens after Dungeon 3, after Hiring Contracts.
  - Both have memo lines.
  - Grandfathering: a raid running with incidents keeps `incidents` open, and any post with a stance other than Balanced keeps `stances` open.
- **Saves:** every new field is optional. `DungeonState.stances`, `RaidState.incidents`, `stanceLocked` and `tapeStun`, and `BattleResult.stance` and `incidents` are all optional. Save repair:
  - drops unknown stances, malformed post keys, Protect on a room, and Balanced entries;
  - keeps the raid flags only when they are `true`, and `stanceLocked` and `tapeStun` only during a battle;
  - keeps `tapeStun` only when it names a hero of this party.
  - The golden saves in tests/fixtures/saves round-trip unchanged.

## 5. Files

- **Engine:** src/v04/engine/battleControls.ts, src/v04/engine/stances.ts, and changes to battle.ts, raid.ts, save.ts, dungeon.ts and unlocks.ts.
- **UI:** src/v04/ui/BattleControls.tsx, src/v04/ui/v10-battle.css, and changes to BattleView.tsx (the `paused` prop and the incident card), RaidView.tsx (the battle intro and lock) and ManageDrawer.tsx (the stance row).
  - The CSS keeps every colour and size in one `:root` block for the scrapbook re-skin.
  - The intro ink is a literal, because the theme's `--paper` is a surface colour.
  - On v0.9.2, src/v04/ui/theme09.css maps every `--v10-*` token to the v0.9 palette (`html:root`, so it wins over the lazily loaded battle sheet): tab-stock chips, the chosen stance in crew teal, the intro strip on basalt with ember edge, the Red Tape complaint in red wax.
- **Simulator:** tools/sim/battleControls.ts and battleControls.sim.ts. They are skipped unless `BATTLE_STUDY=1`.
- **Tests:** tests/v10-battle-controls.test.tsx (32) and, for the v0.9.2 integration, tests/v10-int.test.tsx.
- **v0.9.2 integration:** stances and incidents follow the real schedule (`isEarned`); "Show all features" shows the Manage stance row as a locked preview (v0.9.2 R-051).

## 6. Lead decisions (from the battle-controls review)

- Autopilot keeps each post's chosen stance (it fights in it, and never changes it).
- The 2.6 s intro pause at 1× stays.
- The 3-incidents-per-battle cap stays.
- Battles pause under the away sheet and any drawer (v0.9.1 `useDrawerHold`; the intro countdown holds too).
- Still open: incident art (the cards use the memo tile icon and existing fx for now).

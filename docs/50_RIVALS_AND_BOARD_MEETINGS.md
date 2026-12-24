# 50 · The Nemesis and Board Meeting envelopes

**Change:** `20261225-claude-v1-special-001` · **Base:** local `v1-int` at `61fc435` (0.10.9) · **Author:** Claude (game designer-engineer sub-agent) · **Status:** built and simulated; awaiting the lead's review and Tommy's playtest. Every copy line here is a draft for the narrative owner.

**Inputs:** the readiness audit's "make it special" moves #2 and #3 ([audit §7](audits/2026-12-25-v1-readiness-experience.md)); [doc 41](41_AUDIT_ROADMAP.md) R-061, Decision 10 and the X-factor synthesis (item 5); [Priya's PRIYA-08 and her five ethics rules](audits/2026-12-24-priya-retention.md) (standing policy); the [doc 44](44_BALANCE_PASS.md) guards; [doc 43](43_V1_PLAN.md).

Both are new rules, so both are material gameplay changes for Tommy. Decision 10 (a) recommends the envelopes; the Nemesis is the "returning rival" half of R-096, built small.

---

## 1. The Nemesis: a party that remembers you

### 1.1 What the player sees

- **Raid 3 of every new Headquarters dungeon from Dungeon 4** is the company's Nemesis, one named party of three, the same people every time. Dungeons 1–3 keep their story parties; D4 is the first dungeon with none, and the first new dungeon after Board Meetings open.
- **The intro is the champion card's variant.** "A rival party · Meet your Nemesis" on the first visit, "Old business · Your Nemesis returns" afterwards, "Your Nemesis, again" on a retry. Your Heart's boss and their leader face off; the quote is their memory of the last fight; a note says what they brought ("They brought steel-toed boots. Your Surprise Floor Spikes deal half damage to them."); the record ("beaten 1 · got away 0"). Under Auto-continue it files itself after the champion card's beat (`autoBeatMs`) with "Herd this one by hand"; autopilot never waits on it.
- **What they say** (`nemesisLines`):
  - first visit: "We are The Quality Circle. Head Office asked us to review your dungeon. We have already found problems."
  - after you beat them with a trap: "Last time it was the Surprise Floor Spikes. This time we brought steel-toed boots."
  - after you beat them in a fight: "Last time it was your All-out crew. This time we brought riot shields."
  - after they won: "Last time we walked out of Dungeon 6 with your gold. We kept the receipt."
  - a retry of the same slot: "Back so soon? We have not even finished the coffee from last time."
  - on losing: "This is not over. We are adding it to the agenda." (from the 2nd defeat: "Fine. FINE. We are adding you to the agenda. Permanently.")
- **The statement** of a win carries a **"Nemesis defeated"** stamp and the line "The Quality Circle defeated, 2 times now. What did it: the Emergency Fire Jet. Filed in Case Files. Expect them back with fire blankets." A loss says they got away and come back at raid 3 of the next dungeon.
- **The reward** is small and distinct, with no currency:
  - the first win files their **Case Files entry**: a Rivalry file beside the Special Cases (once, never a duplicate: it sits on no page, so it never counts towards a page or a shred);
  - a **trophy on the HQ wall**: HQ › Company shows them with their record and the counter they carry now.
- Home's "Next party", Defend's status and the raid header ("Nemesis" tag) name them.

### 1.2 Rules

| Rule | As built | Where |
|---|---|---|
| Who | A party name (8) and a trio template (6, each with a front line and a healer or bard, so it is never crew-proof, doc 44 §6.6), titles, first names and personalities, all from `createRng(companyRoot(seed), 'v1-nemesis')`. `companyRoot` strips the buyout suffix, so the same party follows the company through a sale. | `nemesis.ts` (`nemesisIdentity`) |
| When | HQ, not a replay, not a division, dungeon ≥ 4, raid number 3 of a dungeon that needs more than 3 raids (so never a one-raid re-clear after a buyout). The slot keeps its party, so a retry meets them again. | `isNemesisSlot`, `raid.ts` (`startRaid`) |
| Stats | The slot's own party scaling (it levels with you: `heroScale(n, 3)`, the late stat split, gear), then +8% HP and +4% attack/magic, plus +3% of each for every time you have beaten them, up to 2 (+14% / +10% at most). No rng is drawn for the edge. | `generateRaidParty(…, cast)`, `nemesisHeroes`, `NEMESIS` |
| What beat them | The trap that took the most of their HP in the raid when it took at least 25% of the party's total max HP; otherwise the stance of the fight that downed the last of them (Auto-continue's recommended stance counts). | `nemesisCause` (the raid records `trapHp` per trap and the latest fight's `stance`) |
| The counter | They bring one counter to what beat them last, until they are beaten again: that trap deals **half** damage to them (Spikes: steel-toed boots; Fire Jet: fire blankets; Ice Floor: grippy shoes; Lightning Rod: rubber soles; Air Vent: gas masks; Net: safety scissors), or against a stance a stat: All-out → armour +25% (riot shields), Hold → attack +15% (a battering ram), Protect → speed +15% (running shoes), Focus the healer → their healer +40% HP (a bodyguard), Balanced → HP +10% (a second opinion). | `nemesisTrapMult` (`land`), `nemesisHeroes` |
| Memory | `CompanyState.nemesis` = visits (`met`), the dungeon of the latest (`at`), `beaten`, `escaped`, the last fight (`last`: dungeon, who won, what beat them) and the `counter`. A visit is counted when they first walk into a dungeon. A Leave counts as them getting away. A buyout keeps the memory and resets `at`. | `settleNemesis`, `finishRaid`, `buyout.ts` |

### 1.3 Simulation: the win rate against the doc 44 bands

The realistic player (`REAL_PLAYER`), 40 h of play. Runner: `SPECIAL_STUDY=1 SPECIAL_PARTS=nemesis,pacing npx vitest run --config tools/sim/vitest.config.ts tools/sim/special.sim.ts`; `SPECIAL_NEMESIS_OFF=1` gives the "before" on the same build and seeds.

**The Nemesis's own raids** (4 seeds, `pace-a`…`d`; your crew's win rate):

| | All | D4–6 | D7–10 | D11–20 | D21+ | First try |
|---|---|---|---|---|---|---|
| Nemesis on (shipped: grudge up to 2) | **72.8%** (107 visits, 147 attempts) | 46.2% | 94.1% | 75.5% | 76.5% | 76.6% |
| The same slot, Nemesis off | 71.3% (157 raids) | 41.4% | 69.6% | 81.6% | 78.6% | — |
| Grudge up to 4 (tried, not shipped) | 66.7% (159 attempts) | 46.2% | 94.1% | 69.0% | 65.5% | 67.9% |

- Overall the slot is where it was (72.8% against 71.3%) and level with the dungeon's other frontier raids (69.8% in the same runs). The bands are small (17–58 attempts) and the runs diverge after the first visit, so a band is noisy: D7–10 reads easier (69.6% → 94.1%, 17 attempts) and D11–20 and D21+ harder (−6 and −2 points). D4–6 is the existing D4–D5 stretch (41–46% for whoever comes).
- What beat them (the counter they bring next): the Balanced stance 56 times (Auto-continue's recommended stance), Spikes 23, Lightning Rod 10, Fire Jet 7, Ice Floor 6, Air Vent 3, Net 2.

**The doc 44 guards with the Nemesis on and off** (frontier win rate by hours of play; best depth at 40 h):

| Player, seeds | 8–12 h (band 55–70%) | 30–40 h (≤ 80%) | Clears/h 30–40 ÷ 8–12 (≤ 1.2) | Depth at 40 h |
|---|---|---|---|---|
| Continuous, 4 seeds: off → **on** | 68.9 → **68.2%** | 74.2 → **69.8%** | 1.07 → **0.87** | D30 → D29 |
| Continuous, 8 seeds (`pace-a`…`h`): off → **on** | 71.6 → **71.0%** | 73.1 → **72.3%** | 1.07 → **1.00** | D30 → D29.5 |
| Idle, 3 × 20 min a day, 4 seeds: off → **on** | 94.3 → **92.6%** (doc 44 §6.3: the idle window was already above the band) | 71.6 → **66.3%** | 0.57 → **0.55** | D41.5 → D40 (1.38× the continuous player; guard ≤ 1.5×) |

- With 8 seeds the baseline itself sits at 71.6% at 8–12 h (doc 44's 4-seed figure is 68.9%); the Nemesis moves it −0.6 points. One raid is about 4 points per seed at that window, so the band edge is inside the noise; every other guard has room.
- Grudge up to 4 made the 30–40 h window 65.8% (−8.4) and the 40 h depth D28.5; the shipped cap of 2 keeps the late Nemesis a beat, not a wall.
- The idle player wins its Nemesis raids 75.7% of the time (202 attempts; D4–6 50%, D7–10 94.1%, D11–20 95.2%, D21+ 71.4%) against 81.5% for its other frontier raids; its 30–40 h window falls 5.3 points and stays well inside the ≤ 80% guard.

## 2. Board Meeting envelopes (R-061, Decision 10)

### 2.1 What the player sees

- From the **Dungeon 3 clear** (the rollout's `board_meetings` department, with the D3 memo, a two-step Spotlight tour on the desk and a Handbook page), a sealed envelope waits on the **HQ desk** (HQ › Company › Board Meeting). The HQ tab gets the "something to claim" dot and the HQ directory row a "1 envelope" badge: an envelope is free and never expires, which is what the dot means.
- **Opening it is a small moment:** tap the envelope; the horned wax seal cracks (the `seal_crack` cue and the `seal_break` fx), the flap folds back, and the **Minutes of the Infernal Board** unfold with three directives, each a card with an **Upside** and a **Catch** and an Adopt button (44 px). "Table the motion (no directive)" closes it with none. Closing the drawer leaves the letter open on the desk for later. Reduced motion skips the crack and shows the letter at once.
- The adopted directive becomes a **sticky note**: on the desk ("In force · Hostile Audit · 3 raids left"), in the raid header, and as a statement row ("Board directive: Hostile Audit · 2 raids left", then "lapsed").
- **Auto-continue never stops for an envelope.** It waits on the desk; the player opens it when they like.

### 2.2 Rules

| Rule | As built |
|---|---|
| Arrival | One envelope every **12 hours** (twice a day), the first the moment the department opens. At most **2** are held; while the tray is full the clock stops, and the next arrives 12 h after you open one. Nothing expires. A clock set back never pushes the next envelope more than 12 h away. Arrivals are computed on the fly (`boardAt`) and written only when something changes (`boardTick`, after any action), so the save never churns. |
| Opening | Deals 3 distinct directives from `createRng(seed, 'v1-board-meeting:<n>')` (`n` = envelopes opened so far), so a reload never re-deals. An envelope can't be opened while a directive is in force ("Hostile Audit is still in force (2 raids left). The envelope waits for you."). |
| A directive | Covers the next **3 raids played to the end**, HQ or division; a Leave never uses one up. It is fixed on the raid when it starts (`raid.directive`), so nothing changes mid-raid. |
| Cost | None. No gold, gems or souls anywhere in the flow; nothing for sale. |
| Saves | `CompanyState.boardMeeting` (`held`, `nextAt`, `opened`, `offer`, `active`), `RaidState.directive`, `RaidOutcome.directive`: optional, repaired on load (counts clamped, unknown directives dropped; absent stays absent). |

### 2.3 Priya's five ethics rules, checked

| Rule | How it holds |
|---|---|
| 1. Nothing expires that you've earned | Envelopes never expire; an open letter waits; a directive's raids are only used by raids played to the end. |
| 2. Nothing is lost for being away | Two envelopes wait for you; away three weeks, you come back to two (tested). No streak, no "missed" count. |
| 3. Every timer waits for you | The only timer is the next arrival; it stops while the tray is full and restarts when you open one. |
| 4. No reward is gated on other people | Single-player only. |
| 5. The game tells you when it's a good time to stop | Untouched: the stop cue and the shift report are the UX pass's; envelopes never pause or extend a session, and Auto-continue ignores them. |

No FOMO copy ("Envelopes never expire and cost nothing" is on the desk), nothing paid.

### 2.4 The directives, simulated

Each directive on **48 paired frontier raids** of 16 realistic-player companies (4 seeds at 6, 12, 20 and 40 h of play; the same raid seeds for every directive and for none; landing-aware forks and smart Red Tape). Win rate is your crew's; pay per raid includes a loss's consolation and XP.

| Directive | Upside | Catch | Win rate Δ (points) | Gold Δ | XP Δ | Souls Δ |
|---|---|---|---|---|---|---|
| (none) | | | 61.6% | | | |
| Hostile Audit | Raid gold +60% | Heroes +15% HP | **−2.5** | **+55%** | −1% | −6% |
| Lean Quarter | Heroes −12% HP | Raid gold −35% | **+4.2** | **−34%** | +1% | +1% |
| Mandatory Training | Staff XP +60% | Heroes +15% HP | **−2.5** | −3% | **+58%** | −6% |
| Safety Inspection | Traps +40% damage | Raid gold −30% | **+3.3** | **−29%** | 0% | +1% |
| Soul Audit | Souls +80% | Staff XP −40% | 0 | 0% | **−40%** | **+80%** |
| Paperwork Amnesty | +2 Red Tape a raid | Heroes +5% HP | −0.5 | −3% | −1% | −2% |
| Mandatory Overtime | Raid gold and staff XP +25% | Heroes +15% HP, +10% attack | **−2.7** | **+21%** | **+24%** | −7% |

- **Trade-offs, roughly value-neutral:** every directive moves win rate one way and pay the other, at about 1 point of win rate for 8–22% of one kind of pay; Soul Audit trades souls for XP at the same win rate. None beats "no directive" on both, and none is beaten on both. A player who is walled takes Lean Quarter or Safety Inspection; one who wins easily takes Hostile Audit or Overtime.
- **Paperwork Amnesty** is the hand player's pick: the simulator's Red Tape (Auto-path's nudges) barely uses two more tokens, so it reads −0.5 here; by hand two more bends a raid are worth more.
- **Tuning steps:** first pass Training (XP +75% / heroes +10% attack) read +0.3 points (attack barely matters against a crew), so it became +60% / +15% HP; Overtime (+35% / +10% HP and attack) read −2.3 for +33% pay, so +25% with +15% HP; Lean −40% → −35% gold and Safety −25% → −30% to line the two up.

### 2.5 Simulation: the pacing guards with envelopes

The realistic player opening **every** envelope as it arrives (`envelopes: 'first'`, a casual pick; `'greedy'`, the best-paying directive on offer: Overtime, then Hostile Audit, Training, Soul Audit, Safety, Paperwork, Lean). The continuous player meets about 4 envelopes in 40 h of play (it is about 1.7 real days); the idle player (3 × 20 min a day, 35 real days) about 70, so a fifth of its raids run under a directive. The Nemesis is on in every run. Policies `real-env`, `real-env-greedy`, `real-idle-env`, `real-idle-env-greedy` in tools/sim/marcus.ts.

| Player | 8–12 h (band 55–70%) | 30–40 h (≤ 80%) | Ratio (≤ 1.2) | Depth at 40 h | Gold by day 35 (< 10¹²) |
|---|---|---|---|---|---|
| Continuous, 8 seeds, no envelopes | 71.0% | 72.3% | 1.00 | D29.5 | 4.7 × 10⁷ – 1.9 × 10⁸ |
| Continuous, 8 seeds, every envelope (first) | 71.0% | 74.5% | 1.07 | D30 | 6.8 × 10⁷ – 2.2 × 10⁸ |
| Continuous, 8 seeds, every envelope (greedy) | 72.6% | 75.7% | 1.00 | D30 | 5.3 × 10⁷ – 2.0 × 10⁸ |
| Idle, 4 seeds, every envelope (first) | 89.3% | 68.1% | 0.60 | D40.5 | 4.2 × 10⁹ – 1.4 × 10¹⁰ |
| Idle, 4 seeds, every envelope (greedy) | 93.5% | 66.8% | 0.47 | D40.5 | 4.2 × 10⁹ – 1.35 × 10¹⁰ |

- Every guard holds: 30–40 h ≤ 80%, clears per hour ≤ 1.2×, the idle depth within 1.5× of the continuous player's (40.5 ÷ 29.5–30 = 1.35–1.37), gold under 10¹² by day 35, no gap over 75 minutes in the first 10 h (0 on every seed).
- The continuous 8–12 h window moves +0 / +1.6 points against no envelopes, within one raid's noise at that window (≤ 1 envelope has arrived by then). The idle player's 8–12 h window was already 94% in doc 44 §6.3; envelopes leave it there (89–94%).
- A guard runs it: `LONG_GUARDS=1` tests/v10-balance.test.ts now also plays `real-env-greedy` and `real-idle-env-greedy` against the same bounds.

## 3. Determinism, saves and copy

- **Determinism:** the Nemesis's identity is from the company's root seed; its stats add no rng draw; its slot party is generated with the slot's own stream (the member picks are skipped, so only the Nemesis raid's own gear rolls differ from the old party's). Envelopes are dealt from the seed and the envelope count. The paired studies above replay identical raids.
- **Saves:** `nemesis`, `boardMeeting` (company), `nemesis`, `directive` (raid) and `nemesis`, `directive` (outcome) are optional; `repairNemesis`, `repairRaidNemesis`, `repairBoardMeeting` clamp or drop bad values; absent stays absent; the golden saves round-trip unchanged.
- **Copy:** every line (party names, quotes, counter items, directive names, the desk, the Handbook pages "Board Meetings" and "Your Nemesis", the glossary's "Directive" and "Nemesis", the rollout line, the tour) is a draft for the narrative owner. No emoji.

## 4. Accessibility and the guidance queue

- The intro is the champion card: a modal dialog ("Nemesis raid: The Quality Circle") that takes, traps and returns focus; under Auto-continue it files itself. The envelope is one button with a full name ("Sealed envelope from the Board. Break the seal"); each Adopt button names its directive and both lines. The stamp is `role="img"` with its words. Announcements go through the one live region (the seal breaking, the directive adopted).
- 44 px: the desk row, the envelope, Adopt and Table. 12 px: every size in `special.css` is ≥ .75rem. Reduced motion: no crack, no unfold, no arrival tilt.
- Nothing stacks: the D3 memo lists Board Meetings with the other D3 departments in one card (`unlocks.ts`); its "Show me" runs the two-step Spotlight. axe (structure, names, roles) is clean on the desk, the letter, the sticky note, the HQ wall, the intro and both statements (tests/v1-special-ui.test.tsx), and tests/v1-a11y.test.tsx stays green.

## 5. What is left, and for whom

- **Tommy:** both are new rules (Decision 10 for the envelopes; R-096's rivals, in part). The numbers to approve are the Nemesis's edge (+8% HP / +4% attack, +3% a defeat up to 2) and the half-damage trap counter, and the seven directives in §2.4.
- **Lead:** an envelope arriving mid-session is badged, not announced; a toast ("The Board left an envelope on the HQ desk") would be the next step if Tommy wants a louder appointment (it must not pause Auto-continue). The Nemesis's "trophy" is the HQ wall card and the Case Files entry; a framed art asset for it is a doc 48 art request.
- **Narrative owner:** the party names, quotes and counter items (`nemesis.ts`), the directive names and lines (`boardMeeting.ts`), the desk and letter copy (`ui/special/Special.tsx`), the Handbook pages.
- **Later:** a directive pool that unlocks with depth (Decision 10 asked for "simulated directives"; seven is the first set), the Nemesis's own art and a final-visit ending (R-096), a "best Director against the Nemesis" line on the threat read.

## 6. Tests and tools

- tests/v1-special.test.ts (engine, 20): identity and slot rules, edge and grudge, cause, counter, memory and lines, a full visit, Leave and buyout, save repair, determinism; envelope schedule, cap and waiting, dealing, raid use (and a Leave), mods, tabling and a clock set back, repair, no cost.
- tests/v1-special-ui.test.tsx (jsdom, 9): the desk and seal break, the letter and Adopt, the wait, HQ › Company, the intro variant (focus, counter) and its Auto-continue beat, both statements, the Rivalry file, copy and 44 px / 12 px.
- tests/v10-balance.test.ts: the `LONG_GUARDS=1` envelope guard (§2.5).
- Re-ruled: tests/v08-unlocks.test.tsx (the D3 clear also opens Board Meetings). The A-to-Z index gains "Board Meeting envelopes" in order (tests/v10-navigation.test.tsx unchanged and green).
- tools/sim/special.ts and special.sim.ts: `nemesisStudy`, `pacingPair`, `directiveStudy`, `snapshots`; `boardMeetingStep` and `SimOptions.envelopes` in simulate.ts.

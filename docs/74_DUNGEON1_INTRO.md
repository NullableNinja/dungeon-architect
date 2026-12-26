# 74 · Dungeon 1: the guided walkthrough

**Status:** design proposal, 2026-12-26 UTC. **Owner:** the Dungeon 1 intro designer (Claude), branch `claude/intro-d1`.
**Approval:** Tommy. Nothing here changes the shipped game until Tommy approves; every rule change is marked **[Tommy]**.
**Prototype:** [`docs/proposals/redesign-v2/intro/index.html`](proposals/redesign-v2/intro/index.html) (open the file; 390×844; Redesign v2 kit in the look of Tommy's mock-ups; raid beats on the live Board Stage diorama of the Basement, captured from v0.30.0 with its step numbers and tags hidden).
**Builds on:** [LANGUAGE.md](proposals/redesign-v2/LANGUAGE.md) (C1–C15, the ladder L1–L6), [ROOMS.md](proposals/redesign-v2/ROOMS.md) hand-offs, doc 43 W4 and C4, [doc 65](65_V1_GAP.md) C4, Tommy's merge map (doc 43, the 2026-12-26 rows) and the economy v2 direction (doc 70, branch `claude/economy-v2`).

> Tommy: "I think we should have a TRUE intro in the first dungeon, I think the first dungeon should be a walkthrough of
> sorts showing you how to play with new features unlocking as you play and teaching themselves to you."

Tommy has also said the game is confusing to play. This document makes Dungeon 1 the place that fixes it: 12 to 15 minutes, five raids, one new thing at a time, each thing taught by doing it, ending on "Ready for Dungeon 2".

Contents: 1 What the first 30 minutes do today (audit) · 2 Design rules · 3 The beat script · 4 Unlock order · 5 Self-teaching moments after Dungeon 1 · 6 How Dungeon 1 itself changes · 7 Returning players and old saves · 8 What it replaces · 9 Engineering notes · 10 Decisions for Tommy · 11 Hand-offs and sources

---

## 1. Audit: the first 30 minutes today (v0.30.0, fresh company, 390×844)

**How:** the readiness driver (`tests/audit-probes/v1r-pw/driver.cjs`) on a local `npm run build && npx vite preview --port 4886` of this branch's base (v0.30.0 code, unchanged), a fresh company, Playwright's clock. I played raid 1 by hand (Roll, the forks, the memo), raid 2 on Auto-path at 4×, then walked HQ, the Tavern and the Town. Raw screenshots and step logs were kept outside the repo; the walk is reproducible with the driver. Simulator timings are from doc 65 C4 (REAL_PLAYER, 4 seeds): first win at 3–4 min, **D1 cleared at 29 / 38 / 41 / 52 min**, D2 cleared on 0 of 4 seeds by 90 min (105–133 min in the economy run).

Severity: **High** = a new player is likely to be lost or to quit; **Med** = slows or confuses; **Low** = noise.

### 1a. Moments a new player could get lost

| # | Sev | What happened | Where |
|---|---|---|---|
| A1 | High | **The "guaranteed teaching win" was lost.** Raid 1 (the staged 12-turn raid whose seed is chosen so it is won) ended *Party escaped at 32% HP*. I took the outer corridor at every fork and "Take the gold" at the memo. The cause is not isolated (the rehearsal covers the outer policy; the seed search may have fallen through its 48 tries, or a later choice diverged); what matters is that a win "by construction" depends on a seed search over player choices. The first thing the game taught was a loss it stamped "WRITTEN OFF". | Raid 1, `newPlayer.ts` rehearses two fork policies and the first card/memo option only |
| A2 | High | Boot lands on the **Town** with 14 buildings and an empty **Defend · Boss room empty** button. Nothing says what the game is or what to press. The premise is a paragraph inside the Incident Report *after* you press Defend. | Town, first boot |
| A3 | High | The **Incident Report** is a full-screen wall before the first roll: case number, filed by, threat, a "Welcome aboard" paragraph, purpose of visit, a hero portrait, a quote, then a threat table with "UNSTAFFED", "RISKY", "party ~21% HP after" and three "Staff it" buttons. Seen again, in full, on every retry. | Raid brief |
| A4 | High | The board shows **three boss rooms**, two of them empty and labelled UNSTAFFED, plus their names on paper labels over the board ("Supervisor on Duty", "Management Escalation", "The Dungeon Heart"). "Supervisor" is also the glossary word for the monster who runs a cleared dungeon. A new player cannot tell a boss room from a supervisor. | Raid board |
| A5 | High | **A fork on the 2nd roll** of the first raid, with a card comparing "Surprise Floor Spikes −55 HP each · Good for you · ~9% of their HP · AUTO-PATH PICK" against "Networking Trap −12 HP each, loses…". Forks, traps, percentages and autopilot terms all at once. | Raid 1, roll 2 |
| A6 | High | After the first loss the results screen says **"Repelled" (greyed) next to "Escaped at 32%"**, **"Nothing stolen" next to "9 gold taken"**, **0 gold** while the HUD says 53, and stamps it **WRITTEN OFF**. Then two tomato buttons (a banner's "Staff the Mini-boss room" and "Next raid"). | Results |
| A7 | High | **Raid 2 doubles to 24 turns and 3 heroes at "Long odds"** right after the first win. The first-hour quit point is designed in. | Raid 2 brief |
| A8 | Med | A **"A good place to stop · 27 minutes on the clock"** card fired on the first win (driver clock) and covers the results. | Results |
| A9 | Med | **"2 new departments opened": Trap building and Room levels**, each with a tomato "Show me", after **one** won raid. Neither is something the player needs yet; Room levels is listed for Dungeon 4. Then a **NEW DEPARTMENTS** tray stays on HQ. | HQ unlock memo |
| A10 | Med | The raid HUD rearranged the page sideways after the results (content shifted ~170 px left at 390 px) until the next navigation. Not reproduced by `scrollWidth` afterwards; Lane 1 could not reproduce it on v0.30.0 either (3 h and 8 h loss statements: scrollWidth 390, scrollX 0), so treat it as a driver artefact. | Results → HQ |

### 1b. Walls of text

| # | Where | Text |
|---|---|---|
| W1 | Incident Report | ~170 words before the first roll (A3). |
| W2 | Tavern | "Your first 11 monsters crew the frontier (Dungeon 1): each of those hires costs 7% more than the last. Past 11, every hire is back-office at a flat 75 gold." Then "3 on staff · new hires report to the first open post · new faces after every real raid (a Leave before any fight doesn't count)". |
| W3 | Fork card | Two options with damage, percentage, verdict and an autopilot label each. |
| W4 | Results | Eleven panels: account, RE, three star cards, three amounts, progress to clear, "Reviews start at Dungeon 4 · 1/15", next party, why, two buttons. |
| W5 | HQ | In-tray, five free training levels, NEW DEPARTMENTS, and eight "Opens after …" rows, on a first visit. |
| W6 | Autopilot sheet | Four autopilot modes and three speeds, available before the first roll. |

### 1c. Unexplained numbers

`0/12` with three icons on a bar (turns to the boss alarms) · `~21% HP after` · `RISKY` / `Likely win` / `Long odds` with no explanation of what they compare · `Lap 1` · `Winded ×1` · `1/15` stars (Reviews start at Dungeon 4) · `Rank 1/12 · training 0/50 · review 1/1` · `7 desks still open after` · `−55 HP each` / `~9% of their HP` · `20% of the 250 gold pot` · souls `+2` with nothing to spend them on.

### 1d. Features that appear before they are needed

| Feature | Appears | Needed |
|---|---|---|
| Mini-boss and mid-boss rooms | Raid 1 | When there is a second monster to post there (Dungeon 2) |
| Autopilot (four modes) and 4× | Raid 1, before the first roll | After the player has rolled by hand |
| Forks | Raid 1, roll 2 | Once the player knows what a trap and a room do |
| Corporate Memo, Build Permit, Campfire, Hero Shrine, Treasure Vault tiles | Raid 1–2 | Dungeon 2 |
| Souls (HUD stub) | Boot | Dungeon 2 (nothing in Dungeon 1 spends them) |
| Trap building, Room levels memo | After 1 win | Dungeon 2 / Dungeon 4 |
| 12 locked Town buildings, 8 locked HQ rows | Boot | One at a time, when each opens |
| Stars, reviews, rank pips | Results 1 | Dungeon 4 |
| Tavern bulk ×10 / Max | First Tavern visit | When hiring is paid and repeated |

**The pattern:** today's guide pieces (the coach chips, Spotlight, unlock memos, premise, helper, explainers, the queue) each work, but they are **layered on top of a first dungeon that shows everything at once**. The fix is not another layer: it is a first dungeon that shows less, in order, and lets each piece arrive with its own moment.

## 2. Design rules (binding on the walkthrough)

| # | Rule | Test |
|---|---|---|
| R1 | **One new thing per beat.** A beat introduces exactly one verb or one place. | Each beat's "Unlocks" cell names one thing. |
| R2 | **Show, don't tell.** A new thing arrives as a highlighted target + one line + the player does it. No page, no modal explainer. | Every teach step ends in a player tap on the real control. |
| R3 | **No tip longer than one line** (≤ 60 characters at 390 px, one line of `--t-body`). | Kit check C7; character count in §3. |
| R4 | **Never two tips at once.** The walkthrough is the only guide voice in Dungeon 1. | ≤ 1 coach mark or notice on screen. |
| R5 | **Skip and speed are always there.** A "Skip tour" chip on every walkthrough screen; the battle has 2× from its first fight and a Skip; ceremonies have Skip from frame 1. Skipping loses nothing (§7). | Every prototype state has Skip tour. |
| R6 | **Auto after hand.** Auto-roll unlocks only after the player has rolled by hand through two raids (~24 rolls). | The Auto chip is absent in b1–b5 and appears, pulsing once, at raid 3 (b6). |
| R7 | **Beats are triggered by state, not by a clock.** Every beat has an entry condition and a fallback if the player does something else (wins the "loss", hires early, skips). | §3 "If not" column. |
| R8 | **Every feature waits for its need.** Nothing appears in Dungeon 1 that Dungeon 1 can't use. Locked things are absent, not greyed rows; the one exception is the next dungeon, shown as one lock chip (L1). | §4. |
| R9 | **The player feels clever, not lectured.** Each beat ends on a payoff they caused (a delta, a stamp, a coin flight). | §3 "Feels" column. |

## 3. The beat script (target 13 min; range 12–15)

Twelve beats, five raids. Times are cumulative targets for a player who reads each line and plays at the default 1× until B1's speed chip, then 2×. A raid is 12 turns (one boss alarm, §6), about 90–120 s by hand at 2×. Beat ids (`intro.b0` …) are the keys Lane 5's tip list and the engine's `intro.beat` use.

| Beat | Time | Unlocks | How it teaches itself (target · one line · the player does it) | Feels | If not (fallback) |
|---|---|---|---|---|---|
| **b0 Premise** | 0:00–0:20 | Defend | Full-screen paper card from Head Office, the Basement supervisor bust. Title "Welcome to middle management". One line: "Heroes want your gold. Your monsters disagree." One button: **Defend the Basement**. Small "I've played before · skip the tour". | Curious; a joke, a job, a button | — |
| **b1 Roll** | 0:20–0:40 | Roll | The live Basement board (the diorama, unchanged), the party at the door. Coach over Roll: **"Tap Roll to move the heroes."** The player rolls. | In control of the dice | — |
| **b1a Trap** | 0:40–1:00 | (trap, read-only) | The party lands on Spikes (staged: tile 2). Trap fires, damage numbers fly. Coach on the tile: **"Traps hit every hero who walks past."** Tap anywhere / keep rolling. | "My dungeon fights back" | If the roll overshoots, the line plays when the party passes the trap |
| **b1b Room fight** | 1:00–1:40 | Battle, Speed | The party lands on Nork's room. The battle plays at 1×. Coach once: **"Your crew fights by itself."** When the fight ends the **2× chip** appears with a pulse: **"Tap 2× to speed fights up."** | Watching my goblin win | If the party never lands on a room (impossible on the staged route), the speed chip appears at the boss fight |
| **b1c Boss alarm** | 1:40–2:30 | Boss room | At turn 12 the alarm rings; the camera pulls to the **boss room** (the Dungeon Heart, the board's centre). Coach: **"The alarm pulls them to your boss room."** Boss fight. **Repelled.** | Tension, then relief | — |
| **b2 Results** | 2:30–3:00 | Results, gold | Ceremony: the APPROVED stamp, **+150 gold** counts up and flies to the stub (C15). Settles to C10: *Repelled · +150 gold · Next: Defend raid 2*. One tomato button. | Paid. Proud. | — |
| **b3 First loss** | 3:00–4:30 | Safe loss | Raid 2's party card shows **two heroes** and the odds chip **Long odds** before Defend (honest, not a trick). The party beats Nork and the boss room by a sliver: **Escaped**. Results: *Escaped · +50 gold · They had 2 heroes; you had 1 monster in their way.* Nothing is stolen [Tommy]. Next card: **Hire a second monster · free**. | "Fair; I know the fix" | **If the player wins raid 2:** skip the loss lines; results say "Close one. A second monster would help" and the same Next card follows (b4). |
| **b4 First hire** | 4:30–5:30 | Town (Tavern only), Hire, Post | Next card opens the Town with only the **Tavern** lit (other lots are empty paper, no labels). Coach on the Tavern: **"The Tavern is where monsters apply."** Three candidates, one line each; **Hire · free**. Hired ceremony (stamp-hired). Then the Dungeons board opens with the empty room ringed: **"Tap the empty room to post Fizzle."** The player taps; Fizzle walks in. Town and Dungeons tabs appear. | "My team is growing" | If the player opens the Tavern before b3, the hire is still free and b4's lines play then; b3's Next card becomes Defend |
| **b5 First upgrade** | 5:30–6:30 | HQ, Upgrade (Might) | HQ tab appears with a dot. HQ shows **one attribute row: Might** (others absent until Dungeon 2). Coach: **"Might makes every monster hit harder."** **Upgrade · free** (the first level is on the house), then a second **Upgrade · 180 gold** the player can afford. Delta **+12 power** on the crew strip (C15). | Stronger, cheaply | If the player skips HQ, the Next card on the raid brief says "Upgrade Might · free" until done or b6 starts |
| **b6 Auto + card shrine** | 6:30–8:30 | Auto-roll, card shrine | At the start of raid 3 the **Auto** chip unlocks (the player has rolled ~24 times): **"New: Auto rolls for you. Tap to try."** The first card shrine is staged on this raid (a plain corridor before); the party lands on it: **pick 1 of 3** skill cards (≤ 2 lines each). Coach: **"Pick one. It lasts this raid."** Repelled. | Relief from tapping; a first build choice | If Auto is ignored, nothing nags; the chip stays. If the shrine is missed, it is staged for raid 4 instead |
| **b7 Fork** | 8:30–10:00 | Fork choice, gear (toast) | Raid 4: the first **fork card**: two options, each one line with its tile art: "Past your Spikes" / "Shortcut to the boss". Coach: **"You choose their path. Pick the painful one."** Repelled. Results: a **loot toast** "Nork equipped a Rusty Axe · +8 power" and the **Crew** tab appears. | Clever: I herded them into my trap | On Auto, the fork card still appears once (Auto pauses for the first fork only) |
| **b8 Boss room** | 10:00–11:30 | Posting to the boss room | Raid 5's party card names its **champion** (The Platinum Inspectors, led by Dame Terribly Professional · Risky). The Next card: **Put your strongest in the boss room**. Dungeons board, the boss room ringed: **"Your strongest monster belongs here."** The player drags/taps Nork in. Defend. The champion reaches the boss room Winded; the fight is short (≤ 20 s at 2×, §6). Repelled. | The plan worked | If the player doesn't move anyone, the fight is still winnable (tuned), just longer |
| **b9 First clear** | 11:30–12:15 | Clear, Supervisor, Collect | Ceremony: **CLEARED** stamp on the Basement, 5 of 5 parties repelled, **+1,000 gold** clear bonus. Then the Basement's **Acting supervisor**, Mosswick Dampwell (shipped content), clocks in (the bust from b0; the glossary's D1 stand-in, LANGUAGE §2): **"I'll run the Basement while you're out."** First **Collect** of a few gold the supervisor earned during the ceremony. | Graduation | — |
| **b9c Story beat** | 12:15–12:30 | — (story only) | The Bestiary + story designer's first-clear beat (doc 75 §6): a skippable 3–5 line memo from the **Office of the Chairman** ("This message was scheduled in advance. I am back in five minutes.") with a line from the beaten Lord, Baron Grundel. Teaches nothing; one button: Continue. | A world beyond the Basement | Skip from frame 1 |
| **b10 Soft wall** | 12:30–12:45 | The soft wall line | HQ, Might row: the next level now costs **2,400 gold**. Under the button: **"Each level now takes ~1 h · Dungeon 2 pays ×100"** (`K.softwall`; confirmed by the economy designer). Lock chips (`K.lock`): **"Might cap 10 · rises at Dungeon 2"** and, on the crew, **"Level cap 15 · rises at Dungeon 2"**. | "I've outgrown this place" | Shown on the first HQ visit after the clear, whenever that is |
| **b11 Ready** | 12:45–13:00 | Dungeons tab, Dungeon 2 | The **"Ready for Dungeon 2"** Next card (`K.ready`) outranks everything on Town and Dungeons; the Dungeons tab badges. Meta: "your crew out-powers its boss ×1.3" (same words as Lane 5's TIPS.md). Tap → Dungeon 2's door. **The walkthrough ends** (`intro.done`); Lane 5's helper takes over. | Momentum into the next rung | If the player keeps farming D1, the Ready card stays top until D2 is entered |

**Coach lines, all one line (R3):** "Tap Roll to move the heroes." (29) · "Traps hit every hero who walks past." (35) · "Your crew fights by itself." (27) · "Tap 2× to speed fights up." (26) · "The alarm pulls them to your boss room." (39) · "The Tavern is where monsters apply." (35) · "Tap the empty room to post Fizzle." (34) · "Might makes every monster hit harder." (37) · "New: Auto rolls for you. Tap to try." (36) · "Pick one. It lasts this raid." (29) · "You choose their path. Pick the painful one." (44) · "Your strongest monster belongs here." (36) · "I'll run the Basement while you're out." (39). Copy is functional prototype copy for the narrative owner (DEC-026) and Lane 5 to replace.

## 4. Unlock order inside Dungeon 1

Only what the core loop needs. The bottom bar starts empty (Defend only) and gains tabs as their beat arrives.

| Order | Beat | Feature | Surface that appears |
|---|---|---|---|
| 1 | b0 | Defend | The Defend button (the only control) |
| 2 | b1 | Roll by hand | Raid board, Roll |
| 3 | b1a | Traps (fixed, not buildable) | Spikes tile fires |
| 4 | b1b | Battle, Speed 2× | Battle view, 2× chip (4× arrives at Dungeon 2) |
| 5 | b1c | One boss room (the Dungeon Heart) | Boss alarm at turn 12 |
| 6 | b2 | Results, gold | Statement, gold stub in the HUD |
| 7 | b3 | Odds chip, safe loss | Party card odds, Escaped statement |
| 8 | b4 | Town (Tavern only), Hire, Post | Town and Dungeons tabs |
| 9 | b5 | HQ (Might only), Upgrade | HQ tab |
| 10 | b6 | Auto-roll; card shrine | Auto chip; the first card shrine on the route |
| 11 | b7 | Fork choice; gear auto-equip (toast only) | Fork card; Crew tab |
| 12 | b8 | Posting to the boss room; the champion | Boss room ring on the Dungeons board |
| 13 | b9 | Clear, Acting supervisor, Collect | Clear ceremony; Collect on the Dungeons tab |
| 14 | b10 | Soft wall, level cap | `K.softwall`, `K.lock` on HQ |
| 15 | b11 | Dungeon 2 | `K.ready` Next card; Dungeons tab badge |

**Hidden during Dungeon 1** (absent, not greyed): souls stub, mini-boss and mid-boss rooms, the other four attributes, Auto-path / Auto-continue, 4×, the Corporate Memo, Build Permit, Campfire, Hero Shrine and Treasure Vault tiles (staged as plain corridors; the board itself is the live diorama, unchanged), every other Town building, every HQ row but rank and Might, gear and inventory screens, Tavern bulk ×10/Max, stars and reviews, Red Tape, the Menu's Handbook entry stays (Handbook is always available from Menu).

## 5. Self-teaching moments after Dungeon 1

Each feature that waits gets **one** moment when it opens: one highlighted target, one line, the player does it. The moments queue (one per hub visit, R4) and never stack. Triggers use today's `FEATURE_UNLOCKS` rules where they fit; changes are marked. Lane 5 writes the final lines.

| Feature | Opens (proposal) | The moment (target · line · do it) |
|---|---|---|
| Mini- and mid-boss rooms | D2 raid 1 [Tommy: today all three from raid 1] | The alarm bar shows three bells; the first rings at turn 4: "This party meets three boss rooms now." Then the Dungeons board rings the empty mini-boss room: "Post someone here." |
| Souls | D2 first win | The souls stub slides into the HUD with the souls banked since b2: "Souls: spent at HQ on fine-tuning." Tap → HQ souls row. |
| The other four attributes | D2 first visit to HQ | Rows unfold one by one; "Grit adds health" on the first. Upgrade Grit · free. |
| 4×, Auto-path | D2 raid 1 | The speed chip gains 4×: "4× when you're sure." The Auto pop-over gains Auto-path. |
| Auto-continue | D2 first clear (or 10 raids) | "Auto-continue plays raid after raid." |
| Trap building (Build Permit tile) | D2 raid 1, first Build Permit landing | The first Build Permit appears; the build card: "Pick a trap for this corridor." |
| Corporate Memo tile | D2 | The memo card's two options, one line each: "A memo: pick one." |
| Campfire, Hero Shrine (their tiles) | D2 | The party lands on a campfire: "Campfires are theirs: they heal." |
| Treasure Vault, theft | D2 | First loss in D2: "They took one treasure. Win it back." [Tommy: D1 losses steal nothing] |
| Gear screen, Forge (gold) | D1 cleared (today's rule) → first D2 visit to Town | The Forge building lights: "Upgrade gear with gold." Upgrade Nork's axe. |
| Treasury | D1 cleared | The Treasury lights after the Forge moment, next hub visit: "Spare gold buys chests." |
| Workplace Incidents | D1 cleared → first D2 raid | First incident card between heroes: one line, two options. |
| Red Tape | D2 cleared | Red Tape stub on the raid board: "Red Tape nudges a roll by 1." (the live rule is a ±1 nudge, `redTape.ts`; LANGUAGE §2's "re-rolls" wording is for the orchestrator to reconcile) |
| Memo from the Board | 10 raids | Notice Board lights: "Three small jobs a day." |
| Branch Offices | D2 cleared | Supervisor income row: "Cleared dungeons keep earning." |
| Temp Agency, Boardroom, stances | D3 cleared | One each, one per hub visit. |
| HR merges | 3 of a kind | The three tiles glow in Crew: "Three alike? Merge them." |
| Careers, Buyout (Silent Partners) | D5 cleared | Buyout first, with the prestige estimate (L5). |
| Endless and PvP, live events | Their own designers' gates | Hand-off: those docs (71, 72) own their moment. |
| Gems and the shop | Not in Dungeon 1 or 2 [Tommy / doc 73] | Monetization planner owns it; the walkthrough shows no store. |

## 6. How Dungeon 1 itself changes (draft numbers, to agree with the economy designer)

The walkthrough only lands if Dungeon 1 is built for it. These are **draft numbers** in D1's magnitude (hundreds to thousands, LANGUAGE N10); doc 70's curve replaces them. Every row that changes a rule is **[Tommy]**.

| Today | Proposal | Why |
|---|---|---|
| Raid 1: 12 turns, alarms at 4/8/12 (mini, mid, final); later raids 24 turns, alarms 8/16/24 | **Every D1 raid: 12 turns, one alarm at turn 12, one boss room** (the Dungeon Heart). Mini and mid rooms open in D2 [Tommy] | One boss room is one idea; 12 turns keeps a raid ~2 min |
| D1 needs 5 parties (`partiesBase` 5) | Unchanged: 5 | Five raids, five beats |
| Parties: raid 1 one hero; raid 2 three heroes "Long odds"; raid 3 softened (80% HP, 90% atk) | **Raid 1: The One-Man Committee, 1 hero · raid 2: The Unpaid Investigators, 2 heroes (Long odds, tuned to escape by a sliver) · raid 3: The Pocket Patrol, 2 heroes (Fair) · raid 4: The Unpaid Investigators' rematch, 2 heroes (Fair) · raid 5: The Platinum Inspectors, 2 heroes + champion Dame Terribly Professional (Risky)**. The shipped story parties (parties.json), so the Bestiary's wanted posters already cover them | A loss the player can read, then a clean climb |
| Raid 1 seed chosen to win under two fork policies and memo option 0 (it lost in the audit, A1) | **Raid 1 is staged, not searched:** no fork reachable, no memo tile, Spikes on tile 2, Nork's room on tile 4; win guaranteed by party stats, rehearsed for every legal choice (there are none but Roll) | A teaching win that can't be lost |
| A loss: heroes take gold and one treasure; consolation pay | **D1 losses steal nothing and pay a consolation of 50 gold** [Tommy] | "Safe and explained" |
| Forks from raid 1 | **Raids 1–3: forks resolve by themselves** (the party picks, shown as a one-word "→ outer" chip); the first fork card is raid 4 | One idea at a time |
| Card shrine from raid 1 | **Staged as a corridor until raid 3** (b6) | Same |
| Memo, Build Permit, Campfire, Hero Shrine, Vault tiles in D1 | **Staged as plain corridors in D1 (a content change: the live diorama draws them like any tile; the board itself is unchanged, LANGUAGE §4); they appear in D2** with their moments (§5) | Same |
| Autopilot (4 modes) and 4× from raid 1 | **2× after the first fight; Auto-roll from raid 3; the rest in D2** (R6) | Auto after hand |
| Takings (live raid 1 win ≈ 281 gold + memo pot) | **Raid 1 win 150 · raid 2 loss 50 · raid 3 250 · raid 4 400 · raid 5 600 · clear bonus 1,000** (≈ 2,450 by the clear); **confirmed against doc 70's curve**; D2 raid 1 pays 15K (×100) | Hundreds to thousands; each raid pays more |
| First training level free (5 free levels) | **Might Lv 2 free, Lv 3 costs 180** (affordable after raids 1–2); the four other attributes wait for D2 with their own free first level | b5 is two taps, both affordable |
| Free hires: 3 | **b4: 1 free hire from 3 candidates**; the other two free hires wait in the Tavern for D2 ("2 free hires") | One hire is one idea |
| Interim Supervisor (UI name: Acting supervisor) hired after the first *won raid* (`afterFirstSessionRaid`) | **The Acting supervisor clocks in at the clear** (b9) [Tommy] | "Supervisor runs a cleared dungeon" (glossary) |
| The D1 final fight | **Raid 5's champion: HP ×0.7 of today's D1 champion and arrives Winded** from the Spikes; the boss-room fight lasts ≤ 20 s at 2× | A shorter first boss |
| No caps | **D1 caps (economy designer, doc 70): monster level 15 (Tommy; D2 30), Might and every attribute 10 (training cap = 10 × rank, never above 10 × dungeon), rank 2 (also at D2)**; shown only at b10 as `K.lock`: "Level cap 15 · rises at Dungeon 2", "Rank cap 2 · rises at Dungeon 3". Uncommon crew and gear unlock at Dungeon 3 | The ladder (L1) |
| No soft wall | **Soft wall at the clear**: Might Lv 11 is past the cap; Lv 9–10 cost ~1 h of D1 supervisor income (~2,400 gold); line "Each level now takes ~1 h · Dungeon 2 pays ×100" | L2, and the reason to move on |
| No Ready prompt | **"Ready for Dungeon 2" at the clear when the threat read for D2 raid 1 is Fair or better (estimated win ≥ 60%)** (economy designer; "power ≥ 1.2 × D2 raid 1's party" is an acceptable proxy and holds at the clear) | L3 |
| Stars and reviews on D1 results ("Reviews start at Dungeon 4 · 1/15") | Hidden until Dungeon 4 | Noise in hour one |

**Expected length:** 5 raids × ~110 s + hubs and ceremonies ~3.5 min ≈ **12.7 min** for a reader at 2×; ~15 min at 1× throughout; ~9 min for a player who taps Skip on every coach and uses Auto from raid 3. To verify: re-run doc 65's REAL_PLAYER simulator with the §6 table (Codex or the economy designer), target D1 clear 12–15 min on 4 seeds, D2 entered by minute 16.

## 7. Returning players and old saves

| Who | What happens | Lost? |
|---|---|---|
| A brand-new company | `newPlayerCompany` marks `intro = { beat: 'b0' }`; the walkthrough runs | — |
| "I've played before · skip the tour" on b0, or **Skip tour** at any beat | A one-line confirm sheet ("Skip the tour? Everything it would show opens now."). Then `intro.skipped = true`: **every Dungeon 1 feature opens at once** (§4 rows 1–15), the free hire and the free Might level stay claimable (in-tray / Next card), the staged raids keep their tuning (they are just raids). D2+ features keep their normal gates and their §5 moments. | Nothing. Rewards are rewards of play, not of the tour |
| A save made before this ships (any `companyVersion` older than the release) | A save-load migration sets `intro = { done: true, legacy: true }` **without** touching any dungeon, crew or currency. The walkthrough never runs; nothing is hidden. If the save is mid-Dungeon 1 (not cleared), D1 keeps today's rules for that save (the staging and tuning only apply to `intro`-staged dungeons) | Nothing |
| A legacy save whose §5 features are already open | Marks each as already seen (today's `unlocks:baseline` pattern): no moment replays | Nothing |
| Anyone who wants to see it again | Menu → Settings → **"Replay the Dungeon 1 tour"** runs the walkthrough on a throwaway copy of a new company (not saved, no rewards); the real save is untouched | Nothing |
| A player who closes the app mid-beat | `intro.beat` is saved with the company; resume puts them at the start of that beat's screen (a raid resumes where it was, as today) | Nothing |

## 8. What it replaces or simplifies

| Today (v0.30.0) | In Dungeon 1 | After Dungeon 1 |
|---|---|---|
| **Coach chips** (`help/Coach.tsx`, the "1/4 Tap Roll … SKIP" strip) | Replaced by the beat coach marks (`K.coach`, one at a time, Skip tour on each) | Retired; the beat engine owns first-use lines |
| **Spotlight** (`guide/Spotlight.tsx`) | Kept as the mechanism under b4, b5 and b8's ringed targets (dim + ring + one line) | Kept for §5's moments |
| **Unlock memos** ("2 new departments opened", "Show me") and the **NEW DEPARTMENTS** tray | Removed in D1 (nothing unlocks that isn't taught on the spot) | Replaced by §5's one moment per feature, queued one per hub visit; the tray becomes Lane 5's "Tips & memos" archive only |
| **Premise** on the first Incident Report | Moves to b0's card | — |
| **Incident Report** before each raid | Replaced in D1 by a one-line party card (name, heroes, odds chip); the full report stays behind "Party file ›" | Lane 1's raid brief |
| **"What should I do next?" helper** (`guide/NextStep.tsx`) and the Now/Today/Long goals strip | Silent in D1: the walkthrough's Next card is the only next step | Resumes at b11 (Lane 5 owns it) |
| **Explainers** at first use (`help/calm.ts`, readiness #5) | Folded into the beats (forks at b7, cards at b6, clear at b9) | §5 moments; explainers that remain become "?" sheets |
| **The guidance queue** (`guide/queue.ts`) | Kept; the walkthrough holds the turn for all of Dungeon 1 | Arbitrates §5 moments |
| **"A good place to stop"** card | Suppressed until b11 | Unchanged |
| **Auto-continue loss pause** (readiness #2) | Not reachable (Auto-continue opens in D2) | Unchanged |
| **First-company soft raid 3** (`FIRST_COMPANY.soft`) | Folded into the §6 party table | D2 raid 3/4 softening unchanged |
| **`newPlayerCompany` seed search** | Replaced for raid 1 by staging (no reachable choice); kept as a regression check over raids 1–5 | — |
| **Interim Supervisor after the first win** (now "Acting supervisor") | Moves to the clear (b9) | — |
| **Results "Get stronger · 3"** | The Next card's single fix (b3's "Hire a second monster") | Lane 1 results |

Net: in Dungeon 1 **seven guide surfaces become one** (the beat coach + the Next card); two mechanisms remain underneath (Spotlight, the queue).

## 9. Engineering notes (for the lead developer; not built in this phase)

- **State:** `company.intro?: { beat: BeatId; done?: true; skipped?: true; legacy?: true }`, saved with the company, versioned. One pure function `introAllows(c, feature): boolean` that the UI's existing `isUnlocked` consults first; `introNext(c, event)` advances beats from engine events (raid finished, hire, post, upgrade) so beats are state-driven (R7).
- **Engine changes behind `intro`:** a `stageIntroDungeon` that extends `stageFirstDungeon` (single alarm gate, tiles staged as corridors, the §6 party table, D1 loss rule, supervisor at clear). Applies only to dungeons staged for `intro`; legacy saves and replays unchanged (§7).
- **Tests to write first:** staged raid 1 is won for every legal input; raids 1–5 under the §6 table reach the clear in ≤ 15 simulated minutes on 4 seeds; a skipped tour opens exactly §4's set; a legacy save loads with `intro.done` and identical state otherwise; no D2+ feature is unlocked during `intro` except by its own rule.
- **Copy:** every line in §3 is placeholder for the narrative owner and Lane 5's tip list (`lane5/onboarding/`).

## 10. Decisions for Tommy

1. **Approve the walkthrough shape:** five raids, twelve beats, ~13 minutes, one new thing per beat, ending on "Ready for Dungeon 2" (§3). This also answers doc 41 Decision 7 (Dungeon 1's length): **12–15 minutes**.
2. **One boss room in Dungeon 1** (mini and mid boss rooms open in Dungeon 2), and every D1 raid is 12 turns (§6).
3. **The first loss is safe:** in Dungeon 1 a loss steals nothing and pays 50 gold; raid 2 is tuned so most players lose it narrowly, with the odds shown honestly first (§3 b3, §6). Alternative: no designed loss; teach the hire after a close win.
4. **Hide, don't grey:** features that wait for Dungeon 2+ are absent in Dungeon 1 (no "Opens after …" rows), with one self-teaching moment when they open (§4, §5).
5. **The Acting supervisor arrives at the clear**, not after the first win (§6).
6. **Skipping the tour opens everything Dungeon 1 would have shown and loses nothing**; old saves never see it; Settings can replay it on a throwaway copy (§7).
7. **Draft numbers** (§6 takings, Might costs, champion ×0.7, caps, the soft-wall line) go to the economy designer for doc 70; Tommy approves the feel at playtest, not the digits.

## 11. Hand-offs and sources

- **Lane 1** (Town, Dungeons, raid, battle, results): the board and results states in §3, the coach placements, the Ready card on Town and Dungeons, the one-line party card replacing the Incident Report in D1. Lane 1 adapts its rooms to this sequence.
- **Lane 5** (guide, tips): the tip list keyed by `intro.b0`…`b11` and §5's moments; the helper resumes at b11; Tips & memos archive keeps every line seen.
- **Economy designer** (doc 70): §6 numbers, D1 caps, the soft-wall threshold and the D2 multiplier, the Ready rule.
- **Orchestrator:** `intro` row in ROOMS.md and the gallery (done, 9fc424f); the glossary note that "Supervisor" must not name a boss room (audit A4).
- **Bestiary + story designer** (doc 75): b9c is their first-clear beat; the parties and the supervisor (Mosswick Dampwell) are the shipped ones with Bestiary entries.
- **Sources:** audit walk (§1); `src/v04/engine/firstSession.ts`, `newPlayer.ts`, `unlocks.ts`; `src/v04/ui/guide/*`, `src/v04/ui/help/*`; doc 43 W4, C4 and the 2026-12-26 decision rows; doc 65 C4; `docs/audits/2026-12-26-v029-final-qa.md`; LANGUAGE.md §1, §3b, §4.

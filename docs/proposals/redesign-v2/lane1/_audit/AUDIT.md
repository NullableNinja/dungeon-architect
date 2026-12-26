# Lane 1 audit: the core loop on v0.30.0 (before)

**Change:** `20261226-claude-redesign-l1-001` · **Build:** v0.30.0 (`7e901f9`), `npm ci && npm run build`, served by
`npx vite preview --port 4881` · **Viewport:** 390×844, touch, `isMobile`, Chromium (pre-installed Playwright) ·
**Saves:** a brand-new company (no save), `tests/fixtures/saves/3h.json`, `8h.json`, `20h.json` and the raid fixtures
(`raid-roll`, `raid-fork`, `raid-battle`, `raid-pick`, `raid-build`, `raid-memo`, `state-outcome`, `v022-raid-lord`,
`v022-raid-lord-outcome`) · **Rooms:** Town, the Dungeons tab, the raid screen, the battle view and the results statement.
Every screenshot is in [`before/`](before/) (WebP, 390 px wide). No game code was changed.

## 1. The first 20 minutes, played cold

What a new player meets, in order, with the screenshot.

| # | Screen | What happens | Confusion |
|---|---|---|---|
| 1 | Town (`new-town`) | The Tavern is centred with a "Free hire" flag. The nav's raised button says **Defend · Boss room empty**. | Two "next steps" compete: the Free hire flag and Defend. Nothing says which comes first, or what a "boss room" is. "Defend" is a verb with no object: defend *what*, from *whom*? |
| 2 | Tavern (`new-tavern`) | ×1 / ×10 / Max, "Hire 1 · 0 · cheapest seat first · one reveal", then three more "Hire · Free" buttons. | Four hire buttons on the first screen. "Cheapest seat first · one reveal" is jargon. The company already has 3 monsters, but the first screen never shows them. |
| 3 | Hire card | "Posted to the Heart · Basement". | "The Heart" is not explained. The player did not choose the post. |
| 4 | Dungeons (`new-dungeons-tip`) | A coach mark: "Parties pass an empty boss room. Tap it and move a guard in with one tap." | The board is 30 small chits with 0/1, 1/1 and icon badges, most unlabelled. Three boss plates, a break-room pill, a Projects pill ("D6 clear"), a NOW card and an Office button all compete. |
| 5 | Staff sheet (`new-staff-sheet`) | "Move Clinker here" (tomato) and "Save assignments" (tomato) and "Fill with best available" (disabled). | Two primary buttons on one sheet. Moving a guard out of the Copy Room leaves *that* room empty; nothing warns. |
| 6 | Back on Dungeons | Defend still says **Boss room empty** (now the Mid-boss). | The player just fixed "the boss room" and the warning did not change. Which room? |
| 7 | Incident Report (`new-raid-brief`, `-bottom`) | A full-screen case file: CASE, FILED BY, PARTY, THREAT, a welcome paragraph, a purpose, a big hero, a quote. | **Open the doors sits at y = 1,213 px, below the fold.** A first-time player has to find out that the page scrolls. The one line that explains the game ("send them through traps and staffed rooms until every hero is down") is in the middle of a form. |
| 8 | Raid board (`new-raid-board`) | Header, party strip, alarm bar 0/12, "Mini-boss · turn 4 · EVEN · party ~100% → ~74% HP", "HERE Ticket Booth · AHEAD Supervisor on Duty in 4 turns", board, tip, Leave / Roll dice / Off 1×. | The second and third lines are three different clocks (alarm 0/12, "turn 4", "in 4 turns") and a forecast ("EVEN", "~74%") with no unit or legend. **What do I want to happen?** is never said on this screen. |
| 9 | First fork (`new-fork-1`) | "Outer corridor: lands on Monster Room, empty room, AUTO-PATH PICK" vs "Shortcut: lands on Build Permit, a free upgrade". | Is "empty room" good or bad for me? Why would Auto pick it? The choice is between two tile names, not two outcomes. |
| 10 | Second fork (`new-fork-2`) | Both options carry "✕ Helps them" — including "your crew learns a card ✕ Helps them". | Contradictory: a card for *your* crew is marked as helping *the heroes*. The badge (EVEN → RISKY) changed with no explanation. |
| 11 | Card Shrine (`new-card-shrine`) | Three cards: Heal 30% HP **after each wave**, Throwing Stars (new skill), Double Booked. | "Wave" appears nowhere else in the raid. "Every 2nd action · 2 hits × 35% ATK/MAG" is a spreadsheet. "Party resists: Barbarian: ice −30%" with no ice card offered. |
| 12 | "Boss!" roll (`new-boss-roll`) | The roll button reads "Boss!" | Good cue, but the HUD still reads "Mini-boss · turn 4" while the alarm is at 3/12. |
| 13 | Battle (`new-battle`, `new-battle-lost`) | The tutorial bubble covers the battle's header. One goblin vs a barbarian; crew 79% → 0%. "The party leads". INCIDENTS: None warned. | No HP numbers under the units, no names of who hits whom beyond one log line, no "what this fight decides" (lose here and they walk on). "Incidents · None warned" is jargon. |
| 14 | After the loss (`new-after-loss-shrine`) | Straight into another Card Shrine. "Past the Mini-boss" is hidden under the modal. | **The player is never told they lost the fight** or what it cost. The next modal looks like a reward. |
| 15 | Statement (`new-statement-win`) | "Raid repelled", three stars (Repelled, Nothing stolen, Under par · Turn 12 · par 11), +270 gold, +2 souls, 1 gear equipped, 1/5 parties, "Reviews start at Dungeon 4 · 2/15", Next: "The Unpaid I…", Back to the dungeon / **Next raid** — and the nav's **Defend** under it. | Two tomato buttons stacked (Next raid and Defend do the same job). "Under par" and "Reviews start at Dungeon 4 · 2/15" are unexplained. The tutorial line ("An Interim Supervisor now earns while you're away") covers Details and Case files. |

## 2. The 3 h, 8 h and 20 h saves

| Save | Screen | Confusion |
|---|---|---|
| 3 h | Boots onto a **loss** statement (`3h-statement`) | "The heroes got away with it. They took 67 gold and a uncommon item" (grammar). "Why: the Heart crew was outmatched" + "Do it · 291 gold · Train Grit Lv 18 → 19" (teal) — but **Get stronger** (`3h-get-stronger`) lists *different* fixes (Train 10 levels 3.1K, Merger 213, Fire Jet 59, Replay D2). The two disagree about the biggest fix. No line says *how close* it was (the party's HP left). |
| 3 h | Statement details (`3h-statement-details-full`) | Theft −67 gold, Bones +291, XP +25, Assets 4, "Issued to crew (auto-equip) 62 changes": six numbers of equal weight, two with dotted "glossary" underlines that a phone cannot hover. |
| 3 h | Dungeons board (`3h-dungeons-board`) | "Break room · 11 idle, 0 open desks here", NOW: "Post all 11 idle monsters · 22 open desks" — 0 open desks *here*, 22 elsewhere: the player has to work out that "here" means this dungeon. A "Floor plans renovated · Read · OK" toast sits on the board. |
| 3 h | Raid board (`3h-raid-board`) | 27-turn alarm. Four heroes in a 14% party strip with no HP. "Risky · party ~100% → ~100% HP": a forecast that says nothing changes and still reads Risky. |
| 3 h | Autopilot sheet (`3h-autopilot-sheet`) | Four modes in a full-height sheet; good copy. But "Auto-path pick" (forks) and "Auto-continue pick" (memos) are two labels for one idea. |
| 8 h | Loss statement + "Do it · 2.3K gold" | The fix is a tomato-adjacent teal button inside the statement and a second one in the LossPause; REX29-03 (the double-tap) was fixed with a tap shield, which treats the symptom (a buy button under the thumb on a results page). |
| 20 h | Away sheet (`20h-away`) | "+209.0K gold", then **Collect all**, **Collect & defend**, **Collect & open Branch Offices**: three collect verbs. "Pay tapers off after 30 min … paid about 56 min … stop at 12 h" is three clocks in one paragraph. |
| 20 h | Win statement (`20h-statement`) | +628.8K gold. "Branch Office · next review at 9★ · 0/30": stars, reviews and ranks are three names for one ladder. |
| 20 h | Dungeons board (`20h-dungeons-board`) | 23 chits each with a level badge (18–21), desk fractions (2/2) and a type badge: about 70 badges. "Orientation · a two-minute guided raid · **Take it** / No thanks" at 20 h, plus "Floor plans renovated · **OK**" (tomato), plus the NOW card, plus Edit and Office, plus Defend: four calls to action on one screen. |
| 20 h | Champion intro (`20h-raid-brief`) | Clear and good: one VS card, one button. Keep it. |

## 3. Confusions by kind (the fix list)

**What to do next**
- C1. Town offers two next steps (the building flag and Defend) and the Dungeons tab offers up to four (NOW, Defend, a tip, a toast).
- C2. The Incident Report's start button is off-screen on every save (y ≈ 1,213 px at 390×844).
- C3. The raid screen never states the goal: *down every hero before they get past the Final boss*.
- C4. After a boss loss mid-raid the next modal is a reward; nothing says the party got through.

**What a number means**
- C5. Three clocks on the raid HUD: alarm "3/12", "Mini-boss · turn 4", "in 1 turn". They are the same clock.
- C6. The forecast "party ~100% → ~74% HP" with a seal (Favoured / Even / Risky): no unit, no "what if"; the seal and the % can disagree.
- C7. Board chits show 0/1, 1/1, 2/2, 18–21 and icons with no legend on screen (the Legend is a button).
- C8. Results: "Under par · Turn 12 · par 11", "2/15", "0/30", "next review at 9★" are four ladders without names.

**Why something happened**
- C9. Battles show team % bars but no HP per unit and no "this fight decides…" line.
- C10. The loss statement's one-tap fix and the Get stronger list disagree.
- C11. "Why" says "outmatched" but not by how much (the party's HP left, the crew's power vs needed).

**Competing buttons, jargon, hidden state, dead ends**
- C12. Two tomato buttons on the staff sheet (Move here + Save assignments), the statement (Next raid + the nav's Defend), the 20 h board (Take it + OK + Defend), the away sheet (three collects).
- C13. Jargon shown before it is explained: Heart, boss room, wave, par, review, bones, Winded, Incidents, Auto-path pick vs Auto-continue pick, "one reveal", "EVEN".
- C14. Hidden state: moving a guard empties another post with no warning; "here" vs "elsewhere" desks; the tutorial bubble covers the battle header and the statement's secondary buttons.
- C15. Dead end: the Card Shrine after a loss looks like a win; the Projects pill ("D6 clear") is a locked teaser on the board from minute 1.

## 4. Tap counts (before)

Counted on the build above, from the screen where the player would start.

| Task | From | Taps today | Path |
|---|---|---:|---|
| Start a raid (first time) | Town | **3 + a scroll** | Defend → (scroll) Open the doors → Roll dice |
| Start the next raid | Statement | **3 + a scroll** | Next raid → (scroll) Open the doors → Roll dice |
| Staff an empty boss post | Dungeons | **2–4** | Tap the plate → Move X here (2); when nobody is idle: Show N on other posts → pick → Save assignments (4) |
| Staff every idle monster | Dungeons | 1–2 | NOW: Post all idle (1), Office › Best team (2) |
| Read why you lost (full picture) | Loss statement | **2** | The Why line (0), Details (1) for the numbers, Get stronger (1) for the list; neither says how close |
| Read why a mid-raid boss fight was lost | Raid | **not possible** | The loss is shown as a 0% bar, then a Card Shrine covers the board |
| Collect away takings | Boot | 1 | Collect all (three collect verbs offered) |
| Change autopilot | Raid | 3 | Chip → mode → Done |

## 5. Render cost (before)

DOM nodes once the screen settles; the longest task while it opens, measured with CDP `Emulation.setCPUThrottlingRate`
4× and a `longtask` PerformanceObserver (Chromium, 4-CPU container). Raw numbers: [`perf-before.json`](perf-before.json),
[`perf-before-2.json`](perf-before-2.json).

| Screen | Fresh | 3 h | 8 h | 20 h |
|---|---:|---:|---:|---:|
| Town (nodes / longest task) | 298 / 0 ms | 314 / 0 ms | 326 / 0 ms | 176¹ / 0 ms |
| Dungeons board | 505 / **252 ms** | 594 / **256 ms** | 717 / **365 ms** | 816 / **358 ms** |
| Incident Report (open) | — | 631 / 163 ms | — | 747 / 113 ms |
| Raid board | 492 | 558 | — | 836 (raid-lord fixture) |
| One roll (move + forecast) | — | 573 / 80 ms | — | — |
| Battle (raid-battle fixture) | 545 | — | — | — |
| Statement | 160–179 | — | — | — |

¹ The 20 h boot lands on the statement, which owns the screen.

Reading: the Dungeons board is the heaviest screen in the loop (one button per chit, up to 3 badges each, plus the
staffing layer) and the only one with long tasks over 250 ms at 4×. The raid screen keeps the whole board's chit
buttons (23–30) and every boss plate's staffing button mounted during the raid. Town and the statement are cheap.

## 6. What the redesign must keep (rules, not UI)

The board loop, the die, forks, tile kinds, the boss alarm at fixed turns, the three boss gates, the card shrine, build
permits, memos, the Champion, autopilot's four modes, speeds 1×/2×/4× (never changing a result), the statement's three
stars (Repelled, Nothing stolen, Under par), Petty Cash, Get stronger's engine ranking, Priya's five rules. The
prototypes change presentation and flow only; anything that would change a rule is marked **Proposal for Tommy**.

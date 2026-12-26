# Lane 2 audit: the crew rooms on v0.30.0 (before)

**Date:** 2026-12-26 UTC · **Build:** v0.30.0 (7e901f9), `npm run build`, `npx vite preview --port 4882`, Chromium (Playwright), 390×844, touch, DPR 1 · **Saves:** `tests/fixtures/saves/` fresh, 3h, 20h, state-temps, plus a scratch copy of fresh with D1's Interim Supervisor seated (no golden save has one) · **Screens:** [`before/`](before/) · **Scripts:** [`audit-tools/`](audit-tools/) (`run.cjs` steps a save through taps, `perf*.cjs` measure) · **Rooms:** Crew (Org Chart), the monster file, the Tavern, Staffing, Temp Agency and interim supervisors.

**A correction to the brief.** The 20 h golden save has **30 monsters and 306 desks** (276 empty), not about 300 monsters. To measure a 300-monster roster I pressed the game's own "Staff every desk" on that save (Hire 276 · 350.0K gold): 306 monsters, 0 open desks. Those numbers are labelled "306".

## 1. What confuses (by room)

### Crew (the Org Chart)
| # | Confusion | Where it shows | Screen |
|---|---|---|---|
| C1 | **The number on every tile has no label.** "30.0K" under the portrait is power, but the tile never says so; the Arrange-posts board calls it "PWR", the file calls it "Power", the Dungeons board says "+493 · 15 moves PWR". Three spellings, one unlabelled. | tile, Arrange posts, Best team | `b-crew-20h`, `b-arrange-20h`, `b-dungeons-3h-staffmode` |
| C2 | **"2/3" in the tile's corner is copies toward a Merger**, but it reads like a desk count or a level fraction. Only the screen-reader label says "copies toward a Merger". | tile | `b-crew-20h` |
| C3 | **The merge badge sits on one monster of a triple.** On 3 h, Cathy (3/3) wears the green "3" badge; Crumple and Glim (also 3/3 Slime Interns) don't. Which one is "ready"? | tile | `b-crew-3h` |
| C4 | **Which monster to keep?** Nothing on the grid says "this one is redundant" or "this one carries a dungeon". Power sort puts a Lv 26 Uncommon above a Lv 32 Rare; level isn't the answer and neither is rarity. | grid | `b-crew-20h` |
| C5 | **The primary competes with the room's purpose.** At 20 h the tomato dock says "Staff every desk · 350.0K gold / Hire 276 · 276 desks open" over a roster of 30. The room you open to look at your crew asks you to spend 38% of your gold. After pressing it, the disabled dock reads "Every desk is staffed / Every desk is staffed" (the same line twice). | dock | `b-crew-20h`, `b-crew-20h-306` |
| C6 | **Staffing and merging pull against each other.** Right after "Staff every desk" fills 306 desks, the menu lights up "Review mergers (79 ready)", which would empty desks again. On 3 h, the auto-merge review admits **crew power 9.9K → 6.0K (−39%)** and 4 desks left empty, yet the HR building on Main Street advertises "6 mergers ready" with a badge. The rule note ("A Merger pays when you have more monsters than desks") is the right advice, but it is buried in the file's Merge tab footer. | menu, HR sign, Review mergers | `b-review-mergers-3h`, `b-crew-306-actions`, `b-home-3h` |
| C7 | **Four doors to merging**, each with different words: the HR building ("Mergers & Acquisitions", which just opens Crew), the file's Merge tab, Select → Merge, and ≡ → "Auto-merge" / "Review mergers (N ready)". The menu item changes its own name. | — | `b-crew-20h-actions`, `b-crew-306-actions`, `b-crew-20h-select` |
| C8 | **The filter's "Something to do" lumps Merger and career together** ("Merger or career ready · 6"), so you can't ask for just one. | filter sheet | `b-crew-20h-filter` |
| C9 | **Paging and scroll.** The grid is paged behind the dock; at 306 the dock and nav eat 20% of the screen and four rows show. "Showing All 306" doesn't say how far down you are. | grid | `b-crew-20h-306` |
| C10 | **The header line is a stat dump**: "30 staff · 30 on duty · 0 idle · 276 open desks". "Staff", "on duty", "idle", "break room", "posted", "stationed" are all used for the same two states. | header | `b-crew-20h` |

### The monster file
| # | Confusion | Screen |
|---|---|---|
| F1 | **The file opens on a different tab each time** (Gear on the 20 h save, Overview elsewhere), so the thing you came for moves. | `b-file-20h-gear`, `b-file-20h-overview` |
| F2 | **The Merge tab when no merge is possible** says "You have 2 that can merge", which reads as "two merges are possible"; it means "2 of the 3 copies". The expander "Keep Rivet, choose who leaves" still shows when nobody can leave. | `b-file-20h-merge` |
| F3 | **Merge preview is honest but hidden behind the tab**: "Crew power, these three 1,581 → 704", "Desks left empty 2". These are the two numbers that decide it, and they're rows 6 and 3 of a 7-row table under the fold. | `b-file-3h-merge` |
| F4 | **Gear swaps compete:** each of three slots says "+1, the Forge can level it now · Choose", five "Equip" suggestions, a ×1/×10/Max row, and "Optimise and upgrade" which spends bones and gold. Four ways to change gear on one screen. | `b-file-20h-gear` |
| F5 | **Post sheet lists 13 dungeons as equals.** On 20 h, D12–D1 each say "0 of 30 desks · Post" with no hint which needs this monster (all are cleared and supervised, where posting only feeds the supervisor bonus). | `b-file-20h-post` |
| F6 | **Pin** is a padlock icon with the meaning in the label only ("auto-equip and auto-merge leave pinned monsters alone"). | `b-file-20h-gear` |
| F7 | **Career "Change path · 30 gems"** sits on the same card as the free title track; the only paid button in the file looks like the others. | `b-file-20h-career` |

### The Tavern
| # | Confusion | Screen |
|---|---|---|
| T1 | **Where is hiring?** Two doors: Town → Tavern building (Main Street, one of 14 signs, walk left/right) and Crew → Hire. The Dungeons board's goal strip says "Hire a monster · Free" on a fresh company but opens neither. The Tavern's back button says "Town" or "Crew" depending on the door. | `b-home-fresh`, `b-tavern-fresh`, `b-dungeons-temps` |
| T2 | **The rate card is economics, not a price.** Fresh: "0 · the next frontier hire · Your first 11 monsters crew the frontier (Dungeon 1): each of those hires costs 7% more than the last. Past 11, every hire is back-office at a flat 75 gold." 20 h: "244 a hire, flat: the back-office rate". "Frontier" and "back-office" are design-doc words. | `b-tavern-fresh`, `b-tavern-20h` |
| T3 | **"Flat 244" vs "Staff every desk · 350.0K for 276"** (1,268 a head). The rate card is for a Common in the cheapest seat; bulk orders draw replacements that are often rarer (×2/×4/×8/×16). Nothing on screen explains a 5× gap. | `b-tavern-20h`, `b-staffall-20h-confirm` |
| T4 | **The candidates are below the fold.** At 390×844 the rate card, the order row and the "Now Hiring" poster take the screen; the three people you're hiring start at y≈480 and need a scroll. | `b-tavern-3h`, `b-tavern-fresh` |
| T5 | **Free hires** repeat "2 free hires left · next from 50" under every card; vouchers (Exit Interviews, Severance referrals) aren't named in the Tavern at all, only "one reveal" under the button. | `b-tavern-fresh-2` |
| T6 | **The currency chip changes** from Souls (everywhere) to Gems (Tavern), with no cue, so the HUD's second number means something else here. | `b-tavern-20h` |
| T7 | **"Hire 1 · cheapest seat first · one reveal"** vs the gold "Hire · 76" on each card: two hire buttons per candidate set, different colours, same verb. | `b-tavern-3h-2` |
| T8 | **The reveal ("Welcome aboard … Tap to file")** names the post ("Posted to the Heart · Crypt Annex") but not whether that made the crew stronger. | `b-hire-reveal-3h` |

### Staffing (Staffing plan, Arrange posts, the Dungeons board)
| # | Confusion | Screen |
|---|---|---|
| S1 | **Nine staffing verbs.** Staff every desk (Crew dock and Staffing plan), Fill this dungeon, Fill every empty desk, Rebalance to the frontier, Fill empty desks (Arrange posts), Best team, Upgrade posts ×1/×10/Max, Post all N idle monsters (goal strip), Relocate team, plus the Temp Agency's two. Each has its own rule text. | `b-staffing-20h`, `b-arrange-20h`, `b-dungeons-3h-staffmode`, `b-dungeons-3h-board` |
| S2 | **Three places to staff, three mental models.** The Staffing plan is a list of dungeons, Arrange posts is a per-dungeon column board, the Dungeons board is a map with a "Break room · 11" tray. They don't link to each other except Plan → Arrange. | same |
| S3 | **"0 open desks here" vs "22 open desks".** On 3 h the board says "Break room · 11 idle, 0 open desks here" while the goal strip says "Post all 11 idle monsters · Free · 22 open desks". The 22 are in D1 and D2; the board never says so. | `b-dungeons-3h-board` |
| S4 | **Temps don't count on the board.** state-temps: the Office says "Temp Agency · 8 temps on duty" and "Staffing plan · 8 open desks" side by side, and the board labels the mid- and mini-boss rooms "unstaffed". | `b-office-temps`, `b-dungeons-temps` |
| S5 | **Staffing is behind the Office button** on the Dungeons board (Office → Staff tab → "Staff on the board" / Staffing plan), and behind ≡ on Crew. Neither is the visible primary. | `b-office-temps` |
| S6 | **Cleared dungeons look broken.** 20 h: twelve rows say "0/30 desks · cleared · Fill this dungeon · Nobody idle", disabled. Do they need staff? (Only for the supervisor's +10%/monster bonus, capped at 6.) The screen doesn't say. | `b-staffing-20h` |

### Temp Agency and interim supervisors
| # | Confusion | Screen |
|---|---|---|
| A1 | **"Temp" vs "Interim".** Temps fill desks (70% strength, salary each raid). The Interim Supervisor runs a dungeon's idle income at 25%. Both are "temporary staff" in office speak; one is a person in the Supervisor tab, the other an agency chip in the Staff tab. | `b-tempagency`, `b-interim` |
| A2 | **The temp's cost is a bare "8"** ("each draws 8 from every raid's winnings"), with a gold icon but no "gold", no total for 8 temps, and no comparison with hiring. | `b-tempagency` |
| A3 | **The Temp Agency is a Main Street building** ("Opens after Dungeon 3") **and** an Office chip; the building and the chip don't say they're the same. | `b-home-fresh`, `b-office-temps` |
| A4 | **The interim's "Collect 0 · 0"** after an hour (the clock starts on the next action) looks broken. | `b-interim` |
| A5 | **"Make it permanent"** is the payoff, but the interim card only says "Clear this dungeon (1/5 raids)". No progress bar. | `b-interim` |

## 2. Taps for the key tasks (before)

Counted from the Town home on the 3 h save (20 h where noted), every tap that changes the screen, including confirmations and reveal dismissals.

| Task | Fewest taps today | Path |
|---|---:|---|
| Hire one monster | **3–4** | Crew → Hire → Hire 1 → Tap to file (or Town: Go in → Hire → Tap to file when the Tavern is the sign in view) |
| Staff every desk | **3** (Crew) / **5+ per dungeon** (board) | Crew → Staff every desk → Confirm; or Dungeons → Back to the dungeon → Break room → Best team → Done, then ‹ › to the next dungeon |
| Find your strongest | **2**, but unlabelled | Crew (Power sort is the default) → first tile; "strongest" is never written |
| Merge one triple | **4** (if you find the badge) | Crew → the badged tile → Merge tab → Merge · 213 gold |
| Merge all | **4** | Crew → ≡ → Review mergers (6 ready) → Confirm |
| Equip best (everyone) | **3** | Crew → ≡ → Auto-equip best gear |
| Equip one monster | **3–4** | Crew → tile → (Gear tab) → Equip |
| Call temps | **4** | Dungeons → Office → Temp Agency → Temps for boss rooms |

## 3. Render cost (before)

`audit-tools/perf.cjs` and `perf300.cjs`: Chromium with CDP CPU throttling ×4, `longtask` observer, DOM nodes = `getElementsByTagName('*')` after 2.5–3 s.

| Step | 3 h (24) | 20 h (30) | 20 h after Staff every desk (306) |
|---|---|---|---|
| Open Crew | 592 nodes · 178 ms | 689 · 86–169 ms | 1,304 · **298 ms** (re-open) |
| Sort (Level / Type) | 577 · 71 ms | 674 · 51 ms | 1,300 · 153 ms (Type) |
| Open the monster file | 729 · 153 ms | 826 · 195 ms | 1,440 · **271 ms** |
| Next monster in the file | 729 · 74 ms | 826 · 89 ms | — |
| Select mode | 584 · 0 | 681 · 0 | 1,307 · 57 ms |
| Staffing plan | 801 · 78 ms | 822 · 70 ms | 1,429 · 80 ms |
| Arrange posts | 1,045 · 172 ms | 1,132 · 112 ms | **1,739** · 163 ms |
| Tavern | 171 · 124 ms | 186 · 100 ms | — |
| Staff every desk (the hire itself) | — | — | 1,304 · 238 ms + 96 ms |

Every surface has a long task over 50 ms at 4×; the file and the 306 roster sit at 270–300 ms (a visible hitch). DOM grows ~2.1 nodes per monster on the Crew room and ~2 per desk on Arrange posts (the board renders every post of the dungeon, even off-screen). The Tavern is cheap; its cost is layout, not size.

## 4. What the redesign must keep (the rules)

Prices (head count ×1.07, back-office rate 3% of the frontier pot, rarity ×2/×4/×8/×16), Merger rules (3 of a type and rarity → next rarity, highest level kept, two leave, fee 150 × 3^tier × 1.42^(rank−1), +1 voucher), vouchers (Exit Interview 30%, hold 6), temps (70%, salary per raid, boss rooms first), the interim (25%, permanent on clear, free), the staffing order (frontier, Heart, mid, mini, minion rooms), supervisor staff bonus cap 6. Any change is marked **Proposal for Tommy** in the prototype it appears in.

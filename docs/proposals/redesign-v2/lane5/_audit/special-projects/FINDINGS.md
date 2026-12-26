# Special Projects: before audit

Build: `vite preview` of the current `dist` at http://localhost:4885/, 390×844, touch, deviceScaleFactor 1. Saves: `fresh`, `3h`, `20h`, `state-buyout` (tests/fixtures/saves). Scripts: session scratchpad `audit/agentA/sp2.mjs`, `sp3.mjs`, `perf.mjs`.

## States and screenshots (`before/`)

| File | What it shows |
|---|---|
| 01-dungeons-chip-locked-fresh.jpg | Dungeons board, D1. A small grey-purple "Projects · D6 clear" chip at the board's top right. Nothing says what Projects are. |
| 02-hub-locked-fresh.jpg | Tapping the locked chip opens a bottom sheet with one sentence: "Special Projects open at the Dungeon 6 clear. Two projects wait there: a damage race against a corporate raider, and an endless Overtime shift." No art, no preview, no progress toward D6. |
| 03-dungeons-chip-locked-3h.jpg | 3 h company (D3) still sees "D6 clear". The "Appoint a supervisor" tip and the floor-plans pill crowd the board. |
| 04-dungeons-chip-unlocked-20h.jpg | D13 board. The chip now reads "Projects" with two tiny ticket icons, "1" and "1". The chip sits on top of board tiles, beside the Orientation offer and the Floor plans pill. |
| 05-hub-20h.jpg | Hub sheet: two cards. Hostile Takeover (raider portrait, empty damage bar with five crate markers at 10/25/50/75/100%, "Best: 0%", "1 of 3 Board approvals", "+1 a day · next in 11 h", red "Send him in · uses 1 approval · cannot be lost"). Overtime (crew icon, 4-line paragraph, "Best: floor 0", "1 of 3 shifts", "+1 a day", teal "Open the overtime sheet · uses 1 shift"). Footer: "Tickets wait and never expire (3 at most). Nothing here is bought; banked rewards are yours." |
| 06-takeover-start.jpg | Full-screen Takeover HUD: header "Special Project · Basement III / Hostile Takeover", dark strip with raider, "Banked 0 · 0% of 489.7K HP", crate bar, "Lap 1 of 3 / Best 0%". The dungeon board with the raider token (drawn as a hero, not the raider art). Step line "Vance Mergers, Acquisitions Team of one, enters the lobby." Buttons "Finish it · roll to the end" and "Roll dice · Every hit is banked". |
| 07-takeover-mid-roll.jpg | After 4 rolls: Banked 258.3K · 52%, still Lap 1. Step line "He admires the carpet. Nothing banked." |
| 08-takeover-milestone-crate.jpg | Crate pop-up over the board: rare chest art, "75% milestone · rare crate · 3 items banked". Step "A trap files a grievance against him: 110,159 HP. +110.2K". |
| 09-takeover-result.jpg | 100% in lap 1 (about 8 rolls). HUD still says "Lap 1 of 3 · Best 0%". "File the report · 100% · 5 crates" button above a result card "Takeover repelled in full. 489.7K damage · 100% of his HP · a new best. 5 crates banked. He comes back with a new approval; your best carries over." The overlay does not scroll; the card is cut by the screen edge on shorter phones. |
| 11-takeover-filed.jpg | Back on the Dungeons board. Chip now "0 · 1". No toast, no list of the 5 crates' items, nothing to see what was won (gold moved 911.9K → 912.1K). |
| 12-hub-after-takeover.jpg | Takeover card: full purple bar, "Best: 100%", "0 of 3", greyed "Send him in · No Board approval left. The next one comes in 11 h." |
| 13-overtime-start.jpg | Overtime lobby: three bank tiles (+0 souls, +0 bones, 0 gear crates), yellow "Crew stamina 100% · it carries from floor to floor" bar, a ladder of floors 4→1 ("Next: +0% stronger party · Souls and bones · +22"), "Clock out · bank it all" and "Clock in · floor 1 · one more party". Half the screen is empty brown background. No board, no battle. |
| 14-overtime-floor2.jpg | After 2 floors: +44 souls, +348 bones, stamina 98%, "Floor 2 repelled at the Mini-boss room: +22 souls, +174 bones." |
| 15-overtime-stop-cue.jpg | Floor 5: dotted card "A good place to stop. Floor 5 banked: a good place to clock out. Your progress stays filed while you're away." with only a "Keep playing" button. Stamina 93%. |
| 16-overtime-clocked-out.jpg | After Clock out: ladder greyed, floor 5 gold-outlined "your best", single button "File the timesheet · floor 5 · paid 110 souls". |
| 17-overtime-filed.jpg | Back on the board, chip "0 · 0". No payout summary (souls 211 → 321 in the top bar is the only evidence). |
| 18-hub-no-tickets.jpg | Both cards disabled: "No Board approval left…", "No Overtime shift left. The next one comes in 11 h." Overtime card has no "next in" line in its meta row, unlike the Takeover card. |
| 19-hub-relocked-after-buyout.jpg | `state-buyout`: after an Investor Buyout the chip and hub are locked again ("D6 clear"), with no word that the player's bests are kept. |

## Confusions

1. **H: The name and the chip explain nothing.** "Projects" with two unlabelled numbers (01, 04). The tickets are only named inside the hub ("Board approvals", "shifts"); the chip's icons are the permit and goal emblems, not tickets. A new player cannot tell that the numbers are run tokens.
2. **H: Spending a ticket is hidden behind soft verbs.** "Open the overtime sheet" sounds like a preview but spends 1 shift and starts the run at once (05→13). "Send him in" also starts immediately. Neither has a confirm or a preview of the reward.
3. **H: Rewards are invisible.** Takeover crates open straight into the inventory (`openChest` in `takeoverRoll`); the pop-up says "3 items banked" but never which items, and filing shows nothing (11). Overtime pay is only a number on the button (16) and the top bar.
4. **H: The Takeover has no tension.** 20 h company: his 489.7K HP was gone in lap 1 after about 8 rolls (hits 110–159K each); "3 laps" and "cannot be lost" make it a free crate dispenser. Players will not see what laps or the turn limit are for.
5. **M: HUD contradicts the result.** At 100% the HUD still says "Lap 1 of 3" and "Best 0%" while the card says "a new best" (09). Best only updates on filing.
6. **M: Jargon stack.** "Board approvals" (Projects) vs Board Meeting vs Board of Directors vs Strategy Board vs the game board; "Overtime" is also a Kitchen battle state and a Board directive ("Overtime Order"). "Clock in/Clock out/timesheet/shift/stamina/floor/bank" all arrive at once in Overtime.
7. **M: Which dungeon and which crew?** "Your best dungeon" = the deepest HQ dungeon with boss-room staff; the card names it ("Basement III") but not why. Only crew stationed at the start fight (VQ-28), not stated anywhere.
8. **M: Overtime ladder hides half the pay.** Every row says "+22" (souls, unlabelled); the 174 bones per floor appear only in the result line. "Next: +0% stronger party" on floor 1 reads like a bug.
9. **M: Stop cue is one-sided.** The "good place to stop" card offers only "Keep playing"; Clock out is the small grey button at the bottom left. "Your progress stays filed while you're away" is irrelevant here.
10. **M: Locked state is a dead end.** 02 has no art, no progress to D6, no idea of the reward. After a buyout (19) the feature disappears again with no explanation that bests carry over.
11. **L: Two different "back" meanings.** The ‹ button in the HUD ("the Takeover waits") leaves a run open; the chip then shows a "!" dot. Fine, but the hub's two buttons switch label to "Back to the Takeover / shift".
12. **L: Small, dense text.** Hub meta rows (Best · tickets · +1 a day) are 12–13 px on one wrapped line; the Overtime paragraph is 5 lines. Overtime has no "next in" timer though the Takeover does.
13. **L: Raider art mismatch.** The HUD shows the raider portrait (`raider-hostile_takeover`); on the board his token is a generic hero sprite.

## Tap counts (20 h save; Home = the Dungeons tab with the pending Quarterly Statement)

| Task | Path | Taps |
|---|---|---|
| Open the Projects hub | Back to the dungeon → Projects chip | 2 (3 the first time: the "Appoint a supervisor" tip needs Got it) |
| Hostile Takeover, start and file | …hub → Send him in → Finish it → File the report | 5 (rolling by hand: 2 + 1 + ~8 rolls + 1 = ~12) |
| Overtime, start and clock out | …hub → Open the overtime sheet → Clock in (×1 minimum; ×5 to reach the stop cue) → Clock out → File the timesheet | 6 minimum, 10 with five floors |

## Performance (CPU throttled 4×, longtask observer, 20 h save)

| Action | Longest task | DOM nodes after |
|---|---|---|
| Dungeons board (baseline) | — | 805 |
| Open hub | 72 ms | 862 |
| Send him in (Takeover HUD mounts) | **165 ms** | **1,419** (second BoardStage on top of the Home board) |
| Roll | 68 ms | 1,419 |
| Finish it | 87 ms | 1,426 |
| Open Overtime | 71 ms | 860 |
| Clock in | 63 ms | 868 |

## Real numbers and copy (20 h, seed golden-a)

- Unlock: Dungeon 6 clear (`PROJECTS.opensAt`). Tickets: start 1 of each, +1 a day, cap 3. Shown: "1 of 3 Board approvals · +1 a day · next in 11 h"; "1 of 3 shifts".
- Takeover: dungeon "Basement III" (D13), raider "Vance Mergers, Acquisitions Team of one", HP 489.7K, 3 laps, milestones 10/25/50/75/100% paying supply, supply, supply, rare, rare. Hits seen: 125,896; 132,453; 110,159; 158,682. Pop-ups "75% milestone · rare crate · 3 items banked", "100% milestone · rare crate · 2 items banked". Result "Takeover repelled in full · 489.7K damage · 100% of his HP · a new best. 5 crates banked."
- Step lines: "An empty meeting room. He books it for later." "A trap files a grievance against him: 125,896 HP." "He admires the carpet. Nothing banked."
- Overtime: +8% party a floor, arrive at 50% HP, pay +22 souls and +174 bones a floor, a Supply crate every 8th floor. Stamina 100 → 98 (floor 2) → 93% (floor 5). Floor 5 = 110 souls, 870 bones, 0 crates. Lines: "Floor 2 repelled at the Mini-boss room: +22 souls, +174 bones." Stop cue at floor 5.
- Empty-ticket copy: "No Board approval left. The next one comes in 11 h." Ethics line: "Tickets wait and never expire (3 at most). Nothing here is bought; banked rewards are yours."

## Art used

- `src/v04/art/v05/ui/raider-hostile_takeover.webp` (hub and HUD raider; fallback `characters/barbarian_a_01.webp`)
- `src/v04/art/v05/ui/ticket-board_approval.webp`, `ui/ticket-overtime.webp` (fallbacks `ui/emblem-permit.webp`, `ui/emblem-goal_today.webp`)
- `src/v04/art/v05/ui/chest-supply_closed.webp`, `chest-rare_closed.webp`, `chest-legendary_closed.webp` (milestone markers and pop-up)
- UiIcon `crew`, `soul`, `bones`, `chest` (Overtime mark and bank tiles); the board itself through BoardStage (theme board art, tiles, hero sprite for the raider token)
- Slot table: `src/v04/ui/results/artSlots.ts`; styles `src/v04/ui/results/projects.css`

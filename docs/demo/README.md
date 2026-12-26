# v1.0 demo tour

**What this is:** a walk through every new v1.0 feature on one preview build. It starts with what Tommy's playtest asked us to fix. `tools/demo/tour.mjs` took every shot at 390×844 on a touch phone profile (DPR 2).

**Build:** `claude/v1-demo` @ `7b1f0783`, built with `VITE_PREVIEW=1`, so every switch in `engine/features.ts` is on. All 67 shots come from one run, with 0 missed steps and 0 page errors.

**Video:** [tour.webm](tour.webm), 10 min 39 s (21 MB), recorded during the same run. It includes the pauses for screenshots.

**Saves used:**
- a brand-new company (empty storage);
- the 20-hour golden save, `tests/fixtures/saves/20h.json` (Dungeon 13), with its supervisor clocks moved to "now" so no "While you were away" windfall covers the scene;
- the 1-hour golden save with its gold set to 40, for the low-gold picker;
- the 20-hour save with `econ: 2`, which switches it to economy v2 the way an Investor Buyout does.

**To play it yourself:** open the preview (`/dungeon-architect/preview/`). It keeps its own save, so your real game is untouched.
- Every new feature now has a place on the **Town street**. The Town **Directory** also lists them under "More in the Town".
- The small **New · 5** pill under the wallet still opens the preview hub. It hides in raids, on results and during the walkthrough.

---

## F. Fixed from your playtest

### 1. Branch Offices is a place on the street
![branch offices](shots/01-fx-bo-place.png)
**What you see:** Town → Branch Offices opens its own room. At the top: takings of 224.1K/h from 9 supervisors, and one red **Level up best · 703K gold** button ("+35 Lv, 3 hires · +682.0K/h"). Below: income by dungeon, filters (All 12 · Affordable · No supervisor 3), and **Max affordable** as the default buy.
**Try it:** Town → walk the street to *Branch Offices*, or HQ → *Branch Offices*.

### 2. Every row buys the most you can afford
![branch offices rows](shots/02-fx-bo-room.png)
**What you see:** each dungeon row offers its best buy as one tap, for example "D1 Basement · +9 Lv · ×2 · 592.9K".
**Try it:** in the room, switch between *Max affordable* and *×1*.

### 3. Every feature is reachable from the Town
![directory](shots/03-fx-directory.png)
**What you see:** the Town Directory lists every place on the street with what is waiting: Dungeons, Tavern, Branch Offices, **Endless Dungeon**, Head Office, **Events**…
**Try it:** Town → *Directory* (top right).

### 4. "More in the Town"
![more in the town](shots/04-fx-more-in-town.png)
**What you see:** at the end of the Directory, "More in the Town" lists Events, Bestiary, Endless Dungeon, Store and **Remodel**. Each opens full screen.
**Try it:** scroll the Directory to the bottom.

### 5. Attributes at high gold: "Max +N"
![attrs high](shots/05-fx-attrs-high.png)
**What you see:** Company → Attributes defaults to **Max affordable**. Each row offers "Max +3 · 553K gold", and the soft-wall line appears under each row ("Each level now takes ~60 min · clear this dungeon to reach ×1…").
**Rough edge:** the price on the right of each button is cut off at 390 px ("553K gold" shows as "553").
**Try it:** HQ → tap the rank card.

### 6. Attributes at low gold: when it will be affordable
![attrs low](shots/11-fx-attrs-low.png)
**What you see:** with 40 gold, each row shows one level's price ("+1 · 164 gold") and, in red under the name, when you can afford it ("in 7 min at 1.2K/h"). It never offers a price you can't pay.
**Try it:** spend down, then open the rank card.

### 7. A Risky raid: the best fix is the red primary
![risky brief](shots/06-fx-risky-brief.png)
**What you see:** the champion raid's brief (Long odds at all three pips) leads with **Best fix: Train Grit Lv 60 → 63 · 553K gold · makes this raid safer**. *Open the doors* is the secondary.
**Try it:** on a Risky dungeon, tap *Defend*.

### 8. A lost raid says why and leads with the fix
![loss statement](shots/07-fx-loss-statement.png)
**What you see:** "Escaped · WRITTEN OFF", then **Why: they healed at a campfire (+15% HP) · Herd them away from the fires.** The red primary is **Do it: Train Grit Lv 60 → 63 · 553K gold · before raid 10**. *Next raid · Retry 10 · long odds* is small, next to it.
**Try it:** lose a raid. The tour played this one without a fix and lost.

### 9. The statement close up
![loss why](shots/08-fx-loss-why.png)
**What you see:** the Why line, three star cards, the progress to clear (9/10), and *Back to the dungeon · Details · Get stronger · 2*.

### 10. "What should I do next?" after a loss
![what next](shots/09-fx-whatnext-loss.png)
**What you see:** the menu's answer opens with "Your last raid was lost. Fix this first."
**Rough edge:** the step under that line is *Seat a Director in the Chair · Free*, not the Train Grit fix the statement offered. The kicker and the step disagree.

### 11. The one-screen Remodel
![remodel](shots/10-fx-remodel.png)
**What you see:** "The next party, 16 test raids · **Holds 7 of 16**", and how far the party gets (start, mini-boss, mid-boss, final boss). Then "What a remodel would do": Trap Gauntlet 11 of 16, Synergy Suite 9 of 16, Use your free permits 9 of 16. The red primary is **Apply Trap Gauntlet · Holds 11 of 16 (now 7) · free**.
**Try it:** Town → Directory → *Remodel*, or HQ → *Remodel*.

## A. A brand-new company: the Dungeon 1 walkthrough

### 12. The premise card
![premise](shots/12-premise.png)
**What you see:** a new company boots to one card ("Welcome to Middle Management") and one button, *Defend the Basement*. *I've played before · skip the tour* sits underneath.
**Try it:** open the preview in a private window.

### 13. One prompt at a time
![raid 1 brief](shots/13-raid1-brief.png)
**What you see:** raid 1's brief, with one hero (Garran) on a board marked **Easy**. No coach mark sits over it; the tour chip reads 2/12 · Skip tour.

### 14. Rolling
![coach 1](shots/14-coach-1.png)
**What you see:** once the doors open, "Tap Roll to move the heroes." points at the dice.

### 15. Taught by doing: traps
![coach 2](shots/15-coach-2.png)
**What you see:** at the first trap hit, a single line appears: "Traps hit every hero who walks past."

### 16. Taught by doing: the boss alarm
![coach 3](shots/16-coach-3.png)
**What you see:** "The alarm pulls them to your boss room." as the fight starts.

### 17. The guaranteed teaching win
![raid 1 result](shots/17-raid1-result.png)
**What you see:** *Repelled · APPROVED*, with +280 gold, two level-ups and "Free hire waiting · Free". The next party, raid 2, now reads **Likely win**.

### 18. The next tour beat
![tour beat](shots/18-tour-beat-1.png)
**What you see:** back on Dungeons, the tour is at 4/12, and the Now line says "Hire a monster for the Mini-boss room". Bar tabs the walkthrough hasn't taught yet are hidden.

### 19. Town during the tour
![tour town](shots/19-tour-beat-town.png)
**What you see:** the Town opens on the Tavern, with the coach mark "The Tavern is where monsters apply."

## B. The new look

### 20. Town: the repainted street
![town](shots/20-town.png)
**What you see:** Main Street, one place per screen (Head Office here), *Go in*, "5 of 17 · 4 to do", and the *Directory* button.

### 21. Walking the street
![town walk](shots/21-town-walk.png)
**What you see:** one › step later, the Events place.
**Try it:** use the ‹ › arrows on either side of the street.

### 22. The Directory
![directory](shots/22-town-directory.png)
**What you see:** every place, with what it says now and what is waiting.

### 23. Crew
![crew](shots/23-crew.png)
**What you see:** the portrait grid with dungeon badges, level, role and Power; filter and sort; *Hire*; *Staffing plan*.

### 24. HQ
![hq](shots/24-hq.png)
**What you see:** the Branch Offices card with *Level up best* comes first. Then the rank card (Rank cap 12 · rises at Dungeon 15), and Silent Partners ("Partners 0 · offer +52 · Review").

### 25. Gear
![gear](shots/25-gear.png)
**What you see:** Inventory, Forge and Treasury tabs; tiles with rarity letters; an item card that compares stats; **Equip best · 19**.

### 26. Help: "What should I do next?"
![menu](shots/26-menu.png)
**What you see:** the menu answers "What should I do next?" first (*Seat a Director in the Chair · Go*), then the next two steps and quick settings.
**Try it:** tap ☰ at the top right.

## C. The economy (economy v2)

### 27. A new company: Dungeon 1 prices
![v2 d1 hq](shots/28-v2-d1-hq.png)
**What you see:** Dungeon Intern, rank 1, "Rank cap 2 · rises at Dungeon 3", "Rank 2: about 50 min of training and review raids", and five free training levels. Money is in the tens and hundreds.

### 28. A new company: Dungeon 1, after Skip tour
![v2 d1 dungeons](shots/29-v2-d1-dungeons.png)
**What you see:** Dungeon 1 with no leftover tour tip, now that the skip silences it.

### 29. Dungeon 13 on economy v2: caps
![v2 d13 hq](shots/30-v2-d13-hq.png)
**What you see:** "Rank cap 12 · rises at Dungeon 15", Branch Offices takings of **4.58aa/h** (the Dungeon 13 magnitude on v2), and the Partners offer.
**Rough edge:** this save was forced onto v2 (`econ: 2`) without converting its gold, so the wallet still reads on the old scale (705K). The real route is an Investor Buyout.

### 30. Crew on economy v2
![v2 crew](shots/31-v2-d13-crew.png)
**What you see:** the same crew, all badged D13.

### 31. The Tavern on economy v2
![v2 tavern](shots/32-v2-tavern.png)
**What you see:** tonight's candidates, by rarity, and a flat back-office price (244) with ×1/×10/Max.

### 32. The money ladder, caps, and "Ready for Dungeon N"
![kit ready](shots/33-kit-ready-card.png)
**What you see:** the kit gallery shows the money ladder per dungeon (999 · 15K · 1.5M · 1.5B · 1.5T · 1.5Qa · 1.5Dc · 1.5aa), the cap chips, and the **Ready for Dungeon 5 · it pays ×1,000** card.
**Note:** this build also shows a Ready card in the Dungeons list, and the Menu ranks it first, once an economy-v2 company is ready. The tour's saves never reach "ready", so this shot is the kit's design.

### 33. The soft-wall line
![kit soft wall](shots/34-kit-soft-wall.png)
**What you see:** "Each level now takes ~3 h · Dungeon 5 pays ×1,000". The line is now live in a room too: Company → Attributes, under each row (#5).

## D. The new features

### 34. The preview hub
![hub](shots/35-hub.png)
**What you see:** Store, Bestiary, Endless Dungeon, Live events and Season pass. The same features are also places on the Town street.
**Try it:** tap the **New · 5** pill.

### 35. Store
![store](shots/36-store-gems.png)
**What you see:** gems on hand (17), *Buy with gems* (Career change for 30), and *Earned in play* (where gems come from).

### 36. Store: coming with the app
![store app](shots/37-store-get-gems.png)
**What you see:** "Coming with the app": the web game sells nothing, and packs and prices arrive with the phone app.

### 37. Treasury: chests for gold, contracts for souls
![treasury](shots/38-store-treasury.png)
**What you see:** Executive search now prices contracts in **souls**: Hiring Contract at *Sign · 13.1K souls*, Mythic Contract at *Sign · 52.2K souls*. Chests are paid in gold.
**Try it:** Town → Directory → Treasury.

### 38. Bestiary: home
![bestiary](shots/39-bestiary-home.png)
**What you see:** 26 pages across Crew Files, Grade Ledger, Visitors, The Board and Site Reports; "6 pages ready · Claim all +85 gems".

### 39. Bestiary: a page
![bestiary page](shots/40-bestiary-page.png)
**What you see:** Crew Files, with floor tabs and Secret, Silhouette and Full-dossier tiles.

### 40. Bestiary: a dossier
![dossier](shots/41-bestiary-dossier.png)
**What you see:** the Goblin Grunt's personnel file: a CLEARED stamp, live statistics, and field notes that open over time.

### 41. Bestiary: the page-complete ceremony
![ceremony](shots/42-bestiary-ceremony.png)
**What you see:** "6 pages complete", +85 gems, a free Legendary Chest, titles and new frame looks.

### 42. Endless Dungeon: the offer
![endless](shots/43-endless-open.png)
**What you see:** "Your own dungeon", with *Build your first board · Pick a board and a layout*.
**Try it:** Town → *Endless Dungeon*.

### 43. Endless: Build your first board
![first board](shots/44-endless-first-board.png)
**What you see:** the board picker: 13 of 50 boards, by biome, each with 10 layouts. The rest unlock with clears and Overtime floors.

### 44. Endless: your dungeon
![endless board](shots/45-endless-board.png)
**What you see:** the Board, Crew and Boards tabs, Tier D12, Floor plan, and Overtime with *Clock in*.

### 45. Endless: the builder
![builder](shots/46-endless-builder.png)
**What you see:** the Remodel floor plan as the builder, with 16 permits, a component tray, Undo and Redo.

### 46. Endless: posting a crew
![endless crew](shots/48-endless-crew.png)
**What you see:** every room, each with *Post a monster*. Rivet, Gronk and Carol are posted, and moving out is free on the first day.

### 47. Endless: Overtime, floor by floor
![endless run](shots/50-endless-run-floor.png)
**What you see:** "Floor 2 held · +1.2K gold banked"; the bank grows each floor and the next party is tougher (*Clock in · floor 3 · +16% party*).

### 48. Endless: four floors in
![endless floor 4](shots/51-endless-run-end.png)
**What you see:** "Floor 3 held · +1.3K gold banked", with *Clock in · floor 4* or *Clock out · bank it all*.

### 49. Endless: clocked out
![clock out](shots/52-endless-clock-out.png)
**What you see:** "You clocked out and kept the whole bank": 3 floors held (a new best), +3.7K gold, +51 souls and +261 crew XP each. *File the timesheet* closes the run.

### 50. Live events: Shred Week
![events](shots/53-events-week.png)
**What you see:** the headline event, steps 1–4, Today's Job, and the Fire Drill.
**Try it:** Town → *Events*.

### 51. Live events: the track
![track](shots/54-events-track.png)
**What you see:** 30 steps with Brownie Point targets and rewards.

### 52. Live events: the Shredder
![shredder](shots/55-events-shredder.png)
**What you see:** the drop board and its odds table. This save starts with 0 Raffle Tickets.

### 53. Season pass: the preview test kit
![season kit](shots/56-season-kit.png)
**What you see:** "Preview build only: 5 Swag Bags, 400 Merit **and 6 Raffle Tickets**, so you can try the season and the mini-game now", with *Grant*.

### 54. Season pass after the kit
![season pass](shots/57-season-pass.png)
**What you see:** Merit 400, tier 4 of 30, four tiers to claim. The Payroll Track is free; the Executive Track arrives with the app.

### 55. The album
![album](shots/58-season-album.png)
**What you see:** the Onboarding Season album (0 of 36), Welcome Mugs (featured ×2), ID Badges, *Swap*, and *Open a Swag Bag*.

### 56. Opening a Swag Bag
![bag](shots/59-season-bag.png)
**What you see:** three stickers flip out, then *Open the next bag · 4 left*.

### 57. Playing the Shredder
![shredder tickets](shots/60-shredder-tickets.png)
**What you see:** 12 Raffle Tickets: 6 from the test kit and 6 the tour added to the save.

### 58. A drop
![drop](shots/62-shredder-result.png)
**What you see:** "1 × Small · +5.8K gold". The tier is drawn first, and the board only shows it.

### 59. Drop ×5
![drop5](shots/63-shredder-drop5.png)
**What you see:** "3 × Medium, 2 × Small · +46.1K gold", with each landing slot ringed.

## E. A raid on the new HUD

### 60. The raid HUD
![raid hud](shots/64-raid-hud.png)
**What you see:** a Dungeon 13 champion raid. On top: party HP, the roll track with mini-boss and boss pips, and Long odds. On the board: +10 stickers. At the bottom: the Shred Week strip, then Autopilot · Roll dice · *Try 4×*.

### 61. Event stickers
![stickers](shots/65-raid-sticker.png)
**What you see:** the +10 Brownie Point stickers on tiles. The strip shows which die faces hit one.

### 62. The Multiplier
![multiplier](shots/66-raid-multiplier.png)
**What you see:** ×1 free, ×2 for 1 Red Tape, ×5 for 4 Red Tape, plus an *On Auto* setting (Off, Smart, Always ×2).

### 63. The raid result
![raid end](shots/67-raid-end.png)
**What you see:** a second loss to the same party, with the same Why line and the red **Do it** fix.

---

## Known rough edges

1. **"What should I do next?" after a loss:** the kicker says "Your last raid was lost. Fix this first." but the step under it is *Seat a Director in the Chair*, not the statement's Train Grit fix (#10).
2. **The attribute buttons are clipped** at 390 px: the gold price on the right is cut off (#5, #6).
3. **The money in scene C:** the D13 save was forced onto economy v2 without converting its gold, so the wallet reads on the old scale (#29). A real Buyout converts it.
4. **The Ready card in a room is not shown:** the tour's saves never reach "Ready for Dungeon N" under v2, so #32 shows the kit's design.

**Fixed since the first version of this demo:**
- Branch Offices has its own room and a Town place.
- Max affordable is the default everywhere.
- Contracts cost souls.
- Raid 1 shows one prompt at a time.
- Raid 2 reads "Likely win".
- No tour tip appears after skipping the tour.
- The soft-wall line is live in the Company room.
- The test kit grants Raffle Tickets.
- The shell no longer slides sideways.

## Rerun the tour

```sh
git checkout claude/v1-demo && npm ci
VITE_PREVIEW=1 npx vite build --base=./
npx vite --port 5199 &   # optional: the kit gallery for #32 and #33
node tools/demo/tour.mjs --dist dist --out docs/demo --build $(git rev-parse --short HEAD) \
  --kit http://127.0.0.1:5199/src/v04/ui/kit/gallery.html
```

Options:
- `--only F,A` runs some scenes only;
- `--no-video` skips the recording;
- `--url` points the tour at a server you already run;
- `DEMO_DEBUG=1` lists the visible buttons whenever a step misses.

Each step that cannot find its control is written to `manifest.json` under `misses`. The video is re-encoded to VP9 at 15 fps (`ffmpeg -crf 45`).

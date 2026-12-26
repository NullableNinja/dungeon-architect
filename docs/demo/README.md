# v1.0 demo tour

**What this is:** a walk through every new v1.0 feature on one preview build, taken at 390×844 on a touch phone profile (DPR 2) by `tools/demo/tour.mjs`.

**Build:** `claude/v1-demo` @ `6bfdf158`, built with `VITE_PREVIEW=1`, so every switch in `engine/features.ts` is on. Shots marked *(build cc1f32d6)* come from an earlier `claude/v1-demo` head; the newest refresh changed that screen (see Known rough edges).

**Video:** [tour.webm](tour.webm), 6 min 18 s, recorded during the same run. It includes the pauses for screenshots.

**Saves used:**
- a brand-new company (empty storage);
- the 20-hour golden save, `tests/fixtures/saves/20h.json` (Dungeon 13), with its supervisor clocks moved to "now" so no "While you were away" windfall covers the scene;
- for scene C only, the same save with `econ: 2`, which switches it to economy v2 the way an Investor Buyout does.

**To play it yourself:** open the preview (`/dungeon-architect/preview/`). It keeps its own save, so your real game is untouched. The **New · 5** button floats at the bottom right on every screen; that is "Menu → New in preview" below.

---

## A. A brand-new company: the Dungeon 1 walkthrough

### 1. The premise card
![premise](shots/01-premise.png)
**What you see:** a new company boots to one card ("Welcome to Middle Management") and one button, *Defend the Basement*. *I've played before · skip the tour* sits underneath.
**Try it:** clear the preview's save (Menu → Settings → start over), or open the preview in a private window.

### 2. The first coach mark
![coach 1](shots/02-coach-1.png)
**What you see:** "Tap Roll to move the heroes." points at the dice. The tour chip at the top right reads **2/12 · Skip tour**.
**Rough edge:** the raid brief's *Open the doors* card is still up behind the coach mark, so two prompts show at once. Rule R4 in doc 74 says one at a time.

### 3. The raid 1 brief
![raid 1 brief](shots/03-raid1-brief.png)
**What you see:** one hero, Garran (242 HP), on a board marked **Easy**, with 12 rolls to the final boss.
**Try it:** tap *Defend the Basement*, then *Open the doors*.

### 4. Taught by doing: traps
![coach 2](shots/04-coach-2.png)
**What you see:** at the first trap hit, a single line appears: "Traps hit every hero who walks past."
**Try it:** keep rolling. Each mark closes when you tap its target.

### 5. Taught by doing: the fight
![coach 3](shots/05-coach-3.png)
**What you see:** the fight opens with "Your crew fights by itself."; the next mark offers 2× speed.
**Try it:** tap *Speed* when the mark points at it, or *Skip to the result*.

### 6. The guaranteed teaching win
![raid 1 result](shots/06-raid1-result.png)
**What you see:** *Raid repelled.* with +150 gold. Dungeon 1 pays in the hundreds, as economy v2 intends. The teaching win held on all four runs of this tour.
**Rough edge:** the next party is "Raid 2 · 3 heroes · **Long odds**", which is the quit point doc 74 flagged as A7.

### 7. The next tour beat
![tour beat](shots/07-tour-beat-1.png)
**What you see:** back on Dungeons, the tour is at 4/12, and the Now line says "Move a monster into the Mini-boss room".
**Try it:** tap *Back to the dungeon* after the result.

### 8. Town during the tour
![tour town](shots/08-tour-beat-town.png)
**What you see:** the Town opens on the Tavern ("next hire free"), which is the hiring beat.
**Try it:** tap *Town* in the bar.

## B. The new look

### 9. Town: the repainted street
![town](shots/09-town.png)
**What you see:** Main Street, one place per screen (Head Office here), a *Go in* button, a progress line ("3 of 13 · 2 to do") and the Shred Week chip.
**Try it:** tap *Town*.

### 10. Walking the street
![town walk](shots/10-town-walk.png)
**What you see:** one › step later, the Memo from the Board.
**Try it:** use the ‹ › arrows on either side of the street.

### 11. The Directory
![directory](shots/11-town-directory.png)
**What you see:** every place on the street, with what it says now and what is waiting, grouped by district (Main Street, Industrial Park…).
**Try it:** Town → *Directory* (top right).

### 12. Crew
![crew](shots/12-crew.png)
**What you see:** the portrait grid with dungeon badges, level, role and Power; filter and sort; *Hire*; *Staffing plan*; and 276 open desks.
**Try it:** tap *Crew*.

### 13. HQ, with Silent Partners up front
![hq](shots/13-hq.png)
**What you see:** the rank card (Vice President, **Rank cap 12 · rises at Dungeon 15**, which is a cap). Then *Worth it now*: Partners 0 · offer +52, with a *Review* button.
**Try it:** tap *HQ*.

### 14. Gear
![gear](shots/14-gear.png)
**What you see:** Inventory, Forge and Treasury tabs; a tile grid with rarity letters; an item card that compares stats; *Equip best*.
**Try it:** HQ → *Gear*, or Town → Forge.

### 15. Help: "What should I do next?"
![menu](shots/15-menu.png)
**What you see:** the menu is the help hub. It answers "What should I do next?" first (here: *Seat a Director in the Chair · Free · Go*), then lists quick settings.
**Try it:** tap ☰ at the top right.

## C. The economy (economy v2)

### 16. A new company: Dungeon 1 prices
![v2 d1 hq](shots/17-v2-d1-hq.png)
**What you see:** HQ for a new company: Dungeon Intern, rank 1, "Rank cap 2 · rises at Dungeon 3", "First offer at Dungeon 5", and five free training levels. Money is in the tens and hundreds.
**Try it:** start a new company and tap *HQ*.

### 17. A new company: Dungeon 1
![v2 d1 dungeons](shots/18-v2-d1-dungeons.png)
**What you see:** Dungeon 1. A tour tip is still up: "Parties pass an empty boss room…", with *Skip* and *Done*.
**Rough edge:** this company chose *skip the tour* and then confirmed *Skip tour*, but a tour tip still showed on Dungeons.

### 18. Dungeon 13 on economy v2: caps
![v2 d13 hq](shots/19-v2-d13-hq.png)
**What you see:** the 20-hour company switched to v2: "Rank cap 12 · rises at Dungeon 15", and the Partners offer.
**Rough edge:** this save was forced onto v2 (`econ: 2`) without converting its gold, so its money still reads on the old scale (705K). The real route is an Investor Buyout.

### 19. Crew on economy v2
![v2 crew](shots/20-v2-d13-crew.png)
**What you see:** the same crew, all badged D13.
**Rough edge:** caps on monster level and gear are not visible on this grid. They show in HQ (#18) and in the kit ladder (#21).

### 20. The Tavern on economy v2
![v2 tavern](shots/21-v2-tavern.png)
**What you see:** 244 gold for a back-office hire at a flat rate, with ×1/×10/Max and *Hire 1 · 244*.
**Try it:** Town → *Directory* → Tavern → *Go in*.

### 21. The money ladder, caps, and "Ready for Dungeon N"
![kit ready](shots/22-kit-ready-card.png)
**What you see:** the kit gallery shows the money ladder per dungeon (999 · 15K · 1.5M · 1.5B · 1.5T · 1.5Qa · 1.5Dc · 1.5aa) and the cap chips ("Level cap 30 · rises at Dungeon 3", "Rank cap 3 · rises at Dungeon 5", "Rare unlocks at Dungeon 5"). It also shows the **Ready for Dungeon 5 · it pays ×1,000** card.
**Rough edge:** none of this is wired into a room yet. The Ready card and the ladder live only in `kit/KitGallery.tsx` (dev server: `/src/v04/ui/kit/gallery.html`). The engine (`progression.readyForNext`) exists, but nothing passes it to the menu.

### 22. The soft-wall line
![kit soft wall](shots/23-kit-soft-wall.png)
**What you see:** "Each level now takes ~3 h · **Dungeon 5 pays ×1,000**", the line that tells you to move on.
**Rough edge:** like #21, it is in the kit gallery only.

## D. The "New · N" hub

### 23. The hub
![hub](shots/24-hub.png)
**What you see:** Store, Bestiary, Endless Dungeon, Live events and Season pass, each with a one-line blurb and a note that this is work in progress.
**Try it:** tap **New · 5**.

### 24. Store: gems
![store](shots/25-store-gems.png)
**What you see:** gems on hand (17) and *Buy with gems* (Career change for 30), plus *Earned in play* (where gems come from) and *Coming with the app* (packs, not for sale on the web).
**Try it:** New · 5 → *Store*. Scroll for "Coming with the app".

### 25. Treasury: chests for gold
![treasury](shots/26-store-treasury.png)
**What you see:** chests paid in gold (Supply Crate 26.9K, Rare and Legendary further down), plus Executive search.
**Rough edge:** Executive search still sells the Hiring Contract for **150 gems** and the Mythic Contract for **600 gems**. The Store says "contracts in souls; gems never buy power".
**Try it:** Town → *Directory* → Treasury → *Go in*.

### 26. Bestiary: home
![bestiary](shots/27-bestiary-home.png)
**What you see:** 26 pages across Crew Files, Grade Ledger, Visitors, The Board and Site Reports; "6 pages ready · Claim all +85 gems".
**Try it:** New · 5 → *Bestiary*.

### 27. Bestiary: a page
![bestiary page](shots/28-bestiary-page.png)
**What you see:** the Crew Files page, with floor tabs (Ground, Mezzanine…), Secret, Silhouette and Full-dossier tiles, and a gem reward per floor.
**Try it:** tap *Crew Files*.

### 28. Bestiary: a dossier
![dossier](shots/29-bestiary-dossier.png)
**What you see:** the Goblin Grunt's personnel file: a CLEARED stamp, live statistics, and field notes that open over time ("Opens when: …").
**Try it:** tap any monster tile.

### 29. Bestiary: the page-complete ceremony
![ceremony](shots/30-bestiary-ceremony.png)
**What you see:** "6 pages complete", +85 gems, a free Legendary Chest, titles (New Starter, Building Manager) and new frame looks.
**Try it:** Bestiary home → *Claim all*.

### 30. Endless Dungeon: the offer
![endless](shots/31-endless-open.png)
**What you see:** "Your own dungeon". Head Office gives you a dungeon to build as you like; monsters posted there work only there.
**Try it:** New · 5 → *Endless Dungeon* → *Build your first board*.

### 31. Endless: your dungeon *(build cc1f32d6)*
![endless board](shots/prev-endless-board.png)
**What you see:** the Board, Crew and Boards tabs, Tier D12, and Overtime ("each floor 8% tougher… Clock out any time and keep the bank").
**Try it:** after *Build your first board*.

### 32. Endless: the builder *(build cc1f32d6)*
![endless builder](shots/prev-endless-builder.png)
**What you see:** the Remodel floor plan as the builder, with 16 permits, a component tray, Undo and Redo.
**Try it:** Endless → *Floor plan*.

### 33. Endless: the board picker *(build cc1f32d6)*
![endless boards](shots/prev-endless-boards.png)
**What you see:** 13 of 50 boards, by biome; others are locked behind clears ("Clear Dungeon 14 to earn it").
**Try it:** Endless → *Boards*.

### 34. Endless: an Overtime run *(build cc1f32d6)*
![endless run](shots/prev-endless-run.png)
**What you see:** Floor 1 with the bank (gold, souls, crates), crew stamina, 1×/2×/4×/Auto, *Clock out* and *Clock in · floor 1*.
**Try it:** post a monster (Crew → *Post a monster*), then *Clock in*.

### 35. Endless: the run ends *(build cc1f32d6)*
![endless end](shots/prev-endless-run-end.png)
**What you see:** "Overtime is over": the floor-1 party got through with one monster posted, nothing was lost, and *File the timesheet* closes the run.
**Rough edge:** with one monster posted the first floor is lost at once, so the bank is 0.

### 36. Live events: Shred Week
![events](shots/33-events-week.png)
**What you see:** the headline event (7 days left), steps 1–4, Today's Job ("Land on 8 event stickers"), and the Fire Drill on Wednesday at 16:00.
**Try it:** New · 5 → *Live events*.

### 37. Live events: the track
![track](shots/34-events-track.png)
**What you see:** 30 steps with Brownie Point targets and rewards: Red Tape, gold, souls, Swag Bags, Raffle Tickets and gems.
**Try it:** Live events → *Track*.

### 38. Live events: the Shredder (Shred Week's mini-game)
![shredder](shots/35-events-shredder.png)
**What you see:** a drop board with the tier odds table (Small 62%, Medium 28%, Large 8.5%, Jackpot 1.5%).
**Rough edge:** this save has 0 Raffle Tickets, so *Drop* is greyed out and the tour could not play it. The other mini-games rotate in on later weeks; the calendar is in #42.

### 39. Season pass: the preview test kit
![season kit](shots/36-season-kit.png)
**What you see:** a box for the preview build only, "5 Swag Bags and 400 Merit", with *Grant*, above Season 1 · tier 0 of 30.
**Try it:** Live events → *Season*, or New · 5 → *Season pass* → *Grant*.

### 40. Season pass after the kit
![season pass](shots/37-season-pass.png)
**What you see:** Merit 400, tier 4 of 30, four tiers to claim. The Payroll Track is free; the Executive Track says it "arrives with the app".
**Try it:** after *Grant*, tap *Claim all*.

### 41. The album
![album](shots/38-season-album.png)
**What you see:** the Onboarding Season album (0 of 36), Welcome Mugs (featured ×2 this week), ID Badges, *Swap*, and **Open a Swag Bag**.
**Try it:** Season → *Album*.

### 42. Opening a Swag Bag
![bag](shots/39-season-bag.png)
**What you see:** three stickers flip out (1, 3, 3), with "Welcome Mugs: new · Trust Falls: new · ID Badges: new" and *Open the next bag · 4 left*.
**Try it:** Album → *Open a Swag Bag*. The *Calendar* tab shows the 7 weeks of events.

## E. A raid on the new HUD

### 43. The raid HUD
![raid hud](shots/40-raid-hud.png)
**What you see:** a Dungeon 13 raid on the new chrome. On top: party HP and roll progress with mini-boss and boss pips ("Long odds"). On the board: +10 stickers. At the bottom: the Shred Week strip and Autopilot · Roll dice · Speed.
**Try it:** from Dungeons, tap *Defend*.

### 44. Event stickers
![stickers](shots/41-raid-sticker.png)
**What you see:** the +10 Brownie Point stickers on board tiles. The strip shows which die faces hit one ("2 of 6 faces hit · ~3 BP").
**Try it:** stickers appear only on your newest dungeon's board.

### 45. The Multiplier
![multiplier](shots/42-raid-multiplier.png)
**What you see:** ×1 free, ×2 for 1 Red Tape, ×5 for 4 Red Tape, plus an *On Auto* setting (Off, Smart, Always ×2).
**Try it:** tap *Multiplier ×1* on the strip.

### 46. The raid result
![raid end](shots/43-raid-end.png)
**What you see:** the 20-hour crew lost this Dungeon 13 party: "The heroes got away with it", with the Quarterly Statement, the reason ("they healed at a campfire"), and *Get stronger*.
**Try it:** play a raid to the end.

---

## Known rough edges

1. **"Ready for Dungeon N" and the soft-wall line are not in any room.** They exist only in the kit gallery (#21, #22). `progression.readyForNext` exists, but `HelpMenu`'s `ready` prop is never passed.
2. **The Treasury still sells contracts for gems** (150 and 600). The Store says contracts are paid in souls and gems never buy power (#25).
3. **Two prompts at once in raid 1:** the "Tap Roll" coach mark shows over the brief's *Open the doors* card (#2).
4. **Raid 2 is still 3 heroes at "Long odds"** right after the teaching win (#6; doc 74 A7).
5. **A tour tip appears after *Skip tour*:** "Parties pass an empty boss room…" still showed on Dungeons for a company that skipped (#17).
6. **Endless changed under the tour:** the newest refresh (6bfdf158) adds *Build your first board* before the board. The tour does not drive that step yet, so #31–#35 come from build cc1f32d6.
7. **The Shredder could not be played** on this save (0 Raffle Tickets, #38). No other mini-game was reachable this week.
8. **The Endless run:** with one monster posted, the first floor is lost at once (#35). This is expected rather than a bug, but it makes a dull first run.
9. **Sideways drift in automation (a driver artefact):** Playwright's tap scrolls `main.v4-app` (overflow hidden) sideways, by 77–170 px, when its target is off-screen. A player's finger can't do that. The tour resets it before every shot. It is the same artefact doc 74 A10 saw.

## Rerun the tour

```sh
git checkout claude/v1-demo && npm ci
VITE_PREVIEW=1 npx vite build --base=./
npx vite --port 5199 &   # optional: the kit gallery for scene C's #21 and #22
node tools/demo/tour.mjs --dist dist --out docs/demo --build $(git rev-parse --short HEAD) \
  --kit http://127.0.0.1:5199/src/v04/ui/kit/gallery.html
```

Options:
- `--only A,D` runs some scenes only;
- `--no-video` skips the recording;
- `--url` points the tour at a server you already run;
- `DEMO_DEBUG=1` lists the visible buttons whenever a step misses.

Each step that cannot find its control is written to `manifest.json` under `misses`. The full run takes about 7 minutes. The video was re-encoded to VP9 at 15 fps (`ffmpeg -crf 45`) to keep it at 11 MB.

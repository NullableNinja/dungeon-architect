# Divisions and Item Audit: before audit

Build: `vite preview` at http://localhost:4885/, 390×844, touch, deviceScaleFactor 1. Saves: `3h`, `20h`, `state-division`, `state-item-audit`, `state-buyout`. Scripts: session scratchpad `audit/agentA/dv1.mjs`, `dv2.mjs`, `au1.mjs`, `au2.mjs`, `perf.mjs`.

## States and screenshots (`before/`)

| File | What it shows |
|---|---|
| 01-office-no-divisions-3h.jpg | Office sheet of D3 (3 h): Staff/Supervisor/Goals tabs, staffing tiles, "Hiring Contracts · Opens after 4 wins in Dungeon 3". No division tabs and no hint that Divisions exist. |
| 02-office-division-tabs-20h.jpg | Office · Basement III (20 h): three printed folder tabs at the bottom: "Headquarters · 13 dungeons open", "Purgatory Postal Service · Not opened yet", "Hell's Kitchen · Not opened yet". Labels overflow the tab art (12–14 px). Below: "Item Audits · Opens with your first level 100 item". |
| 03-after-tap-postal.jpg | One tap on the Postal tab switches at once (no confirm). The sheet stays open, now titled "Office · Basement"; tabs read "12 cleared / 1 dungeon open / Not opened yet"; a yellow rule note: "Parties carry parcels. The Dead Letter Office pockets one; parcels pay gems when your crew fights. The Sorting Office costs a turn." |
| 04-postal-board.jpg | Postal D1 board: header "Basement · D1 · 0 on staff · Raid 1 of 5" (the same name as HQ D1). No "Postal" label anywhere. The VP is offered "Orientation, a two-minute guided raid"; red "FIX · Post 30 idle here"; Defend reads "Staff Basement first". The Projects chip is gone. |
| 05-postal-office-rule-line.jpg | Office reopened on Postal: same tabs and rule note. |
| 06-kitchen-board.jpg | Kitchen D1: checkered kitchen floor, again titled "Basement · D1"; same Orientation offer and FIX pill. |
| 07-kitchen-office.jpg | Kitchen tab active, "Postal · 0 cleared", rule "Heat rises every raid turn, including skipped turns. At full heat, every fight begins in Overtime. The grill keeps the party smouldering." |
| 08-postal-raid-incident-report.jpg | `state-division` loads straight into a Postal raid's Incident Report: "Case DA-1-1", party "A cleric and their enthusiastic bodyguard", "Welcome aboard. You run this dungeon for the Infernal Board…" (first-day onboarding copy for a bought-out VP), Dame Sam Lv 5 Knight, Chaplain Mateo Lv 5 Cleric, threat read "FAVOURED" ×3, "Open the doors". |
| 09-postal-raid-parcel-counter.jpg | Raid HUD: "RAID 1 · D1", a tiny envelope row "3 carried · 0 stolen" under the party strip; coach "1/4 Tap Roll to move the visiting party". No division name in the HUD. |
| 10-postal-raid-after-roll.jpg | After a roll: Build Site sheet ("The contractors offer one free job"), parcels still "3 carried · 0 stolen". |
| 11-gear-audit-in-progress-row.jpg | Gear › Inventory: "AUDIT IN PROGRESS · Floor 1 · tap to continue" row above the Clear-out Sale. |
| 12-audit-floor-1-begin.jpg | "Internal audit" sheet: "Audit · Apron of Liability", Mastery this run +0, Floors cleared 0, quote "Security has accepted your bones and issued a visitor lanyard.", "NEXT · LINING RECEPTION · Floor 1", "Clear it for +1 mastery. Senior Auditor on floor 10.", item line "Common · Lv 1 · Never audited", crew "Cathy" with a red striped HP bar, buttons "Begin · Floor 1" and "Cash out · Keep +0 mastery". |
| 13-audit-battle.jpg | Battle on the audit stage art (vault door with a heart gem): Cathy vs a faded "Auditor"; log "Shift saved! The adventurers are out." (raid copy reused); "Skip to the result". |
| 14-audit-floor-cleared.jpg | PASSED stamp, "Floor 1 cleared: +1 mastery. The crew heals 30%.", "The auditors withdrew their objections on floor 1.", next "Rivet Registry · Floor 2", "Continue · Floor 2". |
| 15-audit-floor-4.jpg | Floor 4 cleared, +4 mastery, next "Padding Annex · Floor 5". |
| 16-audit-report.jpg | "Audit Report", CERTIFIED stamp, Item Apron of Liability, Outcome Cashed out, Floors cleared 4, Mastery +4, Bones from Senior Auditors +0, Deepest floor Floor 4, "Mastery is already on the item.", "You stepped out with the mastery filed and the crew off the clock.", "File the report". |
| 17-audit-filed-gear.jpg | Back on Gear; the row is gone. No change visible on the item grid. |
| 18-item-drawer-audit-button.jpg | Item file "Wand of Oh No · Rare · Weapon · Lv 3/100": Upgrade, Reforge ATK (locked), "Internal audit · Fight floors inside it for mastery", Lock, Salvage (locked), Sell. |
| 19-audit-setup.jpg | "Audit request": Entry fee 34 bones, Bones on hand 1.4K, 6-line rules paragraph, item line, "Audit crew 1 / 4" with only Larry ("wears this item") picked, then a long roster. |
| 20-audit-setup-scrolled.jpg | Bottom of the roster (13 monsters) and "Open the audit · 34 bones", reachable only after scrolling the whole crew list. |

## Confusions

### Divisions
1. **H: Where am I?** After switching, the board header still says "Basement · D1" (HQ D1 is also "Basement"), the raid HUD says "RAID 1 · D1", and nothing outside the Office sheet names Postal or Kitchen (04, 06, 09). Only the floor art changes.
2. **H: What is a division for?** No sentence says why to play one (parallel track, shares crew and currencies, harder parties: +1 dungeon for Postal, +2 for Kitchen, own tiles, gems from parcels). The tab `title` tooltip holds the flavour text and touch players never see it.
3. **H: Buried entry.** The switcher lives in one dungeon's Office sheet ("Office · Basement III"), under staffing tiles. Divisions unlock at the D10 clear with no announcement on the board, HQ or Town (Town's Branch Offices building is subtitled "Divisions", a second meaning of the word; its destination was not audited here).
4. **H: The switch is instant and its consequences unstated.** One tap moves the whole Home to a new empty track: "0 on staff", "FIX · Post 30 idle here", Defend "Staff Basement first", Projects chip hidden, and a veteran is offered the Orientation raid and later the "Welcome aboard" Incident Report (04, 08). It is refused during a raid, said only in a tooltip.
5. **M: "Not opened yet" reads as locked.** Postal and Kitchen are unlocked at 20 h but say "Not opened yet" in the same style as locked features (02). HQ says "13 dungeons open" then "12 cleared" after switching.
6. **M: Rules arrive as one dense note** (03, 07) naming three new tiles (Dead Letter Office, Sorting Office, grill) and one meter (Heat) nobody has seen. "3 carried · 0 stolen" (09) never says stolen by whom or what parcels pay (1 gem each, only once the crew fights).
7. **M: "Overtime" again.** Kitchen at full heat "every fight begins in Overtime" collides with Special Projects' Overtime and the Board's Overtime Order.
8. **L: Tiny folder tabs.** Labels overflow the tab art; small text 12.2 px, names 14.4 px; three tabs share ~360 px.

### Item Audit
9. **H: What and why.** The only explanation is one 6-line paragraph (19). "Mastery raises the item's stats past level 100" while the item audited in the fixture is a Common Lv 1 and the Wand is Lv 3, so the reward is meaningless at that stage. Nothing shows the stat change mastery makes.
10. **H: Unlock rule contradicts what happens.** Office says "Item Audits · Opens with your first level 100 item" (02), yet `state-item-audit` (a half-hour company) runs an audit on a Lv 1 item. Three names: "Item Audits" (Office chip), "Internal audit" (button, sheet title), "Audit request"/"Audit Report".
11. **M: The crew picker is a wall.** Default crew is only the wearer (1 / 4). The start button sits under every monster (13 rows here, up to all monsters, capped at 40 items for the item picker). Picking "D2 final boss" monsters does not say whether their posts empty (they do not: the audit keeps its own HP).
12. **M: Feedback reused from raids.** Battle log "Shift saved! The adventurers are out." (13); the auditor is a faded figure labelled "Auditor"; HP bars have no numbers.
13. **M: Where do I find it?** Gear (HQ › Gear) › item tile › Internal audit; there is no Audits entry on HQ, and the in-progress row appears only in Gear.
14. **L: Report adds nothing visible.** After filing (17) the item grid shows no mastery badge; "Deepest floor (all audits)" is the only persistent number.
15. **L: Floor names vs stage name.** "Apron of Liability · Plate Compliance" in the battle header vs "Lining Reception / Rivet Registry / Padding Annex" on the floors.

## Tap counts

| Task | Path | Taps |
|---|---|---|
| Switch to a division (20 h; Home = Dungeons tab with the pending statement) | Back to the dungeon → Office → Postal tab → Close sheet to see the board | 3 (+1 to close) |
| Start an item audit (state-item-audit) | HQ tab → Gear chip → item tile → Internal audit → scroll the crew list → Open the audit → Begin | 5 to open, 6 to fight floor 1 |
| Resume an audit in progress | HQ tab → Gear chip → "Audit in progress" row | 3 |

## Performance (CPU 4×, longtask observer)

| Action | Longest task | DOM nodes after |
|---|---|---|
| Open Office sheet (20 h board) | 76 ms | 846 |
| Switch to Postal | **142 ms** | 546 |
| Switch to Kitchen | 134 ms | 570 |
| HQ → Gear (state-item-audit) | 73 ms | 329 |
| Open the in-progress audit | 65 ms | 367 |
| Begin floor (battle mounts) | 50 ms | 371 |
| Audit setup sheet (roster of 13) | — | 411 |

## Real numbers and copy

- Divisions unlock at the D10 clear (`unlocks.ts`). Postal: difficulty +1 dungeon, tiles Dead Letter Office ×2, Sorting Office ×2; parcels 3 base, +1 every 3 dungeons, max 6, 1 gem each. Kitchen: +2 dungeons, Grill ×2 (−5% max HP scorch), Walk-in ×2 (lose a turn); heat +5 a turn, max 100.
- Names and copy (`src/v04/content/divisions.json`): "Purgatory Postal Service: An infernal sorting office where every parcel gets a stamp and the stamp gets a performance review." "Hell's Kitchen: A hellfire restaurant kitchen with a brass hood, a stubborn freezer and a ticket rail that never clears." Rules as in 03 and 07.
- Postal raid (state-division): Case DA-1-1, "A cleric and their enthusiastic bodyguard", Dame Sam Lv 5 Knight ("Behold my entrance!"), Chaplain Mateo Lv 5 Cleric ("Please form an orderly queue."), threat Moderate, "3 carried · 0 stolen", souls 52, gold 0.
- Audit: crew max 4, heal 30% a floor, +1 mastery a floor, +3 and bones on every 10th (Senior Auditor), fee 20 × rarity cost × (1 + mastery/10): 34 bones for the Rare Wand of Oh No Lv 3. Apron of Liability (Common Lv 1) run: 4 floors, +4 mastery, +0 bones, deepest floor 4. Lines: "Security has accepted your bones and issued a visitor lanyard." "The auditors withdrew their objections on floor 1." "Floor 4 is cleared. File this under professional development." "You stepped out with the mastery filed and the crew off the clock."
- Crew roster sample: Larry Lv 7 power 209 (wears the item), Crumple Lv 7 power 323, Nork Lv 7 power 210, Cathy Lv 2 power 199.

## Art used

- `src/v04/art/v05/v1/tab_hq.webp`, `tab_postal.webp`, `tab_kitchen.webp` (folder tabs, `--tab-art`)
- `src/v04/art/v05/boards/postal.webp`, `boards/kitchen.webp` (division board backdrops via `boardBackgroundUrl`), division tile icons through BoardStage
- Parcel and heat meters: CSS only (`src/v04/ui/v07b.css`)
- `src/v04/art/v05/company/audit_weapon.webp`, `audit_armor.webp`, `audit_trinket.webp`, `audit_absurd.webp` (audit battle stages)
- `src/v04/art/v05/v1/stamp_passed.webp` (PASSED), ui-kit `stamp-certified.webp` (CERTIFIED), `company/stamp_audited.webp`
- Gear icons via GearIcon; crew sprites in BattleView

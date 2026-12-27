# Dungeon Architect: navigation inventory (code audit)

Build audited: `origin/claude/v1-build` at `2cd23e27` ("Demo refresh: v1-ui round 25"), worktree
`/tmp/claude-0/s/497567161513/scratchpad/navaudit`. I read the code only and ran nothing. All paths below are relative to `src/v04/`.

**Live build assumption:** every switch in `engine/features.ts` is off (`FEATURES` L12-29 all `= P`, and `P` is
`VITE_PREVIEW === '1'`, L11). That means `intro`, `endless`, `liveEvents`, `bestiary`, `store`, `caps`, `econV2` and
`currencyMerge` are all off. The walkthrough is therefore inactive, and `introAllows()` returns true for everything
(`engine/intro/progress.ts` L173-174). The preview build's additions are listed separately in section 7.

**Rollout gates still apply in live.** Departments open as dungeons are cleared (`engine/unlocks`). The depths below
assume a company where everything has opened (or "Show all features" is on, `ui/V04App.tsx` L610).

**Tap-counting rule.** A tap is one press. Scrolling is marked "(scroll)" and isn't counted. Depth is counted from the
screen the app opens to, which is the Town (section 1). On the Town street, reaching place *k* takes either *k* arrow
taps plus "Go in", or "Directory → row → Go in" (3 taps). A Directory row only walks the street to the place; it
doesn't go in (`ui/town/TownScreen.tsx` L322). The `rooms.ts` "Directory" the brief mentions is really the
`EVERYTHING` "A to Z" index (`ui/rooms.ts` L199-239). The Town has its own Directory sheet (`TownScreen.tsx` L309-338).

---

## 1. What the game opens to

| Save state | First screen | Code |
|---|---|---|
| **Fresh company** (no save, or an unreadable save) | **Town** street, with the bar. `newPlayerCompany()` doesn't start a raid; the first raid starts on Defend (`engine/newPlayer.ts` L57-66). | `ui/V04App.tsx` L169-175 (`initial()`), L184: `useState<Room>(() => (company.lastOutcome ? 'dungeons' : 'town'))` |
| Fresh company: which Town place | The street opens on the **first place with something free** (a fresh company's free hire puts this on the Tavern), else on Dungeons. After that it opens on the place you last left (module memory `lastPlace`). | `ui/town/places.ts` L40-45 (`startStop`), `TownScreen.tsx` L54, L117-120, L125 |
| **Established save** | **Town**, with overlays queued on top: the "While you were away" sheet if the haul is worth collecting (`ui/AwayGoals.tsx` L89-95), then the shift report (`V04App.tsx` L445-455), the unlock memo (L428-432), the First Paycheck (L588) and the promotion takeover (L592). All of these go through the one overlay queue (`ui/shell/overlay`). | `V04App.tsx` L184, L408, L514-517 |
| Save closed on a **raid statement** (`lastOutcome` set) | **Dungeons** room, showing the Quarterly Statement in place of the board. | `V04App.tsx` L184; `ui/DungeonsScreen.tsx` L31 |
| Save with a **raid in progress** (`company.raid` set) | **Full-screen raid mode**: no HUD, no bottom bar, no Town. `raidOpen` starts `true` (L201), so `raidMode` is true (L373) and the shell returns only the raid (L523-532). | `V04App.tsx` L201, L373, L523-532; `DungeonsScreen.tsx` L30 |
| Leaving that raid | The raid's only way out is "‹ Dungeons" (`ui/RaidView.tsx` L366), or phone Back (`RaidBack`, `V04App.tsx` L82, L529). Both only set `raidOpen=false`. The room underneath is still `'town'` from L184, so **"‹ Dungeons" lands on the Town**: the label is wrong on resume. | `RaidView.tsx` L366; `V04App.tsx` L184, L529 |

Preview only: with `intro` on, a brand-new company still opens on the Town, but the walkthrough hides every bar tab
except Defend until beat b4/b5/b7 (`engine/intro/progress.ts` L151; `ui/Navigation.tsx` L69-74; `V04App.tsx` L571).
It also hides every Town place except Dungeons, then the Tavern (`town/places.ts` L25-29).

---

## 2. The bottom bar (`MainBar`)

Defined in `ui/Navigation.tsx` L67-85. The data lives in `ui/rooms.ts` L63-67 and it's mounted at `V04App.tsx` L571.

**Slots, left to right:** `Town · Dungeons · DEFEND · Crew · HQ` (`rooms.ts` L64-67; `Navigation.tsx` L81-83). Five equal
slots, each at least 60 px tall, with the bar at least 70 px (`shell/v2-shell.css` L39-42; `shell/v2-tokens.css` L26).

| Tab | Opens | Code |
|---|---|---|
| Town | `go({room:'town'})`: the street | `V04App.tsx` L398, L552 |
| Dungeons | the Dungeons room (the board-first `HomeScreen`, or the statement, or the raid if `raidOpen`) | `V04App.tsx` L473-475, L553; `DungeonsScreen.tsx` L29-33 |
| **Defend** (centre) | see below | `Navigation.tsx` L48-59; `V04App.tsx` L495-504 |
| Crew | the Crew roster | `V04App.tsx` L558 |
| HQ | the Company HQ desk (`hq/HqDesk.tsx`) | `V04App.tsx` L555-557 |

**What's not in the bar:** Tavern, Gear, Company/Career and Branch Offices are "drill-in" rooms (`rooms.ts` L26-30, L53).
Gear has no tab at all; you reach it from HQ's Gear button or the Town's Forge or Treasury.

**Duplicate icon.** Town and HQ both use icon `'company'` (`rooms.ts` L65-66). Town swaps in a stand-in tile image
when one exists (`Navigation.tsx` L61-62, L77). `ROOM.town` also uses `'company'` (`rooms.ts` L38).

**Badges** (`V04App.tsx` L533-535):
- Dungeons: a dot when there's income to collect.
- Town: a dot for a free hire.
- HQ: a dot when something is claimable.
- Crew: never gets a dot.

**Drill-in look.** On a drill-in the bar is `compact` and Defend turns into a plain dark tab (`V04App.tsx` L571;
`v2-shell.css` L60). The tab of the room it "belongs to" gets `aria-current="true"` (`Navigation.tsx` L75; `rooms.ts`
L55).

**When the bar is hidden or covered:**

| Cause | Mechanism | Code |
|---|---|---|
| Raid mode (a raid open, at its start or on resume) | The shell renders no `Hud`, `MainBar` or Menu | `V04App.tsx` L523-532 |
| **Every sheet** (`Drawer`): Directory, Office, Settings, Menu, Wallet, Personnel file, Staffing plan, Strategy Board, Case Files, Buyout, Board Meeting, Briefing, A-Z, etc. | The scrim is `position:fixed; inset:0; z-index:70` and the bar is `z-index:30`. The sheet is bottom-anchored at up to 88dvh, so it sits over the bar; tapping the scrim closes it. | `ui/paper.tsx` L106-118; `system/system.css` L142-144, L254 |
| Remodel (read and editor) | Fixed full screen at z 60 | `hq/remodel.css` L10; `v09-remodel.css` L58 |
| Competitor Analysis / Site Visit | Portal to `<body>`, fixed, z 900 | `siteVisit/siteVisit.css` L12; `siteVisit/SiteVisitScreen.tsx` L263, L351 |
| Promotion ceremony (Takeover) | Fixed, z 78 | `system/system.css` L196; `V04App.tsx` L644 |
| Endless overlay (preview) | Fixed, z 40 | `endless/card.css` L5 |
| Events hub (preview) | Fixed, z 900 | `liveEvents/liveEvents.css` L97 |
| "New in preview" sheet (preview) | Fixed, z 950 | `preview/preview.css` L6 |
| Walkthrough (preview) | Untaught tabs are absent (empty slots); Defend always shows | `Navigation.tsx` L69-74; `V04App.tsx` L571 |

Not hidden: the Town's in-street feature overlay (`.tw-feature`, absolute inside the Town content, z 20,
`town/town.css` L135), the Tavern, Gear, Company, Branch Offices, and the statement on Dungeons.

**What Defend does** (`ui/defend.ts` L96-121, L127-132; `V04App.tsx` L494-510). It always targets the **frontier dungeon**,
never the dungeon on screen. Its modes:
- `resume` (a raid exists): label "Resume". It reopens raid mode and sets the room to Dungeons (`V04App.tsx` L498).
- `blocked` (the frontier can't defend): it's aria-disabled and gives a "nope" shake (`Navigation.tsx` L53). The status line
  reads "Staff <dungeon> first". A one-tap **Fix** chip appears in the dock above the bar ("Relocate the Dn team", "Post N
  idle here" or "Hire a monster"; Hire navigates to the Tavern) (`V04App.tsx` L505-510, L569; `Navigation.tsx` L88-93).
- `collect` (the away sheet is up): it collects the haul, then raids (`defend.ts` L119, L129).
- `start`: it files any statement, closes any Company drawer or shell sheet (`V04App.tsx` L501), starts the raid at the
  frontier and opens raid mode. The status shows the threat word and the party (`defend.ts` L113-120).
- **Risky** read: a second dock, "Fix · Train Grit Lv 8 → 9 · 70 gold", appears above the bar on every room except
  Dungeons, and only on viewports taller than 700 px (`Navigation.tsx` L101-120; `V04App.tsx` L570).
- Replaying a cleared dungeon isn't possible from Defend. It's a separate "Replay raid" pill on that dungeon's board
  (`HomeScreen.tsx` L230).

---

## 3. Feature inventory (live build)

**Column key:**
- **Kind:** R = room (in the shell, with HUD and bar); D = drill-in room (title bar plus compact bar); S = sheet
  (`Drawer`, bar covered); S2 = sheet opened from inside another sheet (the lower one is hidden and a "‹ <title>" crumb
  appears, `paper.tsx` L87-88, L110; `system.css` L159); F = full-screen overlay (bar covered); T = a tab or section
  inside another screen; A = an automatic overlay; I = inline on a room.
- **Bar / Town while open:** "yes" means the bar is tappable, so the Town is one tap away; "no" means you must close
  something first.
- **Other routes:**
  - TP = Town place
  - TD = a Town Directory "More in the Town" row
  - HQc = an HQ card
  - HQm = an HQ "Inside the departments" mini tile
  - AZ = the Everything A to Z index
  - WN = Menu › "What should I do next?"
  - NOW = the Dungeons Now cell
  - TRAY = the HQ in-tray

| # | Feature | Shortest path from the opening Town | Taps | Kind | Bar / Town while open | Other routes | Refs |
|---|---|---|---|---|---|---|---|
| 1 | Town street | (opens here) | 0 | R | yes | Bar: Town; phone Back from any tab root | `TownScreen.tsx` L262-343; `rooms.ts` L34, L53 |
| 2 | Town Directory (every place plus "More in the Town") | Directory (top right) | 1 | S | no | the lot's "Directory" button; tapping a lot | `TownScreen.tsx` L265-266, L298, L309-338 |
| 3 | Dungeons board (frontier dungeon) | Bar: Dungeons | 1 | R | yes | TP Dungeons → Go in (1 when the street starts there); WN; NOW; AZ (many rows); Defend | `HomeScreen.tsx` L189-262; `buildings.ts` L123 |
| 4 | Raid | Bar: Defend | 1 | F (raid mode) | **no**: needs "‹ Dungeons", then Town | WN "Finish the raid" (`HelpMenu.tsx` L103); statement "Next raid"; Replay raid pill | `V04App.tsx` L495-504, L523-532 |
| 5 | Quarterly Statement (raid result) | automatic when a raid ends | auto | I (replaces the board) | yes | "Back to the dungeon" closes it | `DungeonsScreen.tsx` L31; `results/Statement.tsx` L206, L214 |
| 6 | Red Tape (dice nudge) | inside a raid, after the die lands | 1+ | I in F | no | AZ (points at Dungeons only) | `rooms.ts` L228 |
| 7 | Crew roster | Bar: Crew | 1 | R | yes | TP HR (→ Crew); TP Careers (→ Crew); AZ | `CrewScreen.tsx` L104-187; `buildings.ts` L170, L195 |
| 8 | HQ desk | Bar: HQ | 1 | R | yes | TP Head Office (Directory → row → Go in = 3) | `hq/HqDesk.tsx` L276-336; `buildings.ts` L152 |
| 9 | Company room = "Career" (rank ladder, training, promotion) | HUD rank ring (top left) | 1 | D | yes | HQc Rank card "Career ›" (2); TRAY "free training / review ready" (2); AZ "Company rank and promotion" | `shell/Hud.tsx` L68-69; `V04App.tsx` L545; `HqDesk.tsx` L183-205, L279; `CompanyScreen.tsx` L61 |
| 10 | Wallet (per-currency earn/spend links) | HUD coin "+" | 1 | S | no | inside the raid HUD too | `V04App.tsx` L545, L573; `CurrencySheet.tsx` L83, L115 |
| 11 | Menu (help hub: search, What next, quick settings, help rows) | HUD ☰ (top right) | 1 | S | no | none | `help/HelpMenu.tsx` L80-84, L108-118 |
| 12 | "What should I do next?" (answer plus "Also worth doing") | Menu (shown at the top) → Go | 1 to read / 2 to act | T in S | no | NOW cell (same ranking) | `HelpMenu.tsx` L113, L122-145; `help/runStep.ts` L14-31 |
| 13 | Quick settings (text size, sound, motion) | Menu | 1 | T in S | no | Settings | `help/HubMore.tsx` L41-46 |
| 14 | Collect supervisor income | TP Dungeons card "Collect" (when the street starts on Dungeons) | 1 | I | yes | TRAY "Collect" (2); HQ Branch card "Collect" (2); away sheet; portfolio "Collect all" (3); Office › Supervisor "Collect" (3, per dungeon); AZ | `TownScreen.tsx` L301-306; `HqDesk.tsx` L176, L285-296; `HomeScreen.tsx` L168 |
| 15 | Defend Fix / Risk Fix docks | above the bar, no navigation | 1 | I | yes | none | `Navigation.tsx` L88-120 |
| 16 | NOW cell (the next step on the board) | Bar: Dungeons (visible) → tap | 1 / 2 | I | yes | WN (same engine) | `AwayGoals.tsx` L236, L271, L283-285; `HomeScreen.tsx` L235-237 |
| 17 | Rank track (stars) | Bar: Dungeons (header line) | 1 | I | yes | none | `HomeScreen.tsx` L208-210 |
| 18 | HQ in-tray ("Claim all") | Bar: HQ | 1 | I | yes | none | `HqDesk.tsx` L285-296 |
| 19 | Silent Partners card (estimate) | Bar: HQ | 1 | I | yes | (opens #44) | `HqDesk.tsx` L214-235, L283 |
| 20 | New departments tray (Tips & memos replay) | Bar: HQ (scroll) | 1 | I | yes | Menu search | `V04App.tsx` L557; `polish/TipsArchive` |
| 21 | HQ search / "A to Z" button | Bar: HQ (scroll to the bottom) | 1 | I | yes | Menu search | `HqDesk.tsx` L326-333 |
| 22 | Nemesis wall | HUD ring → Company (scroll) | 1 | I | yes | none | `CompanyScreen.tsx` L77 |
| 23 | Tavern (hire) | Town → (next place) → Go in | 2 (1 when a free hire starts the street there) | D | yes | Crew "Hire" (2); Defend Fix "Hire a monster"; TRAY "free hire"; WN; AZ (×3); not on the HQ desk | `buildings.ts` L132; `CrewScreen.tsx` L107; `TavernScreen.tsx` L122-155 |
| 24 | Hiring Contracts | Tavern (scroll to the bottom) | 2 | I in D | yes | Gear › Treasury tab (HQ → mini Treasury, scroll) | `TavernScreen.tsx` L154; `GearScreen.tsx` L577 |
| 25 | Exit Interview vouchers | Tavern | 2 | I in D | yes | none | `TavernScreen.tsx` L140 |
| 26 | Branch Offices room (supervisor hire, level, Level up best) | Bar: HQ → Branch Offices card | 2 | D | yes | TP Branch Offices (2 arrows + Go in = 3); **also a duplicate as a sheet**: HUD ring → Company → "Branch Offices" row (2); AZ | `HqDesk.tsx` L167-180, L278; `buildings.ts` L141; `empire/BranchOffices.tsx` L151-162; `CompanyScreen.tsx` L67 |
| 27 | Branch detail (per dungeon) | Branch Offices → dungeon art | 3 | S | no | none | `hq/BranchOfficesRoom.tsx` L98 |
| 28 | Gear (Inventory, loadouts) | Bar: HQ → (scroll) Gear | 2 | D | yes | TP Forge or Treasury (land on another tab); AZ (×2); Crew file › Gear tab (per monster) | `HqDesk.tsx` L307-308; `GearScreen.tsx` L567-585 |
| 29 | Item file | HQ → Gear → "Item file ›" (the first item is preselected) | 3 | S | no | Forge tab → item | `GearScreen.tsx` L356, L514, L579-581 |
| 30 | **Item Audits** | HQ → Gear → Item file → Audit | **4** | S (after closing the file) | no | "Audit in progress" row on Gear (3); AZ "HQ › Gear › open an item" | `GearScreen.tsx` L185, L571, L582-584 |
| 31 | Forge (upgrade, reforge, salvage, merge gear) | HQ → Gear → Forge tab | 3 | T in D | yes | TP Forge (Directory → row → Go in = 3); AZ; wallet rows | `GearScreen.tsx` L557-574; `buildings.ts` L175 |
| 32 | Treasury (chests) | Bar: HQ → (scroll) mini "Treasury" | 2 | T in D | yes | TP Treasury (3); HQ → Gear → Treasury tab (3); AZ | `HqDesk.tsx` L157-158, L314-324; `GearScreen.tsx` L578 |
| 33 | Daily Shift Briefing (a.k.a. "Memo") | Bar: HQ → tile "Memo" | 2 | S | no | HQm "Daily Briefing" (2); TP "Memo from the Board" (3); TRAY rows (claim in place); NOW "Today" via Dungeons → Office → Goals → Today (4); AZ | `HqDesk.tsx` L141-142, L301-304; `buildings.ts` L162; `V04App.tsx` L577; `AwayGoals.tsx` L264, L272-276 |
| 34 | Strategy Board (and Fine-Tuning) | Bar: HQ → tile "Boardroom" | 2 | S (wide) | no | HQm "Strategy Board" (2); TP Boardroom (3); HUD ring → Company → "Boardroom · Strategy Board" (2 + scroll); AZ | `HqDesk.tsx` L135-138; `CompanyScreen.tsx` L69-71, L79-80; `buildings.ts` L189 |
| 35 | Strategy node detail | Strategy Board → node | 3 | S2 | no | none | `StrategyBoard.tsx` L51 |
| 36 | Board of Directors | Bar: HQ → (scroll) mini "Directors" | 2 | S (wide; same drawer as #34, other tab) | no | HQ Boardroom tile → "Directors" tab (3); Company row "Boardroom · Directors" (2 + scroll); AZ | `HqDesk.tsx` L87; `CompanyScreen.tsx` L74; `hq/Boardroom.tsx` L57 |
| 37 | Director file | Directors → polaroid | 3 | S2 | no | none | `hq/Boardroom.tsx` L102 |
| 38 | Director's Chair (seat a Lord on a dungeon) | Dungeons → Office → chair chip | 3 | S2 | no | Directors → Seat (3) | `HomeScreen.tsx` L130-131, L246 |
| 39 | Case Files | Bar: HQ → (scroll) mini "Case Files" | 2 | S (wide) | no | Company row (2 + scroll); TRAY page claims; AZ; **no Town place** (the Archive "merge" into the Memo isn't built, `buildings.ts` L118-120) | `HqDesk.tsx` L88; `CompanyScreen.tsx` L72; `CaseFiles.tsx` L136-142 |
| 40 | Board Meeting (envelopes, directive) | Bar: HQ → (scroll) mini "Board Meeting" | 2 | S | no | TRAY "Open" (2); Company row (2 + scroll); AZ; **TP Boardroom shows the envelope count but opens the Strategy Board** (`buildings.ts` L189-194) | `HqDesk.tsx` L84; `special/Special.tsx` L45-60; `inTray.ts` L53-55 |
| 41 | Competitor Analysis (Site Visits) | Bar: HQ → (scroll) mini "Competitor Analysis" (filed under "Rivals") | 2 | F (z 900) | **no**: ☰ → "Back to HQ" first | Company row (2 + scroll); AZ "(Site Visits)"; **no Town place** | `HqDesk.tsx` L89, L157-158; `CompanyScreen.tsx` L68; `siteVisit/SiteVisitDesk.tsx` L22-34 |
| 42 | Site Visit › map tabs (Map, Intel Division, Market Research, Hall of Records) | #41 → DeskTabs | 3 | T in F | no | none | `SiteVisitScreen.tsx` L245-252 |
| 43 | Site Visit › Dossier → Field Agents → Send | #41 → map pin → "Choose" → Send | 4-5 | S-in-F ×2 | no | none | `SiteVisitScreen.tsx` L252-258 |
| 44 | Investor Buyout (sell for Silent Partners) | Bar: HQ → Partners card "Open" | 2 | S (wide) | no | HQ tile "Silent Partners" (2); HQm "Buyout" (2); TP "Buyout" (3); Company row "Investor Buyout" (2 + scroll); AZ | `HqDesk.tsx` L139-140, L233, L283; `Buyout.tsx` L90-97; `buildings.ts` L198 |
| 45 | Employee Handbook | Menu → Handbook | 2 | S | no | "?" on every drill-in title bar (1 from that room, a page drawer → "book") (`Navigation.tsx` L40; `help/Help.tsx` L31-39); Company row (2 + scroll); Crew ⋯ → "How the Crew works" (3); AZ | `HubMore.tsx` L49; `CompanyScreen.tsx` L62, L81; `V04App.tsx` L580 |
| 46 | Orientation replay | Menu → Handbook → replay | 3 | in S | no | Company → Handbook row → replay | `V04App.tsx` L580; `CompanyScreen.tsx` L81 |
| 47 | Everything, A to Z | Menu → "Everything, A to Z" | 2 | S | no | HQ → "A to Z" (2 + scroll) | `HubMore.tsx` L51; `HqDesk.tsx` L329; `V04App.tsx` L578 |
| 48 | Where did it go? (moved features) | Menu → row (only when moves apply) | 2 | S | no | none | `HubMore.tsx` L50; `help/Moved.tsx` L10; `help/moved.ts` (16 rows) |
| 49 | Settings (board, music, text, motion, show all, save code, backups, new company) | Menu → (scroll) Settings | 2 | S | no | AZ (×2); HQ search | `HubMore.tsx` L52; `V04App.tsx` L593-619 |
| 50 | Dungeon portfolio (all dungeons, Collect all) | Dungeons → tap the dungeon name | 2 | S | no | AZ "Dungeons › All" (that button exists only in the unfolded layout, `HomeScreen.tsx` L275) | `HomeScreen.tsx` L164-181, L203 |
| 51 | Other dungeons (switch the board) | Dungeons → ‹ / › | 2 | I | yes | portfolio row (3) | `HomeScreen.tsx` L202, L206 |
| 52 | Replay raid (a cleared dungeon) | Dungeons → ‹ → "Replay raid" | 3 | I | yes | none | `HomeScreen.tsx` L230 |
| 53 | Room / trap / boss-room manage (staff, upgrade) | Dungeons → tap a tile | 2 | S | no | NOW/WN links to a boss room; AZ (×2) | `HomeScreen.tsx` L213-214, L259; `ManageDrawer.tsx` L31-52 |
| 54 | Break room (staff on the board) | Dungeons → "Break room · N" pill | 2 | I (tray replaces the goals row) | yes | Office › "Staff on the board" (3) | `HomeScreen.tsx` L216-218, L235, L245 |
| 55 | Special Projects | Dungeons → Projects chip (top right of the board) | 2 | S | no | none in the AZ | `HomeScreen.tsx` L221; `results/Projects.tsx` L54-61 |
| 56 | Office sheet (Staff · Supervisor · Goals) | Dungeons → "Office" FAB | 2 | S | no | none | `HomeScreen.tsx` L193-194, L239-253 |
| 57 | Supervisor (hire, level, collect, Interim) for this dungeon | Dungeons → Office → "Supervisor" tab | 3 | T in S | no | Office › Staff › Supervisor chip (3); Branch Offices room (2, a different UI); AZ "Dungeons › Supervisor chip" | `HomeScreen.tsx` L127, L133-134, L147-163, L250 |
| 58 | Temp Agency | Dungeons → Office → Temp Agency chip | 3 | S2 | no | **TP "Temp Agency" only lands on the Dungeons board and doesn't open it** (`buildings.ts` L183); AZ "Dungeons › Temp Agency chip" | `HomeScreen.tsx` L136, L246; `TempAgency.tsx` L28-42 |
| 59 | Staffing plan (fill, rebalance, who goes where) | Bar: Crew → footer "Staffing plan" | 2 | S (wide) | no | Dungeons → Office → Staffing plan chip (3, S2); AZ "Dungeons › Staffing plan chip" | `CrewScreen.tsx` L144, L200-205; `StaffingPlan.tsx` L105-144; `HomeScreen.tsx` L136 |
| 60 | Arrange posts by drag | Crew → Staffing plan → "Arrange posts by drag" | 3 | in S | no | via Office (4) | `StaffingPlan.tsx` L110, L144 |
| 61 | Staff every desk (bill) | Crew → ⋯ → "Staff every desk" | 3 | S | no | inside the Staffing plan | `CrewScreen.tsx` L150, L156; `StaffingPlan.tsx` L109 |
| 62 | Divisions switcher | Dungeons → Office (Staff tab) | 2 to see / 3 to switch | in S | no | AZ "division tabs at the top" (the unfolded layout only, `HomeScreen.tsx` L266) | `HomeScreen.tsx` L247 |
| 63 | Market Intelligence chip | Dungeons → Office | 2 | in S | no | none | `HomeScreen.tsx` L132, L246 |
| 64 | Remodel (the read: best floor plans) | Dungeons → "Remodel" FAB | 2 | F | **no** | TD "Remodel" (2: it opens the Dungeons room and then fires a request event, `town/requests.ts` L8); HQ "Remodel Dungeon N" (2 + scroll); Office › Staff › Remodel chip (3); AZ "Remodel (Franchise Builder)" | `HomeScreen.tsx` L191-192, L237, L260; `HqDesk.tsx` L309-312; `town/extras.ts` L44-45 |
| 65 | Remodel editor ("Edit by hand", Plans and codes) | Remodel → "Edit by hand" | 3 | F | no | Plans sheet (4) | `hq/RemodelRead.tsx` L73-77; `FranchiseEditor.tsx` L449-453 |
| 66 | Personnel file (Overview · Gear · Career · Merge) | Crew → monster card | 2 | S (wide) | no | none | `CrewScreen.tsx` L183; `crew/MonsterFile.tsx` L42, L62, L101-123 |
| 67 | Careers | Crew → monster → "Career" tab (the file opens on **Gear**) | 3 | T in S | no | TP "Careers" (Directory → row → Go in = 3, then +2: it lands on the roster, not a file); AZ "Crew › open a monster (level 10+)" | `MonsterFile.tsx` L62, L107-109; `buildings.ts` L195 |
| 68 | Mergers (monsters) | Crew → ⋯ → "Review mergers" | 3 | S | no | file → "Merge" tab → Merge → confirm (4-5); Select ×3 → Merge (6+); TP "HR" lands on the roster only | `CrewScreen.tsx` L148, L153, L180; `MonsterFile.tsx` L110-133; `buildings.ts` L170 |
| 69 | Auto-equip (crew) | Crew → ⋯ → Auto-equip | 3 | action | yes | Gear inventory "Equip best"; file › Gear dock | `CrewScreen.tsx` L147, L152 |
| 70 | Rename a monster | Crew → monster → Overview → Rename | 4 | in S | no | none | `MonsterFile.tsx` L62, L166 |
| 71 | Post selected to a dungeon | Crew → Select → pick → "Post to" | 4+ | S | no | file › Overview "Post" (4) | `CrewScreen.tsx` L130-136, L158-169 |
| 72 | Crew filter / sort / actions | Crew → Filter / Sort / ⋯ | 2 | S / popover | no | none | `CrewScreen.tsx` L109-118, L145-157 |
| 73 | Automatic overlays: Away sheet, shift report, unlock memo (and its "Show me" tour), First Paycheck, promotion takeover, toasts, Spotlight tours | none | auto | A | no while up | none | `V04App.tsx` L408-455, L584-592 |

Features in the live code but **not reachable** in live: Endless, Bestiary, Store, Events, Season pass, the "New in
preview" hub and the Divisions hand-off card (section 7). The HQ `deskTiles` "Branch Offices" tile (target `company` plus
`requestBranchOffices`) is built but never rendered: it isn't in `FILED` or the hub (`HqDesk.tsx` L82-83, L157-159).
`quickActions()` is exported and never called (`rooms.ts` L171-190; its only definition site is L179).

---

## 4. Nesting hot spots

### 4a. Three or more taps deep (shortest path)

| Feature | Path | Taps |
|---|---|---|
| Item Audits | HQ → Gear → Item file → Audit | 4 |
| Rename a monster | Crew → monster → Overview tab → Rename | 4 |
| Site Visit send | HQ → (scroll) Competitor Analysis → pin → Choose → Send | 5 |
| Post selected monsters | Crew → Select → pick… → Post to → dungeon | 5+ |
| Briefing via the board | Dungeons → Office → Goals tab → Today | 4 |
| Forge | HQ → Gear → Forge tab (or Directory → Forge → Go in) | 3 |
| Careers | Crew → monster → Career tab | 3 |
| Mergers | Crew → ⋯ → Review mergers | 3 |
| Supervisor (per dungeon) | Dungeons → Office → Supervisor | 3 |
| Temp Agency | Dungeons → Office → chip (a sheet on a sheet) | 3 |
| Director's Chair | Dungeons → Office → chip | 3 |
| Replay raid | Dungeons → ‹ → Replay raid | 3 |
| Remodel editor | Dungeons → Remodel → Edit by hand | 3 |
| Arrange posts | Crew → Staffing plan → Arrange | 3 |
| Staff every desk | Crew → ⋯ → Staff every desk | 3 |
| Item file | HQ → Gear → Item file | 3 |
| Strategy node / Director file / branch detail | room → sheet → sheet | 3 |
| Site Visit tabs | HQ → Competitor Analysis → tab | 3 |
| Orientation replay | Menu → Handbook → replay | 3 |
| Every Town place except the two nearest | Directory → row → Go in | 3 |

### 4b. Features that exist only inside another feature's sheet or screen

- **The Office sheet holds most of the Dungeons room's tools.** At 390×844, `DESK_FOLD_QUERY = '(max-height: 900px)'`
  matches (`polish/desk.ts` L7), so the room always renders the folded "board first" layout. That layout moves Temp
  Agency, Staffing plan, the Remodel chip, Next party / Director's Chair, Market Intel, the Supervisor chip, Divisions and
  "coming up" into the Office sheet's Staff tab (`HomeScreen.tsx` L130-139, L244-249). The supervisor goes in its
  Supervisor tab and Today/Long goals in its Goals tab (L250-251).
- **Every HQ department lives in one Company-room component.** Strategy Board, Directors, Case Files, Board Meeting,
  Competitor Analysis, Buyout and the Branch Offices sheet only exist as drawers or overlays owned by `CompanyScreen`
  (`CompanyScreen.tsx` L64-81). An HQ link navigates to the Company room and opens the drawer on arrival. Closing the
  drawer then jumps back with `setRoom(from)` (`V04App.tsx` L559-560), so the Company room's own page flashes underneath.
- Fine-Tuning is the bottom row of the Strategy Board (`StrategyBoard.tsx` L49, L112-118).
- Careers and Monster mergers are tabs of the Personnel file (`MonsterFile.tsx` L42). The Town places "Careers" and "HR"
  only open the Crew roster (`buildings.ts` L170, L195).
- Item Audits only open from the Item file (`GearScreen.tsx` L185).
- Arrange renders inside the Staffing plan sheet (`StaffingPlan.tsx` L144).
- Hiring Contracts sit at the bottom of the Tavern and of the Treasury tab (`TavernScreen.tsx` L154; `GearScreen.tsx` L577).
- The Site Visit sub-screens (Dossier, Field Agents, Intel, Market Research, Records, the Liaison wall) all sit inside
  the Site Visit full screen (`SiteVisitScreen.tsx` L234-262; `SiteVisitDesk.tsx` L32).
- Settings (backups, save code, the board style, "Show all features", new company) is one long sheet, reached from the
  Menu sheet (`V04App.tsx` L593-619).
- The Store (preview) lives inside the Treasury tab of Gear (`GearScreen.tsx` L575-576).

### 4c. Town coverage gaps (Tommy's rule: "every feature two taps from the Town", `TownScreen.tsx` L236; `extras.ts` L1-3)

- Only the Dungeons place, its neighbour and the Directory's "More in the Town" rows (Remodel only, in live) are within
  2 taps.
  - A Directory place row only walks the street (`TownScreen.tsx` L322), so every other place takes 3 taps.
  - 12 places are open in live: Dungeons, Tavern, Branch Offices, Head Office, Memo, HR, Forge, Treasury, Temp Agency,
    Boardroom, Careers and Buyout. The Clinic lot is always shut (`buildings.ts` L122-201, L186-187).
- **No Town route at all:** Competitor Analysis, Case Files, Board Meeting, Board of Directors (as its own entry),
  Settings, Handbook, A-Z, Special Projects, Item Audits, Gear Inventory (as a tab), Staffing plan, Remodel editor and
  Supervisors (outside Branch Offices).
- **Places that go somewhere other than their name:**
  - Temp Agency → the bare Dungeons board (L183).
  - Careers → the Crew roster (L195).
  - HR → the Crew roster (L170).
  - Boardroom → the Strategy Board only, even when its card shows sealed Board Meeting envelopes (L189-194).

### 4d. Duplicated routes (the same destination, many entrances)

| Destination | Entrances |
|---|---|
| Buyout sheet | Town "Buyout"; HQ Partners card "Open/Review"; HQ tile "Silent Partners"; HQ mini "Buyout"; Company row "Investor Buyout"; AZ (**5 in-game entrances, 4 names**) |
| Strategy Board | Town "Boardroom"; HQ tile "Boardroom"; HQ mini "Strategy Board"; Company row "Boardroom · Strategy Board"; AZ |
| Daily Briefing | Town "Memo from the Board"; HQ tile "Memo"; HQ mini "Daily Briefing"; in-tray rows; Office › Goals › "Today"; AZ "Daily Shift Briefing"; sheet title "Daily Shift Briefing" (`V04App.tsx` L577) |
| Branch Offices | Town place; HQ card → room; Company row → **a second copy in a drawer** (`empire/BranchOffices.tsx` L161); AZ |
| Remodel | the Dungeons FAB; Office › Staff chip; HQ "Remodel Dungeon N"; Town Directory "Remodel"; AZ |
| Staffing plan | Crew footer; Office › Staff chip; AZ |
| Supervisors | Branch Offices room (all dungeons); Office › Supervisor tab (one dungeon); Office › Staff › Supervisor chip |
| Handbook | Menu; the "?" on every drill-in; Company row; Crew ⋯; AZ ×2 |
| A to Z | Menu row; HQ "A to Z" button. Search also exists twice: Menu search (rooms plus rules) and HQ search (HQ rows plus A to Z) (`HelpMenu.tsx` L110; `HqDesk.tsx` L97-111, L326-333) |
| Company / Career | the HUD rank ring; the HQ rank card; in-tray rows |
| "What to do next" | NOW cell (`uxNextSteps`, `AwayGoals.tsx` L234), Menu What-next (`whatNext`, `HelpMenu.tsx` L99), HQ in-tray (`inTray`), Town "N to do" counters (`places.ts` L48-52), Defend fixes, and the AZ: **at least 5 to-do systems** |

### 4e. Inconsistent names

| One thing | Names used | Refs |
|---|---|---|
| Site Visits | "Competitor Analysis" (HQ mini, Company row), "Rivals" (the mini's parent caption), "Competitor Analysis (Site Visits)" (AZ), "Site Visit" (the screen), "Market Intelligence" (Dungeons chip); preview's "Where did it go?" says it moved to "Endless Dungeon", yet the room still exists | `HqDesk.tsx` L158; `rooms.ts` L158, L211; `SiteVisitDesk.tsx` L27; `moved.ts` L41 |
| Remodel | "Remodel", "Remodel Dungeon N", "Remodel (Franchise Builder)", "Edit by hand", "Plans and codes"; the components are `FranchiseEditor` and `RemodelRead` | `HqDesk.tsx` L310; `rooms.ts` L229; `RemodelRead.tsx` L77; `FranchiseEditor.tsx` L453 |
| Buyout | "Buyout", "Investor Buyout", "Silent Partners", "Partners", "Shareholders" (the art id) | `buildings.ts` L198; `HqDesk.tsx` L90, L139; `Buyout.tsx` L94 |
| Briefing | "Memo from the Board", "Memo", "Daily Briefing", "Daily Shift Briefing", "Today", "Notice Board" (the AZ's "where" names a place that's now called Memo) | `buildings.ts` L162; `HqDesk.tsx` L141; `rooms.ts` L146, L212 |
| Strategy / Directors | "Boardroom", "Boardroom · Strategy Board", "Strategy Board", "Board of Directors", "Directors", "Boardroom · Directors" | `CompanyScreen.tsx` L70, L74, L79; `HqDesk.tsx` L87, L135 |
| Rank room | the room is "Company" (`rooms.ts` L44). The HQ card says "Career ›" (`HqDesk.tsx` L204), the HUD label says "Career… Open Company" (`Hud.tsx` L69), the AZ says "Company rank and promotion", and its first section is `CareerSheet` | none |
| Crew-merge place | the Town calls it "HR" and its card says "mergers"; Crew calls it "Merge", "Merger", "Review mergers", "Auto-merge" | `buildings.ts` L170; `CrewScreen.tsx` L148 |
| HQ | "HQ" (bar), "Company HQ" (room and header), "Head Office" (Town place) | `rooms.ts` L42, L66; `buildings.ts` L152 |
| Dungeons place | "Dungeons", with art id `elevator` | `buildings.ts` L123 |
| Raid back | "‹ Dungeons", even when it returns to the Town (§1) | `RaidView.tsx` L366 |
| Defend | the AZ says "The red button" and the code calls it a dark tab | `rooms.ts` L213; `Navigation.tsx` L45, L54 |

### 4f. Stale "where" text in the A to Z

`EVERYTHING` (39 entries, `rooms.ts` L200-238) describes the unfolded layout that 390×844 never shows:
- "Dungeons › All" (L215)
- "division tabs at the top" (L214)
- "Staffing plan chip" (L232)
- "Temp Agency chip" (L235)
- "Supervisor chip" (L234)
- "Remodel chip" (L229)

These all sit inside the Office sheet or behind the dungeon name. Two other entries are out of date:
- "Collect near Defend" (L208): that dock was retired (`V04App.tsx` L568).
- "Tap a currency… (all four are inside)" (L238): the wallet now has five currencies (`V04App.tsx` L33).

---

## 5. Counts

### 5a. Depth of the 72 navigable features in section 3

Row 73 (the automatic overlays) is left out. Depth is the shortest tap count to open or see the feature. Row 5
(Statement) and row 6 (Red Tape) only appear during or after a raid; I count them by the tap that triggers them (Defend).

| Depth | Count | Features |
|---|---|---|
| 0 | 1 | Town street |
| 1 | 21 | Town Directory, Dungeons, Raid, Statement, Red Tape, Crew, HQ, Company/Career, Wallet, Menu, What next, Quick settings, Collect, Defend fix docks, NOW cell, Rank track, In-tray, Partners card, New departments tray, HQ search, Nemesis wall |
| 2 | 30 | Tavern, Contracts, Vouchers, Branch Offices, Gear, Treasury, Briefing, Strategy Board, Directors, Case Files, Board Meeting, Competitor Analysis, Buyout, Handbook, A to Z, Where did it go?, Settings, Portfolio, Other dungeons, Manage tile, Break room, Special Projects, Office, Staffing plan, Divisions (to see), Market Intel, Remodel, Personnel file, Crew filter/sort/actions, Supervisors (via Branch Offices; per-dungeon tab = 3) |
| 3 | 16 | Branch detail, Item file, Forge, Strategy node, Director file, Director's Chair, Site Visit tabs, Orientation replay, Replay raid, Temp Agency, Arrange, Staff every desk, Remodel editor, Careers, Mergers, Auto-equip |
| 4+ | 4 | Item Audits (4), Rename (4), Site Visit send (4-5), Post selected (4+) |

So 20 features (28%) sit 3 or more taps deep. At depth 2, 21 of the 30 are sheets or full screens that cover the bar.
Only 4 features reach depth 2 as a room with the bar still visible: Tavern, Branch Offices, Gear and Treasury.

### 5b. Distinct "back" patterns: 17

1. Sheet close **X**, top right (`paper.tsx` L112).
2. Drag the sheet handle down (`paper.tsx` L94-104).
3. Tap the scrim (`paper.tsx` L106).
4. The sheet-on-sheet crumb "‹ <the sheet below>" (`paper.tsx` L110).
5. The title-bar chip "‹ Town / HQ / Crew…" on drill-ins. Its destination changes with where you came from (`Navigation.tsx` L37-38; `V04App.tsx` L391, L400).
6. Phone Back / Escape through the `useBack` stack (`nav.ts` L37-44; `Navigation.tsx` L23-27).
7. Raid "‹ Dungeons" (`RaidView.tsx` L366).
8. Statement "Back to the dungeon" (`Statement.tsx` L206, L214).
9. Town feature overlay "‹ Town" (`TownScreen.tsx` L340).
10. Remodel "Close" / "Discard", plus its review "Back" (`RemodelRead.tsx` L75; `FranchiseEditor.tsx` L425, L451).
11. Site Visit ☰ → "Back to HQ", plus "Back to the visit" (`VisitSheets.tsx` L389; `SiteVisitScreen.tsx` L345).
12. Takeover "Back to work" (promotion) / "Done" (`V04App.tsx` L646; `TavernScreen.tsx` L70).
13. Settings "Done" (`V04App.tsx` L618).
14. The kit `TitleBar` "‹ <name>" in feature screens: Store "‹ Treasury", Events "‹ Town / Menu / Preview", Endless "‹ Dungeons" (`kit/Kit.tsx` L56-61; `store/StoreScreen.tsx` L38; `EventsHub.tsx` L62; `EndlessScreen.tsx` L93).
15. Bestiary "‹ Bestiary" / "‹ Back" (`bestiary/Bestiary.tsx` L172, L254).
16. Preview hub "‹ New in preview" / "Close" (`PreviewHub.tsx` L33, L37).
17. Popovers close on an outside tap (the Crew sort and actions menus, `crew/Popover`; the old Menu, `Hud.tsx` L121).

The **bar tabs** work as an 18th, implicit "escape", but only where the bar isn't covered.

**How many taps the Town is from the deepest states:**

| Starting point | Taps to reach the Town | Route |
|---|---|---|
| Any sheet | 2 | X, then Town |
| A sheet on a sheet | 3 | X, X, Town; or crumb, X, Town |
| Site Visit | 3 | ☰, Back to HQ, Town |
| A raid | 2 | ‹ Dungeons, Town |
| Remodel editor with edits | 3 | Discard, confirm, Town |

The Town tab is the far-left slot (`Navigation.tsx` L81), which is the hardest corner for a right thumb. The Directory
and Menu buttons sit top right (`TownScreen.tsx` L265; `Hud.tsx` L71).

---

## 6. What's stacked on each main room at 390×844

**Shell budget, from the layout code:**
- HUD: 52 px (`system/system.css` L58).
- Bar: at least 70 px plus the safe area (`v2-tokens.css` L26; `v2-shell.css` L39-40).
- Content panel margins: 4 + 6 px (`v2-shell.css` L10, `--panel-gap: 6px`). That leaves **≈712 px for the content panel (84%)**.
- Panel padding: 10 px a side (`v04.css` L25), except on the Town (0, `system.css` L297).
- A Fix or Risk dock adds about 56 px above the bar when it shows (`Navigation.tsx` L90, L116).
- Drill-ins add a 56 px title bar (`v2-shell.css` L28).

The pixel figures below are estimates from the min-heights in the CSS, not measurements.

### Town: 3 stacked blocks plus 2 floating controls

1. **StreetHead** (district name, "k of N · M to do", Directory button): about 56 px (`TownScreen.tsx` L263-266).
2. **Street scene**: flex-fills the rest. It shows **one** place at a time, with neighbours peeking in through 11% side
   padding (`town.css` L63, L79-82). Two floating arrows with to-do counts sit on it (`TownScreen.tsx` L287-290).
3. **Place card** (name, status, Go in, a sub line or Collect): min 124 px plus 8 px margins (`town.css` L120).

The scene gets about 712 − 56 − 140 ≈ **516 px (61% of the screen)**, and it shows **1 of 12 places**. Everything else
on the Town is hidden behind horizontal walking or the Directory sheet. Preview adds a "New · N" pill under the HUD
(`PreviewHub.tsx` L29).

### Dungeons (folded at ≤900 px tall): 3 blocks, up to 6 floats, and 1 sheet holding about 11 controls

1. **df-head** (‹ dungeon name ›, plus the line "D n · stars · Raid k of N"): about 64 px (`HomeScreen.tsx` L201-211).
2. **Board** (`BoardStage`), carrying these floats:
   - Break room pill, top left (L215-219).
   - Projects chip, top right (L221).
   - One of the orientation offer, the board note or Undo, bottom left (L222-227).
   - A Relocate button and a Replay raid pill (L228-230).
   - Carry/raid notes (L232-233).
3. **Desk row**: the NOW cell, plus Remodel and Office FABs: about 64 px (L235-237; `AwayGoals.tsx` L283-290).

The board gets about 692 − 64 − 64 − 16 ≈ **550 px (65%)**. The Defend Risk dock is suppressed on this room
(`Navigation.tsx` L103). The Office sheet holds 3 tabs and, on the Staff tab alone, up to 9 more controls: Staff on the
board, Temp Agency, Staffing plan, Remodel, Chair or Next party, Market Intel, Supervisor, Divisions and coming-up
(`HomeScreen.tsx` L244-249).

### Crew: 4 stacked bands (2 of them sticky) plus the shell bar, so 2 bottom bars on top of each other

1. **cr-head** (title, summary, Hire, ⋯): about 56 px (`CrewScreen.tsx` L105-110).
2. **cr-tools** (Filter, Sort, Select), sticky at the top: about 58 px (L111-118; `system/crew.css` L19).
3. Optional break-room note (L119).
4. **Grid**, 3 columns (L120-124), then "Show more".
5. **FootBar** ("N open desks" plus Staffing plan), sticky at the bottom: about 68 px (L144, L200-205; `v2-kit.css` L150).
   In select mode a sticky selection bar replaces it (L130-137; `crew.css` L71).

The grid gets about 692 − 56 − 58 − 68 ≈ **510 px (60%)**, minus about 56 px more when a Risk dock shows (≈54%). A
**FootBar, a Fix dock and the main bar can all stack** at the bottom.

### HQ desk: 13 stacked blocks, single column, about 1.8-2 screens of scroll

In order (`HqDesk.tsx` L276-336):

| # | Block | Approx. height |
|---|---|---|
| 1 | header "Company HQ" | ~48 |
| 2 | **Branch Offices card**, with Collect or Level up best (L278) | ~110 |
| 3 | **Rank card**: ring, cap chip, 2 meters, goal line (L279; `hq.css` L24, L91) | ~150 |
| 4 | (preview) Divisions hand-off (L282) | n/a |
| 5 | **Silent Partners card** (L283; `hq.css` L110) | ~150 |
| 6 | **In-tray**, head plus 56 px rows (L285-296; `hq.css` L61) | ~100-350 |
| 7 | New departments tray (L297) | ~0-120 |
| 8 | "Departments" header plus the "n of 3 open" count (L299) | ~32 |
| 9 | **3 hub tiles**: Boardroom, Silent Partners, Memo (L301-304; `hq.css` L133) | ~104 |
| 10 | "Next: …" lock line (L305) | ~36 |
| 11 | **Gear** row (L307-308) | ~56 |
| 12 | **Remodel Dungeon N** row (L309-310) | ~56 |
| 13 | **"Inside the departments"**: up to 7 mini tiles (Strategy Board, Directors, Daily Briefing, Board Meeting, Case Files, Competitor Analysis, Treasury), plus a lock line (L314-324; `hq.css` L151) | ~180-250 |
| 14 | **Search plus "A to Z"** (L326-333) | ~48 |

That adds up to about **1,200-1,500 px of content in a 692 px viewport**:
- The first screen shows blocks 1-5 and the top of the in-tray (Branch, Rank and Partners take about 410 px, 59% of the
  panel).
- The **Departments tiles start around 700-900 px down, below the fold.**
- Seven of HQ's 15 department and room destinations (the minis) sit at the very bottom.
- The Silent Partners department appears **twice** on the same screen, as card 5 and as tile 9, and Buyout a third time
  as a mini (L87-90).

### Company room (drill-in, reached from HQ or the HUD): 11 stacked blocks

In order (`CompanyScreen.tsx` L59-86):

1. 56 px title bar.
2. **CareerSheet**: the rank ladder, the next rank's gains, 5 attributes with ×1/×10/Max, "Upgrade toward promotion" and
   Promote (`hq/CareerSheet.tsx` L45-63). Estimated at over 600 px.
3. Handbook row.
4. Up to **7 department rows**: Board Meeting, Branch Offices, Competitor Analysis, Strategy Board, Case Files, Buyout,
   Directors (L64-75).
5. Locked chip.
6. Nemesis wall.
7. Scene banner.
8. Staff cameo.

**Every department row is below the first screen.**

---

## 7. What the preview build adds (`VITE_PREVIEW=1`)

Every switch is on (`features.ts` L11-29). You can also force a single switch with `?features=` (L8, L36-42).

| Feature | Entrances | Kind | Refs |
|---|---|---|---|
| "New in preview" hub (fab "New · N") | a floating pill under the HUD (hidden in raids, on the statement and during the walkthrough) → list → entry | F (z 950), with its own "‹ New in preview" back | `preview/PreviewHub.tsx` L16-45; `V04App.tsx` L582 |
| Endless Dungeon | Town place "Endless Dungeon" (Main Street, 4th) and Directory row (2: it opens inside the Town as `.tw-feature`); Dungeons → name → portfolio's Endless card (3, F z 40, "‹ Dungeons"); HQ Divisions hand-off card (when divisions were unlocked); preview hub (2) | F / in-Town overlay | `buildings.ts` L150; `extras.ts` L40-41; `HomeScreen.tsx` L180; `HqDesk.tsx` L58-64, L282; `endless/EndlessScreen.tsx` L93-99 |
| Live events (Events hub) | Town place "Events" (only while an event runs) and Directory row → `openEvents` (F z 900, "‹ Town"); Menu What-next `event:` rows ("‹ Menu"); the Memo's "Today's Job" sub line; the raid strip; preview hub "Live events" ("‹ Preview") | F | `buildings.ts` L161; `extras.ts` L32-35; `HelpMenu.tsx` L104; `liveEvents/EventsHub.tsx` L55-62; `liveEvents/previewEntry.tsx` L7-8 |
| Season pass | **preview hub only** ("Season pass"), 2 taps; no Town place or Directory row | F | `liveEvents/season/previewEntry.tsx` L9-14 |
| Bestiary | Town place "Bestiary" (Uptown) and Directory row (2, in-Town overlay); **replaces the Case Files row** in the Company room (`CaseFiles.tsx` L127; `BestiaryButton.tsx` L14); preview hub | in-Town overlay / S | `buildings.ts` L188; `extras.ts` L36-39 |
| Store | Town place "Store" (Industrial) and Directory row (2); Gear › Treasury tab → Store entry row (HQ → mini Treasury → Store = 3; "‹ Treasury"); preview hub | in-Town overlay / I in D | `buildings.ts` L182; `extras.ts` L42-43; `GearScreen.tsx` L575-576; `store/StoreScreen.tsx` L38 |
| Story beat after a first clear | automatic ("Back to the dungeons") | A | `V04App.tsx` L591; `bestiary/dossier/StoryHost.tsx` L31 |
| Walkthrough (`intro`) | hides the bar tabs until taught, hides Town places except Dungeons and Tavern, shows only the Rank card on HQ, hides Gear, What-next and the goals strip | n/a | `engine/intro/progress.ts` L149-165; `HqDesk.tsx` L278-281; `GearScreen.tsx` L564-566; `HelpMenu.tsx` L96 |
| Economy v2 / caps / currency merge | "Ready for Dungeon N" on the Town Dungeons card and in the portfolio; the Forge's pill switches from bones to souls | I | `TownScreen.tsx` L234, L295; `HomeScreen.tsx` L172; `Hud.tsx` L48-49 |

Effect on the Town: up to **17 street stops** (12 live places, 4 preview places and the Events place while an event
runs, plus the lot), and up to 5 "More in the Town" rows. The deepest place is then 16 arrow taps from Dungeons. In
preview, "Where did it go?" claims Competitor Analysis, Nemesis, Overtime and Hostile Takeover moved to Endless
(`moved.ts` L38-41), but HQ and the Company room still list Competitor Analysis.

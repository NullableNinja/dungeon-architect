# 69 — Redesign v2: every room, redesigned for clarity and speed

**Status:** design proposal, 2026-12-26 UTC. **Owner:** the Redesign v2 orchestrator (Claude), with five lane agents and
five workstream designers. **Approval:** Tommy. Nothing here is built into the game; every rule change is marked
**[Tommy]** and collected in §5.

**Open the gallery:** [`docs/proposals/redesign-v2/index.html`](proposals/redesign-v2/index.html) (opens from the file
system, no build). Every room has a state switcher (fresh / 3 h / 20 h …, real numbers from `tests/fixtures/saves`), a
before/after toggle against live v0.30.0 screenshots, annotations (what confused, what changed, taps, performance) and
live checks against [the language](proposals/redesign-v2/LANGUAGE.md). Evidence: [the audit](proposals/redesign-v2/AUDIT.md),
[rooms and owners](proposals/redesign-v2/ROOMS.md), the generated [review table](proposals/redesign-v2/review.md).

**Count:** **28 room prototypes** across the five lanes (Town as three directions A/B/C, Dungeons, raid, battle,
results; Crew, monster file, Tavern, Posts, Temp Agency; Gear, Forge, Treasury, In-tray, Wallet; Company HQ, Boardroom,
Branch Offices, Buyout, Remodel; Memo from the Board, Where did it go?, Menu, Settings, Handbook, the post-D1 guide),
plus **17 workstream screens** (Dungeon 1 intro 1, Endless Dungeon and PvP 6, live events 7, Bestiary and story 2,
Store 1) = **45 live prototypes, 313 states**. Seven more are kept as reference, superseded by the merge map
(Competitor Analysis, Special Projects, Board Meetings, Divisions, Case Files, Daily Briefing, Strategy Board as its
own room). Review at the gallery build: 0 live-check failures and 0 console errors; the only glossary hits left are monster
and Lord names, flavour lines, and the two screens that explain retired words (Wallet, Where did it go?).

## 1. The five biggest clarity changes

1. **One primary action and a "what next" card on every screen.** Today Dungeons shows five calls to action and Gear three
   tomato buttons (AUDIT F-03, F-11); v2 has exactly one tomato button in the thumb zone and a Next card that names the
   next verb, its object and its cost, ending in "All caught up. A good place to stop." (LANGUAGE C1, C2).
2. **You can play in two taps, and the game explains itself as you go.** The 274-word Incident Report before the first
   roll becomes a folder card on the board (start a raid: 3 taps + a scroll → 2), and Dungeon 1 becomes a 13-minute
   playable walkthrough where each feature unlocks and teaches itself in one line (intro, doc 74).
3. **One name per thing, one place per room.** "Forge · Facilities & Maintenance", desk/post/seat, shift/raid/quarterly,
   three entrances to most rooms and two HQ hubs become one glossary (LANGUAGE §2), one home per room, and the merge
   map's five currencies (Gold, Souls, Red Tape, Partners, Gems) with a "Where did it go?" sheet for returning players.
4. **Every number says what it is, in its dungeon's magnitude, on one ladder.** Labelled numbers (Crew showed 160
   unlabelled numbers at 20 h), per-dungeon magnitudes with a heavier suffix (4.2**M** vs 3.1**B**), one lock chip for
   grade/level/rank caps, a soft-wall line on upgrade buttons, "Ready for Dungeon N", visible Silent Partners and a
   per-dungeon income ladder (LANGUAGE §3, §3b).
5. **Results and recommendations you can trust.** The statement answers what happened, why and what next in that order
   (the loss fix and Get stronger now agree); Equip best never lowers power (+222,830 power over 40 changes at 20 h vs
   +2,487 today); merges are only recommended when they empty no post; Fill targets the posts that pay (20 h: 72 hires
   for 94.8K gold instead of 276 for 350.3K).

## 2. Performance wins (live v0.30.0 at 4× CPU → prototype phone DOM)

| Screen | Live | Prototype |
|---|---|---|
| Gear / Forge (20 h) | 1,587 nodes · long task ~100–195 ms | 481 (Gear) · 229 (Forge) |
| Remodel | 1,440 nodes · 490 ms | 365 |
| Crew with 306 monsters | 1,304 nodes · 298 ms | 554 (24-tile paging) |
| Posts drag board | 1,132 nodes · 112 ms | 186–250 |
| Dungeons tab (20 h) | 816 nodes · 365 ms | ~140 (one canvas) |
| Raid board | 836 nodes · 163 ms | ~170 |
| Monster file | 826 nodes · 195 ms | 241 |

These are static prototypes; the game reaches them only with the same techniques: window long lists (24 tiles per page),
render one dungeon's board, memoise the roster, patch changed tiles only, art at 2× display size (LANGUAGE §8).

## 3. Every room: what was confusing, what changed, taps, performance

Generated from each prototype's own annotations (first finding and first change per room; open the room for all of
them). "DOM" is live → prototype.

### Lane 1 · Core loop

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [The battle: fight panel, incidents, speed](proposals/redesign-v2/lane1/battle/index.html) | board | The fight shows team % bars (“Your crew 79%”, “The party 96%”) and one log line, but no HP under any unit and no names of who is hitting whom beyond that line (lane 1 au… | The stake line above the arena: “This fight decides: lose and Garran walks on to the Mid-boss” / “Room fight: never ends the raid”. | Read why a fight was lost: not shown → 0 (result card); Change speed: 1 (segment row) → 2 (chip → speed); Skip to the result: 1 → 1 | 545 → 90 |
| [Dungeons: board first, posting on the board](proposals/redesign-v2/lane1/dungeons/index.html) | hub | Up to four next steps at once: a coach mark, the NOW card, the Defend tab and toasts (“Orientation · Take it”, “Floor plans renovated · OK”) on the 20 h board (lane 1 au… | One Next card (C2), chosen in order: an empty boss room → idle monsters → “Defend raid 10 of 10 · Long odds”. Coach marks, the Projects teaser and toasts leave the board… | Post in an empty boss room (someone idle): 2 → 1 drag or 2 taps; Post in an empty boss room (nobody idle): 4 → 2; Post every idle monster: 1–2 → 1 | 816 → 140 (365 ms live) |
| [The raid: board, roll, fork, autopilot, events, build](proposals/redesign-v2/lane1/raid/index.html) | board | The first raid’s start button (“Open the doors”) is at y = 1,213 px, below the fold of a full-screen form; the one line that explains the game is mid-form (lane 1 audit … | Start = Defend → Roll. The Incident Report becomes a folder card on the board: who, why, and your three boss rooms against them; the first Roll is the start (C2, M4). | Start the first raid (from Town): 3 + scroll → 2; Start the next raid (from the statement): 3 + scroll → 2; Read the odds of the next boss room: 0 (unclear) → 0 (chip) · 1 for all three | 836 → 170 (163 ms live) |
| [The raid statement: what happened, why, what next](proposals/redesign-v2/lane1/results/index.html) | ceremony | Two tomato buttons stacked: “Next raid” and the bar’s “Defend” do the same job (AUDIT F-07; lane 1 C12). | C10 order on one page: Repelled / Escaped + takings (numbers first, with units), then one line of why with a number, then the one primary: Next raid · Raid 3 of 6 · Long… | Read why you lost (full picture): 2 (Details, Get stronger) → 0 (why + fix on the page); Buy the biggest fix: 1 → 1; Start the next raid: 3 + scroll → 2 (Next raid → Roll) | 179 → 150 |
| [Home · direction A: a quieter street](proposals/redesign-v2/lane1/town-a/index.html) | hub | Fresh: two next steps compete, the Tavern’s “Free hire” flag and the bar’s “Defend · Boss room empty”; nothing says which first (lane 1 audit C1; AUDIT F-01). | One Next card (C2): fresh “Hire your first monster · Tavern · free”; with takings waiting, the envelope; then “Post 11 idle”, with “+3 more” behind it (C9). | Collect takings: 1 (blocking sheet, 3 verbs) → 1 (envelope); Start a raid from Town: 3 + scroll → 2; Find the free hire (fresh): 1 → 1 (Next card) | 326 → 120 |
| [Home · direction B: the office tower](proposals/redesign-v2/lane1/town-b/index.html) | hub | Tommy: the Town “looks tacky” (LANGUAGE §6): cartoon sign-boards over art, saturated fields, many badges. | Floors are departments: every place in one list, one tap each, no scrolling street (C11). Management on top, work in the middle, the Tavern at the front door, the Dungeo… | Reach any department: 1 + walk the street → 1; Collect takings: 1 (blocking sheet) → 1; Start a raid: 3 + scroll → 2 | 326 → 140 |
| [Home · direction C: the ledger](proposals/redesign-v2/lane1/town-c/index.html) | hub | Tommy: the Town “looks tacky” (LANGUAGE §6). | Today’s page is the to-do list: takings, then each waiting thing as one line with one tap (C2, C11). When it is empty: “Nothing waiting. A good place to stop.” (Priya ru… | Reach any department: 1 + walk the street → 1; Collect takings: 1 (blocking sheet) → 1; Do the next waiting thing: 1–2 → 1 | 326 → 160 |

### Lane 2 · Crew

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [Crew](proposals/redesign-v2/lane2/crew/index.html) | list | The number under every tile had no label; elsewhere it was "PWR" or "Power" (AUDIT C1). | Power is labelled on every tile with one icon (C3); the tile shows Lv, name and power only (C12), with an "Idle" stamp instead of a D-number chip. | Find your strongest: 2 → 1; Post every idle monster (3 h): 3 → 2; Merge one triple: 4 → 3 | 1304 → 554 (298 ms live) |
| [Monster file](proposals/redesign-v2/lane2/monster-file/index.html) | detail | The file opened on a different tab each time: Gear on the 20 h save, Overview elsewhere (AUDIT F1). | Always opens on Overview (DESIGN L7), except a ✓-badged tile, which opens straight on Merge; one advice line from the save: "Strongest Tank in D13", "Worth doing: Zoglet… | Equip best (one monster): 4 → 4; Merge a ✓ triple (from Home): 4 → 3; Post an idle monster: 4 → 3 | 826 → 241 (195 ms live) |
| [Posts](proposals/redesign-v2/lane2/staffing/index.html) | board | Nine staffing verbs: Staff every desk, Fill this dungeon, Fill every empty desk, Rebalance to the frontier, Fill empty desks, Best team, Upgrade posts ×1/×10/Max, Post a… | Three verbs: Fill every paying post (primary), Fill all N posts, Edit posts by hand; temps are one ghost link to the Temp Agency (DESIGN L3). | Fill every post that needs it (from Home, 20 h): 3 → 3; Post 11 idle (3 h): 4 → 2; Move one monster by hand: 5 → 3 | 1132 → 250 (112 ms live) |
| [Tavern](proposals/redesign-v2/lane2/tavern/index.html) | list | Two doors to hiring (Town's Tavern sign, Crew's Hire) and a goal strip "Hire a monster" that opened neither; the back button changed with the door (AUDIT T1). | Candidates first, as Package B approved: art, name, type, role in two words, a rarity chip, one hire button with its price (C12, C3). | Hire one (from Home via Crew): 4 → 3; Hire one (Town Tavern sign): 3 → 2; Hire 10: 5 → 4 | 186 → 148 (100 ms live) |
| [Temp Agency](proposals/redesign-v2/lane2/temp-agency/index.html) | list | "Temp" (desk cover, 70%) and "Interim Supervisor" (25% idle pay) were both "temporary staff", in two different tabs of the Office sheet (AUDIT A1). | Temps are drawn in the posts they fill as dashed cut-outs (A11-8: a word as well as a style); the counts read "3 of 11 posts filled by crew" and temps are separate. | Call temps for boss rooms (Home is Town): 4 → 2; See what temps cost in total: 3 → 2; See when the supervisor is permanent: 3 → 2 | — → 184 |

### Lane 3 · Gear and money

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [Forge](proposals/redesign-v2/lane3/forge/index.html) | detail | F1: "Optimise and upgrade" spent two currencies: at 3 h it took 407 of 410 gold plus 384 bones for +75 levels, the gold in small type inside the button. (Moot once bones… | Detail grammar: title bar (back names where you came from: "‹ Town" or "‹ HQ"), a hero with the one number that matters (crew power) and the one-line why (C4). | Upgrade all worn gear: 5 → 4 (Town → Forge → Upgrade → Done); Upgrade one item: 6 (… → open the folded list → row) → 4 (Forge → One item → row); See what an upgrade buys: not shown → 0 (on the button) | 1587 → 229 (100 ms live) |
| [Gear](proposals/redesign-v2/lane3/gear/index.html) | list | G1: the first Inventory screen at 20 h shows no gear: plaque, two buttons, three tabs, a chip, a 7-control Clear-out Sale and 7 filters come first. | The grid is on the first screen under one stockroom meter (worn · spare · free, as words and a bar) (M7, C3). | Equip the best gear: 3 (Crew menu) / 5 (Gear) → 4 (Town → Gear → Equip best → Done); Equip one specific item (the Mythic bow): 5+, guess the monster → 3 (Gear → tile → Equip on Bramble); Find out why… | 616 → 481 (195 ms live) |
| [In-tray](proposals/redesign-v2/lane3/hq-desk/index.html) | sheet | H1: "Claim all · 2" with 3 rows; afterwards the Board Meeting envelope stays and nothing says why (it needs a choice). | One HQ hub: this prototype is only the In-tray and the away sheet, opened from Lane 4's Company HQ (its departments and search are Lane 4's). The room behind the sheet i… | Claim everything free: 3 (HQ → Claim all → Back to work) → 3 (HQ → In-tray → Claim all free); Know what Claim all claimed: not shown per source → 0 (the receipt lists it); Collect after time away: 1 … | 208 → 217 (98 ms live) |
| [Treasury](proposals/redesign-v2/lane3/treasury/index.html) | list | T1: at 20 h the Treasury opens on Hiring and Mythic Contracts (they hire monsters); the chests are below the fold. | Chests lead: Earned, free (a shelf; they never expire, ethics rule 1) → Supply Crate (×1 / ×10 / Max, the total on the button) → Gem chests (a bar and "17 of 40 gems · n… | Open a Supply Crate: 6 + a scroll → 3 (Town → Treasury → Open · back); Open a free chest (Memo from the Board): hidden in Claim all → 2 (HQ desk row → open); See how far the next gem chest is: not sh… | 191 → 138 (72 ms live) |
| [Wallet](proposals/redesign-v2/lane3/wallet/index.html) | sheet | W1: today's wallet lists 4 of 8 resources. Red Tape, Exit Interview vouchers, Travel Vouchers and Intel are missing, so "what is Intel for?" has no answer in the game ou… | Five currencies on Tommy's merge map (LANGUAGE §2b): Gold, Souls, Red Tape, Partners, Gems. Bones fold into gold (the Forge costs gold); Intel and the vouchers retire wi… | Find out what souls are for: 1–2 + scroll → 1; Find out what Red Tape or Partners do: 3–4 (Handbook) or not found → 1; See what one Partner is worth: not shown outside Buyout → 1 | 248 → 199 (67 ms live) |

### Lane 4 · The company

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [Boardroom](proposals/redesign-v2/lane4/boardroom/index.html) | list | “13 / 13 seated on the board” over 13 polaroids that each say “No chair yet”: joined and seated were the same word (lane 4 audit D1). In both golden saves no Director si… | Two counts, two words: “On the board 13 of 13” and “Dungeons with a Director 0 of 28” (C3, C6). | See what a Strategy node does: 3 per node → 3; Approve the next Strategy node: 3 → 4; Seat the best Director: 3 → 3 | 378 → 277 (212 ms live) |
| [Branch Offices](proposals/redesign-v2/lane4/branch-offices/index.html) | list | “Branch” was never tied to “dungeon”; “Takings, every branch 224.1K/h” did not say the gold waits, banked up to 12 h (lane 4 audit B1). | Subtitle and summary say what this is: “Supervisors earn gold in your cleared dungeons” and “224K/h gold from 9 supervisors · banks up to 12 h away” (C3, C4). | Level all branches: 3 → 3; Change the payback window: 3 → 3; Find dungeons with no supervisor: 3 + scroll 4 screens → 3 | 398 → 431 (227 ms live) |
| [Company HQ](proposals/redesign-v2/lane4/hq/index.html) | hub | Two hubs for one company: HQ’s 9 tiles, then the Company room listing the same 8 departments again; drawers opened over Company, so Back landed in the wrong place (lane … | One hub (LANGUAGE §5, C6). The Company room is gone: Career and promotion are a sheet on HQ; each department tile opens its own room, and its Back returns to HQ. | Open Career and upgrade 1 attribute: 3 → 3; Upgrade toward promotion (bulk): 3 + mode → 3; See what the next rank gives: 2 + scroll → 2 | 208 → 252 (111 ms live) |
| [Remodel](proposals/redesign-v2/lane4/remodel/index.html) | board | “16 of 16 permits left · 7 synergies”: what a permit is (free building allowance, then gold) and what a synergy is were never said where they are counted (lane 4 audit R… | With a piece in hand, every place answers: a green ring with “Free”, “2 permits” or “+Chain Reaction”; a dark tile with its reason (“3 traps in a row”, “Last 2 shrines”)… | Place a trap in Remodel: 6 → 5; Find out why a place is refused: — (screen reader only) → 1; See what a synergy does: 2 → 1 | 1440 → 365 (490 ms live) |
| [Buyout](proposals/redesign-v2/lane4/silent-partners/index.html) | detail | What a share is was never stated: “+52 shares · +104% on everything” left the player to divide (lane 4 audit S1). | The rule first: a note card under the offer, “1 partner = +2% gold, XP and monster stats, for good” (C3, C4). | Decide whether to sell: 3 + 2 screens of reading → 2 + 0 scroll; Sell: 4 → 4; See what restarts: 2 + scroll → 3 | 273 → 203 (177 ms live) |

### Lane 5 · Help and the Memo

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [Handbook](proposals/redesign-v2/lane5/handbook/index.html) | list | HB-1: 35 numbered sections ("§20 Item Audits and Mastery") in all-caps hand lettering: section numbers, not questions; hand lettering carries whole titles (doc 51 T4). | Chapters are groups of the player's questions; each row shows the first words of the answer (C4, C12). | Find "what a directive does": 4 + scroll + read → 3; Find where Overtime went: — (gone) → 2; From a "?" sheet to the full rule: 2 → 1 | 420 → 330 |
| [Memo from the Board](proposals/redesign-v2/lane5/memo/index.html) | list | F-14 / own walk: three HQ tiles (Daily Briefing "3/3 claimed today", Board Meeting "1 envelope", Case Files "0/9 pages closed") for one daily habit; each opens its own s… | One room, one list: Today (three goals), The Board (envelope or the directive in force), Pages (ready to claim). Ordered by what you can do now (C11). | Claim today's goals (from Town): 3 (HQ, Briefing, auto-filed) → 2; Open the envelope and adopt: 4 → 4; Claim a finished page: 3 + scroll past 8 rows → 2 | 330 → 300 (137 ms live) |
| [Menu](proposals/redesign-v2/lane5/menu/index.html) | sheet | MN-1: the Menu is three links with long sublines; nothing there helps a stuck player ("What should I do next?" lives elsewhere) (C2). | One search for rooms and rules, at the top; results split into Rooms and Rules, each a row with where it lives (C6, C11). | Change text size: 3 → 2; Open the Handbook: 2 → 2; Find a rule ("what is a directive"): 4+ (no search) → 3 | 230 → 250 |
| [Where did it go?](proposals/redesign-v2/lane5/moved/index.html) | sheet | No live screen: the merge map is new. The risk is a returning 20 h player who looks for Overtime, the Daily Briefing or bones and finds nothing (C13). | One sheet, three groups (Play, Company, Money), each row "old (crossed out) → new home · one line", one tap to go (C6, C13). | Find where Overtime went: — (gone) → 1; Reopen this sheet later: — → 3 | — → 200 |
| [Settings](proposals/redesign-v2/lane5/settings/index.html) | list | ST-1: a long scroll of browser-style checkboxes, radios and paragraphs; Text and Text size are two separate groups (C7). | Six groups (Sound and feel, Reading, Motion, Board, Your company, This device), each control a 56 px row with a one-line why (C4, C7). | Change text size (from Home): 3 → 2 (Menu) / 3 (here); Turn on reduced motion: 4 → 2 (Menu) / 3 (here); Copy the save code: 3 → 3 | 260 → 230 |

### Dungeon 1 intro

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [Dungeon 1 walkthrough](proposals/redesign-v2/intro/index.html) | board | A1: the staged "teaching win" of raid 1 was lost in the audit walk (escaped at 32%) and stamped WRITTEN OFF. | One new thing per beat, taught by doing (doc 74 R1, R2); one coach line at a time, ≤ 44 characters (R3, R4, C7, C9). | Start the first raid: 2 → 1; First roll: 3 → 2; First hire (from results): 4 → 2 | 747 → — (132 ms live) |

### Endless Dungeon and PvP

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [The Endless Dungeon (home)](proposals/redesign-v2/endless/index.html) | hub | Today the same ideas live in four places: Special Projects (Overtime, Hostile Takeover) in HQ › Company from the D6 clear, the Nemesis inside raid 3 of new dungeons, Com… | One home for all of it, opened at the D3 clear from one card on the Dungeons tab (Lane 1 owns the card; see the entrance room for its words). | Start Overtime (today: HQ › Company › Special Projects › Overtime › Clock in): 5 → 2; Change the board: — → 2; Start a PvP raid: — → 3 | — → — |
| [The Endless Dungeon · boards and layouts](proposals/redesign-v2/endless/boards/index.html) | list | Today a dungeon's board is chosen for you by biome and depth (`DEPTH_SHAPES`); the player never sees the shapes as a choice. | 50 boards = 12 HQ biomes × their 3 campaign shapes (36) + Basement 4 + Postal 3 and Kitchen 3 (the divisions become boards, merge map) + 4 spokes showcases; the 10 non-c… | Change board and layout: — → 4 | — → — |
| [The Endless Dungeon · build](proposals/redesign-v2/endless/builder/index.html) | board | Nothing stops the same monster defending two places today, because there is only one place each monster can be posted; a second showcase dungeon needs a rule, and the ru… | Floor plan = Remodel: tap a tile, pick from the palette (6 traps and the rooms), permits and fire code enforced live (C8, C15). | Post a monster (from a main post): — → 2; Change a tile: 3 (Remodel) → 2 | — → — |
| [The Endless Dungeon · its card on the Dungeons tab (for Lane 1)](proposals/redesign-v2/endless/entrance/index.html) | hub | Special Projects hides two endless-ish modes (Overtime and Hostile Takeover) with two ticket kinds behind an HQ department, and opens only at the D6 clear. | One card on the Dungeons tab replaces the Special Projects department (C6, C11). | Start Overtime (today: HQ › Company › Special Projects › Overtime › Clock in): 5 → 1; Change the board: — → 2 | — → — |
| [The Endless Dungeon · Overtime (the farm)](proposals/redesign-v2/endless/overtime/index.html) | board | Today's Overtime fights the boss rooms only (rooms: false, parties arrive at 50% HP), so a custom board would not matter. | Floors walk your board, so traps and rooms count; stamina carries over (Overtime's rule). | Start a run: 5 → 2; Clock out: 1 → 1 | — → — |
| [The Endless Dungeon · PvP (async)](proposals/redesign-v2/endless/pvp/index.html) | hub | The game has no PvP and no server; Competitor Analysis's rivals (folded in here by the merge map) are generated, never real players. | Attack = a raid on their board with a hero party; you make the forks and card picks (the heroes' side, decided by personality today). | Start a PvP raid: — → 3 | — → — |

### Live events

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [The Swag Binder: the season album](proposals/redesign-v2/events/binder/index.html) | list | No collection spans the main game's weeks; the Competitor Analysis Agent Album lived inside a side mode and retires with it (LANGUAGE §2b). | One album per season inside the Binder: 4 pages × 9 stickers in the season's theme, a featured page each week at ×2 odds, page prizes of 30 gems + a Supply Crate (doc 73… | Open a Swag Bag: — → 2; Swap a duplicate: — → 3 | — → — |
| [Raid board during an event](proposals/redesign-v2/events/board/index.html) | board | Bullseye and So close are cosmetic today (ui/juice/hope.ts: "nothing here reads or changes the seeded die"), so a roll's only stakes are the raid. Tommy: "add the X fact… | Event stickers (Confidential bins this week) on round(N/8) tiles of the frontier board, re-stuck every raid; landing pays 10 BP. The far corner is the Jackpot: 40 BP + 1… | Roll: 1 → 1; Roll with ×2: — → 3; Turn Auto on: 2 → 1 | 747 → — |
| [The Party Floor (festival board)](proposals/redesign-v2/events/festival/index.html) | board | Nothing in the live game lives outside the raid board except Competitor Analysis; events had no screen of their own. | A festival board outside the main board, visited with the same Raffle Tickets; the raid board still earns the tickets (stickers, Jackpot stubs, the track). | Play the festival: — → 2 | — → — |
| [Event hub](proposals/redesign-v2/events/hub/index.html) | hub | Five recurring systems on four clocks: Daily Briefing (local day), Market Research dailies (UTC day), Special Projects tickets (UTC day, cap 3), Board Meeting envelopes … | The merge map (LANGUAGE §2b) puts the dailies in the Memo from the Board and Special Projects in the Endless Dungeon; this hub is only what rotates. | See the event job: — → 1; Open the mini-game: — → 2; See event progress: — → 1 | — → — |
| [Scratch-off Expense Reports](proposals/redesign-v2/events/scratch/index.html) | board | Special Projects' Takeover and Overtime are separate modes with their own tickets (UTC day, cap 3) that open only at the D6 clear: a player cannot tell which ticket is f… | Raffle Tickets are the ONE mini-game ticket: they play whatever the current headline's mini-game is, and carry over between weeks. | Play the mini-game: — → 2 | — → — |
| [The Shredder (peg-drop)](proposals/redesign-v2/events/shredder/index.html) | board | Petty Cash envelopes and the Site Visit Vending Machine are the only prize mini-games; their sound hook (results/sfx.ts) is a no-op stub and PC1/PC2 art are stand-ins (d… | A peg-drop with the shared prize table (62 / 28 / 8.5 / 1.5%, no blanks), so every mini-game has the same, printed odds (Priya: keep pity visible). | Play the mini-game: — → 2 | — → — |
| [Milestone track](proposals/redesign-v2/events/track/index.html) | list | No weekly goal exists today; progress lives in five separate trays (AUDIT F-02). | One 30-step track, costs rising 200 → 600 BP (12,000 BP). The simulator: a 3 × 20 min player finishes on day 5; a continuous player on day 1 and then opens small Overtim… | Claim a step: — → 1; Claim all: — → 1 | — → — |

### Bestiary and story

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [Bestiary](proposals/redesign-v2/bestiary/bestiary/index.html) | list | Today the only collection is Case Files: hero mugshots by class. Monsters, Lords and dungeons have no entry anywhere, and their written lines (hire lines, Lord bios) are… | One Bestiary room, five wings (Crew Files, Grade Ledger, Visitors, The Board, Site Reports); Case Files becomes the Visitors wing with every earned card and claim kept (… | Read a monster's dossier: — → 3; Claim a page reward: 3 → 2; See what opens the next layer: — → 3 | — → 380 |
| [Story beat at a first clear](proposals/redesign-v2/bestiary/story-beat/index.html) | sheet | Today a clear ends on the takings and a Lord join line; nothing says why the next dungeon matters (AUDIT F-07 asks results to answer "what next"). | One memo after the first clear only (replays and cycle-two clears get a one-line Board minute). | Reach the next dungeon after a clear: 2 → 2; Skip the story: — → 1 | — → 120 |

### Store (gems and ads)

| Room | Type | What was confusing | What changed | Taps before → after | DOM before → after |
|---|---|---|---|---|---|
| [Store (in the Treasury)](proposals/redesign-v2/shop/index.html) | list | Today (v0.30.0) gems come from daily objectives, milestones and supervisor gem dust, and buy random chests and recruit contracts. The 3 h golden save holds 0 gems and th… | One home for buying: the Store, inside the Treasury (C5 already pairs gems with it; lane 3’s Treasury room holds the entry row, back goes there). No "+" on the HUD stub … | Buy a pack: 0 → 3; Double away takings with an ad: 0 → 2; See where gems come from: 0 → 1 | — → — |

## 4. Build plan

**Order** (each step ships alone and is playable; sizes S ≈ ½ day, M ≈ 1–2 days, L ≈ 3–5 days of integration):

| # | Step | Size | Rooms | Shared components it lands |
|---|---|---|---|---|
| 1 | **The language in code**: tokens unchanged; add the v2 shell (one title, dock, Next card, notice, lock chip, soft-wall line, Ready card, number formatter `num()` with K…Dc suffixes) and the glossary copy pass (no gameplay change) | M | all | `Next`, `Dock`, `LockChip`, `SoftWall`, `ReadyCard`, `num()`, room head, title bar |
| 2 | **Core loop**: raid HUD (two lines, chips with pop-overs), first-raid card, battle stake line + HP, results as ceremony → summary (C10), Dungeons board with on-board posting and one Next card | L | lane 1 raid, battle, results, dungeons | ceremony, choice card, mode chip + pop-over |
| 3 | **Collections**: shared tile (art, Lv, one status, power line) and compact detail hero; Crew paging, monster file, Gear grid, item file, Equip best receipt | L | lane 2 crew, monster file; lane 3 gear | `Tile`, `HeroRow`, receipt sheet, Select/bulk dock |
| 4 | **Money**: five-currency wallet, Forge in gold with Item Audit, Treasury shelf + store entry, In-tray sheet, away sheet with one Collect | M | lane 3 forge, treasury, hq-desk, wallet | wallet sheet, `Prestige` |
| 5 | **Company**: one HQ hub (four tiles, rank card with lock, prestige), Boardroom with Strategy, Branch Offices ladder, Buyout decision block, Remodel yes/no places | L | lane 4 | `Ladder`, decision block |
| 6 | **Help**: Menu as help hub with "What should I do next?", Settings regrouped, question-first Handbook, Memo from the Board, Where did it go? | M | lane 5 | helper ordering (shared with Next card) |
| 7 | **Home**: the Town direction Tommy picks (A street, B office tower, C ledger) | M | lane 1 town-a/b/c | — |
| 8 | **Dungeon 1 intro** | L | intro | coach mark, hidden tabs (`K.bar hide`) |
| 9 | **Endless Dungeon** (single-player first; PvP needs a server decision) | L+ | endless | builder = Remodel |
| 10 | **Live events, Store, Bestiary** | L each | events, shop, bestiary | ceremony, album page |

**Shared components** (built once in step 1–3, used by many rooms): the Next card (every hub, the Menu helper, the
guide), the dock primary (every room), the lock chip / soft wall / Ready card (Crew, Gear, Forge, HQ, Dungeons,
Endless), the tile and compact hero (Crew, Gear, Boardroom, Bestiary, Endless crew), the receipt sheet (Equip best,
Claim all, Fill), the ceremony (results, chests, promotion, hire reveal, Memo claim, event finale, page complete), the
mode chip + pop-over (Autopilot, Speed, Multiplier, Sort, Showing).

**Risks.**
- **Economy numbers are drafts.** Caps, grade rungs, soft-wall threshold, prestige threshold and Endless pay all wait
  for the economy designer's table (doc 70); the prototypes share one draft rung set (LANGUAGE §3b) so swapping is one
  table.
- **The merge map touches saves.** Retiring Intel, vouchers, Divisions, Overtime-as-project and Case Files needs a save
  migration that keeps everything earned ("Where did it go?" promises it).
- **Static prototypes understate render cost.** The DOM wins only hold with paging and per-tile patching (§2).
- **PvP needs a backend** (doc 71: Supabase, ~$25/month) and moderation; the Endless Dungeon can ship single-player.
- **Monetization** needs the native-store plan (doc 73) before any gem price ships.
- **Town direction** is undecided; step 7 waits for Tommy.

**Live-build bugs found along the way** (for the integrator, not part of the redesign): Settings names an internal tool
("…the latest release Claude announces", V04App.tsx:564); the Field Report prints the raw id "chimera_liaison"; an
opened, unanswered Board letter shows "0 envelopes" and leaves the in-tray; partnersView hard-codes "Directors N of 6"
(13 exist; fixed on the lead's branch); the disabled dock says "Every desk is staffed" twice; the auto-merge sheet
prints "24 → 1212 leave"; a just-seated interim supervisor shows "Collect 0 · 0". AUDIT F-18 (sideways shift) and A10
did not reproduce.

## 5. Decisions for Tommy (rule changes)

Nothing below is applied to the game. The orchestrator's own:

| # | Today | Proposal |
|---|---|---|
| O-1 | Doc 51 C8: a disabled control always says why and when | During the Dungeon 1 intro only, locked features are hidden instead of greyed (doc 74 R8) |
| O-2 | The merge map says Red Tape pays "re-rolls" | Keep the live rule: Red Tape nudges a roll by ±1 and also pays the event Multiplier ×2/×5 |
| O-3 | The Notice Board / Daily Briefing go to the Memo (approved merge map) | Events designer: Events replaces them as its own place; until you decide, Events is a separate Town place and Today's Job is delivered in the Memo |
| O-4 | Exit Interview voucher | Retire it with the vouchers (lane 3 had proposed renaming it a free-hire pass) |
| O-5 | Home is the Town street | Pick one of three directions: A quieter street, B office tower, C ledger (gallery, top) |
| O-6 | Mini-boss room is called "Supervisor on Duty" | Call it the Duty Office (it clashes with the Supervisor role) |
| O-7 | Today's economy (×1.42 raids / ×1.3 branches per dungeon; Silent Partners +2%) | The economy designer's magnitude ladder (doc 70, LANGUAGE §3b): D1 150 → D2 15K → D3 1.5M → D4 1.5B … ×1,000 a dungeon to D13; level cap 15 per dungeon; grades unlock every other dungeon (rare D5, legendary D9, absurd gear D13); rank cap 1 + ⌈n/2⌉; Silent Partners +3% each, offer ⌊(D−3)^2.2⌋, sell when a sale doubles the bonus |

From the lanes and workstreams (each row links to its room in §3):

| Room | Today | Proposal |
|---|---|---|
| Bestiary | Case Files is a hero album in HQ, merging into Memo from the Board (merge map). | Case Files' album moves into the Bestiary as the Visitors wing, every card and claim kept; the Memo keeps only the inbox. |
| Bestiary | Gems are earned from first clears, champions, promotions, the daily briefing and Case Files pages. | Bestiary pages pay 610 more gems over one 13-dungeon cycle (draft, with the economy designer and monetization planner). |
| Bestiary | No story in the game beyond Lord join lines. | A 3-5 line memo at each first clear (the story spine, doc 75 §6), skippable, rereadable from the Lord's biography. |
| Story beat at a first clear | No story beyond Lord join lines. | The 13-beat spine in docs/75 §6 (the absent Chairman, clause 401, the Landlord hook for cycle two). |
| The Endless Dungeon (home) | Special Projects (Overtime + Hostile Takeover) open at the D6 clear; the Nemesis is raid 3 of new dungeons from D4. | The Endless Dungeon opens at the D3 clear; Overtime walks your board and pays gold; the raider comes every 10th floor and the Nemesis every 25th; PvP opens at the D6 clear (doc 71). |
| The Endless Dungeon · boards and layouts | Boards are generated per dungeon; the player only arranges tiles (Remodel). | In the Endless Dungeon the player picks one of 50 boards and 10 layouts; boards unlock by clearing that biome. |
| The Endless Dungeon · build | A monster is posted in one main dungeon, or idle. | The Endless Dungeon is a third kind of place. Moving in is instant; moving out takes an 8 h notice (it still defends, works nowhere else). Gear moves with it; company upgrades are shared; no temps. |
| The Endless Dungeon · build | Notice length is open. | 8 h (recommended), none, or until the daily reset. |
| The Endless Dungeon · its card on the Dungeons tab (for Lane 1) | Special Projects (Overtime + Hostile Takeover) open at the D6 clear in HQ › Company. | Retire the department; the Endless Dungeon opens at the D3 clear in the Dungeons tab and absorbs both modes (doc 71 §5). |
| The Endless Dungeon · Overtime (the farm) | Overtime: boss rooms only, souls + bones, 3 tickets at +1 a day; Hostile Takeover separate with its own tickets. | Overtime walks the Endless board, pays gold + souls + crates at your deepest clear's size, 3 tickets at +1 every 8 h; Takeover's raider is every 10th floor. |
| The Endless Dungeon · Overtime (the farm) | No guard ties Overtime pay to the frontier. | Pay sits one dungeon below the frontier (tier = deepest clear) and Endless gold per minute stays ≤ 60% of frontier raids (doc 71 §2.6). |
| The Endless Dungeon · PvP (async) | No PvP; no server; saves only in the browser. | Phase 2 adds anonymous accounts, snapshot upload, matchmaking and server re-simulation on a hosted backend (Supabase recommended, about $25/month). |
| The Endless Dungeon · PvP (async) | Attack power is open. | A party built at the band's level each raid; the defense uses full power. Opponents are matched by defense power ±25%, so gem time skips mean harder opponents (doc 73 T1). |
| The Endless Dungeon · PvP (async) | Rewards are open. | Cosmetic season prizes plus small capped gold; nothing stolen on defense. |
| The Swag Binder: the season album | No season album exists. | A 36-sticker album per 7-week season, finished in week 6 by a daily player; unfinished pages return with the season. |
| Raid board during an event | Rolls have no event value; Bullseye / So close pay nothing. | During events, stickers + Jackpot + Rush and re-rolls (Red Tape) + Pending Tray + streak, on the frontier board only. |
| Raid board during an event | Hand and Auto rolls pay the same. | Keep them equal (simulator: Auto reaches the best threshold). Option: +10% BP on hand rolls. |
| Event hub | The approved merge map puts the Daily Briefing and its daily jobs in the Memo from the Board (lane 5); the Notice Board building is the Mem… | Events is its own place: a Town building, plus an entry on the Memo and the Next card while an event runs. (The earlier proposal to replace the Notice Board and the Briefing with Events is withdrawn … |
| Event hub | No weekly events or seasons. | Weekly headline + 1–2 flashes, inside 7-week seasons with a theme, a season album and a finale (doc 72 §8). |
| Event hub | The active-play streak: +1% gold per 6 min, resets after 30 min idle. | Remove it; fold its +5% into base raid gold; the roll-level Productivity streak replaces the feeling. |
| Milestone track | No weekly track exists. | 30 steps, finished by a daily 3 × 20 min player around day 5, overflow envelopes after. |
| Dungeon 1 walkthrough | Raid 1 alarms at 4/8/12 with three boss rooms; later D1 raids 24 turns (8/16/24). | Every Dungeon 1 raid is 12 turns with one alarm and one boss room; mini and mid rooms open in Dungeon 2. |
| Dungeon 1 walkthrough | A loss lets the heroes take gold and a treasure. | In Dungeon 1 a loss steals nothing and pays 50 gold; raid 2 is tuned so most players lose it narrowly, odds shown first. |
| Dungeon 1 walkthrough | The Acting supervisor (engine: interim) clocks in after the first won raid. | The Acting supervisor clocks in at the clear (b9). |
| Dungeon 1 walkthrough | Features show as locked "Opens after …" rows and buildings from the first boot. | Absent in Dungeon 1; each opens later with one self-teaching moment. |
| The raid: board, roll, fork, autopilot, events, build | Autopilot modes are named Off, Auto-roll, Auto-path, Auto-continue; LANGUAGE §2 bans “auto-path”. | Rename Auto-path to Auto-pick (it picks forks and memos), and say the stop rule on Auto-continue (“Stops after 2 escapes in a row, and at every dungeon clear”), which the engine already does. |
| The raid statement: what happened, why, what next | A raid the party escapes steals gold and one treasure, in every dungeon. | The D1 intro designer’s proposal, shown in Intro B3: nothing is stolen in Dungeon 1 losses. |
| Crew | Staff every desk posts the idle, then hires for every empty desk in every dungeon (20 h: 276 hires, 350.3K gold). | The dock and the Posts sheet's primary fill the frontier plus 6 crew per cleared dungeon (the supervisor bonus cap); "Fill all" stays one tap away (P-L2-1). 20 h: 72 hires, 94.8K gold. |
| Crew | Any three of a kind shows "a Merger is ready" and counts in Review mergers. | Recommend (badge, count) only Mergers that empty no post, or when crew outnumbers posts (P-L2-2). Every Merger is still allowed. |
| Monster file | A three of a kind is flagged "a Merger is ready" whatever it costs. | The file recommends a merge (primary button, ✓ on the tab) only when it empties no post; otherwise it says "Hold" with the reason and keeps Merge as a secondary button (P-L2-2). |
| Posts | Staff every desk targets every empty desk in every dungeon. | The primary targets the frontier plus 6 crew per cleared dungeon (P-L2-1); "Fill all" stays a row below. |
| Tavern | The Tavern's Max hires for every open desk the break room can't fill (20 h: 276 hires, 350.3K gold). | Max hires for the paying posts: the frontier plus 6 crew per cleared dungeon (P-L2-1); "every post" stays one link away. |
| Forge | The Forge's Max ("Optimise") also equips better spares before upgrading. | The Forge only upgrades; equipping is Gear's Equip best (which never lowers power, see Gear). The Forge shows a notice when Equip best is worth more. |
| Gear | Auto-equip ranks gear by its own score (itemScore: crit damage and gold find weigh in), which the power number shown everywhere ignores. On… | Equip best never lowers a monster's power, and ranks by the power the game shows. Measured with the engine on the same saves: 20 h +222,830 power over 40 changes (+54%), 3 h +1,002 over 25. Or keep t… |
| Gear | At 200 items, a new drop silently sells the cheapest unworn common or uncommon (actions.ts grantItem). | Show it, always: the notice names the next item it would sell, and every reward says "1 sold to make room". Optionally hold up to 20 overflow items in a Loading dock instead of selling. |
| In-tray | Claiming a Case Files page (Memo from the Board in v2) opens its chest at once (claimPageReward → openChest). | The chest lands on the Treasury shelf and opens in its own ceremony (see the Treasury prototype). |
| Treasury | Hiring and Mythic Contracts sit at the top of the Treasury once open. | Move them to the Tavern (they hire monsters); the Treasury keeps a link row. |
| Treasury | Free chests from Case Files open the moment they are claimed (claimPageReward opens the chest). | Claiming puts the chest on the Treasury shelf (or opens it in its own ceremony from the HQ desk); it never opens silently inside Claim all. |
| Branch Offices | Package C rules batch 1 is OFF (EMPIRE_RULES.branches = false): supervisors follow today’s maths, bank up to 8/12 h, need staff. | The “Batch 1” state shows its screen: four grades (Supervisor → Regional Manager), Promote ×2 at levels 25 / 100 / 200, takings without staff, and a 30-min in-tray. The numbers in that state are toda… |
| Company HQ | Promotion needs every attribute at the rank cap (10 levels each, 50 in all) and the review’s raid wins; ranks go to 12 with no dungeon gate. | LANGUAGE §3b L1 shows a rank cap that rises at a dungeon (“Rank cap 7 · rises at Dungeon 13”). The chip is drawn with draft numbers (cap = your rank, rises at the frontier). |
| Memo from the Board | Case Files (8 class pages + Special Cases; 30 gems and a chest per page) lives in HQ as its own room. | The Bestiary designer proposes moving the album into the Bestiary's Visitors wing, all claimed progress kept. The Memo keeps a "pages to claim" row that links there. |
| Memo from the Board | Market Research briefs paid Intel inside Competitor Analysis. | With Intel retired, the Memo keeps no Market Research section until the economy designer gives briefs a reward; the weekly report could return as a fourth goal. |
| Store (in the Treasury) | Doc 51 ethics: "no currency can be bought". | Gems only are sold (your 2026-12-26 decision); every other doc 51 rule stays. |
| Store (in the Treasury) | Gems buy Rare and Legendary Chests and Hiring and Mythic Contracts (random rewards, and power). | Price those in earned currencies; gems never buy a random reward. |
| Store (in the Treasury) | LANGUAGE §5: "no + that opens a store (there is no store)". | There is a store, in the Treasury; the HUD stays without a "+". |

## 6. Open at hand-back

- All requested fixes were re-merged: lane 1 Duty Office and the event raid state, the lane 5 onboarding script error,
  the Endless Overtime receipt in gold, the Bestiary copy.
- The intro still uses its own bottom bar; swapping in `K.bar({hide})` is a one-line change at build time.
- The economy table (doc 70) replaces every "draft numbers" figure; the shared draft rungs are in LANGUAGE §3b.
- Tommy's decisions in §5, starting with the home direction (O-5).

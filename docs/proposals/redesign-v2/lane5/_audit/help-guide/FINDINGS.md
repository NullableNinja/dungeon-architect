# Help and onboarding room: audit (before)

Build v0.30.0 · build 7e901f9 (vite preview, `localhost:4885`) · 390×844 touch, DSF 1 · 2026-12-26.
Saves: brand-new company (empty storage), `tests/fixtures/saves/3h.json`, `20h.json`. Read-only audit; nothing under `src/` changed.
Shots: `before/NN-*.jpg` (fresh play), `before/3h-*`, `before/20h-*`. Scripts: scratchpad `audit/agentB/` (`fresh9.mjs`, `fresh10.mjs`, `menu.mjs`, `perf.mjs`, `final.mjs`, `todo.mjs`).

The bot did what each tip asked, in order, and took the first or recommended option at every choice. It played 4 raids (about 13 minutes of wall time).

## First-10-minutes timeline

| Time | What appeared (shot) | Verdict |
|---|---|---|
| 0:00 | Town street. No welcome, tip or premise. Defend reads "Boss room empty". Red dots on Town and HQ; the Tavern tag says "Free hire" (01) | **Wrong: nothing tells the player what the game is or what to do first.** Three things call for attention at once (Defend, the HQ dot, Free hire) |
| 0:05 | Only after the player opens Dungeons: a Spotlight on the Mini-boss room. "Parties pass an empty boss room. Tap it and move a guard in with one tap." Skip / Done, with the paper finger (02) | The right control, but it only appears if the player finds Dungeons. It teaches moving a guard (robbing another post), not hiring |
| 0:08 | Boss-room sheet: "Move Virgil here (from D1 The Copy Room)" and "Save assignments" are both red primaries. "Nobody idle. Hire at the Tavern…" is in small grey type (03) | Confusing: two primary buttons. The real fix, hiring, is buried |
| 0:10 | After the move the Mid-boss room is empty instead. The Now strip says "Move a monster into the Mid-boss room". Defend still reads "Boss room empty" (04) | **A loop: the guide's own fix creates the next problem** |
| 0:15 | Defend opens the Incident Report. "Welcome aboard. You run this dungeon for the Infernal Board…" (05) | First statement of the premise, after 3–4 taps. It should come first |
| 0:16 | The report's bottom: Threat read shows UNSTAFFED / RISKY with three "Staff it" buttons that look disabled (dashed, grey). "Open the doors" is below the art and needs a scroll (06) | The main button is below the fold. The enabled "Staff it" buttons look disabled |
| 0:19 | Coach 1/4: "Tap Roll to move the visiting party. Your crew handles the fight." Finger on Roll (07) | Good timing. The idea that you roll for the enemy is never explained |
| 0:22 | Coach 2/4: "Pick a corridor. The party takes its remaining steps on that route." It shows about 1–2 s before the choices render (08), then covers the top of the fork bar, with the finger over option text (09) | Too early, then it overlaps the choices |
| 0:31 | First Card Shrine: a policy box, "Train the crew for this raid. Choose one card or skill… evolves at level 5 and resets at the end of the raid." The cards are below the fold (10) | Arrives at first use (good), but it is dense and the choices are off screen |
| 0:35 | Coach 3/4: "Your crew fights on its own. Downed heroes pay out." (11) | OK |
| 1:35 | Coach 4/4 over the statement, pointing at Next raid: "Repelled! An Interim Supervisor now earns while you're away." At the same time: the "3 level-ups" toast and a "Shift saved!" status (12) | Stacked (3 messages). It introduces "Interim Supervisor" with no explanation |
| 1:45 | Back on the board: memo popup "New department opened · Trap building · Empty corridors can hold traps now…" Show me / Got it (13) | A fair moment (after a win), but it lands on top of the unsolved empty-room problem |
| 2:15 | "First paycheck" sheet: "+1 gold. Mosswick Dampwell ran the branch while you raided. Payroll noticed." Collect (14) | A full sheet for 1 gold. It reads as a joke, not a reward |
| 2:40 | "Shift report" popup after 1 minute on shift. Its "For next shift" line repeats "Move a monster into the Mid-boss room" (15) | Not needed this early, and it repeats the bad advice |
| ~4:00 | Raid 2 "The Big Call: This fork decides the raid". Build Permit is labelled "a free upgrade ✗ Helps them" (16) | Contradictory copy ("free upgrade" for you, cross for them) |
| ~4:30 | Memo tile choices show their effects and tick/cross cues (17) | Good: the clearest guidance in the session |
| ~6:00 | Raid 2 is lost. First-loss callout: "The party passed your empty Mid-boss room. Post a guard so the next party has to fight. [Staff the Mid-boss room]". The level-up toast and the statement half cover it (18) | Right diagnosis, wrong remedy (move again), and partly hidden |
| ~6:10 | Memo "Room levels: Remodelling rooms pays off now…" (19) | Conflicts with Handbook §28: "Not to be confused with Remodel" |
| 6–13 min | Raids 3 and 4: no new guidance. Both lost. To do still ranks "Move a monster into the Mid-boss room" first and "Hire a monster (2 more free hires)" second (27, 28) | **After 4 raids: 1 win, 3 losses, still 3 monsters, a free hire never taken, rank 1 with the HQ "something to claim" dot never explained** |

Never shown in these 13 minutes: any first-visit explainer on Crew, HQ or Town; any pointer to the Handbook or "What should I do next?"; why to promote.

## States and screenshots

| State | Shots | Notes |
|---|---|---|
| Menu (pop-over, 3 items) | 3h-02, 20h-02 | Anchored top right. Each item has a line. Over the statement on both saves |
| Settings | 3h-03-settings-top/-bottom, 20h-03-*, 22 | One long sheet: toggles, Text, Text size, Board, Motion, Show all features, build stamp, Save code, This device, Your stats, Start a new company, Done |
| Large text | 22, 23 | On the Town it mostly changes the tab bar, where "Dungeons" wraps to "Dungeon / s" |
| Handbook contents | 3h-04-*, 20h-04-* | 48 rows, § numbers, ALL CAPS hand-lettered titles, no search. Locked rows are greyed with "Opens after…". The numbering skips §36–37 (hidden pages). "Replay orientation" is at the very bottom |
| Handbook page | 3h/20h-05-page-raids, -site_visits | A memo card: title, Section, Dept. Onboarding, body, Example. "‹ Contents" goes back |
| Tips & memos | 20h-06 (empty: "Nothing filed yet" at 20 h), 21 (fresh, 5 filed) | Each tour/memo has "Show me again". It works: it closes the Handbook and runs the Spotlight (20) |
| Everything, A to Z | 3h-07, 20h-07(-scroll) | An alphabetical list with "where" crumbs. Tapping one goes there |
| HQ "Find a department" | 3h-08*, 20h-08* | Searches HQ rows and A–Z names only, never the Handbook. "intel", "nemesis", "special projects" and "text size" all return "Nothing by that name. Try A to Z." |
| Explainer on entering Dungeons (golden saves) | 3h-09c, 20h-09c | "Appoint a supervisor · NEW POLICY · Got it · Read the Handbook page ›". Arrives hours late. The Office beside it says "Clear the dungeon to hire" |
| Office › Goals › To do | 3h-10b, 3h-11, 20h-10b, 20h-11 | "What should I do next?" is a dashed row at the bottom of Office › Goals |
| To do: first Go | 3h-12, 20h-12 | 3h: Go silently posted 11 monsters (the list closes, with no confirmation). 20h: "Seat a Director in the Chair" opens Office › Staff with no Spotlight ring, so the player must find "Seat" |
| Replay orientation | 24, 25, 26 | Tap gives no feedback (25). The coach only comes back at the next raid's Roll (26) |

## Confusions

1. **H: The game never says what to do first.** A fresh company lands on the Town with no premise and no tip (01). The first tip needs a tap on Dungeons (02), and the premise waits until the Incident Report (05).
2. **H: The guide loops on "move a guard" instead of "hire".** The Spotlight (02), the Now strip (04), the shift report (15), the first-loss callout (18) and the To do list (27) all say move. Moving empties another room. "Hire a monster (free)" ranks second. Result: 3 losses in 4 raids, with 2 free hires never taken.
3. **H: "What should I do next?" is buried.** It takes Dungeons › Office › Goals tab › dashed row: 4 taps, and no tip ever mentions it. Its Go sometimes runs the action without feedback (3h) or lands without the promised Spotlight (20h-12).
4. **H: The Handbook has no search and is one flat 48-row list.** Titles are all-caps script; the order is release history (§16–§50), not by topic. The HQ search does not search the Handbook.
5. **M: Stacked messages after the first raid.** Coach 4/4, the level-up toast and "Shift saved!" arrive together (12). Then a memo, the first paycheck and a shift report follow within about 60 s (13–15).
6. **M: The coach's fork step shows before the choices exist** (08), then covers the fork bar (09).
7. **M: The main buttons are off screen.** "Open the doors" (06) and the Card Shrine cards (10) need a scroll on a 844 px phone.
8. **M: Copy contradicts itself:**
   - §32 Divisions says they open "after your first Investor Buyout", but the locked row at 3h says "Opens after Dungeon 10". The page also says "tabs at the top of Home", while A–Z says "Dungeons › division tabs at the top".
   - "Home" means the Town (§39) in some copy and the Dungeons board in other copy: §19 "Director's Chair, on Home", §26 "Remodel chip on Home", the daily_briefing explainer "here on Home".
   - The Room-levels memo says "Remodelling rooms", while §28 says not to confuse room levels with Remodel.
   - The Big Call labels "Build Permit · a free upgrade" with "✗ Helps them".
9. **M: Unlock gating is inconsistent.** At 3h, §35 Competitor Analysis is open ("Opens after 3 wins in Dungeon 4" is printed inside it), while §44–47, its own sub-pages, are locked.
10. **M: Special Projects has no Handbook page.** §36 and §37 are hidden, and the numbering skips from §35 to §38. The only "when" is the board chip "D6 clear".
11. **M: The late explainer contradicts its screen.** "Appoint a supervisor… Hire its supervisor" fires on entering Dungeons at 3h/20h, while the Office beside it says "Clear the dungeon to hire" (3h-09c).
12. **M: Replay orientation gives no feedback.** It sits at the bottom of a 48-row list. After the tap the sheet closes with nothing shown until the next raid's Roll (25, 26).
13. **L: Large text breaks the tab bar** ("Dungeon / s", 23) and barely changes the Town.
14. **L: The first paycheck is a full sheet for +1 gold** (14).
15. **L: Internal copy shows to players.** The Settings build stamp tells players to compare with "the latest release" announced by the internal lead developer agent, which is named. "Show all features" (open every department, which spoils the rollout) is an unguarded checkbox in Settings.
16. **L: The 20h Tips & memos says "Nothing filed yet"** (20h-06). This is a golden-save artifact, but it shows the archive does not backfill.
17. **L: "Staff it" buttons look disabled** (dashed grey) on the Incident Report (06).

## Handbook question test (20h save unless noted; taps from Home with the Menu reachable)

| Question | Found? | Where | Taps |
|---|---|---|---|
| What is Competitor Analysis and why play it? | Partly | §35 "Competitor Analysis" says what it is. The "why" is only "adds crates and intel"; what Intel buys is in §44 | Menu, Handbook, about 2 swipes, §35 = 3 taps + 2 swipes (+3 more taps for §44) |
| What does Intel buy? | Yes (20h); locked at 3h | §44 "The Intelligence Division": 24 nodes, 4 branches (Field Ops +15% stats, Analysis, Logistics, Liaison). HQ search "intel": nothing | 3 taps + about 3 swipes |
| When do Special Projects open? | Not in the Handbook | No page by that name. §49/§50 say "A Special Project, from the Dungeons board" but not when. At 3h the locked §49 row says "Opens after Dungeon 6". The real answer is the Dungeons board chip "D6 clear: Special Projects open at the Dungeon 6 clear". HQ search: nothing | Board chip: 1 tap (Dungeons). Handbook: fails |
| What does a Board directive do? | Yes | §33 "Board Meetings": adopt one of 3 for the next 3 raids, upside + downside | 3 taps + about 2 swipes |
| Why is the Nemesis back? | Yes | §34 "Your Nemesis": returns at raid 3 of each new dungeon from D4 and counters what beat it | 3 taps + about 2 swipes |
| How do I change text size? | Not in the Handbook | The Menu line "Sound, vibration, motion, text size, save code" leads to Settings › Text size. A–Z lists "Settings (sound, vibration, motion, text)". HQ search "text size": nothing | 3 taps (Menu, Settings, Large) |
| What is a division? | Yes, but contradictory | §32 "Divisions" (see Confusion 8). Locked at 3h with a different unlock rule | 3 taps + about 2 swipes |
| What does Red Tape do? | Yes | §25 "Red Tape": tokens nudge a roll by ±1. HQ search "red tape" finds only the A–Z place "During a raid, after the die lands" | 3 taps + about 1–2 swipes |

## Tap counts (from Home = the Town tab)

| Task | Path | Taps |
|---|---|---|
| Change text size | Menu › Settings › Large (visible without a scroll) › Done | 3 (+1 to close) |
| Find a rule: Red Tape | Menu › Employee Handbook › swipe ×1–2 › §25 | 3 + 1–2 swipes |
| Find a rule: Nemesis | Menu › Employee Handbook › swipe ×2 › §34 | 3 + 2 swipes |
| Open "What should I do next?" and follow the first suggestion | Dungeons › Office › Goals › "What should I do next?" › Go | 5. At 20h, +1 "Seat" (no ring shown). The Now cell on the board is the shortcut: Dungeons › Now = 2 |
| Replay the orientation | Menu › Employee Handbook › swipe to the end (about 4) › Replay orientation | 3 + 4 swipes. Seeing it work: +Dungeons, Defend, Open the doors = 6 + 4 swipes |

## Performance (20h save, 4× CPU via CDP `Emulation.setCPUThrottlingRate`, 3 runs, PerformanceObserver `longtask`)

| Open | Tap→visible (ms) | Longest task (ms) | Long tasks | DOM nodes (whole doc) |
|---|---|---|---|---|
| Menu | 172–201 | 0–53 | 0–1 | 199 |
| Employee Handbook | 139–200 | **54 / 93 / 59** (max 93) | 1 | **431** (home 176, so the Handbook adds about 255) |
| Settings | 164–170 | 56–62 | 1 | **273** |
| Everything, A to Z | 150–177 | 0 | 0 | 377 |

The 3h save gave the same node counts (Handbook 442, Settings 271, A–Z 367). Cost is small; the only long task over 50 ms is the Handbook mount (one task, up to 93 ms at 4×).

## Real copy

**Menu** (`V04App.tsx` menu items): "Settings · Sound, vibration, motion, text size, save code" / "Employee Handbook · How every room works" / "Everything, A to Z · Find any department and where it lives".

**Settings** (in order): Sound effects · Vibration · **Text**: Readable text, "Plain letters instead of the hand-lettered titles, buttons and notes." · **Text size**: Normal / Large · **Board**: Diorama, "A tilted papercraft board: loops as a model, long runs as a road the camera follows." / Classic, "The flat floor plan: every slot at once, no camera moves." · **Motion**: Full / Reduced, "Reduced swaps slides and bounces for fades. Starts as your phone's setting." · Show all features, "Departments normally open as your company grows. This shows them all now." · "Dungeon Architect v0.30.0 · build 7e901f9 · 2026-12-26" · "Save code: back up or move your company" · **This device**: Saves protected from cleanup / Plays offline "partly (art 3 of 2,418 saved)" / Installed, "The browser may clear site data when the phone runs short of space…", "Ask the browser again" · Your stats · Start a new company · Done.

**Handbook**: fine print "Required reading. Nobody reads it. Be the exception." · "Tips & memos · N filed / Nothing yet" · Contents:
§1 Defend your dungeon · §2 Choose a corridor · §3 When the boss alarm rings · §4 Staff rooms and boss posts · §5 Build and upgrade traps · §6 Choose raid cards and skills · §7 Read the raid statement · §8 Collect supervisor income · §9 File for a promotion · §10 Merge, reforge and salvage · §11 Set Autopilot · §12 Hire employees · §13 Open a personnel file · §14 Spend bones at the Forge · §15 Open Treasury chests · §16 The Strategy Board · §17 Case Files · §18 The Daily Shift Briefing · §19 Directors and the Chair · §20 Item Audits and Mastery · §21 Monster Ranks and Merging · §22 Hiring and Mythic Contracts · §23 Careers, Titles and Renewal · §24 The Investor Buyout · §25 Red Tape · §26 Remodel · §27 The Temp Agency · §28 Room Levels · §29 Build Sites · §30 Corporate Memos · §31 Exit Interview Vouchers · §32 Divisions · §33 Board Meetings · §34 Your Nemesis · §35 Competitor Analysis · (§36 Performance Stars, §37 Special Projects: hidden) · §38 Petty Cash · §39 The Town · §40 Branch Offices · §41 Silent Partners · §42 Floor plan shapes · §43 Arrange posts · §44 The Intelligence Division · §45 Market Research · §46 Contract Terms · §47 The Hall of Records · §48 Performance Stars · §49 Hostile Takeover · §50 Overtime shifts · [Replay orientation].
Lock labels seen: "Opens after 5 wins in Dungeon 4", "Opens with your first level 100 item", "Opens after 4 wins in Dungeon 3", "Opens after Dungeon 5", "Opens after Dungeon 3", "Opens after Dungeon 10", "Opens after 3 wins in Dungeon 4", "Opens after Dungeon 6". Full page bodies: scratchpad `audit/agentB/menu-20h.json` (`pages`) and `src/v04/ui/help/handbook.ts`, `src/v04/content/handbook.json`.

**Tips & memos**: "Everything the company has told you so far, in the order it arrived. Open any of it again." · empty: "Nothing filed yet. New departments, tips and tours land here once you have seen them." · entries: TOUR "Your first floor plan · Boss rooms need staff, or parties walk straight past them." [Show me again] · POLICY "Train the crew for this raid" [Read again][Handbook page] · TOUR "Orientation · The guided first raid: roll, herd at a fork, the boss fight and the statement." · MEMO "Trap building" · MEMO "Room levels".

**Spotlight tips** (yellow card, Skip / Done): "Parties pass an empty boss room. Tap it and move a guard in with one tap." · replay: "Tap a boss room to post a guard. Parties walk past unstaffed rooms." · To do landing: "Staff this boss room. You can move a posted guard here if nobody is idle." Department tours: `src/v04/ui/guide/tours.ts`.

**Coach (Orientation, n/4, SKIP)**: 1 "Tap Roll to move the visiting party. Your crew handles the fight." · 2 "Pick a corridor. The party takes its remaining steps on that route." · 3 "Your crew fights on its own. Downed heroes pay out." · 4 "Repelled! An Interim Supervisor now earns while you're away."

**Premise** (Incident Report): "Welcome aboard. You run this dungeon for the Infernal Board, and heroes are here for your gold. Defend it by sending them through traps and staffed rooms until every hero is down."

**Memos** ("New department opened", FROM Facilities, RE Your new department, APPROVED stamp, [Show me] [Got it]): "Trap building · Empty corridors can hold traps now. Every hit softens a party before it reaches your bosses." · "Room levels · Remodelling rooms pays off now: every room level makes the monsters posted there stronger."

**Explainer**: "Appoint a supervisor · NEW POLICY · This dungeon is cleared. Hire its supervisor with gold to earn gold, souls and gems. Tap Collect when you like. Pay tapers after 30 minutes away, but the amount already earned waits for you." [Got it] [Read the Handbook page ›]

**First-loss callout**: "The party passed your empty Mid-boss room. Post a guard so the next party has to fight." [Staff the Mid-boss room]

**First paycheck**: "+1 gold · Mosswick Dampwell ran the branch while you raided. Payroll noticed." [Collect]. **Shift report**: "Shift summary · TIME ON SHIFT 1 min · FILED BY Payroll · ON THE RECORD … · FOR NEXT SHIFT …" [Close report]

**Big Call**: "THE BIG CALL · This fork decides the raid · One call per raid that really matters. Herd them your way."

**To do** ("What should I do next?", memo FROM Middle management, RE Your next move, foot "Everything else is optional. Raiding always works."):
- fresh, after 4 raids: "Move a monster into the Mid-boss room · FREE · Nobody is idle. Tap the room: one tap moves a room guard in, so parties have to fight there." / "Hire a monster · FREE · Free until you have 5 (2 more free hires)." / "Train 5 free levels · FREE · The first level each rank is on the house. Promotion to rank 2: all five at Lv 10…"
- 3h: "Post all 11 idle monsters · FREE · They're hired but not fighting or earning. 22 desks are empty." / "Equip 12 upgrades · FREE · Better gear is sitting unworn in the stockroom." / "Train 10 levels: all five to Lv 20 · 3.1K GOLD · Company-wide: every monster gets the bonus…"
- 20h: "Seat a Director in the Chair · FREE · Your Lords are on the board, and this dungeon's final boss fights alone." / "Equip 19 upgrades" / "Claim a Case Files page · FREE · A finished page pays gems and a Rare Chest."
- Office › Goals cells: NOW / TODAY ("Briefing 3/3 All filed") / LONG; the row "TO DO · What should I do next? · Free ›".

**A to Z** (first rows): Auto-equip and loadouts (Gear (and each Crew file)) · Backups and restore (Menu › Settings) · Board Meeting envelopes (HQ › Company › Board Meeting) · Board of Directors · Boss rooms and staffing (Dungeons › tap a boss room) · Careers · Case Files · Collect supervisor income · Company rank and promotion · Company training · Competitor Analysis (Site Visits) · Daily Shift Briefing (Town › Notice Board, or HQ › Daily Briefing) · Defend (open for raids) · Divisions (Dungeons › division tabs at the top) · Dungeon portfolio · Employee Handbook (Menu › Handbook, or ? on a screen) · … · Orientation replay (Menu › Handbook) · Settings (sound, vibration, motion, text) (Menu (top right) › Settings) · … Header: "Everything in the company and where to find it. Tap one to go there." HQ search empty state: "Nothing by that name. Try A to Z."

## Art used

- Menu icons: `src/v04/art/v05/ui/ui-settings.webp`, `ui-handbook.webp`, `ui-help.webp` (served as `/assets/ui-*-<hash>.webp`).
- Memo stamp "APPROVED": the `Stamp` component (`src/v04/ui/paper.tsx`); a ui-kit stamp also exists at `src/v04/art/v05/ui/stamp-approved.webp`.
- Paper finger (Coach and Spotlight): inline SVG in `src/v04/ui/help/Coach.tsx` (`PaperFinger`). There is no bitmap ("code-drawn until the ornament atlas cell lands").
- Coach portrait: `StaffSprite` look `staffFor(['executive assistant'], 'coach')` (`src/v04/ui/help/Coach.tsx`).
- First paycheck sack: `companyArtUrl('objective_collect')` (`src/v04/ui/hq/FirstPaycheck.tsx`).
- Handbook, Settings, A–Z, To do: no images. CSS paper sheets (`Drawer` / `Sheet kind="memo"` in `src/v04/ui/paper.tsx`, `help/help.css`, `guide/guide.css`).
- Memo tile choices: mailroom-courier staff cameo (17). Card Shrine: the board tile icon `card_shrine` (10).

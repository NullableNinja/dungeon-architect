# 42 — Navigation: Defend first, everything else one clear step away

**Status:** IMPLEMENTED on branch (change `20261224-claude-v10-nav-001`), awaiting Tommy's playtest. No version bump. **Author:** Claude (lead developer), 2026-12-24.
**Brief (Tommy, verbatim):** "the central focus point should be defending the dungeons, to that effect it shouldn't be tucked away under a tab, it should be front and center, a red play button of sorts available from any screen and then the others become menus you can get to. I feel like navigation in the app is tricky because you don't know where anything is, and I think that needs to be reviewed and overhauled."
**Inputs:** [Jun's UX and accessibility audit](audits/2026-12-24-jun-ux-a11y.md) (JUN-12, JUN-13, JUN-15, JUN-21, JUN-22, the confusion map and "things that are buried"), [the audit roadmap](41_AUDIT_ROADMAP.md) (R-033, R-057, R-063, R-085), [the theme](37_THEME_CASE_STUDY.md) and [the tiered rollout](35_FEATURE_ROLLOUT.md).

Presentation only: no rule, price, unlock schedule or save field changed. Every action the new controls take is an engine action that already existed (`startRaid`, `dismissOutcome`, `collectAll`, `relocateTeam`, `autoStaff`).

## 1. What was wrong

- **Five equal tabs** (Home, Crew, Gear, Hire, Company) gave the raid, the reason to play, the same weight as the Gear inventory. The raid lived inside Home as a big button over the bottom of the floor plan (JUN-12: it covered the lower rooms).
- **No "where am I".** No tab had a heading (axe: `page-has-heading-one` everywhere), and five sections of the game (Strategy Board, Board of Directors, Case Files, Buyout, the Handbook) hid as cards inside "Company", with no hint from the bar that they existed.
- **Back was inconsistent.** The phone's Back closed drawers, then jumped any tab straight to Home. Escape closed every open drawer at once (each listened by itself) and did nothing on a screen.
- **Drawers stacked** (Buyout → ? → Handbook put two sheets on screen) and did not take, trap or return focus (JUN-21, R-033).
- **Frequent free jobs were hunted for:** collecting supervisor income, posting idle monsters, a free hire, claiming the Briefing.

## 2. The new information architecture

```
┌ header: rank (→ Company) · wallet · ⚙ ┐
│ room header: ‹ back · ROOM NAME (h1) · one line · ?  │   ← "where am I", pinned
│ … the room …                                         │
│ [Fix: Relocate the D1 team] [Collect 7.6K]           │   ← dock row: Defend's fix + quick actions
└ Dungeons · Crew · [ DEFEND ] · Hire · HQ ┘            ← nav "Main"
```

| Level | Room | Parent (Back goes to) | In the bar |
|---|---|---|---|
| 0 | **Dungeons** (floor plans; the root) | — | yes |
| 1 | **Crew** | Dungeons | yes |
| 1 | **Hire** (the Tavern) | Dungeons | yes |
| 1 | **Company HQ** (the directory) | Dungeons | yes ("HQ") |
| 2 | **Gear** (Inventory · Forge · Treasury) | Company HQ | under HQ |
| 2 | **Company** (rank, promotion, training; Strategy Board, Directors, Case Files, Buyout, Handbook) | Company HQ | under HQ |

**Why four rooms plus Defend (Hick's law):** five targets in the bar, one of them twice the size and red. The three rooms in the bar are the core loop the rollout opens from minute one (docs/35: `hire`, `stations`, `raids`); Gear is mostly automatic (`auto_equip`) and its Forge and Treasury open after Dungeon 1, so it moves one level down with the rarely visited office departments. Company HQ is the one place that lists everything.

**Company HQ** is a directory, grouped into *Operations* (Dungeons, Crew, Hire, Gear, the Forge, Treasury), *Head office* (Company, Daily Briefing, Strategy Board, Board of Directors, Case Files, Investor Buyout) and *Help and settings* (Employee Handbook, Everything A to Z, Settings). Every row has an icon, its name, a one-line "what's here" and a badge:

- a **red badge** only for something free to claim (the v0.8 WP-11 rule): "Collect 7.6K", "Free hire", "Free" (a free training level or a ready promotion), "2 rewards", "Claim 1";
- a **neutral badge** for a to-do: "9 idle", "Something to equip", "Ready" (a Strategy Board node affordable), "Offer: 52 shares", "3 of 6";
- a **locked row** (dashed, lock icon) for a department the rollout has not opened: "Opens after Dungeon 3", "Opens after your first buyout". It cannot be opened, so the rollout still decides what the player can use, but the player can see what is coming. "Show all features" opens the rows, and they stay view-only previews as in v0.9.2 (R-051).

**Everything, A to Z** (an HQ row) lists every screen, drawer and panel with its address ("Remodel (Franchise Builder) — Dungeons › Remodel chip") and a Go link; departments not yet open show when they open. It answers JUN-15 and R-085's "can't be found" half.

## 3. The Defend button

A raised tomato-red button in the middle of the bar, on every screen except raid mode (where the board has the screen). Big word **DEFEND** (brush font) and a two-line status beneath. It always targets the **frontier**: the deepest dungeon not yet cleared, or the deepest one once all are cleared (a replay).

| State | Label · status | Tap |
|---|---|---|
| start | Defend · "Risky · The Office Archaeologists" (threat first, then the party; "Replay" when every dungeon is cleared) | Opens the raid: the Incident Report comes first (raid turn 0). The room becomes Dungeons, so the statement shows there when the raid ends. |
| resume | **Resume** · "Raid in progress · turn 9" (ember glow; it pulses unless reduced motion) | Re-opens raid mode where it was. |
| collect | Defend · "Collect first" (the "While you were away" sheet is up) | The sheet gains **Collect & defend**: one tap banks the haul, closes the sheet and opens the raid. |
| blocked | Defend greyed (`aria-disabled`, still focusable) · "Staff Crypt Annex first" | Nothing. The **one-tap fix** sits right above it: *Relocate the D1 team* (a fresh frontier and a staffed previous dungeon), *Post 7 idle here* (`autoStaff`), or *Hire a monster* (opens Hire). |

A statement still on screen never blocks: Defend files it and opens the next raid (the same as the statement's own "Next raid"). The threat word is the worst gate of the same read the Incident Report shows ("Boss room empty", "Risky", "Even", "Favoured"); it runs the battle previews once per change to the crew (memoised; 1–6 ms on the save corpus).

**Home's old OPEN FOR RAIDS button is gone**, so the floor plan is no longer covered (JUN-12). A cleared dungeon you browse to that is not the frontier keeps a smaller **Replay raid** button of its own.

## 4. Wayfinding, Back and focus

- **Room header** on every room: the one `h1` per page, the room's icon or a **‹ back** chip naming the level above ("‹ HQ" in Gear), a one-line description, and the room's Handbook page (the "?" moved here from the top header, so help is about the room you are in).
- **The bar:** `nav aria-label="Main"`; `aria-current="page"` on the room's item, `aria-current="true"` on HQ while in Gear or Company. Dots are in the button's name ("Hire, a free hire"), fixing JUN-22's unexposed dot.
- **Back** (the phone's Back gesture and **Escape**, one shared stack in `nav.ts`): the top sheet closes first; then the room goes up one level (Gear → HQ → Dungeons); at Dungeons nothing happens. The raid's top-left button is now **‹ Dungeons** (it was "‹ HQ", which now names a room).
- **A link opened from HQ returns to HQ.** Tapping "Strategy Board" in HQ opens the Company room with its Strategy Board drawer; closing it goes back to HQ, where the tap was.
- **Never two sheets deep.** A drawer opened from inside another replaces it on screen; the lower one is hidden and `inert`, and the new one's header gets "‹ Investor Buyout" to go back (its title is the breadcrumb).
- **Focus (JUN-21 / R-033):** the shared Drawer, Settings, the promotion ceremony, the away sheet and the Incident Report take focus (the title or the dialog), keep Tab and Shift+Tab inside, and give focus back to the opener on close. One hook, `focus.ts`. The wallet chips' names moved onto the buttons ("Gold 410", JUN-22).
- **Quick actions** (the dock row above the bar, two at most; all of them under "To do now" in HQ): *Collect 7.6K*, *Post 9 idle*, *Free hire*, *Briefing 2*. On Dungeons the goals strip's Now cell already offers the top one, so the dock shows only Defend's fix there and the board keeps its height.
- Tap targets: bar items, Defend, back chips, Help, quick chips and HQ rows are at least 44 px; the phone smoke test asserts it for the bar, Defend, Settings and Help.
- Reduced motion: no pulse, no press travel.

Copy that named tabs now names rooms ("in HQ › Gear, under Forge", "Tap Defend (the red button) to admit one party", "Use it in Hire").

## 5. Old → new map

| v0.9.2 | v0.10 home |
|---|---|
| Home tab | **Dungeons** (bar) |
| Home's OPEN FOR RAIDS | **Defend** (bar, every screen); Replay raid stays on non-frontier cleared dungeons |
| "Raid in progress · Return" pill | **Defend → Resume** |
| Raid "‹ HQ" | Raid "‹ Dungeons" |
| Crew tab | **Crew** (bar) |
| Hire tab | **Hire** (bar) |
| Gear tab (Inventory · Forge · Treasury) | **HQ › Gear**, with HQ rows straight to Forge and Treasury |
| Company tab | **HQ › Company** (header rank badge goes there too) |
| Company › Strategy Board / Board of Directors / Case Files / Investor Buyout / Handbook | still in Company; **also HQ rows** that open them directly |
| Home › Today cell › Daily Shift Briefing | unchanged; **also an HQ row** and the *Briefing* quick action |
| Header "?" | the room header's "?" (per room) |
| Header ⚙ Settings | unchanged; also an HQ row |
| Home › All (portfolio), Supervisor chip, Staffing plan, Temp Agency, Remodel, tiles | unchanged on Dungeons; listed in Everything A to Z |
| Wallet sheets' "go" links, goal cells, "Show me" | the same links, now to rooms (`targetOfTab`, `targetOfWhere`) |
| — | **Company HQ**, **Everything A to Z**, **quick actions**, **Defend's fix** (new) |

## 6. Evidence

- `tests/v10-navigation.test.tsx` (21 tests): every Defend state and target (start, resume, collect, statement, relocate / fill / hire fixes, replay), the IA tables (bar, parents, legacy tabs, every rollout "Show me", the A to Z index covering every room, section and sheet), HQ badges and locked rows, quick actions, and the app in jsdom (the Main landmark and `aria-current`, one `h1`, Escape and Back order, the focus trap and return, never two drawers deep, Defend from Crew to the Incident Report and Resume, the blocked fix, and every v0.9 destination reached from HQ on a post-buyout save).
- Phone smoke (`tests/e2e`, Chromium, 390×844 and 360×640): 40/40, with the tour now walking Dungeons → Crew → HQ (and Everything) → Gear → Hire → Company, and a Back/Escape check.
- Screenshots: 390×844 fresh Home, HQ, each room, the deep-linked Strategy Board, Everything, mid-raid, Resume, Defend disabled with each fix, the away sheet's Collect & defend, plus 360×640, 768×1024 and 1280×800.

## 7. Open questions for Tommy

1. **Gear one level down.** Gear moved under HQ to keep the bar at four rooms; Hire stayed in the bar because hiring is the early loop. If you open Gear often, swap them (one line in `rooms.ts`).
2. **The quick-action dock** shows on Crew, Hire, Gear and Company, not on Dungeons or HQ. Keep it, or show it everywhere?
3. **Collect first.** Today Defend never refuses because of uncollected income; the away sheet offers "Collect & defend". Should Defend collect automatically instead?
4. **Small phones (360×640):** Dungeons still stacks letterhead, chips, goals and the Staffing plan above the board (JUN-12's card collapse is not part of this change). **Answered in `20261224-claude-v1-polish-001` (R-063):** on a screen 760 px tall or less the chips, the goals, the to-do list and the department chips fold into one desk row (the Now cell plus a More toggle), so the board's top is in view at 360×640 on the fresh, 3-hour and 20-hour saves; a tour that points into the row opens it. 390×844 keeps every card open.

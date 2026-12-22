# 28 — Playtest audit of v0.6.1 on phone viewports

Change ID `20261222-claude-playtest-audit-001`. Build: v0.6.1 source `1ed798b` plus the fixes below, served with `vite preview`, driven by Playwright (Chromium, touch, 360×640 and 390×844). Screenshots are in `/tmp/playtest-shots/` and the repro scripts in `/tmp/pt/` (copies in `/tmp/playtest-shots/*.js`). Neither folder is in the repo.

## What was played

- **Brand-new company, played by hand.** The guided first raid (all 7 coach marks), the Incident Report, rolling, forks, the card shrine, build sites, memos, battles (skip and watch) and the Quarterly Statement.
- **Auto-continue from a new company.** 12 minutes at 4×: 10 raids. Then 4 minutes at 4× on a mid-game save (dungeon 7, 20 monsters).
- **Later-game saves.** Produced with the engine's own pacing simulator (`simulatePacing`) at 1 h, 4 h and 10 h, then played through the UI. I used them for:
  - clearing dungeon 1 and moving to dungeon 2;
  - hiring a supervisor;
  - every HQ tab;
  - promotion to rank 5;
  - Treasury chests.
- **Navigation.** Phone Back (`page.goBack()`) from drawers, tabs, Settings, the promotion ceremony, the chest reveal, raid mode and the Incident Report; Escape; the raid pill and "‹ HQ"; reloading at every raid stage (roll, fork, build, pick, memo, battle, outcome).
- **Robustness.**
  - Double-taps on Hire, chests, the clear-out confirmation, Forge upgrade, Auto-merge, Max training, Promote, supervisor hire and Rename.
  - Switching tabs during a chest reveal.
  - Long tasks, frame gaps and heap size.

Console and page errors: **none** across all sessions. The only messages were Chrome's AudioContext autoplay warnings after a reload.

**Performance at 4× on the dungeon 7 save:**
- the JS heap stayed flat at 10 MB;
- the DOM stayed at 260–330 nodes;
- the worst long task was 109 ms and the worst frame gap 167 ms (headless software rendering).

**Pace.** At 4×, a dungeon 1 raid takes about 70 s and battles take 8–16 s.

## Findings — High

| ID | Problem | Repro | Expected → actual | Status |
|---|---|---|---|---|
| H1 | **Auto-continue stalls at every new raid.** After the Quarterly Statement it starts the next raid, but the Incident Report waits for "Open the doors" forever. | Set Auto-continue and 4×, then leave it. `s06.js`; `06-intervene-105.png` | The raid plays on → it stops at every Incident Report | **Fixed.** Under Auto-continue the report closes by itself after a short read (`introAutoCloseMs`) and says "Auto-continue opens the doors in a moment". A 12-minute unattended run then needed no help apart from the one-time explainers. |
| H2 | **The lower half of the Home floor plan can't be tapped.** The plan is clipped and can't scroll. At 360×640 the Mini-boss room and 3–11 rooms and traps (depending on the dungeon) are off-screen. At 390×844 the Mini-boss room sits under OPEN FOR RAIDS, so tapping it **starts a raid**. | Home on a new company, tap the Mini-boss room. `s11.js`; `10-360-Home.png` | Every room can be staffed → those rooms are unreachable, or tapping one starts a raid | **Fixed.** The home plan scrolls vertically, with 110 px of room below it to clear the button. `s12.js`: 0 of 12 tiles unreachable (new company) and 0 of 24 (dungeon 7), at both sizes. |
| H3 | **The guided raid's Roll button is below the fold at 360×640.** The coach bar pushes the action bar to y = 785–861. At 360 px the 4× speed button sticks 26 px off-screen. | First raid at 360×640. `s04.js`, `s05.js` | Roll visible while the coach says "tap Roll" → the player has to scroll | **Fixed.** In raid mode the action bar sticks to the bottom of the screen, and the speed buttons are narrower at 380 px and below. |
| H4 | **A double-tap on Hire hires two monsters.** The second tap hires the replacement candidate the player never saw, at the next, 45% higher price. | Hire tab, double-tap Hire. `s07.js` | 1 hire → 2 hires | **Fixed.** The pressed card shows "Hired ✓" and rests for 0.9 s. Retest: 3 → 4 monsters. |
| H5 | **A double-tap on a Treasury chest bought two chests.** The v0.6 guard (review M6) cleared between the taps. | Gear › Treasury, double-tap Open. `s15.js` | 1 chest → 2 chests (chestsOpened 9 → 11) | **Fixed.** The Treasury stays busy until the reveal closes; a purchase that never lands releases it after 1.5 s, which also cures a stuck guard after a failed purchase. Retest: 9 → 10. |
| H6 | **Phone Back from Settings, or from the promotion ceremony, leaves the app.** Escape did nothing on either. | Tap ⚙, then Back. `s08.js` | The overlay closes → the browser goes back (about:blank) | **Fixed.** Both register with the Back stack and close on Escape. |

## Findings — Medium

| ID | Problem | Repro | Status |
|---|---|---|---|
| M1 | **Every tab opened at the previous tab's scroll position.** For example, Gear opened at the very bottom of the grid after scrolling Crew. | `s10.js`; `10-360-Gear.png` | **Fixed:** each tab opens at its top. |
| M2 | **At 360×640, "Sign off on this job" was below the build sheet's fold** when three offers showed. | `s19.js`; `09-reload-build.png` | **Fixed:** the button sticks to the bottom of the sheet (`19-build-360.png`). The sheet still covers about half the board, so a spotlit tile far from the party can be hard to see. Reported. |
| M3 | **Staff-picker portraits covered the first letters of names.** They were 56 px wide in a 44 px column. | `14-d2-heart-drawer.png` | **Fixed** (44 px). |
| M4 | **"Fill with best available" did nothing when nobody was free.** The button was enabled but filled nothing, for example when staffing a new dungeon while everyone is posted. | `s14.js` | **Fixed:** the button is disabled when it has nobody to add, and reads "All desks filled" when the post is full. It still never moves monsters off other posts (see the product decisions below). |
| M5 | **Rename charged the fee for the same name.** | Personnel file › Rename › File without changing the name. | **Fixed:** File is disabled until the name changes. |
| M6 | **While a dungeon is being raided, its Home plan ignores taps**, yet the hint still says "Tap a room…". | Start a raid, ‹ HQ, tap a room. | **Fixed:** the hint reads "Raid on: manage rooms between rolls". |

## Findings — Low and clarity

| ID | Problem | Status |
|---|---|---|
| L1 | A staffed boss room read "Final boss ·" with nothing after the dot. | **Fixed:** "Final boss · 3 on duty". |
| L2 | Settings said "Dungeon Architect v0.5 · Raid Board prototype". | **Fixed:** it now shows the package version ("v0.6.1 · playtest build"). |
| L3 | The clear-out confirmation said "Sell 1 items". | **Fixed:** singular and plural. |
| L4 | Minion-room badges show **alive/stationed** ("0/0" everywhere on a new company, "2/2"). Players read them as filled/capacity. | Not fixed. Copy or design choice. |
| L5 | Postings use tile numbers ("Basement II · Minion room 21", "On D1 room 8"), the same problem Tommy raised about build events. | Not fixed. Needs a naming scheme for rooms. |
| L6 | Hiring gives no feedback on who joined or where they were posted ("new hires report to the first open post"). The footer line on the Hire board is very low contrast. | Not fixed. |
| L7 | The one-time explainers (forks, cards) pause Auto-continue until "Got it". The forks card says "Forks: you choose" even when Auto-path or Auto-continue is on. | Not fixed. Copy choice; it is one-time only. |
| L8 | Back from a Handbook page closes the whole Handbook instead of returning to Contents. Closing a drawer with ✕ or Escape leaves an armed history entry, so the next Back press does nothing visible. | Not fixed. Minor. |
| L9 | The Incident Report's Party field truncates at 360 ("The One-Man Co…"). | Not fixed. Cosmetic. |

## Verified working

- Reloading at every raid stage resumes the same stage and overlay; turn 0 shows the Incident Report again.
- The raid pill (from any tab), "‹ HQ" and Back from raid mode all keep the raid running.
- Back from drawers, from the personnel file and from tabs; Escape closes drawers.
- **Dungeon 1 cleared:**
  - the Statement explains the unlock;
  - "Staff the new dungeon" lands on dungeon 2;
  - Open for raids is disabled with "Station monsters first";
  - the supervisor can be hired, Collect and Promote work, and a double-tap hires once.
- The clear-out sale (61 items, one sale on a double-tap); Forge upgrade (one level per tap, as intended); Auto-merge reports when there is nothing to merge; reforge; lock; chest reveal with Back.
- Crew filters, sort, the personnel file (ten stats with tooltips), the 24-character name limit.
- Company: Max training, promotion (one rank on a double-tap; the ceremony closes with Back), Handbook, Replay orientation.

## Needs a product decision (not changed: gameplay or numbers)

1. **Auto-continue keeps replaying a losing raid.** A new company left on Auto-continue at dungeon 1 lost 5 of 10 raids. Gold fell 1,690 → 1,173 from theft, and a rare item was stolen. Should Auto-continue stop after two or three losses in a row, or never stake stolen items while unattended?
2. **Unattended play never hires.** The first hires are free, but Auto-continue never hires. A new player who just switches it on stays at 3 monsters and keeps losing.
3. **Staffing a new dungeon is all manual.** "Fill with best available" only takes free monsters. Once everyone is posted, a new dungeon needs one tap per monster after "Show N on other posts". Should Fill also move monsters, for example from cleared dungeons with a supervisor? This depends on whether cleared dungeons need staff for supervisor income, which is part of the pending economy fix.
4. **Champion raid as the gate.** The 1-hour simulator save (12 monsters, training 7–8) lost dungeon 1's champion raid and a rare item with it.
5. **Room badge meaning (L4) and room names (L5).** Pick filled/capacity or alive/staffed, and a name scheme for rooms.

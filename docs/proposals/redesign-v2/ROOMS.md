# Redesign v2: rooms, ids and ownership

**Updated for Tommy's merge map (LANGUAGE §2b).** Lane 4 no longer owns Strategy Board (now in the Boardroom), Case Files or Daily Briefing; Lane 5 no longer owns Competitor Analysis, Special Projects, Board Meetings/Nemesis or Divisions (all to `endless/`, Board Meetings to the Memo) and gains the Memo from the Board.

Each room prototype lives at `docs/proposals/redesign-v2/<lane>/<room-id>/index.html`, copied from
[`kit/template/`](kit/template/index.html). Ids are fixed so cross-room links work before the target exists: link to
`../../<lane>/<room-id>/index.html#<state>`. The kit's HUD and bottom bar already link to `lane1/town`,
`lane1/dungeons`, `lane1/raid`, `lane2/crew`, `lane4/hq`, `lane3/wallet`, `lane5/menu` and `lane5/handbook`.

A lane may split a room into two prototypes (add `-2`) or fold two into one; tell the orchestrator so this table and
the gallery stay right. Each lane pushes to its own branch `claude/redesign-v2-laneN` and touches only its own folder
(plus a new `worklogs/claude/<change-id>.md` and its ledger entry).

| Lane | Room id | Room | Type (LANGUAGE §4) | Key states | Live before (kit/before/) |
|---|---|---|---|---|---|
| 1 Core loop | `town-a`, `town-b`, `town-c` | **Home: 2–3 distinct directions** (Tommy: the current Town "looks tacky"). E.g. a restrained office-tower / org-chart home, a desk or ledger home, a toned-down street. Each with a note on why it reads less tacky (LANGUAGE §6). The gallery shows them side by side for Tommy to pick; `town` stays a redirect to the chosen one. | hub | fresh, 3h, 20h, busy (3 to-dos) | town-*.webp, away-*.webp |
| 1 | `dungeons` | The Dungeons tab | hub | fresh, 3h, 20h | dungeons-*.webp |
| 1 | `raid` | Raid: board, roll, fork, autopilot | board | first raid (fresh), roll, fork, autopilot on, boss alarm | raid-report-*, raid-board-*, raid-fork-* |
| 1 | `battle` | The battle | board | fresh, 20h, win, loss | capture with snap.cjs `raid-battle` |
| 1 | `results` | The raid statement | ceremony → summary | repelled, escaped, clear | results-*.webp |
| 2 Crew | `crew` | Crew roster | list | fresh (3), 3h (24, 11 idle), 20h (30), empty, select mode | crew-*.webp |
| 2 | `monster-file` | Monster file | detail | Lv 1, Lv 33, gear slots, upgrade | capture |
| 2 | `tavern` | Tavern (hiring) | hub/list | fresh (free hires), 3h, 20h, max | tavern-*.webp |
| 2 | `staffing` | Arrange posts and on-board staffing | board | 11 idle, all posted, drag | capture `state-director`, raid HUD |
| 2 | `temp-agency` | Temp Agency and interim supervisors | list | locked, open, temps hired | capture `state-temps` |
| 3 Gear and money | `gear` | Gear and inventory | list | fresh, 3h, 20h, empty | forge-20h.webp, capture |
| 3 | `forge` | The Forge (now with Item Audit; costs gold, bones fold in) | detail | upgrade, ×10/Max, locked reforge | forge-20h.webp |
| 3 | `treasury` | Treasury chests and loot ceremonies | ceremony + list | chest ready, opening, pity | capture |
| 3 | `hq-desk` | HQ desk and in-tray | hub (part of HQ) | empty, 2 items, claim | hq-*.webp |
| 3 | `wallet` | Wallet: Gold, Souls, Red Tape, Partners, Gems (gems link to `../../shop/`) | sheet | fresh, 20h | — (new) |
| 4 The company | `hq` | Company HQ: rank, attributes, promotion | hub | fresh, 3h, 20h, promotion ready | hq-*.webp |
| 4 | `boardroom` | Boardroom (Directors / Lords) + Strategy Board as a section | list/detail | locked, 6 seated | capture |
| 4 | `branch-offices` | Branch Offices | list | locked, 13 dungeons | capture |
| 4 | `silent-partners` | Silent Partners | detail | offer, after buyout | capture `state-buyout` |
| 4 | `career-review` | Career and Performance review | ceremony/detail | review due, passed | capture |
| 4 | `remodel` | Remodel | board | drag, place | capture |
| 5 Side games and help | `memo` | **Memo from the Board**: Daily Briefing + Board Meetings + Market Research + Case Files in one room | list/ceremony | 0/3, 3/3, envelope, page to claim | hq-*.webp, capture |
| 5 | `moved` | Where did it go? A one-screen map for returning players: Overtime/Takeover/Nemesis/CA → Endless, Divisions → Endless boards, Briefing/Case Files → Memo, Strategy Board → Boardroom, Item Audit → Forge, bones → gold | sheet | 20h | — |
| 5 | `menu` | Menu | sheet | — | menu-*.webp |
| 5 | `settings` | Settings | list | — | capture |
| 5 | `handbook` | Handbook | list/detail | — | capture |
| 5 | `onboarding` | Onboarding guide (first 20 minutes) | ceremony/sheet | first boot, first raid, first hire | raid-report-fresh.webp |

Capturing a "before": `node docs/proposals/redesign-v2/kit/tools/snap.cjs <save> <out.webp> [taps]` with
`npx vite preview --port 4173` running (see the script header).

## Other workstreams in the gallery (same kit, own folders)

| Folder | Owner | What |
|---|---|---|
| `endless/` | Endless + PvP designer (`claude/endless-pvp`) | The player's custom showcase dungeon: ~50 boards × ~10 layouts, own traps and monsters (posted there = not usable in the main game), the PvP dungeon. Absorbs Overtime, Hostile Takeover, Nemesis, Competitor Analysis rivals and the Postal/Kitchen boards. |
| `events/` | Live-events designer (`claude/live-events`) | Weekly rotating events: every-roll-counts tiles, roll multiplier, peg-drop and other mini-games, festivals, album; absorbs Petty Cash, the Vending Machine and envelopes. |
| `intro/` | Dungeon 1 intro designer (`claude/intro-d1`) | Dungeon 1 as a playable walkthrough where features unlock and teach themselves. Owns the D1 beat list end to end. |
| `bestiary/` | Bestiary + story designer (`claude/bestiary-story`) | Bestiary dossiers, backstories and live stats (gems for completed pages), the story spine (a beat per dungeon clear) and the audio brief. |
| `shop/` | Monetization planner (`claude/monetization`) | The gem shop, the ad-free offer and rewarded-ad prompts. Lanes link here; nobody else builds a store. |

## Hand-offs (decided by the orchestrator, 2026-12-26)

- **Staffing (lanes 1 ↔ 2).** Lane 2 owns ONE shared Staff sheet (`lane2/staffing`, deep link `#d=<n>`), used by both the Crew dock and the Dungeons board. Lane 1's Dungeons board keeps its break-room tray and drag-to-post for the one dungeon on screen, and hands off to the Staff sheet for anything cross-dungeon (fill everywhere, hire the rest, temps) with a "‹ Dungeon 3" back. On-board staffing during a raid uses the same sheet.
- **Onboarding (intro ↔ lanes 1 and 5).** The Dungeon 1 intro designer (`intro/`) owns the D1 beat list end to end: what unlocks when, what each beat teaches, and its words. Lane 5's guide covers everything after D1 and the "What should I do next?" helper, and must not contradict the beat list. Lane 1 owns the surfaces in its rooms where beats and tips appear: the Town/Dungeons Next card, one-line coach marks on the raid board (`K.coach`, replacing the Incident Report wall, F-01) and the "Ready for Dungeon N" prompt (`K.ready`). A tip is a Next card or a one-line coach mark, never a page. The intro publishes its beat list in `intro/`; Lane 5 publishes the post-D1 tip list in `lane5/onboarding/`; Lane 1 links each placement back to one of them.
- **In-tray (lanes 3 ↔ 4).** Lane 3 owns the in-tray block (`lane3/hq-desk`); Lane 4's HQ hub embeds it as a block and links to it.
- **Prestige and income (lanes 3 ↔ 4).** Lane 4 shows the visible prestige on the HQ hub (`K.prestige`) and the income ladder on Branch Offices (`K.ladder`); Lane 3 shows partners/shares in the wallet. Numbers from the economy designer (`claude/economy-v2`).
- **Event room on the raid board (lane 1 ↔ events).** Lane 1 leaves room on the raid board for event tiles and a roll-multiplier control (a mode chip, M5).

# Board Meetings and the Nemesis: before audit

Build: `vite preview` at http://localhost:4885/, 390×844, touch, deviceScaleFactor 1. Saves: `3h`, `20h`, and `v022-40h` for the wall (none of `fresh`, `3h`, `20h` or the `state-*` saves has met the Nemesis: those fixtures predate the feature). Scripts: session scratchpad `audit/agentA/bm2.mjs`, `bm3.mjs`, `perf.mjs`.

## States and screenshots (`before/`)

| File | What it shows |
|---|---|
| 01-hq-board-meeting-locked-3h.jpg | HQ desk, 3 h: dashed locked tile "Board Meeting · Opens after Dungeon 3". In-tray: "All caught up". |
| 02-company-locked-chip-3h.jpg | HQ › Company, scrolled: a faint one-line chip "Board Meetings · Opens after Dungeon 3" under Case Files. No desk row. |
| 03-hq-intray-envelope-20h.jpg | HQ, 20 h: in-tray item "Board Meeting: 1 sealed envelope · A directive for your next 3 raids. It never expires." with Open; tile "Board Meeting · 1 envelope". |
| 04-sealed-envelope-drawer.jpg | Board Meeting sheet over HQ › Company: cream envelope with a red horned wax seal, "For Management · SEAL INTACT", "1 of 2 envelopes on your desk. Tap one to open it.", "Next envelope in 12 h. Envelopes are free and stay until opened." |
| 05-seal-breaking.jpg | Mid-animation: the seal cracks (gold rim, split wax) while the envelope still says "SEAL INTACT". |
| 06-letter-three-directives.jpg | "Minutes of the Infernal Board · Choose one directive for your next 3 raids." Three cards, each name + green BENEFIT + red TRADE-OFF + red Adopt: Soul Recount (Souls +80% / Staff XP −40%), Overtime Order (Raid gold and staff XP +25% / Heroes +15% HP, +10% attack), Hostile Audit (Raid gold +60% / Heroes +15% HP). "Decline all directives". Fine print: "The letter stays on your desk if you close it. Only raids you finish count toward the directive." |
| 08-hq-letter-open-but-tile-says-0.jpg | Closed the open letter without choosing: back on HQ, the tile reads "Board Meeting · 0 envelopes" and the in-tray item is gone, although an unanswered letter is waiting. |
| 08b-after-close-from-tile.jpg | Same after reopening and closing from the tile: HQ again, still "0 envelopes". |
| 09-directive-in-force-sticky.jpg | After Adopt: yellow sticky note "IN FORCE · Soul Recount · Souls +80% · Staff XP −40% · 3 raids left", "Your desk is clear.", "Next envelope in 12 h…". |
| 10-after-adopt-closed.jpg | HQ: tile now "Board Meeting · 3 · raids left" (no directive name). |
| 10b-company-desk-in-force.jpg | HQ › Company: desk row "BOARD MEETING · 3 raids left · Soul Recount", below the training block. |
| 11-hq-after-adopt.jpg | HQ grid, same as 10 (tile "3 raids left"). |
| 12-declined-desk-clear.jpg | "Decline all directives": sheet says only "Your desk is clear. Next envelope in 12 h." No confirmation that the envelope was spent. |
| 13-nemesis-wall-40h.jpg | HQ › Company, scrolled to the very bottom (below 8 rows and above the Payroll Clerk): Nemesis card, wanted-poster trophy with "Justiciar Niko", "NEMESIS · The Health and Safety Board · 25 defeats · 17 escapes · 25 dungeons visited · Their next counter: steel-toed boots. Damage from Surprise Floor Spikes: half against this party. · 25 defeats · Trophy in Case Files". |

## Confusions

1. **H: An opened-but-undecided letter disappears.** Closing the letter (08) leaves HQ showing "0 envelopes" and drops the in-tray item. The only clue is the desk row on HQ › Company ("An open letter is on your desk"). The fine print promises "The letter stays on your desk", but the HQ desk says otherwise.
2. **H: What a directive does, and when, is never shown where it matters.** Before a raid nothing names the directive: the Dungeons board, Defend and the Incident Report do not mention it (searched the board for the 7 names: none). "Raids you finish" and "Leave does not count" are only in the fine print. A player cannot see "Heroes +15% HP" while picking a fight.
3. **H: "Board" means six things.** Board Meeting, the Infernal Board (letter), the Board of Directors, Strategy Board, "Board approvals" (Special Projects tickets), Boardroom (Town building), and the game board itself. "Overtime Order" collides with Special Projects' Overtime and the Kitchen's battle Overtime.
4. **H: Why is the Nemesis back?** The wall gives a record (25 defeats, 17 escapes) but never says the rule: they return at raid 3 of every new Headquarters dungeon from D4, a little stronger for each defeat (up to 2), carrying a counter to whatever beat them last. "25 dungeons visited" with "25 defeats" reads like a bug.
5. **M: The wall is hard to find.** No HQ tile or chip; it sits at the bottom of HQ › Company below 8 rows and needs about 3 screens of scrolling. "Trophy in Case Files" is plain text, not a link.
6. **M: Locked state teaches nothing.** "Opens after Dungeon 3" (01, 02) with no preview of envelopes or directives. Board Meetings open at D3 but the Nemesis only at D4; neither is introduced.
7. **M: Envelope rules are spread over three sentences.** "1 of 2 envelopes", "Next envelope in 12 h", "Envelopes are free and stay until opened", plus the block "X is still in force… The envelope waits": a second envelope cannot be opened while a directive runs, which is said only when you try.
8. **M: HQ tile loses the name.** After adopting, the tile says "3 raids left" with no directive (10, 11); the reader must go to Company to learn which.
9. **M: Decline is silent.** "Decline all directives" spends the envelope with no confirmation and no "nothing applies" note (12).
10. **L: Trade-off wording varies.** BENEFIT/TRADE-OFF on cards, "up · down" joined by "·" on the sticky note (09), and the statement row says "Board directive: <name>". "Red Tape tokens" (Red Tape Amnesty) is jargon from another system.
11. **L: Seal animation text.** "SEAL INTACT" stays printed while the seal breaks (05).
12. **L: Small type.** Wall body 13.6 px, caption and kicker 12 px; the fine print under the letter is ~12 px grey.

## Tap counts (20 h save; Home = Dungeons tab with the pending statement)

| Task | Path | Taps |
|---|---|---|
| Open an envelope and adopt | HQ tab → in-tray Open (or the Board Meeting tile) → tap the envelope (≈1 s crack animation) → Adopt | 4 |
| Find the Nemesis wall (40 h save) | HQ tab → Career card (HQ › Company) → scroll ~3 screens | 2 taps + long scroll |
| See which directive is in force | HQ tab → Career card → scroll to the desk row (or tap the Board Meeting tile) | 2–3 |

## Performance (CPU 4×, longtask observer)

| Action | Longest task | DOM nodes |
|---|---|---|
| HQ desk (baseline, 20 h) | — | 210 |
| Board Meeting tile → Company + sheet | 137 ms | 217 |
| Break the seal → letter | 0 ms (no task over 50 ms) | 235 |
| Adopt | 0 ms | 215 |
| HQ → Company with the Nemesis wall (40 h) | 101 ms | 227 |

## Real numbers and copy

- Cadence: 1 envelope every 12 h, hold 2, 3 directives offered, a directive lasts 3 finished raids. Unlock: Dungeon 3 clear.
- Envelope 1 for seed golden-a (20 h): Soul Recount, Overtime Order, Hostile Audit.
- All seven directives (`engine/boardMeeting.ts`): Hostile Audit (Raid gold +60% / Heroes +15% HP); Lean Quarter (Heroes −12% HP / Raid gold −35%); Field Training (Staff XP +60% / Heroes +15% HP); Trap Inspection (Traps +40% damage / Raid gold −30%); Soul Recount (Souls +80% / Staff XP −40%); Red Tape Amnesty (+2 Red Tape tokens a raid / Heroes +5% HP); Overtime Order (Raid gold and staff XP +25% / Heroes +15% HP, +10% attack).
- Desk lines: "1 sealed envelope on your desk", "An open letter is on your desk", "3 raids left · Soul Recount", "Next envelope in 12 h". In-tray: "Board Meeting: 1 sealed envelope · A directive for your next 3 raids. It never expires."
- Nemesis (v022-40h): "The Health and Safety Board", leader "Justiciar Niko" (paladin), 25 defeats · 17 escapes · 25 dungeons visited, counter "steel-toed boots. Damage from Surprise Floor Spikes: half against this party." Doc 50 lines: "We are The Quality Circle. Head Office asked us to review your dungeon. We have already found problems."; escaped: "<name> escaped. They return in raid 3 of the next dungeon."
- Rules (docs/50): raid 3 of each new HQ dungeon from D4; +8% HP, +4% atk, +3% each per defeat up to 2; counters: Spikes → steel-toed boots, Fire Jet → fire blankets, Ice Floor → grippy shoes, Lightning Rod → rubber soles, Air Vent → gas masks, Net → safety scissors; All-out → riot shields (+25% armour), Hold → battering ram, Protect → running shoes, Focus healer → bodyguard, Balanced → a second opinion.

## Art used

- `src/v04/art/v05/theme/seal_horn_ember.webp` (wax seal; CSS var `--art-seal-horn-ember`)
- `src/v04/art/v05/fx/seal_break.webp` (seal-break fx strip)
- Envelope body, flap and sticky note: CSS only (`src/v04/ui/special/special.css`, `src/v04/ui/hq/envelope.css`)
- `src/v04/art/v05/v1/nemesis_trophy.webp` (wanted-poster frame) + the leader's hero sprite (40 h: `src/v04/art/v05/characters/paladin_a_12.webp`)
- `src/v04/art/v05/v1/stamp_nemesis_defeated.webp` (raid statement stamp, not reached in this audit)
- HQ tile icon via UiIcon (desk grid, `src/v04/ui/hq/HqDesk.tsx`)

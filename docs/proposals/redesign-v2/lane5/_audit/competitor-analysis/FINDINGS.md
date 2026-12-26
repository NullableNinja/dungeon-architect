# Competitor Analysis: "before" audit (v0.30.0)

Build: `npm run build` of 7e901f9 (v0.30.0), served by `npx vite preview --port 4885`. Viewport 390×844, touch, DSF 1.
Saves: `fresh`, `3h`, `20h`, `v022-40h`, `v022-visit-{morning,roll,event,dusk,pick,door,over,filed}`, `v022-intel-agents`.
Scripts: session scratchpad `audit/ca/ca2.mjs` (step runner), `audit/perf.mjs`, `audit/perf2.mjs`.

## States and screenshots (`before/`)

| File | What it shows |
|---|---|
| `fresh-01-open.jpg`, `3h-01-open.jpg` | HQ: the Competitor Analysis tile is locked, "Opens after 3 wins in Dungeon 4". Nothing says what it is. |
| `20h-01-open.jpg`, `20h-02-map.jpg` | The Competitor Map: 8 pins, a campaign strip, four tabs (Map, Intel Division, Briefs, Records); a folder chip "0" top right with no label. |
| `20h-03-dossier.jpg` | The dossier sheet: a wall of text (CEO, premises, five event names, elites, the CEO's phases, three stars), then Back / Choose an agent. |
| `20h-04-agent.jpg`, `20h-05-agent-bottom.jpg` | Field Agents: the applicant's card, today's three applicants, "Recruit Sam", a roster of 16 grey silhouettes, the voucher meter, the voucher rule in small print, then "Send Sam to Brimstone" at the very bottom. |
| `20h-06-visit-start.jpg` | Day 1 of a visit: day track, a "1 · 0/25" chip, HP, ATK, DEF; the scene; an empty diary line; the Build row; "Pair a department: +10% skills"; Manual 1x, ⏭, Start day 1; a "Tap to speed up" tip over the Build label. |
| `v022-morning-01`, `v022-roll-01`, `v022-event-01`, `v022-dusk-01` | The day: the d20 rolls 13 (Break Room); Red Tape offers −1: 12 Break Room, Keep 13, +1: 14 Shop; the event sheet (Water cooler gossip, two choices). |
| `v022-pick-01.jpg` | Level up: 1 of 3 cards with set tags, NEW, Revise and resubmit (2 left), Shred one (1), the Epic pity bar. |
| `v022-door-01.jpg` | A Bullseye secret room: Keycard (0 held), Spend Red Tape, Walk past. |
| `v022-over-01.jpg` | The Field Report: WRITTEN OFF stamp, timeline, best moment, nine reward rows, four paragraphs, Share card / Back to the map / Spend Intel. |
| `v022-filed-01.jpg` | Back on the map after filing. |
| `intel-Intel_Division-01/02.jpg`, `intel-Intel-node.jpg` | The Intelligence Division: 24 nodes in four columns, "Field power 12% of 15%", a node sheet with "File it: 235 Intel". |
| `intel-Briefs-01.jpg` | Market Research: three daily briefs ready to Claim, two Industry Reports with Start. |
| `intel-Records-01/02.jpg` | Hall of Records: best day, longest Overtime, album polaroids, by rival, by class, by agent. |
| `intel-terms.jpg` | The dossier of a beaten rival: Contract Terms, five clauses, "+10% Intel each, never gold". |

## Confusions

| # | Sev | Confusion | Evidence |
|---|---|---|---|
| CA-1 | H | **What is this mode and why play it?** The HQ tile says only when it opens. The map's only explainer is the campaign strip ("eight rival firms, one Site Visit each, harder as you climb"). Nothing says "a solo roguelite run with one of your old heroes: 30 days, earn Intel and crates for HQ". | `fresh-01-open`, `20h-02-map` |
| CA-2 | H | **Is it free? What does a voucher do?** The answer ("Visits are free and unlimited. A voucher adds a Supply Crate…") is 12 px print below a 16-tile roster, the last thing before Send. The header chip "0" (a folder icon) is Intel, but on the agent sheet the meter says "1 Travel Voucher", so a player reads "0 vouchers" and "1 voucher" at once. HQ's tile says "0 vouchers" too. | `20h-04-agent`, `20h-05-agent-bottom`, HQ tile |
| CA-3 | H | **Recruit vs Send.** "Recruit Sam" (tan, full width) sits above the fold; "Send Sam to Brimstone" (the real action) is 5 screens of scroll later. Sending also recruits, so Recruit is a second way to do half the job. | `20h-04-agent` |
| CA-4 | H | **What Intel buys.** It is explained only on the Intel tab's footer and in a Field Report row ("Never gold"). The node names are office jokes (Odds Sheet, Second Pin, Merger Clearance) with the effect only inside each node's sheet. "Field power 12% of 15%" has no "of what". | `intel-Intel_Division-01` |
| CA-5 | M | **The map's order is a zigzag.** Chapter 1 top left, 2 right, 3 top right, 4 left, 8 centre, 5, 6, 7 bottom. The path between plates is not drawn as a sequence. | `20h-02-map` |
| CA-6 | M | **The dossier is a wall of text**: about 120 words before the buttons; the stars, the reward and the voucher are not in it. The primary "Choose an agent" is fine. | `20h-03-dossier` |
| CA-7 | M | **The Field Report is long**: 9 reward rows, 4 paragraphs, "1.25 raid pots", "+0.40 RE" (an internal unit), and "Arcane Memo hit **chimera_liaison** for 128" (a raw ID in player copy: a bug). "Petty Cash prizes" reuses Package A's Petty Cash name for something else. | `v022-over-01` |
| CA-8 | M | **Unlabelled visit HUD**: "1 · 0/25" (level and XP), the sword and shield numbers, "Pair a department: +10% skills" (what is a department here?). | `20h-06-visit-start` |
| CA-9 | M | **Red Tape at the roll**: "−1: 12 Break Room · Keep 13: Break Room · +1: 14 Shop" is clear once learned, but the first roll has no line saying "Red Tape nudges the die ±1; you hold 1". | `v022-roll-01` |
| CA-10 | M | **Unrelated memo queued behind the mode**: "Fine-Tuning is open" (a Strategy Board memo) is in the DOM under the Competitor Analysis takeover on every save from 20 h; it pops when you leave. | dialogs list on every run |
| CA-11 | L | **Contract Terms** are a fieldset in the dossier, below the stars; good, but there is no total ("3 clauses · +30% Intel") next to Choose an agent. | `intel-terms` |
| CA-12 | L | "Tap to speed up" tip sits over the Build label. | `20h-06-visit-start` |
| CA-13 | L | The Briefs dot on the tab is the only hint that 3 briefs (53 Intel) are waiting; the map tab shows nothing. | `intel-Briefs-01` |

## Tap counts (from Home, after the away sheet)

| Task | Path | Taps |
|---|---|---|
| Start a visit | HQ › Competitor Analysis › pin 1 › Choose an agent › (scroll past the roster) › Send Sam to Brimstone | **5 + 1 scroll** |
| File a report | the report opens itself on day-end › Back to the map | **1** |
| Spend Intel (from Home) | HQ › Competitor Analysis › Intel Division › node › File it | **5** |
| Spend Intel (from the report) | Spend Intel › node › File it | **3** |
| Claim a brief | HQ › Competitor Analysis › Briefs › Claim | **4** (×3 for three) |
| Set Contract Terms | HQ › CA › pin › scroll › clause(s) › Choose an agent › scroll › Send | **6 + 2 scrolls** |
| Back to HQ | Menu › Back to HQ | **2** |

## Performance (4× CPU throttle, CDP)

| Moment | Longest task | DOM nodes |
|---|---|---|
| Open the map (20 h) | 107 ms | 334 |
| Pin → dossier | 0 (no long task) | 369 |
| Choose an agent (the roster) | 52 ms ×3 | **464** |
| Open on a finished visit (the Field Report) | **154 ms** (2 tasks, 269 ms total) | 453 |
| Open the map (intel save) | 99 ms | 348 |
| A visit under Auto 4×, 15 s | 185 ms (2 long tasks), 59 fps | 359 |

The heaviest screens are the agent sheet (16 placeholder silhouettes as full cards) and the Field Report (nine rows plus the timeline's 28 chips).

## Real numbers and copy (for the prototype)

- Rivals: 1 Brimstone Solutions (CEO Mortimer Coalbrook; Basement d1–15, Level B13 d16–30; elites Head Caretaker d10, Chief Clamper d20; phase 1 "Cost Control", phase 2 "Redundancy Round"; rule "Lights off"), 2 Undertow Logistics, 3 Ossuary & Quill LLP, 4 Gildmaw Capital, 5 Slagworks Industries, 6 Spire Strategy Group, 7 Pandemonium People Services, 8 Infernal Holdings.
- Stars: Beat the CEO on day 30 · Reach day 45 in Overtime · Beat the CEO without spending Red Tape.
- Applicants: Warden Sam (Ranger, Pierces armour), Doctor Ben (Mage, Hits every foe), Dame Finn (Knight, Shields up every few swings). Roster 0 of 16. 1 Travel Voucher, next in 8 h.
- Visit start: Lv 1 0/25 XP, HP 1.3K/1.3K, ATK 59, DEF 68. Rooms: Reception, Facilities, Boiler Room, Lost and Found.
- Roll 13 → Break Room; Red Tape 1: 12 Break Room / 14 Shop. Event: Water cooler gossip: Take a water break (heal 20% HP, reveal the next 3 days) / Walk past.
- Pick at Lv 3: Office Snack Stash (+15% max HP), Ergonomic Workshop (+15% DEF and RES), Arcane Memo (every 3rd swing 100%, ignores 30% DEF); Revise and resubmit (2 left), Shred one (1).
- Field Report (Scout Leon, day 28, WRITTEN OFF): Expense claim 4.0M gold (capped at 1.25 raid pots), Intel +41, Souls 4.7K, Supply Crate ×1, Field Kit ×1, Nemesis intel filed, Seniority +1 (+3% every stat).
- Intel Division: 13 Intel held; Field power 12% of 15%; Combat Pay +3% speed 235 Intel; Self-Defence Course 70.
- Briefs: Reach day 8 at Brimstone +15, Beat 2 elites in one visit +18, Hold 3 Facilities skill levels +20; Industry Report weeks 0–1 +60 and a polaroid.
- Contract Terms: No Break Room before the CEO · Foes +10% · One fewer reroll · Elites bring two aides · Mysteries cost 5% HP to open; +10% Intel each.

## Art used

`public/art/` (as the components resolve it): `backgrounds/company_map.webp` (the map), rival CEO stand-ups and logos (`siteVisit/visitArt.tsx`), agent sprites (hero art), the walk panels per biome, the d20, card icons, the Intel folder icon, stamps (WRITTEN OFF / APPROVED). Exact paths are listed in the prototype's `art.md`.

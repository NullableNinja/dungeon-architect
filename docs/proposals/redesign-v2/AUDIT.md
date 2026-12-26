# Redesign v2: confusion and optimization audit of v0.30.0

**Date:** 2026-12-26 UTC. **By:** the Redesign v2 orchestrator. **Build:** local `npm run build` of `7e901f9`
(v0.30.0) served by `npx vite preview`. **Viewport:** 390×844, touch, mobile, DPR 1, headless Chromium.
**Saves:** `tests/fixtures/saves/fresh.json`, `3h.json`, `20h.json` (seed `golden-a`). Before-screenshots of every
screen named here are in [`kit/before/`](kit/before/) as `<room>-<save>.webp`; capture more with
[`kit/tools/snap.cjs`](kit/tools/snap.cjs).

**Method.** A scripted walk (Playwright) of each save: boot, the away sheet, the raid statement, all four tab roots
(scrolled and unscrolled), the Menu, the Tavern, the Forge, and the first eight steps of a raid from Defend, recording
the accessibility tree, DOM nodes, long tasks, image bytes, words and numbers on screen. Then a cold read of every
screenshot asking: would a new player know what to do, what this means, and why that happened? This is not a
substitute for Tommy's or a stranger's playtest; it is the designer's read.

**Limits.** I could not drive every Town building interior headlessly (see F-18); lanes capture those with `snap.cjs`
through the HQ tiles. The numbers are a headless desktop CPU, not a phone; treat them as relative.

---

## 1. The ten worst confusions

| ID | Where | What a new player sees | Why it confuses | Rule |
|---|---|---|---|---|
| **F-01** | First Defend (fresh) | A full-page "Incident Report" (case DA-1-1, filed by, party, threat, purpose of visit, a big hero portrait, a quote) before any board. | 274 words before the first action; the one useful sentence ("Defend it by sending them through traps and staffed rooms") is buried in paragraph 1. | C2, C7 |
| **F-02** | Town (all saves) | One building on screen (Tavern); "Main Street 2 of 14 · 3 to do" chip; the rest of the 14 places are off-screen left/right. | The things that need you are hidden on a scrolling street; you find them by walking. 7 of 14 buildings are locked on a fresh company and still take street space. | C11, C2 |
| **F-03** | Dungeons tab (3 h, 20 h) | The board, plus three stacked notices: "Orientation: a two-minute guided raid [Take it] [No thanks]", "Floor plans renovated [Read] [OK]", "NOW: Post all 11 idle monsters [Office]", plus Projects, Edit, Office, Defend. | Five competing calls to action; two tomato buttons plus Defend; tutorial offered as a banner at 20 h. | C1, C9 |
| **F-04** | Town signs, HQ tiles, A–Z | Every place has two names: "Forge · Facilities & Maintenance", "HR · Mergers & Acquisitions", "Training Centre · Careers", "Archive · Case Files", "Shareholder Relations · Investor Buyout", "Notice Board · Daily Briefing", "Boardroom · Souls and the Board". | Which word do I look for? The HQ tile says "Buyout", the street says "Shareholder Relations". | C6 |
| **F-05** | Crew grid (20 h) | 30 tiles each carrying a dungeon chip (D13), level, power (30.0K), posts fraction (2/3), Idle chip: **160 numbers** and 731 words on one screen. | No idea which number matters or what 2/3 means on a monster. | C3, C12 |
| **F-06** | Gear / Forge (3 h) | HUD gold `7,834` and bones `9,742`; body repeats bones as `9.7K BONES` and adds `GEMS 0`; buttons cost bones *and* gold. | Four currency displays, one shown in two formats on the same screen. | C5, N1–N2 |
| **F-07** | Raid statement (3 h, 20 h) | "Quarterly Statement", ACCOUNT/RE, a stamp, then five actions: Details, Case files / Get stronger · 4, Back to the dungeon, Next raid. | The outcome is clear, but *why* (only in a side card) and *what next* compete: two big buttons at the bottom, three more above. "Quarterly" is a banned word (DEC-031). | C10, C1 |
| **F-08** | Tavern (fresh) | "0 the next frontier hire"; a paragraph about 7% price steps for the first 11 hires and a flat 75 gold after; "Hire 1 · 0 cheapest seat first · one reveal"; three candidate cards each with three lines of rules text. | The price model is explained before you've hired anyone; the button label is a riddle. | C7, C4 |
| **F-09** | Raid fork (fresh) | "The corridor forks — herd them:" two cards with "lands on Build Permit · a free upgrade · ✕ Helps them" and "AUTO-PATH PICK". | "Herd", "helps them" and "auto-path pick" are new words on the very first fork. Which choice is good for *me*? | C3, C6 |
| **F-10** | Away sheet (3 h, 20 h) | A taper explanation ("Supervisors earn full pay while you play and for 30 min after you leave, then less and less: this stretch paid about 56 min. They stop at 12 h."), plus three collect buttons. | A paragraph of pay maths where one number would do; three ways to say "Collect". | C7, C1 |

## 2. Everything else

| ID | Finding | Rule |
|---|---|---|
| F-11 | The Defend tab carries status text ("Risky", "Boss room empty") that changes per screen; on Gear it sits next to two other tomato buttons. | C1, M-c |
| F-12 | No screen says "you're done for now". HQ's in-tray says "All caught up… A good place to stop" (good), but the hubs never do. | C2 |
| F-13 | Three entrances to most rooms: a Town building, an HQ tile and an HQ quick-link chip row (Dungeons, Crew, Tavern, Gear, The Forge) that duplicates the tab bar. | C6, §5 |
| F-14 | Systems introduced by name only: Projects, Strategy Board ("8/40 Ready"), Buyout ("52 shares offered"), Directors, Item Audits, Auto-merge. | C4 |
| F-15 | Locked items vary: some say "Opens after Dungeon 3" (good), the Forge tab shows a lock while it is open, Auto-merge "Opens at Manager (rank 3)" uses a rank name the player hasn't seen. | C8 |
| F-16 | Two words for one thing: desk/post/seat; staff/crew/employees; claim/collect; Shift/Raid/Quarterly; manager/supervisor. "Stuff every desk · 350.0K gold · Hire 276 · 276 desks open" on Crew at 20 h. | C6 |
| F-17 | Deltas rarely shown where you look; the statement shows takings, but an upgrade on Gear or HQ shows no "+N power" at the tap. | C15 |
| F-18 | **Possible bug, verify:** after some taps (the Town directory's entries, a forced tap on an off-screen building) the whole app shifts sideways inside the viewport (the document scrolls horizontally), leaving a strip of background. Seen in 20 h headless runs; not yet reproduced by hand. Lane 1 to check on Town. | — |
| F-19 | Raid HUD: 3 status lines ("Mini-boss · turn 8 UNSTAFFED", "nobody posted: they walk through", "HERE … AHEAD …") over the board; with the party header and dice tray the scene is ~55% of the screen, under M1's 65%. | M1, Board |
| F-20 | HQ at 20 h: a dark rank banner, a search field, an in-tray, a 3×4 tile grid with two numbers each and a quick-link row: three navigation systems on one screen. | Hub |

## 3. Performance (measured)

DOM nodes are the whole document after the screen settles; "long task" is the longest main-thread task seen while
opening the screen; image KB is encoded bytes of all images loaded so far in the session.

| Screen | fresh | 3 h | 20 h | Budget (LANGUAGE §8) |
|---|---|---|---|---|
| Town | 298 nodes · 132 ms (boot) | 313 · 62 ms | 326 · 101 ms | Hub ≤ 500 · 50 ms |
| Dungeons tab | 501 · 64 ms | 583 | **805** | Hub ≤ 500 |
| Crew | 172 | 577 | **674** (30 tiles, no windowing) | List ≤ 600 |
| HQ | 190 | 193 | 210 · 66 ms | Hub ≤ 500 |
| Gear / Forge | — | **1,301** · 70 ms · 428 KB | **1,587** · 67 ms · 458 KB | List ≤ 600 |
| Raid board | 488 | 573 | **747** | Board ≤ 700 |
| Raid statement | — | 179 | 177 | Ceremony ≤ 300 |

Wins to chase: window the Gear inventory and Crew grid; render only the visible board's rooms; defer the street's
off-screen buildings; split the first Town paint (132 ms) from boot.

## 4. Words and numbers on the first view

| Screen | Words (fresh / 3 h / 20 h) | Numbers | Note |
|---|---|---|---|
| Crew | 93 / 612 / 731 | 20 / 128 / 160 | F-05 |
| Tavern | 268 / 260 / 304 | 25 / 22 / 27 | F-08 |
| First raid report | 274 | 23 | F-01 |
| Away sheet | — / 224 / 198 | — / 36 / 35 | F-10 |
| Town | 136 / 124 / 131 | 23 / 19 / 18 | fine; the problem is what's hidden (F-02) |

## 5. Taps today for the five most frequent verbs (from Town)

| Verb | Taps today | Path |
|---|---|---|
| Roll (start a raid) | 3 (fresh: Defend → read the report → Open the doors → Roll = 3) | Defend, Open the doors, Roll |
| Hire | 2–4 | walk the street to the Tavern (0–2), Go in, Hire |
| Upgrade gear | 3 | HQ, The Forge, Optimise and upgrade |
| Equip best | 3 | HQ, The Forge (Gear), Auto-equip best gear |
| Post idle crew | 2 | Crew, Stuff every desk |

Lanes report their after-counts against these.

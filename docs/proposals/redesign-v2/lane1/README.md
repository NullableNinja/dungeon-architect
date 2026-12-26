# Redesign v2 · Lane 1: the core loop

**Rooms:** Town → Dungeons → Raid → Battle → Results → back. **Status:** prototypes ready for the orchestrator's review;
design proposals for Tommy; no game code changed. Open any `index.html` straight from disk (no build).
Evidence: [the before audit](_audit/AUDIT.md) (64 live v0.30.0 screenshots at 390×844, tap counts, render cost).

| Room | Prototype | States | Type |
|---|---|---|---|
| Home, direction A: a quieter street | [town-a/](town-a/index.html) | fresh · 3 h · 20 h · busy · all caught up · Ready for D14 | hub |
| Home, direction B: office tower | [town-b/](town-b/index.html) | same | hub |
| Home, direction C: the ledger | [town-c/](town-c/index.html) | same | hub |
| `town/` | [town/](town/index.html) | redirect to the current pick (A), keeping the state hash | — |
| Dungeons tab | [dungeons/](dungeons/index.html) | fresh · fresh posted · 3 h busy (11 idle) · 20 h (40 tiles, Endless entrance) · Ready for D14 · intro.b11 | hub |
| Raid | [raid/](raid/index.html) | event (live events) · intro.b1 · intro.b1-speed · intro.b6 · intro.b7 · first raid · roll · fork · card shrine · build permit · memo · boss alarm · after a lost boss fight · autopilot | board |
| Battle | [battle/](battle/index.html) | intro.b1 (1×) · first raid Mini-boss (lost) · room fight (lost) · D2 Mini-boss (lost) · 40 h Mini-boss (won, incidents) | board |
| Results | [results/](results/index.html) | intro.b2 · intro.b3 (safe escape) · intro.b9 (D1 clear) · fresh repelled · repelled D2 · escaped 3 h · 20 h · clear + stop cue | ceremony |

**The flow connects:** Town's Defend or Next card → Dungeons → Defend → Raid (Roll; fork → battle → card shrine →
build → memo → alarm → battle) → Results → Next raid / Back to Dungeons. Each link keeps the company (`#fresh`,
`#3h`, `#20h`). Links to lane 2 (Tavern, the shared Staff sheet at `#d=<n>`), lane 4 (HQ, Remodel), lane 5 (Menu, Handbook) and `events/` (the roll multiplier) use the ROOMS.md ids.

**Real numbers.** `_shared/saves.js` and `_shared/battles.js` were generated once from `tests/fixtures/saves`
through the v0.30.0 engine (decodeSave, threatRead, getStronger, monsterPower, roomName, and the fights'
`battle.events`), by a temporary vitest script that was not committed. The first raid's party and fight come from
`startRaid(fresh, 1)` after one Final-boss guard is posted to the Mini-boss. Where the live game showed a number the
saves do not hold (the first statement's +270 gold, the HUD after Collect), the prototype uses the live screenshot's
number and says so in a comment.

## Top confusion fixes
1. **Start a raid in 2 taps, nothing below the fold.** The Incident Report becomes a folder card on the board; the
   first Roll is the start (was 3 taps + a scroll to y = 1,213 px).
2. **One clock and one goal on the raid.** “Down all 2 before the Final boss” + an alarm track with the three boss
   rooms and “Mini-boss in 8 rolls” (was three clocks: “3/12”, “turn 4”, “in 1 turn”). Odds on LANGUAGE's one scale.
3. **A lost boss fight is stated.** A battle result card (what happened, why in numbers) and then the raid caption
   (“Mini-boss lost. Garran walked on with 380 HP (63%)”) — before any card shrine.
4. **The statement answers what / why / next, and its fix is row 1 of Get stronger**, so the two cannot disagree; the
   bar is hidden so Next raid and Defend no longer compete.
5. **One Next card on each hub, one notice at a time.** Dungeons: empty boss room → idle monsters → the next party.
   Town: takings envelope → next step, with “+N more”. Coach marks and toasts leave the boards.
6. **Posting on the board.** Boss rooms are plates with faces, posts and power; drag a face or tap twice; no Save
   step; Undo with the power delta; a move says what it leaves empty.
7. **Choices say whose they are.** Every fork, card, permit and memo option is tagged Good for you / Good for them in
   words and colour (was “✕ Helps them” on a card for your own crew).
8. **Battles show HP numbers per unit**, a stake line (“Lose and Garran walks on to the Mid-boss”) and incidents only
   when one is coming, with what it does.

## Taps (before → after)
| Task | v0.30.0 | Prototype |
|---|---|---|
| Start a raid (Town or statement) | 3 + scroll | 2 |
| Post in an empty boss room (someone idle) | 2 | 1 drag or 2 taps |
| Post in an empty boss room (nobody idle) | 4 | 2 |
| Post every idle monster | 1–2 | 1 |
| Read why you lost (full picture) | 2 (and the two disagree) | 0 |
| Read why a mid-raid boss fight was lost | not shown | 0 |
| Collect takings | 1 (blocking sheet, 3 verbs) | 1 (envelope) |
| Change autopilot | 3 | 2 |

## Performance (DOM nodes in the phone; longest task at 4× CPU)
| Screen | v0.30.0 | Prototype |
|---|---|---|
| Dungeons board | 505–816 nodes · 252–365 ms | ~110–200 nodes · one canvas draw |
| Raid board | 492–836 nodes · brief 113–163 ms | ~170 nodes |
| Battle (raid screen + panel) | 545 | ~90 |
| Town | 298–326 · 0 ms | ~90–150 |
| Statement | 160–179 | ~130–170 |

The game-side idea behind the board numbers: draw tiles, posts and badges on one hit-tested layer (a canvas, plus an
off-screen tile list for screen readers) instead of a button and up to three badges per tile.

## Decisions
The orchestrator approved (round 3): Auto-pick with the visible stop rule; the N8 odds mapping; Petty Cash out of the statement with no hand-off line. The mini-boss room is now the **Duty Office** (LANGUAGE §2 @ 9733596). Dungeon 1 hides locked places rather than greying them.

## Proposals for Tommy (naming only; no rule change) — as first sent
- **Autopilot “Auto-path” → “Auto-pick”** (LANGUAGE bans “auto-path”), and show Auto-continue's existing stop rule:
  “Stops after 2 escapes in a row, and at every dungeon clear.”
- **Odds mapping** (LANGUAGE N8) from the engine's 4 test fights: 4 wins Easy · 2–3 Fair · 1 Risky · 0 Long odds.
  Today's seals are Favoured / Even / Risky on different cut-offs; the orchestrator should confirm the mapping.
- **“Interim Supervisor”** (banned word) is called a stand-in Supervisor in the first statement's notice; the final
  word belongs to lane 2 (Temp Agency and supervisors).

No gameplay rule changes. Everything else is presentation and flow.

## Following LANGUAGE v1.2 (merged in)
- Bones fold into gold: no bones on the statement, the Town or the build cards. Petty Cash moves to live events: it left
  the statement. Daily Briefing and Case Files are one place on the Town street: **Memo from the Board**. “Acting
  supervisor” on the first statement.
- Hand-offs: cross-dungeon posting opens lane 2's Staff sheet; the first-raid tip is one `K.coach` line (the intro owns
  its words); a **Multiplier ×1** chip is reserved on the raid board for the live-events Multiplier ×2 / ×5 (Red Tape).
- Not tacky (§6): Town labels are quiet Nunito strips, at most three badges on the screen, one tomato, one mustard fill.
- Board and ceremony rooms use the kit's `k-nobar` shell.

## Round 2 (orchestrator review round 1, Tommy's Town note, the D1 intro beats)
- **Home is open** (Tommy: the Town “looks tacky”). Three directions on the same data (`_shared/town.js`), each with a
  “why it reads less tacky” note in its summary: **A** a quieter street (the approved diorama, quiet labels, ≤ 3
  badges), **B** the office tower (floors are departments, management up top, the Dungeons in the basement), **C** the
  ledger (today's page of what is waiting, a drawer of department tabs). `town/` forwards to the current pick. Each answers “what next” with one Next card and
  reaches every department in one tap.
- **Dungeons**: one Endless Dungeon entrance card (locked before D3; the endless designer's words, draft numbers);
  “Ready for Dungeon 14” (L3) outranks the Next card and badges the tab; “Hire more at the Tavern” links to lane 2;
  cross-dungeon posting opens `lane2/staffing/index.html?d=<n>#<state>`.
- **Intro beat states** (ids keyed to the intro designer's beats; copy marked draft): raid `intro.b1` (hand roll, no
  Auto or Speed chip, Skip tour on the HUD), `intro.b1-speed`, `intro.b6` (Auto unlocks), `intro.b7` (first fork);
  battle `intro.b1` at 1× (stand-in log until the staged seed exists); results `intro.b2`, `intro.b3` (safe escape,
  next = Hire), `intro.b9` (D1 clear, Acting supervisor, Collect); Dungeons `intro.b11` (D1 only, Ready for D2).
- **[Tommy]** proposal carried from the intro designer and shown in `intro.b3`: nothing is stolen in Dungeon 1 losses.
- **F-18** (Town sideways shift): not reproduced on v0.30.0 at 390×844 (no save, 3 h, 20 h; open, Walk right ×4, a
  touch swipe): scroll width 390, no horizontal offset.
- **D1 details from doc 74** (the intro designer's final): one boss room (the Heart) at roll 12 in Dungeon 1; Speed at
  2× only; "Tour N of 12"; the shipped story parties (raid 2 The Unpaid Investigators, raid 3 The Pocket Patrol, raid 4
  their rematch, raid 5 The Platinum Inspectors); Mosswick Dampwell as Acting supervisor; D1 escapes get the FILED
  stamp and no stars (stars start at D4); Ready words "your crew out-powers its boss ×1.3". The raid-3/4 states keep
  Garran's art as a stand-in hero.
- **A10** (results shifted sideways after a loss): not reproduced on v0.30.0 (3 h and 8 h loss statements, open, 2.5 s,
  Get stronger open/closed: scroll width 390, scrollX 0); likely a driver artefact.
- **Live event state** (`raid#event`, the events designer's spec): Multiplier chip in the dock (×1 / ×2 · 1 Red Tape /
  ×5 · 4 Red Tape, resets each roll), hot-faces strip and "3 of 6 faces hit" on Roll, sticker badges (≤ round(N/8)) and
  the Jackpot chest at N/2, the Pending Tray and streak in the loop's centre, a Multiplier row in the Auto sheet. The
  earlier reserved Multiplier chip on non-event boards is gone (only during an event, on the frontier board).

## Round 4: Tommy picked the street ("it looks like shit right now")
- Tommy's follow-up: the art itself is cheap and clip-art-like, empty and flat, the UI sits on top, too cartoonish. So
  **[the art request](TOWN_ART_REQUEST.md) is the main deliverable**: a paste-ready ChatGPT queue item (art direction,
  one camera, S1–S3 asset table, manifest v2 with `edge: false` and `sign` boxes, validator checks incl. the seamless
  strips, contact sheets, and the engineering note that the processor's baked die-cut edge must be skipped). The
  variants below are labelled **layout and lighting, final art pending**.
- Three street treatments from existing art plus CSS, all on one engine (`_shared/street.js`, `street.css`,
  `townart.js` = the art library's lit-window boxes): **[A1 Dusk walk](town-a1/index.html)**, **[A2 After hours](town-a2/index.html)**,
  **[A3 Street level, in the fog](town-a3/index.html)**. Each has 390×844 screenshots (`shot-fresh/3h/20h.webp`).
- What all three do: five layers with parallax (sky with the volcano, the lit skyline ridge, facades on one ground line
  at one scale, the road, lamps); a colour grade that dims the baked white edges; lit windows from the art library's
  boxes; lamp pools, fog and embers; brass sign plates carrying name and status (no white label boxes); one beam on the
  next place, centred when the street opens (no red dots); a chevron and a lot where the street goes on.
- [The art request](TOWN_ART_REQUEST.md) for ChatGPT: facades without the die-cut edge in one perspective, steps, window
  light maps, sign brackets, a two-layer skyline, pavement, props, lamp heads, a lit-door frame.
- **Edge test** ([town-a2-noedge](town-a2-noedge/index.html), compare images in its folder): A2 with the un-baked
  masters from `art-source/town-library/<id>/<id>-base.png` (no 9 px white die-cut edge). Clearly better: the facades
  sit in the scene instead of floating on a white halo. Prototype only; the live switch is the processor skipping the
  bake for the Town (lead).

## Round 5: Tommy's mock, one place per screen (town-a4)
- Tommy's ChatGPT mock ([reference/tommy-chatgpt-street-mock.webp](reference/tommy-chatgpt-street-mock.webp)) is the
  target for look and layout. **[A4](town-a4/index.html)** builds its layout with real states (fresh, 3h, 20h, Ready, all
  caught up, intro B4): one place centred per screen with neighbours peeking in; ‹ › arrows plus swipe (scroll-snap,
  one stop per place); the head "Main Street · 2 of 9 · 5 to do" with **Directory** (every place, status and to-dos;
  closed places say when they open; D1 hides them); the place card (name, status, second line, one tomato **Go in**;
  on Dungeons the second line is the takings with Collect); "+" on the HUD stubs ([Tommy] proposal against C5).
- Art from what we have, edge-free masters: dusk sky, two back rows of the town's own facades in shadow with lit
  windows and chimney smoke as the skyline, bunting, a lamp between places, kerb, wet cobbles with reflections and
  warm pools. Shots: `town-a4/shot-{fresh,3h,3h-tavern,3h-directory,20h,ready}.webp`.
- [The art request](TOWN_ART_REQUEST.md) now names the mock as the primary style reference: each facade is a full
  painted scene piece framed for one place per screen (560–720 × 900, no empty headroom, silhouettes in the lit windows,
  an emblem instead of a sign plate), a chimney-smoke part, a sagging bunting tile, and a side-by-side with the mock in
  acceptance.

## Round 6: the v2 skin from Tommy's mock-ups
- Kit re-taken from claude/redesign-v2 at 2d79bd7 (kit, reference/, LANGUAGE §6b).
- **Town is now home direction D: [town-d](town-d/index.html)** (was town-a4; `town-a4/` and `town/` forward to it).
  It uses the kit's street pieces: `.k-arrow` squares, the `.k-place` card with one deep-red Go in, the outlined
  Directory, the display face for the district and the place name, cream HUD pills with no "+" (§6b), and the dark bar
  with Defend as a dark tab. The mock is `../reference/tommy-chatgpt-town-street.png` (my earlier WebP copy is removed).
- **Dungeons:** the Next card's button is the room's one deep-red primary (Post all / Post / Party / Go); the lens is an
  outlined tool. The board now starts under the Endless card whatever its height, and the run plates sit inside the board
  area (the panel inset and the new type sizes had pushed them under the card); the "31.3K power" line no longer wraps.
- **Raid:** the room is on the paper panel (status strip and dock on paper, the board art stays dark); Roll is the one
  deep-red primary; Autopilot, Multiplier and Speed are outlined tools; fork cards and the card shrine are gold-framed
  choice cards.
- **Battle:** stake line and team totals on paper; Speed and Skip to the result are outlined tools; the result card's
  Next raid / Continue is the one deep-red primary.
- **Results:** already paper; Details and Get stronger are outlined tools; Next raid is the deep-red primary.

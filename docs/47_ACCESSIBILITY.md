# 47 — Accessibility and readability (v1.0 W5, C9) and the slow taps (W8, C10)

Plan: [doc 43](43_V1_PLAN.md) W5 (criterion **C9**, WCAG 2.2 AA where feasible) and the open W8 performance item (**C10**).
Change `20261224-claude-v1-a11y-001`. Findings: [Jun's audit](audits/2026-12-24-jun-ux-a11y.md) JUN-21 to JUN-29; roadmap rows
R-031, R-033, R-034, R-042, R-048, R-056, R-077, R-087, R-088 ([doc 41](41_AUDIT_ROADMAP.md)).

No rule, engine or save change. Two settings fields were added (`font`, `textSize`); older settings read as the defaults.
Most of the work is one stylesheet on the theme's tokens, `src/v04/ui/a11y/a11y.css`, loaded last, and two small modules,
`a11y/textPrefs.tsx` (the Settings › Text choices) and `a11y/announce.ts` (the live region).

## 1. How it was measured

| Tool | What it does | Where |
|---|---|---|
| `tests/e2e/a11y-probe.mjs` | Manual probe. Loads golden saves at 390×844 (touch, reduced motion), visits Dungeons, Crew, Gear, Hire, HQ and Company (or the raid for `raid-*` saves). Per room it reports: text runs under 12 px over the whole document; axe-core 4.14 with the WCAG 2.0/2.1/2.2 A and AA tags plus best practice; low contrast against the nearest solid background; horizontal overflow and clipped text. `ZOOM=2` sets the browser's default font size to 32 px (DevTools `Page.setFontSizes`, what a 200% system text setting does). | committed |
| `tests/e2e/a11y.e2e.mjs` | The gate, run with the phone smoke on `phone` (390×844) and `small` (360×640). See §9. | committed |
| `tests/v1-a11y.test.tsx` | 29 jsdom tests, including an axe-core run over every room for the structural rules (names, roles, ARIA). See §9. | committed |
| `tests/e2e/perf-taps.mjs` | Manual probe: the three slow taps on the 20-hour save at 4× CPU, tap to painted frame and the longest task after. | committed |
| CVD screenshots | A Machado (2009) colour-vision matrix applied to the page as an SVG `feColorMatrix` filter (protan, deutan, tritan, severity 1). | scratch script |

Axe is injected as a DevTools expression, so the game's CSP (`script-src 'self'`) stays on during the checks.

## 2. Text size (R-031)

Every explicit size in the shipped stylesheets that was under `.75rem` (12 px) is now `.75rem` (or 12 px): 190 declarations in
27 files. The browser's `<small>` (0.83em, which took 13 px captions to 10–11 px) is
floored with `small { font-size: max(.75rem, .83em) }` in the theme. The small-caps labels' tracking went from .14–.16em
to .08em (JUN-23's advice), which keeps "Dungeons" in the bar and "Staffing plan →" on one line at the larger size.
A unit test scans every stylesheet under `src/v04/ui` for a size under the floor.

Text runs under 12 px (whole document, 390×844):

| Save | Dungeons | Crew | Gear | Hire | HQ | Company | Raid |
|---|---:|---:|---:|---:|---:|---:|---:|
| fresh, before | 26 | 25 | 11 | 19 | 20 | 17 | |
| 3 h, before | 44 | 130 | 72 | 18 | 15 | 19 | |
| 20 h, before | 60 | 160 | 71 | 19 | 14 | 21 | |
| raid stages, before | | | | | | | 32–63 (Incident Report 63) |
| **every save, after** | **0** | **0** | **0** | **0** | **0** | **0** | **0** |

Smallest before: board sticky notes 8.96 px, labels 9.92 px, bar labels 10.56 px. The exceptions the floor allows: none in
CSS; inline SVG glyphs and the art carry no text.

## 3. The readable-text setting (R-042)

Settings › **Text**: a **Readable text** switch ("Plain letters instead of the hand-lettered titles, buttons and notes")
and a **Text size** choice, **Normal / Large**, saved with sound, vibration, speed and autopilot.

- Readable text sets `data-font="readable"` on `<html>`, which points the theme's three hand-lettered tokens
  (`--v9-brush` Caveat Brush, `--v9-hand` Patrick Hand, `--v9-plan` Architects Daughter, and the older `--display`) at the
  body face, Nunito. Headings, primary buttons and Defend take weight 800 (the brush face had only one weight). Nunito is
  already bundled, so the switch costs no download.
- Large sets `data-text-size="large"`: the root size goes to 112.5%. Every size in the theme is in rem, so the whole
  interface, the 12 px floor included, steps up. At Large the bar uses the two-row layout of §6, so its labels fit.
- An unknown stored value falls back to the default (as the autopilot mode already did).

Screenshots: `font-hand-*.png`, `font-readable-*.png`, `font-readable-large-*.png` (Dungeons, Crew, the raid, Settings).

## 4. Contrast (R-048)

Fixed with token values and token pairs in `a11y.css`, not per-screen colours. The token matrix (WCAG ratio):

| Pair | Before | After | Fix |
|---|---:|---:|---|
| Focus ring on the basalt frame (header, bar, raid top and controls) | 2.94 (sky-dk) | 7.27 / 9.39 | `--v9-focus-dark` (ember-lt) inside the frame; `--v9-focus` (sky-dk, 3.9 on paper) elsewhere |
| White on the uncommon rarity badge | 3.53 | 5.10 | `--a11y-r-uncommon` #2e7d3e for the badge |
| White on the legendary / absurd badges | 2.56 / 2.59 | ink 5.14 / 5.08 | these two badges take ink text |
| White on a good hope pip (teal) | 3.62 | 6.52 | teal-dk |
| "Auto-continue pick" chip, cream on sky-dk | 4.14 | 7.2 | blueprint |
| Small "danger" text (tomato on the page) | 4.46 | 6.04 | already tomato-ink through `--hot`; checked by test |

Unit tests compute these ratios from the token values in the stylesheets. axe-core in the browser reports no
`color-contrast` violation on any room (most surfaces are paper textures, which axe marks "incomplete"); the probe's own
solid-background check finds one false positive (the selected build-site option, whose cream face is a background image
the walker skips to the dark base colour underneath; checked by eye in `raid-build`).

## 5. Non-colour cues on the board (R-056)

Each tile side now has a ring **pattern** drawn in the keyline ink over its coloured band, so the side reads without colour:

| Side | Colour | Pattern |
|---|---|---|
| Danger (your rooms and traps) | tomato | solid band |
| Hero aid | teal | split by a keyline through the middle (double) |
| Loot | mustard | dashed |
| Your perk | sky | dotted |
| Bosses | plum | their own rectangular rooms (no chit) |

The legend's chits, its section swatches and the Legend pill's dots carry the same patterns, and the legend now says
"Ring colour and pattern say whose side a tile is on (solid: danger; split: hero aid; dashed: loot; dotted: your perk)".
Checked with the CVD filter at 390×844 (`cvd-board-{normal,protan,deutan,tritan}.png`, `cvd-legend-*.png`): under
tritanopia Hero aid and Your perk (ΔE 17 in JUN-25) are a split ring and a dotted ring; under deuteranopia Danger and
Loot (ΔE 28) are a solid and a dashed ring. A rarity letter on gear cells followed in `20261224-claude-v1-polish-001` (§10).

## 6. 200% text (R-088) and landscape (R-077)

**200% text** (browser default font 32 px; `zoom200-*.png`): no horizontal scrolling and nothing cut off in any room.
`a11y/textPrefs.tsx` marks `data-big-text` on `<html>` while the root text is 150% or more (measured, so the browser
setting, the phone's text size or the in-app Large plus a system setting all count). With it:
- **the bar** puts Defend on its own row and the four rooms on the row below (a 200% "Dungeons" is wider than a quarter of
  a phone; bar labels stop at 150%, the only text capped);
- the header's rank title and wallet wrap; the room header's one-liner wraps (always, any size);
- two-up rows (Crew's Auto-merge / Staffing plan, Gear's balances and buttons, the goals strip) become one column; Gear's
  section tabs, filter chips and sort chips wrap; HQ rows put their badge under the name;
- the raid: the title and wallet wrap, the party's heroes stack, the Legend button drops under Here / Ahead (it used to
  overlap "Supervisor on Duty"), and the controls take two rows (the 4× speed button was off-screen).
- In the raid column only the board gives up height (the ticker's second line was cut under the Autopilot row at any size).

**Landscape phones** (844×390; `land-*.png`), `@media (orientation: landscape) and (max-height: 540px)`:
- the frame is compact: rank, wallet and Settings on one line, a flat bar with icons beside labels, Defend 48 px tall;
- the raid splits in two: the board on the left at full height (sticky), the party, alarm, threat, ticker, Autopilot and
  controls on the right. Before, the board was a 30 px strip under the controls.

## 7. Focus, names, roles and the live region (R-033, R-034, R-087)

**Focus (take, trap, return) in every dialog.** One hook, `useDialogFocus` (focus.tsx, renamed from focus.ts), now also used by: the Grand Opening
ceremony, the Welcome aboard polaroid (whose "Tap to file" is a real button now), the champion card, the reward reveal,
the chest reveal, the other-tab notice (alert dialog), the card shrine and the memo (now `role="dialog"` with
`aria-modal`), and the build site (a non-modal sheet: it takes focus and returns it without a trap, so the board stays
reachable). The Spotlight already took and returned focus; it now traps Tab between its tip and the control it points at
(`useFocusTrap`, several roots). The Remodel editor (owned by the balance team; attributes only there) is wrapped in a
`DialogScope` that waits for its dialog to load, then takes, traps and returns focus; its tray row is focusable. When a sheet that opened by itself closes (the away sheet over an Incident Report),
focus goes to the dialog underneath instead of the page body. A drawer's scrolling body is focusable (keyboard scrolling
of a drawer with no controls, such as the board legend).

**Names that match visible labels (WCAG 2.5.3) and correct roles.**
- The rank badge, wallet, Defend, HQ rows, goal cells and the roll button are named by their visible text; extra words
  are screen-reader text appended after it (`.a11y-sr`), or a description (Defend's status line is its description,
  hidden from its name).
- Board tiles: the number badges (level, desks, steps) are drawn from `data-badge` and hidden; the name says what they
  show: "Manage The Quiet Wing, 1 of 1 desks filled, 2 steps away, the party is here". Boss rooms start with their visible
  text and end "Staff the Mini-boss room" (the Spotlight targets `[data-boss-room]` now).
- `role="listitem"` on buttons (Gear's grid, the Blacksmith, the Crew item picker, Directors, the Audit picker): the
  containers are labelled groups of buttons now.
- `aria-label` on role-less elements (the rank meter, battle HP bars, the statement's gear pour): `role="img"`.
- The raid's title is its page's one `h1`.

Axe, serious and critical violations (rule (nodes)), before → after:

| Screen | Before | After |
|---|---|---|
| Dungeons | label-content-name-mismatch (7–14) | 0 |
| Crew | label-content-name-mismatch (2–5) | 0 |
| Gear | label-content-name-mismatch (2–5); aria-allowed-role (60, moderate) | 0 |
| Hire | label-content-name-mismatch (2–8) | 0 |
| HQ | label-content-name-mismatch (7–14) | 0 |
| Company | label-content-name-mismatch (3–6), aria-prohibited-attr (1) | 0 |
| Raid (roll, fork, pick, build, memo, battle) and the Incident Report | label-content-name-mismatch (1–9), aria-prohibited-attr (3) | 0 |
| Drawers: away sheet, Settings, Everything, Personnel file, Handbook, board legend | (not measured) | 0 |

Left at moderate: `heading-order` on Crew and on the raid's card shrine, memo and Incident Report (an `h3` under the
`h1`). Moderate is outside C9's bar; it is in §10.

**The live region (R-087).** One polite region (`#a11y-live`, `role="status"`, atomic), made at start-up and never
re-keyed. It reads: each landing once the token lands ("Rolled 4." and the landing's line from the raid log), each
fight beat's caption (lowest priority), workplace incidents and event cards, the Bullseye / So close callout and trap
combos (lowest), the result on the statement ("Raid repelled. The Office Archaeologists. +1.2K gold", never dropped), the
Auto-continue countdown once, and every toast. At most one line per 1.4 s; a waiting line is replaced by a more important
or newer one. Under **Auto-continue at 4×** raid news is silent (toasts still speak). The raid screen's own live regions
(the ticker, the dice result, the battle caption, the combo, the callout) are gone, so nothing is read twice; the
first-raid orientation coach keeps its own region (a tutorial, never up under Auto-continue).

## 8. The slow taps (C10, W8 open item)

20-hour golden save, 4× CPU, 390×844, `tests/e2e/perf-taps.mjs`, median of 5 runs (base = `v1-int` e7ebf27, after = this
branch). "Tap → frame" is from the click to the frame that shows the result; "task" is the longest main-thread task in
the 1.5 s after the tap.

| Tap | Tap → frame, base | Tap → frame, after | Longest task, base | Longest task, after |
|---|---:|---:|---:|---:|
| Collect all (away sheet) | 163 ms (208 in an earlier 3-run set) | **129 ms** (115–183) | 137 ms (168) | **111 ms** |
| Crew, first open | 283 ms (505) | **213 ms** (175–276) | 215 ms (388) | **130 ms** |
| Defend (raid board + Incident Report) | 348 ms (537) | **170 ms** (148–190) | 213 ms (273) | **110 ms** |

The container's load moves single runs by ±30%, so base was measured twice (5 runs back to back with the after runs, and an
earlier 3-run set in brackets); docs/46 measured the same taps as ~250, ~450 and ~240 ms long animation frames. **Every
task after these taps is now under 200 ms** (C10's measure). Tap to frame is under 200 ms for Collect all and Defend;
Crew's first open is about 210 ms (median 213, two runs of five under 200): the rest is style, layout and paint of the
Crew room itself (the Home board's teardown and the new room's first style pass), not script.

What changed:
- **Crew, first open.** The room switch reset the scroller in a layout effect after the commit, which forced a synchronous
  layout of the whole new room (~140 ms of that tap). The reset now runs on the old room, before the new one renders. The
  monster list draws the 8 rows a phone shows, then the rest one frame later in a transition. Long lists (Crew's rows,
  Gear's grid, HQ and the Everything index) use `content-visibility: auto` with a remembered row size.
- **Defend.** The floor plan read its viewport size in a layout effect (a forced layout of the raid screen, ~120 ms);
  it now starts from the last size that kind of board had and takes the real one from its ResizeObserver, after the
  browser's own layout. The board under the Incident Report is drawn one frame after the report, in a transition.
- **Collect all.** The Defend button's threat read (battle previews) follows the company one render behind
  (`useDeferredValue`), so a tap that hands out gear paints first and the previews run after it.
- Deferred work is browser-only (it waits for a ResizeObserver and a frame), so jsdom and server rendering draw everything
  at once, as before; the unit tests check this.

## 8b. The raid re-render and the remaining slow tasks (C10, docs/65 B20, change `20261225-claude-perf-001`)

4× CPU, 390×844 DPR 2, an idle machine (load average under 2), `tests/e2e/perf-v1-probe.mjs`. Base = 3e7a5a2 (v0.22.0), after =
this change; both builds served side by side and measured interleaved. Taps: median of 5 runs, "task" is the longest main-thread
task in the 1.5 s after the tap, "frame" is tap to the frame that shows the result. No screen changed: 18 screenshots (first frame,
settled, Town, Gear, Gear grid and raid board on each save, fixed clock) are pixel-identical between the builds.

**Is the whole app re-rendering on every raid step?** Partly. Raid mode never mounts the shell (HUD, bar, Town, rooms), so none of
that renders during a raid. What did: the app root on every company change followed by a second, background render of the whole
raid screen (the Defend button's deferred threat read changed on every step though it is null in a raid), and on every step of a
turn (dice, each hop, a popup) every element of the board. React render counts over 90 s of the 20 h raid (dev build): components
re-rendered per raid step **183 → 55**, per root render 186 → 59, in all 11,008 → 4,976.

| Measurement (4×) | fresh: base → after | 3 h: base → after | 20 h: base → after |
|---|---|---|---|
| First contentful paint | 168 → 160 ms | 164 → 172 ms | 168 → 172 ms |
| "Defend ready" | 807 → **594** ms | 800 → 752 ms | 720 → 743 ms |
| Longest start-up task | 497 → **213** ms | 363 → 318 ms | 289 → 298 ms |
| Collect all: task (frame) | — (no away sheet) | 131 → 85 (245 → 131) | 74 → 70 (121 → 175) |
| Defend: task (frame) | 157 → 119 (204 → 160) | 164 → 170 (288 → 292) | 259 → **164** (482 → 337) |
| First open, Dungeons: task | 157 → 148 | 0 → 0 | 0 → 0 |
| First open, Crew: task | 0 → 0 | 62 → 74 | 62 → 62 |
| First open, Tavern: task | 0 → 0 | 0 → 0 | 0 → 56 |
| First open, HQ: task | 0 → 0 | 0 → 0 | 0 → 0 |
| First open, Gear: task (frame) | 0 → 0 | 235 → **99** (450 → 195) | 228 → **144** (557 → 177) |
| First open, Company HQ: task | 0 → 0 | 0 → 0 | 75 → 71 |
| Back to the Town: task | 73 → 56 | 195 → **99** | 117 → 94 |

(0 = no task over 50 ms. Single runs still vary by ±30%: Tavern's 20 h "56" is runs of 0, 0, 50, 0, 66 against 56, 62, 0, 55, 70.)

A full raid on Auto-continue at 1×, the Diorama with board kit art, frames and long tasks (over 50 ms) per raid step. No task over
200 ms in any raid, before or after.

| Raid | all frames: fps · long tasks · longest | hop fps (long) | board fps (long) | dice fps (long) | fork fps (long) | battle fps |
|---|---|---|---|---|---|---|
| fresh (basement kit, 128 s, whole raid) | 56 → 58 · 14 → **7** · 98 → 88 ms | 55 → 58 (1 → 0) | 56 → 57 (7 → 5) | 57 → 58 (1 → 0) | 50 → 57 (4 → 1) | 60 → 59 |
| 3 h (vault kit, 195 s, whole raid) | 57 → 57 · 11 → 8 · 125 → 105 ms | 56 → 56 (2 → 1) | 56 → 56 (7 → 5) | 57 → 57 (0 → 0) | 57 → 57 (0 → 0) | 60 → 59 |
| 20 h (basement kit, first 300 s)* | 55 → 56 · 72 → **55** · 127 → 142 ms | 43 → 47 (5 → 10) | 43 → 49 (35 → 20) | 51 → 54 (16 → 8) | 52 → 51 (7 → 10) | 59 → 60 |
| 20 h, full dress on both (`NOLEAN=1`) | 57 → 58 · 22 → 18 · 93 → 85 ms | 50 → 50 (0 → 1) | 49 → 51 (13 → 11) | 55 → 56 (5 → 2) | 56 → 57 (2 → 2) | 60 → 60 |

\* In this run the base build's frame budget dropped the kit's props and decals ("lean") and the new build kept them, so after
draws more. An earlier interleaved pair of the same raid gave 49 → 19 long tasks and hop 50 → 55 fps (8 → 0 long tasks). The 20 h
frontier battle alone runs ~290 s at 1×, so that raid is cut at 300 s.

The existing board probes, same builds, interleaved: `board-fps-probe.mjs` (14 s of Auto-roll on the Diorama) 20 h 56 → 55 fps
(hop 57 → 52 fps, 35 and 33 hop frames), 3 h 58 → 57 fps (hop 51 → 50); `board-pan-probe.mjs` (the Home board panned, 6 trials
each, on copies of the saves without their statement, which otherwise covers the board) 20 h median 45 → 42 fps, 3 h 36 → 37 fps.
Both are level within their own noise (±15 fps): a hop or a pan moves the camera, and that cost is compositing and paint.

**Re-measured on the merged tree** (change `20261225-claude-perf-002`): this work merged into `claude/v1-next` 478f79c (the raid
room redesign with its whole-board camera, Package D's die and odometer, the Crew screens, Dungeons board first). Base = 478f79c,
after = the merge; same method, the redesigned raid screen. React render counts over 90 s of the 20 h raid: per raid step
**180 → 54** components, in all 11,488 → 4,938. No screen changed (18 screenshots identical once settled; the fresh save's first
frame shows the Tavern's art a moment sooner, because the start-up task is shorter).

| Merged tree, 4× (median of 5) | fresh: base → after | 3 h: base → after | 20 h: base → after |
|---|---|---|---|
| Longest start-up task | 682 → **208** ms | 431 → **329** ms | 316 → 316 ms |
| "Defend ready" | 960 → **567** ms | 827 → 703 ms | 700 → 702 ms |
| Collect all: task | — | 148 → **0** | 0 → 0 |
| Defend: task | 138 → 125 | 154 → 149 | 191 → **135** |
| Gear first open: task | 0 → 0 | 189 → **89** | 200 → **150** |
| Back to the Town: task | 67 → 51 | 113 → 100 | 120 → 86 |
| Crew, Tavern, HQ, Company, Dungeons | level | level (Dungeons 74 → 0) | level |

Raids on the redesigned screen (long tasks over 50 ms per raid, every run listed; no task over 200 ms in any run):
- 20 h, first 300 s: 69 → 37 (both builds went lean). Full dress on both: 35 → 61, then two more pairs of 200 s, 9 → 11 and
  16 → 15.
- fresh, whole raid: base 3, 13, 3, 12; after 25, 41, 5, 6, 10 (two more pairs overlapped another job: base 20, 3; after 5, 5).
  Full dress on both: 4 → 3, 4 → 3, 3 → 9.
- 3 h, whole raid: 27 → 31, then 16 → 36.
- **Open:** on the merged tree the frame budget dropped the kit's props and decals ("lean") in 4 of 12 runs of the new build on
  the fresh and 3 h saves (three more 3 h runs of it, 200 s each, stayed full), always at a fork, and in 0 of 8 base runs. Those runs carry the extra long tasks; with full dress forced
  the builds are level, and CPU profiles of the same raid show the new build doing less script work (React work 1,092 → 590 ms per
  60 s, Diorama 405 → 231 ms) and shorter long tasks (total 1,271 → 966 ms, longest 320 → 202 ms). The cause is not found. Lean is
  the existing fallback for slow devices, but it is visible (fewer props), so it goes on the real-phone check (B19) and to the
  raid team.

**On v0.28.0** (`claude/v1-next` 1f5ab1f, change `20261225-claude-perf-003`): merged once more, and the Defend button's threat
read now skips the first render as well (lead decision, doc 43: the button reads "Dungeon N · raid K" for one frame after load).
Base = 1f5ab1f, after = this head, 4×, median of 5: start-up task fresh 559 → **190** ms, 3 h 411 → 333 ms, 20 h 313 → 298 ms;
"Defend ready" fresh 851 → 508 ms; Gear 3 h 202 → 90, 20 h 196 → 179; Collect all 3 h 152 → 0; Defend 20 h 194 → 198 (runs 159–267
against 189–251: noise this round). Components per raid step 180 → 54. The raid and board code is the same as on 478f79c, so the
raid rows above stand, the open lean item included.

What changed (no rule, save or replay change; `RaidView.tsx` untouched):
- **App root (`V04App`).** While a raid exists the deferred Defend read holds a marker instead of the company, so a raid step no
  longer renders the raid screen twice. The bar's dots, HQ's quick jobs and the memo queue wait while the raid screen is up.
- **Board Stage.** A memo boundary that ignores only what a raid step rewrites (the company's `raid` and `lastActive`; the board
  takes the raid through its own props), compares small props by value and callbacks by presence, and always calls the newest
  callbacks. Inside the Diorama each tap target, stand-up and boss room is kept while its own inputs are the same, so a hop rebuilds
  two tap targets instead of the board.
- **Defend.** The board's geometry (`worldOf`, once per layout) and the engine's boss-room spots (`roomSpots`) searched with two
  new arrays per grid point (~180 ms of the tap); now plain loops that stop once a point can't win, with identical results.
- **Start-up.** The Town's street bed (procedural audio) was synthesised inside the first render, even with Sound off: Sound now
  applies before the first screen, the first loop is synthesised in its own task, and the loop is filled once per audio context
  instead of every 4 s. The Town reads its height from a ResizeObserver's first report instead of forcing a layout.
- **Gear.** The inventory draws the cells a phone shows in the tap's frame, the rest one frame later (the Crew pattern above).
- **Loss statement.** The Get Stronger scoring is cached per company state (three callers asked for the same one), and the idle
  monsters' sort works out each monster's power once.

Still over 200 ms here: the 3 h and 20 h start-up task (~300 ms: loading and repairing the save, the Defend button's first threat
read, the HUD and the first room; deferring the threat read would change the button's text for one frame, so it is left for Tommy),
and single runs of Gear and Defend on the 20 h save. The ≥ 50 fps hop gate holds at 50 fps in this sandbox with full dress (no GPU:
what is left per frame is compositing and paint) and still needs the real phone (B19).

## 9. Tests and checks

- `tests/v1-a11y.test.tsx` (29): the 12 px scan of every stylesheet; settings read, fallbacks and the `<html>` attributes;
  the readable-font token swap; the big-text mark; token contrast ratios; one ring element per tile and four distinct
  patterns; tile and boss-room names; axe-core in jsdom (structural rules) over Dungeons, Crew, Gear, Hire, HQ and Company
  of the 3-hour save; names of the header, wallet, Defend and HQ rows; the live region and toasts; Settings › Text applied
  and saved; focus taken, trapped and returned in the Grand Opening, Welcome aboard, the champion card, the reward and
  chest reveals, the tab-lock notice, the card shrine and the memo; the announcer's rate limit, priorities and 4× quiet;
  no live regions of the raid's own; the deferred-render paths are browser-only.
- `tests/e2e/a11y.e2e.mjs` (3 × phone and small): axe 0 serious/critical and no text under 12 px on every room and on the
  away sheet, Settings, Everything, a Personnel file, the Handbook and the board legend (20-hour save); the Incident
  Report keeps focus and Tab; the raid board; the live region reads a roll; Settings focus trap and return; Readable text
  and Large applied (Nunito, 18 px root), saved, with no sideways scroll and the bar in view.

## 10. Not done / follow-ups

- ~~`heading-order` (moderate) on Crew and the raid overlays.~~ Fixed in `20261224-claude-v1-polish-001`: Crew's
  Personnel, the card shrine, the memo, the Incident Report, the Quarterly Statement and the away sheet now open with an
  `h2` under the page's `h1` (the shared `Sheet` takes `level={2}`); the threat read and "Your calls" are `h3`. axe
  `heading-order` 0 on every room of the 3 h, 20 h and outcome saves and on every raid stage.
- ~~A rarity letter on gear cells~~ (fixed in `20261224-claude-v1-polish-001`: C U R E L M, and A for absurd, bottom right
  of each cell, 12 px). Still open: an empty-chair glyph on 0/1 desk badges (JUN-25's other half).
- Hero names on the raid card still end in an ellipsis at 390 px (the full names are in the Party file).
- Real-device checks (§11) and a desktop two-pane layout (JUN-30).
- ~~The Remodel editor's footer~~ fixed in `20261224-claude-v1-polish-001` (layout only, `v1-polish.css`): the summary on
  its own line, Undo and Review side by side under it, the Review reason wrapping inside the button. The coach's Skip
  is now 44 px tall (it was 32 px).

## 11. Manual check on a real phone (VoiceOver and TalkBack)

Not possible in this container; for Tommy or a tester. Each step says what should happen.

**iPhone, VoiceOver** (Settings › Accessibility › VoiceOver, or triple-click the side button)
1. Open the game. Swipe right through the header: "Rank 2 Shift Supervisor: open Company, button", "Gold 410, button",
   "Souls 1, button", …, "Settings, button".
2. Swipe to the bar: "Main, navigation"; "Dungeons, button, selected" (current page), "Crew", "Defend, button" followed by
   its status as a hint ("Risky · The Office Archaeologists"), "Hire", "HQ".
3. Double-tap Defend. Focus lands in "Incident report: a raiding party arrives, dialog". Swiping never leaves the report.
   Double-tap "Open the doors".
4. Swipe to a tile on the board: "Manage The Quiet Wing, 1 of 1 desks filled, 2 steps away, button".
5. Double-tap "Roll dice". After the token lands, VoiceOver says "Rolled 4. …" once, without being asked.
6. Set Autopilot to Auto-continue and speed to 4×: the raid plays with no announcements; a toast (e.g. Settings › Save
   code › Copy) is still read.
7. Settings: turn on Readable text, then Large. The page re-flows with plain letters, nothing cut off; close Settings and
   focus is back on Settings.
8. Settings › Accessibility › Display & Text Size › Larger Text at the largest standard size: reopen the game; the bar
   shows Defend on its own row; no sideways scrolling in any room.
9. Rotate to landscape in a raid: the board on the left, controls on the right.

**Android, TalkBack** (Settings › Accessibility › TalkBack)
1. Swipe through the header and bar as above; Defend reads "Defend, button" then its status.
2. Open Crew, then a monster: focus moves to "Personnel file"; swipe to the end and back: focus stays in the sheet;
   Back closes it and focus returns to the monster's row.
3. Start a raid by hand: landings are read once each; a fight's beats at most about one a second and a half.
4. Settings › Display size and text › Font size at the largest: no sideways scrolling; the bar's two rows; the raid's two
   control rows.
5. Settings › Accessibility › Color correction (deuteranomaly, tritanomaly): open the board legend; the four sides read
   by pattern (solid, split, dashed, dotted).
6. Remove animations on: the raid's dice and hops still work and nothing pulses.

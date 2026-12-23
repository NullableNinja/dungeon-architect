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

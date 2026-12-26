# Redesign v2 prototypes: accessibility and motion audit, before they are built

**Stream:** Q3 (doc 78 §1.4), for the orchestrator, which owns the kit (S1), and the room lanes. **Date:** 2026-12-26 UTC.

**Source:** `docs/proposals/redesign-v2/` on `origin/claude/redesign-v2` at `ba8aa78`, which includes `kit/kit.css`
(858 lines) and `LANGUAGE.md`. **Coverage:** 61 room pages and 367 states, every state in each page's state switcher.
Each check ran inside the 390×844 phone screen (`.kp-screen`) only.

**Tool:** `tests/perf-probes/rv2-audit.mjs` (§6). It runs axe-core 4.14 (WCAG 2.2 A/AA + best-practice) and counts
controls under 44 px. It checks contrast with colours read through a canvas pixel, because the kit's `color-mix()` values
come back as `color(srgb …)`, which the older probe could not read. It walks focus with Tab and samples motion in Full
and in the kit's own Reduced mode.

**Limit:** the painted art is not in the git archive, so text that sits over art could not be checked (C-6).

## Summary

| Check | Result |
|---|---|
| Tap targets under 44 px | **None.** One borderline chip at 44×44 (Gear "All"). The kit's `--tap` tokens hold everywhere. |
| Focus indicator | **Every focus stop shows one.** The kit's `:focus-visible` ring works on every control. |
| Contrast | **Fails on 30 pages, mostly from five kit tokens** (§1) |
| Label in name (WCAG 2.5.3, level A) | **Fails on 29 pages, about 800 controls** (§2) |
| Sheets and pop-ups do not take focus | **70 states on 20 pages** (§3) |
| Other ARIA errors | 8 rules on 15 pages (§4) |
| Reduced motion | Holds except in **3 pages**. The kit has no OS fallback of its own, and its policy conflicts with the game's (§5). |

Pages with no finding: Endless (hub), the kit template, and Branch Offices (contrast aside).

## 1. Contrast: fix these in the kit's tokens, not room by room

The paper colours are `#fffaf0`, `#fbf2df`, `#f5e8cf` and `#ecd29c`, the darkest. Text needs 4.5:1, or 3:1 when it is
large (24 px, or 18.66 px bold).

| Id | Token or use | Measured | Where | Proposal (ratio on the four papers) |
|---|---|---|---|---|
| **C-1** | `--text-3` / `--v9-ink-3` `#8a90a3`, for muted text, locked rows, ladder rows (`.k-ladder-row.is-next`), step numbers | 3.06 / 2.86 / 2.63 / **2.16** | Bestiary, story beat, Branch Offices, Remodel, Daily Briefing, Boardroom, Events track, raid, results | `#5d6375` (5.76 / 5.38 / 4.94 / 4.07), or use `--text-2` `#4e586f` (4.84 on the darkest) |
| **C-2** | Mustard `#eaaa25` as text or a star glyph | **1.84** | results ★, Endless overtime "Held 11 floors", Shop "Tax Season" | `--v9-mustard-ink` `#855a00` (5.45 on `#fbf2df`); `#7a5200` on `#ecd29c` (4.70) |
| **C-3** | Rarity colours as text on paper: rare `#2f74c8`, mythic `#d6455d` | 4.24 and 3.88 | Gear, Treasury | rare `#2a66b0` (5.20), mythic `#b8344b` (5.20) |
| **C-4** | `#fff7ea` text on rarity or role badges: common `#7a7263`, uncommon `#3f9a52`, rare `#2f74c8`, teal `#23968b`, sky `#2c7fb0` | 4.47 · **3.32** · 4.43 · 3.40 · 4.14 | Tavern, Monster file, Boardroom, Onboarding | common `#6f6859` (5.20), uncommon `#2e7d3e` (4.79, the live game's `--a11y-r-uncommon`), rare `#2a66b0` (5.45), teal `--v9-teal-dk` `#16695f`, sky `#2a66b0` |
| **C-5** | Dimming by `opacity` (`.ds-chip[aria-disabled]` .55, locked rows) when the control is not actually disabled | 2.58–2.78 | Handbook rows, Boardroom rows | dim with the dashed outline and `--text-2` (as `.k-row.is-locked`), or mark the control `aria-disabled` |
| **C-6** | Light text over painted art: Town "Town" title and subtitle, Intro "Dungeon 1 · Basement" and party names | **unverified** | Town A1–A3 and C, Intro | the art was missing from the archive, so the reading of 1.1–1.4:1 is against the paper underneath. Verify with the art loaded; text on paint needs a scrim or the kit's text shadow. |
| C-7 | `--v9-teal-dk` `#16695f` on `#ecd29c` | 4.43 | Intro "Party file", Competitor Analysis "Filed" | `#145e55` (5.16) |
| C-8 | `.ds-h1` `#232735` on the dark frame `#3a2f2c` | **1.15** | Special Projects "Hostile Takeover" | use `--text-on-dark` on the frame |

## 2. Label in name (WCAG 2.5.3, level A): the accessible name must contain the visible words

Axe's `label-content-name-mismatch` rule fired on 118 states. The worst pages are Remodel (159 controls), Gear (96),
Crew (83), Events track (60), Town B (56), Raid (49), Case Files (36), Endless boards (33) and the Boardroom (33).

A voice-control user says what they see, so "tap Lv 3" fails when the name is "Unbreakable Clipboard level 3".

| Visible text | aria-label |
|---|---|
| `Lv 3R` | "Unbreakable Clipboard level 3" |
| `Equip best +1,002` | "Equip best: +1,002 power, 25 changes" (the colon breaks the match) |
| `…` | "More: stockroom and clear out" |
| `?` | "How Gear works" |

**Proposed kit rule** for LANGUAGE.md §10:
- An `aria-label` starts with the control's visible words, then adds detail ("Lv 3, Unbreakable Clipboard, rare").
- Or drop the `aria-label` and put the extra words in visually hidden text inside the button.
- Icon-only controls (`?`, `…`) are exempt, since they have no visible words.

## 3. Sheets, pop-ups and takeovers do not take focus (WCAG 2.4.3)

In 70 states on 20 pages, a sheet or pop-up is open but Tab first walks the whole room and the tab bar behind it. The
sheet's Close comes last, after the bar's "HQ" tab.

Affected:
- Gear receipt and clear; Forge; HQ desk away; the wallet (all states); the Menu (all states); Settings save and reset;
- Results (all states); Raid pick, build, memo and autopilot; every Intro coach mark;
- Board Meetings; Memo letter; Silent Partners confirm; Case Files page; Onboarding; Events binder and hub;
  Endless boards.

**Proposed kit rule:** opening `.ds-sheet`, `.ds-popover`, `.ds-popup` or `.ds-takeover` does the following.
- Focus moves to its title or first control.
- The room and the bar behind it become `inert`.
- Escape and Close return focus to the control that opened it.

The live game already does this (docs/47, `a11y.e2e.mjs` "dialog focus: take, trap, return"). The rebuild must keep it, so
put it in `kit.js`'s `data-open` and the kit's React sheet.

**Also:**
- **F-2:** Special Projects, crate state. "Claim · into Gear" takes focus while it is invisible.
- **F-3:** Town A4 and D. The place buttons are in DOM order, not visual order, so focus jumps up and down the street,
  for example Dungeons → Tavern → Head Office → Memo. Order them left to right as painted.
- Endless boards and the Events binder tiles have the same problem, but it is minor there.

## 4. Other ARIA errors

| Rule (impact) | Pages | Fix |
|---|---|---|
| `aria-required-children` (critical) | Town A1, A2, A2-noedge, A3, B: `.st-street` has a list role but button children | drop the role, or wrap each button in `role="listitem"` |
| `aria-allowed-attr` (critical) | Dungeons 3 h: `button[data-face]` with role `listitem` and `aria-pressed`. Tavern: `button[data-k]` `aria-pressed` | keep the button role for a toggle; put the list semantics on a wrapper |
| `aria-prohibited-attr` (serious) | Endless PvP (stars), Events board (`.bd-tray`), Festival, Monster file, Temp Agency | `aria-label` on a plain `span` or `div` is ignored: add `role="img"` (stars) or `role="group"`, or use visible or hidden text |
| `aria-hidden-focus` (serious) | Results intro beats: `.rs-reveal` is `aria-hidden` but contains a focusable control | add `inert` while hidden |
| `scrollable-region-focusable` (serious) | Bestiary poster, Endless PvP ladder, Temp Agency: a `.k-scroll` with nothing focusable cannot be scrolled by keyboard | `tabindex="0"` and a label on the scroller |
| `nested-interactive` (serious) | Endless builder: `.ed-plan` is interactive and contains buttons | make the plan a group, not a control |
| `heading-order` (moderate) | Temp Agency: an h3 card heading without an h2 | correct the levels |
| `aria-allowed-role` (minor) | Dungeons 3 h | as in `aria-allowed-attr` above |

## 5. Motion

**Full motion.** The Town streets run ambient loops forever: on A1–A3, beam, smoke, fog, five ember lanes and a window
flicker; on A4, smoke, lamp, rising particles and flicker. All of them animate `transform` and `opacity` only, so the
compositor runs them. That is the right construction. Keep it when building, and measure it at A4 once it lands.

**Reduced motion leaks** (the kit's own Reduced switch):

| Id | Page | What still moves | Fix |
|---|---|---|---|
| M-1 | Intro | `.ix-dmg` `ix-rise` 700 ms, **infinite** | a `:root[data-motion='reduced']` rule; damage numbers can fade |
| M-2 | Events board | `.ev-float` `ev-fade` 1,100 ms | shorten it to `--m-fast`, as a fade |
| M-3 | Results intro | `.rs-reveal` keeps moving | the reduced rule covers the `img` only; cover its container |

**M-4, policy conflict for S1.** The kit says Reduced "REPLACES, never removes" (§2), and keeps fades of 150 ms × k. The
live game's `system.css` §2 cuts every animation and transition under `data-motion='reduced'` to **1 ms**, with
`!important`. If both ship, the game's rule wins and the kit's reduced fades vanish. Fades are allowed under reduced motion,
so either approach is acceptable, but S1 should choose one deliberately: retire the blanket rule when the kit lands, or
accept that the kit's reduced fades become instant.

**M-5.** `kit.js` does not read `prefers-reduced-motion` itself; its Motion switch defaults to Full. That is fine for the
gallery, because the game's `feel.ts` sets `data-motion` from the OS. But `kit.css` has no `@media (prefers-reduced-motion)`
fallback for anything rendered before `feel.ts` runs. Add one line to §2, or keep `feel.ts` setting the attribute before
first paint, as it does now.

## 6. Re-run

```sh
git fetch origin claude/redesign-v2
mkdir -p /tmp/rv2 && git archive origin/claude/redesign-v2 docs/proposals/redesign-v2 | tar -x -C /tmp/rv2
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/perf-probes/rv2-audit.mjs /tmp/rv2/docs/proposals/redesign-v2 > rv2.jsonl
# ONLY=lane3 limits it to some pages; STATES=1 checks the first state only
```

Each line of output is one page state: axe violations, controls under 44 px, low-contrast text, focus stops (hidden, no
indicator, upward jumps) and motion (infinite animations in Full; long, infinite or continuous motion in Reduced).

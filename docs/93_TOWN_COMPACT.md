# 93 — Town: hero facade + compact building line

Status: **approved by Tommy 2026-12-27** ("I think we should do it, it looks MUCH nicer"). Lead rulings below fill the gaps the mockup leaves. This is the "compact line for the town".

**Built and live (2026-12-28):** S7 built it on `claude/v1-town` (-074, -078, -081). Q3's gate passed on 51b794df: 300 taps ×6 with no stall, Back 955/955 to the same tab, a11y 63/63. `townCompact` is `true` from -090; the lead ships it in the release after the audit. Later rulings: the line is exactly the six buildings (the Store and Events stay on the street's far end and in the Directory); Back returns to the building left from; Collect stays beside Defend. Captures: [town-compact/shots/](town-compact/shots/).

Mockup (ChatGPT draft, 390×844): [mockup-390x844.png](town-compact/mockup-390x844.png)

## What changes

Today the Town is a short street strip over a 2×3 grid of building cards, each with its own button. The new Town is three bands, top to bottom:

1. **Hero facade** — the selected building's facade fills the width and most of the height (mockup: ~500 px of 844). The ‹ › arrows stay, and each carries a badge: the number of things waiting in buildings that way (mockup: 1 left, 5 right).
2. **Compact building line** — one row of six tabs: icon, short label, waiting badge. The selected tab is outlined. Tap a tab to pan the facade to it; swipe or arrow the facade to move the selection.
3. **Detail card** — one card for the selected building: its icon, full name, one status line, and **one** action button (the action that building's card shows today). Tapping the card body opens the building.

The header (Town, "N waiting", Directory), the away pill above the facade and the GO bar are unchanged.

## Rulings

- **Short labels in the line:** Dungeons, Mixer, Tavern, Forge, Office, Notices. Full names (Monster Mixer, Blacksmith, Head Office, Notice Board) stay on the facade sign and the detail card. Copy lives in the content file, not in JSX.
- **One red primary per screen, and GO owns it.** The detail card's action is the cream secondary style (mockup's "Hire · 7.9K gold").
- **Default selection:** the building GO's top task points at; otherwise the last selected (session); otherwise Dungeons.
- **Visibility follows the existing rules:** a place the walkthrough hides is not in the line. A place the acts keep closed (Act 1 Tavern) shows dimmed with its "Under new management" sign as the facade and status. Building levels never reveal what the walkthrough hides (S7's -069 rule stands).
- **Building levels (doc 92, behind `buildingLevels: P`):** the Lv chip sits beside the name in the detail card; when a level-up is ready, Expand is the card's action (doc 92's ready-level-up rule); the tab badge counts it as waiting.
- **Sizing:** facade height `clamp(300px, 56dvh, 520px)`. At 360×740 the line must still fit: no text under 12 px (a11y rule), no truncated labels, tabs ≥ 44 px tall. If six tabs don't fit at 360, the line scrolls sideways with the selected tab kept in view — measure, don't guess.
- **Motion:** facade pan ≤ 240 ms ease-out; none under reduced motion. Existing facade lights/cels keep working.
- **Accessibility:** the line is a `tablist`; each tab a `tab` with `aria-selected`, its badge in the accessible name ("Tavern, 4 waiting"); the detail card is the `tabpanel`. Arrow keys move between tabs.
- **Art:** use the Row 2 facades (#116, #130, #151, #153, #155, #144 Events). The facade must be shown whole — no cropping of the sign. If a facade's aspect can't fill the hero band, letterbox it on the street/sky layers, and list it for a ChatGPT full-height crop.
- **Switch:** `townCompact` in features.ts, `P` while building; flipped to `true` (live) once Q3's 300-tap GO run, a11y ×3 and both-size e2e pass. Tommy already approved the design; no second approval needed.

## Ownership

S7 (Town) builds it. K1 owns the kit (tab/segmented control if a new primitive is needed) and GoBar (untouched). Q3 verifies. Lead reviews captures at 390×844 and 360×740.

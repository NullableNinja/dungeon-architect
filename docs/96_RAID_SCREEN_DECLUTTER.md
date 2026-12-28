# 96 — Raid screen: one thing at a time

Status: **lead ruling, 2026-12-27**, from Tommy's playtest: "do you see how cramped and chaotic that is? What am I supposed to do with all that information?" Capture: [raid-screen-clutter.png](../worklogs/claude/20261227-claude-lead-094-shots/raid-screen-clutter.png) (D13 Champion raid, Red Tape choice open).

## What's wrong (count from the capture)

At one moment the screen shows **15 things competing for attention** (Tommy's count): raid title, Red Tape counter, gold, the party card (two portraits, HP, objective), a progress track with three markers, a "Risky" pill, a three-dot strip, the board, a room callout, a +10 chest badge, the Red Tape decision panel (three paragraph cards, one disabled), a truncated quote strip, the Shred Week event strip (six die faces, ×1, 20 tickets), Autopilot, a disabled Roll button explaining itself, Try 4×, and a GO bar saying "Raid in progress". Nothing says which one matters now.

## The rule

**Three zones, always:** *status* (top, one band), *the board* (the middle, as large as possible), *the one current action* (bottom). Anything else is hidden, collapsed to a chip, or moved to the moment it matters.

## Layout (390×844)

1. **Status band, two lines maximum.**
   - Line 1: raid name · D13, Red Tape chip, and the live-event chip (e.g. Shred Week) if one is active.
   - Line 2: the objective, merged with the progress track ("Down both heroes before the Heart · mini-boss in 12"), with two small party portraits whose HP is a thin bar.
   - Gold is hidden during a raid (it shows as a +N float when it changes). The odds pill and the three-dot strip leave the raid screen; odds belong to the pre-raid briefing.
2. **The board takes every freed pixel.** Room callouts collapsed to crown icons except the next room (doc rulings from earlier today); focus dimming while a roll resolves (S2).
3. **One action zone at the bottom**, replacing whatever was there:
   - Normal: **Roll** (big) with Autopilot as a small toggle beside it. The board speed lives in the raid's ⋯ menu (1×/2× only); "Try 4×" is gone.
   - **A landing decision (Red Tape) is made on the board itself.** The board already highlights the tiles they could land on, so those tiles *are* the choice: each candidate tile gets one short tag ("Trap · −58K each" / "Fight · 2 crew · 1 tape"), and the player taps the tile. The action zone shows a single prompt line ("Spend Red Tape? Tap where they land.") and nothing else. No panel covers the board, unavailable options aren't drawn, and Roll and Autopilot are hidden until it's resolved.
   - **Other decisions (fork, cards):** forks are also chosen by tapping the highlighted branch on the board. Cards, which aren't on the board, replace the action zone with 2–3 one-line choices. Never more than one decision at once, and Roll never needs a "choose a move above" label.
   - **Budget:** during a decision, the player sees at most **three things**: the status band, the board with its highlighted choices, and one prompt line.
4. **Gone from the raid screen:**
   - **The quote strip:** named speakers use the speaker pop-up, ambient lines the ticker.
   - **The event strip:** Shred Week is a chip in the status band; tap it for its dice and tickets; it expands only when an event roll is happening.
5. **GO bar slim during a raid:** Back and Town only (the existing slim mode); no "Raid in progress" label.

Same structure at 360×740: no text under 12 px, no truncation (wrap or shorten copy).

## Ownership

- **S7:** the raid chrome (status band, action zone, slim GO), after the compact Town.
- **S2:** the board internals (dice, movement, focus, callouts, layering).
- **S5:** the won banner and ticker.
- **E6:** intro pointers that target moved controls (`data-intro` targets stay stable).
- **Q3:** verifies at both sizes.

The work goes behind the `raidCalm` switch while building, and goes live once green.

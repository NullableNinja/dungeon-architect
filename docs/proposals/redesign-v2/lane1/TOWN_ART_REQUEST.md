# Art request: the Town street (for ChatGPT)

**From:** Lane 1 (the core loop), Redesign v2. **Why:** Tommy picked the street as home ("I like the street, but right
now it looks like shit"). The three CSS-only variants (`lane1/town-a1`, `town-a2`, `town-a3`) show how far lighting
and composition go with today's art; this list is what would lift it the rest of the way. Keep the approved papercraft
style (doc 51 §3, A1–A10): layered cut cardstock, light from the upper left, restrained grain, **no text in images**.
Deliver WebP, lossless with alpha for cut-outs, at 2× display size, with transparent margins.

## What holds today's street back (art, not code)
1. **The die-cut white edge.** Every facade carries a thick baked white outline. On a dusk street it reads as clip art
   stuck on a background. CSS can only dim it.
2. **Mixed perspectives.** Some facades are flat elevations (the Tavern), others have a slight three-quarter turn (Head
   Office). Side by side they don't share a vanishing point.
3. **Facades float.** Nothing joins a building to the ground: no steps, no kerb, no shadow baked under the door.
4. **The lit overlays are flat panels.** Big windows (the lift's glass) light up as one blank rectangle.
5. **The sky is a backdrop, not a place.** It has no city behind the street, only hills and a volcano, so the upper
   40% of the screen is empty on short facades.

## Deliverables

| # | Asset | Size (2×) | Notes |
|---|---|---|---|
| T1 | **Street facades, re-exported without the die-cut edge** (all 14 places + the lot): `town/<id>-street.webp` | as today's `<id>-base` | Same art, edge removed; a 2 px darker paper rim instead, so they sit in a scene. Keep the `-base` files for the menus. |
| T2 | **One shared perspective** for the facades | — | Straight-on elevations, eye level at about door-lintel height, one ground line at the bottom edge, so any two can stand side by side. Repaint the ones with a three-quarter turn. |
| T3 | **A front step or kerb on each facade** | +24 px at the bottom | Steps, a doormat, a boot scraper: anything that joins the building to the pavement. Bake a soft contact shadow under it. |
| T4 | **Window light maps**: `town/<id>-windows.webp` | as the facade | Per window: warm glow with mullions, a figure or two in silhouette in some (a goblin at the bar, an imp filing), varied brightness. Replaces the flat `-lit` panels. |
| T5 | **Hanging sign brackets**: `town/sign-bracket-a/b/c.webp` | 160×120 | Wrought-iron brackets in three styles (office, industrial, uptown) with an empty plate hanging from two chains. The game draws the words on the plate. |
| T6 | **Skyline strip, two layers**: `town/skyline-far.webp`, `town/skyline-mid.webp` | 2048×400 each, tiling | Far: towers and spires of Hell's business district against the glow, a few lit windows, one or two chimneys venting embers. Mid: rooftops, water towers, a crane, a billboard frame with no text. Both tile seamlessly left to right. |
| T7 | **Pavement and road**: `town/pavement.webp` | 2048×200, tiling | Cobbles in perspective (wider at the bottom), a kerb line, a gutter grate; dark, slightly wet so lamp pools can reflect. |
| T8 | **Street props** (cut-outs): `town/prop-*.webp` | 120–260 px tall | Post box, crate stack, a bench with a newspaper, a fire hydrant (infernal), a chained skull lamp, a parked delivery cart, a "Wet floor" cone with no text, a tiny shrine with candles. Six to eight, for between buildings and the foreground. |
| T9 | **Lamp heads, two states**: `town/lamp-head-lit.webp`, `town/lamp-head-off.webp` | 96×96 | The head separately, so a lit lamp glows without the post. |
| T10 | **A lit-door frame** for the "next" place: `town/door-glow.webp` | 240×320 | A warm light spilling from an open door onto the step, to replace the CSS beam. |

## Composition we'll build with them (for reference)
Far skyline (×0.1 parallax) · mid skyline (×0.3) · facades on one ground line (×1) · pavement · foreground props and
lamps (×1.2). Dusk grade, lamp pools, fog and embers stay CSS. The "next" place gets the door glow and its sign plate
lit; status text lives on the plates.

## Not wanted
No text or numerals in any image. No glossy gradients, no glow baked into facades except windows and the door glow, no
saturated sky colours beyond the existing dusk palette, no cartoon signage. One shared outline weight if any outline
survives.

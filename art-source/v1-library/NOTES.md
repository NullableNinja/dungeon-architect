# Production notes

## Placement and integration

- The two empty portrait windows follow `company-library/manifest.json`. The rectangle starts at `(48, 64)` and measures `416 × 416` px. Its half-open bottom-right corner is `(464, 480)`. Use the new pale height chart behind the portrait. Check caption contrast when replacing the dark frames. The cream frames pair with ink navy `#23304B` and muted ink `#584D49`.
- The binder holds three brass rings within the straight left gutter. The paper edge and punched margin stay inside the first 160 px for the existing binder slice.
- The promotion plate borrows the shipped Infernal Board crest. The blank title region spans approximately `x=245–965, y=46–132` in the source. The two rules and the signature flourish sit below that region.
- Place seating-chart seals at `(225, 205)`, `(442, 189)`, `(659, 181)`, `(877, 181)`, `(1094, 189)`, and `(1311, 205)` on the 1536 × 384 source. Each blank seat has an approximately 61 px radius.
- `case_closed.webp` uses the existing underscore convention from the UI stamp set. The six stamps carry their specified words. The game supplies names and labels on the tab, frame, chart and form art.

## Doc 52 addendum

- Place the Nemesis party portraits under the trophy opening at `x=64, y=64` with a size of `384 × 336` px. The half-open bottom-right corner is `(448, 400)`. The trophy plaque is blank for runtime copy.
- The champion frame retains its existing portrait rectangle for the new champion art. The three special-room chits were drawn for Doc 48 before the Doc 53 board request. They keep the original treatment. Refer to the [board library specification](../../docs/53_BOARD_REDESIGN.md#8-art-request-board-library-for-chatgpt--codex) for the shared runtime slab treatment.
- The raid statement uses the plum `NEMESIS DEFEATED` stamp after a Nemesis win.

## Art checks

- Matched the scrapbook reference and delivered theme library. Sampled page cream, manila, kraft, ember, teal, mustard, plum and ink navy. Tonal variations keep cut edges and details readable on both backgrounds. The dark blueprint and bulb use slightly lighter ink for basalt.
- Reviewed the source sheets and the composited cream and basalt galleries. Checked individual room and incident cells, permit, Remodel, Red Tape, pin and photo-kit details at 28 px. Checked the division emblems at 28 px and the stamp words at 112 px and 56 px card widths.
- Checked the mugshot wall in a 2 × 2 array and the synergy thread repeated horizontally in two rows. The mugshot wall has rules every 32 px and a heavier rule every 128 px. The thread shares its opposite edges and accepts the mustard pin at each end.
- Opaque source surfaces were exported as quality-82 WebP. Transparent source files use lossless WebP with alpha. The validator checks these codec modes, exact dimensions, cell alpha, tiling edges and frame windows.

The [review gallery](README.md) shows the source assets. Claude's integration pass will check the placements at their actual sizes in the game.

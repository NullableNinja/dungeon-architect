# Franchise layout share card

`layoutShareCard` takes a title, layout code and route-ordered tiles and returns canvas-independent drawing operations. `renderShareCard` paints those operations as a 1080 × 1350 PNG. It can create a browser canvas or use an `HTMLCanvasElement` or `OffscreenCanvas` supplied by the caller. The PNG uses drawn paper shapes and local font fallbacks.

## Remodel integration

Build the input from the current Remodel draft. Pass its original export code, up to 40 route-ordered tiles with a one-character glyph and tone, and up to four stats. The existing Franchise `tileCode` helper can supply the glyphs. For example, map a trap to `trap`, a staffed room to `room`, a campfire to `heal` and a vault to `loot`.

```ts
import { renderShareCard } from '../share/shareCard';

const png = await renderShareCard({
  title: dungeonName,
  code: draft.code,
  tiles: shareTiles,
  stats: [{ label: 'Tiles', value: String(shareTiles.length) }],
});
const file = new File([png], 'dungeon-layout.png', { type: png.type });
```

Prepare the file before the player's Share tap so that gesture can open the native share sheet directly. Share the PNG and the original code together with `{ files: [file], text: draft.code }` when file sharing is supported. Offer PNG download on other browsers. The displayed groups help people read the code aloud. Keep the original string in clipboard and share text so players can paste it directly into Remodel.

Run `npx vitest run tests/share-card.test.ts` to exercise layout determinism, card bounds, code grouping, the 40-tile route, title truncation and a card with no stats.

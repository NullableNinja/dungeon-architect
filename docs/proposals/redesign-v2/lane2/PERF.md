# Lane 2 performance: before (v0.30.0) → after (prototypes)

**Method.** Both sides in Chromium (Playwright), CDP CPU throttling ×4, a `longtask` PerformanceObserver.
**Before:** the live build (`npm run build`, `vite preview`) with the golden saves, `audit-tools/perf.cjs` and `perf300.cjs` (AUDIT.md §3). DOM is the whole document.
**After:** the prototypes from `file://`, `tools/proto-perf.cjs`. DOM is the phone screen plus 12 (the kit checker's rule). Render is one re-render of the state (a tap). Images are the bytes of the images in view.

**Caveat.** A static prototype is not the React app. The after numbers prove the *design* fits the LANGUAGE §8 budget: fewer nodes, a window of 24 tiles, one dungeon on the drag board. They don't prove the runtime will hit 50 ms. That needs the same paging, the virtualised board and a memoised roster in the real code.

| Screen | Before: DOM · longest task | After: DOM · longest task · render · images | Budget (LANGUAGE §8) |
|---|---|---|---|
| Crew, 3 h (24) | 592 · 178 ms | 449 · 0 ms · 11 ms · 148 KB | list 600 · 50 ms · 350 KB |
| Crew, 20 h (30) | 689 · 86–169 ms | 548 · 0 ms · 13 ms · 162 KB | 〃 |
| Crew, 306 crew | **1,304 · 298 ms** | **554 · 0 ms · 20 ms · 172 KB** | 〃 |
| Monster file, 20 h | 826 · 195 ms (1,440 · 271 ms at 306) | 241 · 0 ms · 14 ms · 92 KB | detail 400 · 250 KB |
| Tavern, 20 h | 186 · 100 ms | 148 · 0 ms · 7 ms · 99 KB | list 600 |
| Staff (every dungeon), 20 h | 822 · 70 ms (Staffing plan drawer over Crew) | 250 · 0 ms · 8 ms · 61 KB | board 700 |
| Edit posts (drag board) | **1,132 · 112 ms** (1,739 · 163 ms at 306) | **186 · 0 ms · 8 ms · 34 KB** | board 700 · 500 KB |
| Temp Agency, temps on duty | — (a 3-line drawer) | 184 · 0 ms · 13 ms · 71 KB | list 600 |

**What makes the difference (for the build):**
1. **Window the roster.** Show 24 tiles with "Show 24 more · N left". The live Crew grows about 2.1 nodes per monster with no ceiling.
2. **One tile = one button.** Art, a Lv chip, the name and labelled power. The live tile carries 8 text nodes for the screen reader's label pieces.
3. **The drag board renders one dungeon and one tray.** The live Arrange posts board renders every post of the dungeon with a "pick up from" label per chip.
4. **The monster file opens on Overview.** It has one stats grid and no stockroom list until Gear is picked. The live file opened on Gear with five stockroom rows and a bulk row.
5. **Art at display size.** Monster busts are cropped to 128 px from the 512×256 strips (about 6 KB each). The live tile decodes the whole strip.

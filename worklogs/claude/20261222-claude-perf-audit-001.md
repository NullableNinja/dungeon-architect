# 20261222-claude-perf-audit-001

- Change ID: 20261222-claude-perf-audit-001
- Date/time (timezone): 2026-12-22 23:00 – 2026-12-23 00:45 (America/Chicago)
- Actor / role: Claude, performance engineer (mobile performance audit, parallel worktree)
- Task ID and branch: V05-RAID-BOARD (DEC-038) v0.7 quality; worktree branch off claude/focused-ptolemy-0g8hln
- Base commit: b41e869
- Status: see ledger entry

## Work performed
- Measured the production build with Playwright Chromium at 390×844, DPR 3, 4× CPU throttling and Fast 3G:
  - bundle attribution from the sourcemap;
  - first load (FCP, LCP, tabs usable);
  - Home idle cost;
  - 30/60 s Auto-continue raids at 4× (main-thread busy, raster, fps, long tasks, save writes);
  - tab switches;
  - Crew and Gear scrolling;
  - a 10-minute memory session.
  Saves used: a 40-hour simulated late-game company (120 monsters, 268 items, 51 dungeons) and an "art" variant where
  every sprite has library art. Full numbers are in docs/32_PERFORMANCE_AUDIT.md.
- Fixes:
  1. **Baked papercraft outline** (coordinator/art-director request, Paper Material §4.4):
     - new `tools/bake-paper-outline.py`, a post-process that never touches `process-v05-art.py`;
     - 435 sprites baked, with an edge of 9 px per 256 px cell (#fffaf0);
     - `tools/paper-baked.lock.json` (SHA lock, idempotent) and `src/v04/art/paper-baked.json` (runtime list);
     - `paperBaked.ts` and `data-baked` in `art05.tsx`/`art.tsx`;
     - `v06.css`: baked sprites draw one down-right cast shadow, and the four-offset stack stays as the fallback.
  2. **Play glow** keyframes reduced to brightness only. The drop-shadow was clipped and invisible, and it kept Home
     repainting at 60 fps.
  3. **Code splitting:** `lazyScreens.ts` (Crew, Gear, Company and Hire chunks, prefetched after paint, sync-resolving
     once loaded); `art.tsx` glob excludes v05; `vite.config.ts` sets `assetsInlineLimit: 0`.
  4. **Save scheduler** (`saveScheduler.ts`): coalesced, idle-time writes, flushed on hide, pagehide and unload, and
     before "new company".
  5. **Selectors:** `postOf` WeakMap index per `dungeons` array; `autoEquip` precomputes item stats, slots and bare
     monster stats. Its output was checked byte-identical against the old implementation with a throwaway test (not
     committed).
- **Tried and reverted:** `content-visibility: auto` on the Crew/Gear rows. First render was cheaper, but Gear scrolling
  fell from 58.5 to 9 fps.
- **Rejected after measurement:** an SVG `feMorphology` outline filter (raster no better, main thread +8%).

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run`: 55 files / 631 tests passed (baseline 53 / 624). New: `tests/perf-save-scheduler.test.ts` (5) and
  `tests/perf-lazy-screens.test.tsx` (2).
- `python3 -I tools/bake-paper-outline.py --check`: 435 sprites, 435 already baked, 0 to bake.
- Key before → after numbers (paired runs; details and noise notes in docs/32):

  | Metric | Before | After |
  |---|---|---|
  | Entry JS gzip | 285.2 KB | 209.6 KB |
  | FCP (Fast 3G, 4×) | 3.29–3.37 s | 2.78–2.89 s |
  | LCP fresh | 5.68–6.09 s | 5.50–5.61 s |
  | Home idle main thread | 183–544 ms/s | 11–35 ms/s |
  | Raid raster per 30 s (art save) | 2.9–3.5 s | 1.6–1.7 s |
  | Raid save writes | 19–20 /min | 8–10 /min |
  | autoEquip | 147–187 ms | 7–16 ms |
  | Crew tab switch: React render | 944 ms | 321 ms |
  | Crew tab switch: long tasks | 1.0–1.16 s | 0.42 s |

- Measurement scripts and the save generator live in the session scratchpad; they are not committed (they need
  Playwright and node types, which the repo does not carry).

## Outstanding decisions / defects / handoff
- **Art director:** the baked edge is 9 px per 256 px cell, chosen to match today's on-screen outline. The brief's
  "~2 px" would render at 0.25–0.75 CSS px. Change it with `--radius` and re-bake from freshly processed art.
- **Art pipeline:** after processing new art (e.g. the v0.7 monster looks, D9), run
  `python3 -I tools/bake-paper-outline.py`. Until then, unbaked sprites keep the CSS stack.
- **Not done** (reasons in docs/32 §4):
  - React.memo of board tiles and MonsterRow (files under concurrent edit);
  - compositor-only battle projectiles and fx stepping;
  - `v4-glow` on the Promote button (inset/outset box-shadow flip; needs a visual decision);
  - Gear first-render windowing;
  - LCP `fetchpriority` on the board background;
  - lazy Handbook and pre-parsed content JSON.
- **Headless Chromium rasterises on the CPU**, so absolute raster numbers are pessimistic. Safari/iOS was not measured.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-perf-audit-001 -->`

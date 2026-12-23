# 32 — Mobile performance audit (v0.7b)

**Change:** `20261222-claude-perf-audit-001` · **Base:** b41e869 (`claude/focused-ptolemy-0g8hln`) · **Date:** 2026-12-22/23

This audit asks what makes Dungeon Architect slow, janky or heavy on a mid-range phone. It measures, fixes the clear
wins without changing behaviour, and lists what is left. Every number below comes from the scripts described in §1,
run on the production build (`vite build` + `vite preview`).

## 1. Method

- **Browser:** Playwright Chromium (headless shell). The viewport is 390×844 at DPR 3 with touch, and CDP
  `Emulation.setCPUThrottlingRate` is set to 4. First-load runs also use DevTools "Fast 3G" (562.5 ms RTT, 180 KB/s
  down) with the cache disabled.
- **Saves:** both saves are written into `localStorage["dungeon-architect:v04:company"]` (the real encoded envelope).
  - *Late-game save:* 40 h of `simulatePacing('perf-audit')`, padded to 120 monsters and 268 items. That gives rank 12,
    51 dungeons and a 141 KB save. All explainers are marked seen.
  - *Art save:* the same company, with the 80 monsters of v0.7 types (no art yet, drawn from v0.3 atlas
    placeholders) retyped to the eight v0.4 types that have looks. Every sprite on screen then has library art.
    This save shows the outline cost as it will be once v0.7 art lands.
- **Raid:** Home, then **Play**, with Auto-continue at 4×. "Open the doors" is clicked whenever it appears. Main-thread
  busy time comes from `RunTask` in a CDP trace, and raster time from `RasterTask` on the raster threads. Frame times
  are recorded with `requestAnimationFrame`, and long tasks with PerformanceObserver.
- **Tab switch:** the time from `click()` to the first frame after the tab's content exists (4× CPU).
- **Noise:** the container is shared with other agents. Its load average was 12–16 for most of the session and about 1
  at the end. Before/after runs were always **paired back to back** on two preview servers (4195 = before,
  4197 = after), and repeated where they disagreed. Treat differences under ~15% in main-thread busy time as noise.
- **Caveat:** headless Chromium rasterises on the CPU. Phones rasterise on the GPU, so absolute raster milliseconds
  are pessimistic, but the ratios hold: each `drop-shadow` is still a separate offscreen pass on a GPU. Safari/iOS was
  not measurable here.
- The scripts are in the session scratchpad (`perf.cjs`, `trace.cjs`, `tlong.cjs`, `raster.cjs`, `idle.cjs`,
  `tabsw.cjs`, `mem.cjs`, `layexp.cjs`) and are not committed. The save generator was a throwaway vitest file.

## 2. Findings (before)

| Area | Finding |
|---|---|
| Bundle | One 844 KB JS entry (285 KB gzip; 279 KB on the wire). React-DOM is 202 KB of it. `art.tsx` globbed `../art/**/*.webp`, which also covers the 515-file v0.5 library that `art05.tsx` already maps, so it carried a second URL map (~97 KB of the entry was attributed to `art.tsx`). Seventeen small WebP icons (<4 KB each) were inlined as base64 (~60 KB, which barely compresses). Every tab (Crew, Gear, Company, Hire) was in the entry. CSS was 123 KB (25 KB gzip), plus an 18.5 KB font. |
| Images | Only URLs are bundled; art downloads when rendered. A cold Home fetches about 25 WebPs (~420 KB). The LCP element is the board background (`basement.webp`, 68 KB, 640×960). Sizes are sensible for DPR 3. No change made. |
| First load | Fast 3G + 4× CPU: FCP 3.3 s, tabs usable 3.4 s, LCP 5.7–6.1 s (6.8 s with the late-game save). One ~250–310 ms startup long task (parse, evaluate, first layout). |
| **Home idle** | **183–544 ms of main thread per second (60 frames/s) while doing nothing.** The cause is the Play button's `v6-play-glow` keyframes: `filter: brightness() drop-shadow()`. A keyframe that contains `drop-shadow` cannot run on the compositor, so every frame restyles, repaints and recommits. The drop-shadow glow was never visible: the button's `clip-path` clips it, and its opaque face covers it. |
| **Sprite outline** | Every sprite carried four offset `drop-shadow`s (the white die-cut edge) plus a cast shadow, i.e. five filter passes. In a 30 s raid (late-game save, pre-fix) the raster threads spent **7.3–8.5 s**. With the sprite filters removed, that fell to 3.1 s; with *all* filters removed, to 1.4 s. The outline did not cost main-thread time (busy 21.9–22.1 s vs 20.9 s without it), but it dominated rasterisation. |
| Raid main thread | 4× Auto-continue (late-game save, loaded machine): 22 s busy out of 30 s, ~18 fps, 104 long tasks (9.0–9.5 s). Per frame: style 3.5 ms, commit 4.6 ms, layerize 3.2 ms. Disabling *all* CSS animations cut busy time to 12.7 s. JS (React render/commit) was ~4.4 s of a 31 s profile. Battles have ~65 composited layers. |
| Saves | `writeSave` ran on **every** company change: JSON-encode 140–180 KB and write it synchronously. That was 19–20 writes per minute in an auto raid, 5–11 ms each at 4×, always on an animation frame. |
| Crew tab | 120 monsters: tab switch 0.4–1.1 s at 4×. `postOf()` scanned every room of every dungeon (51 dungeons) for each monster, several times per row and in the sort/filter. That was **~311 ms of ~944 ms** of the render. |
| Gear tab | 268 items: tab switch 0.8–2.2 s at 4×, dominated by first layout of the 1,650-node grid (fresh-layout experiment: 98 ms unthrottled on a quiet machine; images and the inline-grid icon boxes are most of it). JS is only ~175 ms. Scrolling is fine (59 fps). |
| autoEquip | 104–187 ms per call unthrottled (×4 on a phone). It runs at the end of **every** raid (`raid.ts`) and twice per Auto-equip tap. The cause is O(monsters × slots × items × (items + stats)): `itemScore` re-found the item and recomputed the monster's bare stats for every candidate pair. |
| Other selectors | Cheap: `monsterStats` for all 120 monsters ≈ 1 ms, `talentBonus` ≈ 1 µs, `gearBadge` 0.04 ms, `pendingIncome` for all dungeons 0.3 ms, `decodeSave` 3–5 ms, `encodeSave` ~1 ms (node, unthrottled). |
| Memory | Heap 10 MB, flat across raids; DOM 340–400 nodes in a raid (see §4.6). |
| localStorage | 141 KB after load; 181 KB once raids add `lastOutcome`/raid state. Dungeons are 84 KB of it, items 30 KB and monsters 21 KB. |

## 3. Fixes and before/after

### 3.1 Baked papercraft outline (largest raster win)

- **What:** a new post-process, `tools/bake-paper-outline.py`. It runs after `tools/process-v05-art.py`, which is not
  edited.
  - It dilates each cell's alpha silhouette with an anti-aliased disc and lays a `#fffaf0` edge under the art.
  - Scope: 435 sprites, namely `v05/characters` (216), `v05/adventurers` (8), the combat looks in `v05/monsters`
    (192; office-staff portraits never had an outline, so they stay unbaked), and the v0.4 `monsters`/`adventurers`
    singles (19).
  - Edge width is 9 px per 256 px cell, scaled with the cell size (384 px cells get 13.5 px).
  - It is idempotent. `tools/paper-baked.lock.json` records each baked file's SHA-256, so a re-run skips baked files
    and re-bakes only files the processor rewrote. A cell whose edge would reach the border is left unbaked; none were.
  - `--check` reports the status without writing.
  - The runtime list, `src/v04/art/paper-baked.json` (7 KB), feeds `src/v04/ui/paperBaked.ts`. `art05.tsx` and
    `art.tsx` then put `data-baked` on those sprites.
- **CSS** (`v06.css`):
  - A baked sprite draws **one** cast shadow, falling down and to the right as the art director asked (light from the
    upper left): `2px 4px 3px #000b`, or `3px 6px 4px #000a` in the arena.
  - Unbaked sprites keep the four-offset stack as a **fallback**. In practice these are the v0.3 atlas placeholders
    for v0.7 monster types and any new art before the bake runs. The fallback's cast shadow now also falls down and to
    the right.
- **Result** (30 s raid trace, art save, two paired runs): raster **3,513 / 2,935 ms → 1,638 / 1,663 ms (−46…−53%)**.
  Main-thread busy is unchanged within noise (12.6–15.0 s → 14.0–14.2 s).
  - With the late-game save, 16 of the 27 on-screen sprites are atlas placeholders, which still use the CSS stack. The
    full win arrives with the v0.7 monster art (resource list D9). Run the bake script after processing it.
- **Assets:** the 435 files go from 10.48 MB to 9.94 MB (re-encoded at q86, method 6). Bake time was 20 min on 4
  contended cores.
- **Visual:** near-identical. The edge width now scales with the sprite instead of being a fixed CSS width:

  | On-screen size | Before (CSS) | After (baked) |
  |---|---|---|
  | Board token / battle (57–96 px) | 2–3 px | 2.0–3.4 px (matches) |
  | Home/board boss-room chips (35 px) | 1.5 px | 1.2 px (slightly thinner) |
  | Gear worn badges (31 px) | 2 px | 1.1 px (slightly thinner) |
  | Crew portraits (70 px) | 1.5 px | 2.5 px (slightly thicker) |

  - Screenshots of Home, Crew, Gear and Hire at rest differ in 0.07–0.85% of pixels.
  - **Note for the art director:** the brief said "~2 px at a 256 px cell". That would be 0.25–0.75 CSS px on screen,
    much thinner than today's outline, so 9 px was used to stay near-identical. Change it with `--radius` and re-bake
    from freshly processed art. `--force` re-bakes current files and thickens the edge, so use it only after
    reprocessing.
- **Options measured and rejected** (same 30 s raid, before build, late-game save):

  | Option | Raster | Main busy | Verdict |
  |---|---|---|---|
  | Current CSS stack (5 drop-shadows) | 7.3–8.5 s | 21.9–22.1 s | baseline |
  | No sprite filter at all (upper bound for baking) | 3.1 s | 20.9 s | the bake approaches this |
  | One SVG filter (`feMorphology` dilate + `feFlood` + blur shadow) per sprite | 7.4 s | 23.7 s (+8%), long tasks 9.0 s → 11.9 s | rejected; also an unknown cost on Safari, which renders SVG filters on HTML content in software |
  | Single `drop-shadow` on a wrapper | not built | — | cannot draw an outline, only a shadow |

### 3.2 Home idle: compositor-only Play glow

- **What:** `@keyframes v6-play-glow` now animates `filter: brightness(1.15)` only (`v06.css`). The removed
  drop-shadow was invisible, as noted above.
- **Result** (Home idle, 4×, paired): **183–544 → 11–35 ms main thread per second; 58–60 → 1.5–1.7 commits per
  second.** This is the biggest battery and heat win for a phone left on Home.
  - A forced-pause screenshot comparison of Home differs in 0.24% of pixels; that difference comes from the board
    chips (§3.1), not the button.

### 3.3 Code splitting and smaller entry

- **What:**
  - `src/v04/ui/lazyScreens.ts`: React.lazy for the Crew, Gear, Company and Hire tabs. `V04App` wraps the tab area in
    `<Suspense fallback={null}>` and calls `prefetchScreens()` once Home has painted (`requestIdleCallback`).
    - Prefetch waits for idle, at most 1 s.
    - Once a chunk has loaded, its lazy component resolves *synchronously*. This matters because a suspended reveal
      waits out React 19's ~300 ms Suspense throttle; measured, Company's first visit was 114–165 ms → 361–424 ms
      before this.
  - `art.tsx` now globs `['../art/**/*.webp', '!../art/v05/**']`.
  - `vite.config.ts` sets `build.assetsInlineLimit: 0`, so icons load as cached files instead of base64 in the JS
    entry.
- **Result:**

  | | Before | After |
  |---|---|---|
  | Entry JS raw / gzip | 844.0 KB / 285.2 KB | **692.5 KB / 209.6 KB (−26% gzip)** |
  | Entry on the wire | 278.6 KB | 203.7 KB |
  | Tab chunks (prefetched after paint) | — | Gear 25.6, Crew 13.3, Company 12.3, RosterUi 4.2, Hire 2.0 KB |
  | FCP (Fast 3G, 4×, fresh; 2 paired runs) | 3.29 / 3.37 s | **2.78 / 2.89 s** |
  | Tabs usable (fresh) | 3.43 / 3.45 s | **2.86 / 2.99 s** |
  | LCP fresh | 5.68 / 6.09 s | 5.50 / 5.61 s |
  | LCP late-game save | 6.75 / 6.82 s | 6.18 / 6.32 s |

### 3.4 Coalesced saves

- **What:** `src/v04/ui/saveScheduler.ts` (tests in `tests/perf-save-scheduler.test.ts`).
  - A change marks the company dirty, and one write follows after 1.5 s of quiet, or at most 5 s after the first
    unsaved change. The write runs in idle time.
  - Pending changes are written **at once** on `visibilitychange` → hidden, `pagehide` and `beforeunload`, so
    switching apps on a phone never loses progress. While the page is hidden, every change is written immediately.
  - `V04App` swaps its write-per-change effect for the scheduler. "Start a new company" flushes before taking the
    backup.
- **Result** (60 s auto raid, paired): **19–20 → 8–10 writes per minute; 97–115 → 40–65 ms of save time per minute**
  at 4×. Writes no longer land inside a hop or battle frame.

### 3.5 Expensive selectors

- **`postOf`** (`engine/dungeon.ts`) is now indexed once per `dungeons` array in a WeakMap. Dungeon updates are
  immutable, so the index is rebuilt exactly when stations change. First match wins, in the original scan order. It
  returns a fresh object each call, as before.
- **`autoEquip`** (`engine/equip.ts`):
  - Item stats, slots and each monster's bare stats are computed once per call, items are grouped by slot, and the
    priority sort caches each monster's power.
  - It uses the same formula (`scoreFor`, shared with `itemScore`), the same scan order and the same first-match
    lookups.
  - Its output is **byte-identical** to the old implementation on the late-game save, a variant with stripped and
    pinned loadouts, and three simulated companies (checked with a throwaway test that imported the old file).
- **Result:**

  | | Before | After |
  |---|---|---|
  | `autoEquip`, late-game save (node, interleaved) | 147–187 ms | **7–16 ms** |
  | Crew tab long tasks on switch (4×) | 1,007–1,156 ms | **423 ms** |
  | Crew React render + commit on switch (CPU profile) | 944 ms | **321 ms** |

  The longest raid long task (the end-of-raid `autoEquip`) went from 794 ms to 323 ms with the late-game save.

## 4. Not taken (with reasons) and remaining work

1. **`content-visibility: auto` on long lists. Tried and reverted.**
   - It made the *first* Gear/Crew render much cheaper (fresh layout of the Gear grid 272 → 17 ms; Crew 53 → 7 ms).
   - But scrolling collapsed: **Gear 58.5 → 9 fps, Crew 59 → 43.5 fps** at 4×. Each newly visible cell re-lays out
     the whole auto-fill grid. It also changed Crew's scroll height.
   - Do not reintroduce it on grid items.
2. **List virtualisation.** Not needed: Crew (120 rows) and Gear (268 cells) scroll at ~59–60 fps at 4×. The cost is
   the first render of the Gear tab (still ~0.5–0.9 s at 4×).
   - Next step if inventories grow: render the first ~60 cells and add "Show more" or windowing (Gear's grid is
     fixed-size cells, so windowing is easy).
   - Separately, `contain: size layout` on `.g6-cell .v4-gear-icon` cut fresh layout ~25% (98 → 73–76 ms). It was not
     applied because the gain is marginal.
3. **Remaining non-compositor animations in a raid.**
   - The animations:
     - battle projectiles animate `left`/`top` (`v5-fly`, `v5-slash`): layout per frame;
     - HP, alarm, heat and progress bars use `width` transitions;
     - fx sprites step `background-position` (`v5fx-frames`): paint per frame;
     - hit flashes (`v5-hit`, `v5-crit`) animate `filter` with `drop-shadow`.
   - After the bake, disabling any one of these changed raid main-thread time only within noise (12.4–16.7 s, with the
     control at 13.2–16.7 s), and `contain: strict` on the bars did not change per-frame layout (1.8–2.4 ms).
   - Worth doing when BattleView is next touched:
     - move projectiles to `transform` (a full-arena box translated by percent);
     - drive `v5fx` frames with a `transform` on an inner strip (`steps()` works on the compositor);
     - drop `drop-shadow` from hit-flash keyframes.
   - `v4-glow` (Company "Promote" when ready) animates `box-shadow` between inset and outset lists. These cannot
     interpolate, so it flips at 50%, and the outer glow is clipped by `clip-path` anyway. Replace it with an opacity
     pulse; it was not changed here because the visual intent should be decided first.
4. **React re-render hot spots.**
   - React render/commit is ~4.4 s of a 31 s raid profile at 4× (the rest is style, layout, paint and raster).
   - Every act re-renders the whole RaidView/FloorPlan tree, because `company` is one object.
   - Candidates:
     - `React.memo` on board tiles and `MonsterRow` with stable callbacks (`onOpen` is a new closure per row per
       render today);
     - splitting the wallet/header from the board.
   - Not done: these are the files other engineers are editing (RaidView, CrewScreen), and the win is moderate.
5. **LCP.** The LCP is the board background image (68 KB) on 3G. Consider `fetchpriority="high"` on `.v5-plan-bg`,
   or a smaller/progressive board image (FloorPlan; not edited here).
6. **Help/Handbook (24 KB) and raw content JSON** (~130 KB of the entry is unmapped, mostly `?raw` JSON strings) could
   be lazy-loaded or pre-parsed at build time.
7. **Atlas placeholders** (v0.3 sheets) still use the CSS outline stack. They disappear when the v0.7 monster art
   (D9) arrives; process it, then run `python3 -I tools/bake-paper-outline.py`.
8. **Save size.** 141–181 KB late game, mostly `dungeons`. Writes are now infrequent, so this is fine. A compact
   encoding (e.g. dropping default fields) is a later option; it would need a save-version bump.

### 4.5 Tab switch (final build, 4×)

Wall-clock tab-switch timings were not reliable in the final hour: the shared container's load average was 7–22.
Paired runs swung by 2–4× in both directions. What did hold up:

| Measure | Before | After |
|---|---|---|
| Crew: React render + commit on switch (CPU profile, 120 monsters, both under load ~15–20) | 944 ms | **321 ms** (`postOf` scan gone) |
| Crew: long tasks during switch (load ~2–5) | 1,007–1,156 ms | **423 ms** |
| Gear: long tasks during switch (load ~2–5) | 1,954 ms | 1,764 ms (no Gear-specific fix landed; §4.2) |
| Gear: main-thread work for a repeat visit (trace, two pairs, load ~20) | 4.8–5.7 s | 4.0–4.3 s (less paint: baked worn-badge sprites) |
| Company, Hire | unchanged within noise | — |

A tab tapped before its chunk has loaded shows an empty tab area until it arrives, then waits React's ~300 ms Suspense
reveal. Prefetch starts at idle, at most 1 s after Home mounts, so this only affects a tap in the first second or so
of a cold start on a slow phone.

### 4.6 Memory (10-minute Auto-continue session at 4× speed, late-game save, heap after forced GC)

Both builds ran the same session side by side. After three raids the session stopped by design on the Outcome screen
("Auto-continue paused: staff the new dungeon first"), so the active part covers ~6 minutes; the rest is idle on that
screen.

| Minute | Before: heap, DOM nodes, saves | After: heap, DOM nodes, saves |
|---|---|---|
| 0 | 5.1 MB, 839, 3 | 5.0 MB, 843, 0 |
| 1 | 6.6 MB, 748, 24 | 6.6 MB, 752, 8 |
| 3 | 6.7 MB, 755, 50 | 6.7 MB, 759, 19 |
| 5 | 6.7 MB, 761, 91 | 6.9 MB, 752, 36 |
| 6–10 (Outcome screen) | 6.6 MB, 525, 102 | 6.6 MB, 529, 42 |

- No leak: the heap is flat at 6.6–6.9 MB, and the DOM node counter returns to its baseline.
- Saves over the active 5 minutes went from 91 to 36.
- The save grows from 140 KB to ~145 KB.

## 5. Files

- **New:** `tools/bake-paper-outline.py`, `tools/paper-baked.lock.json`, `src/v04/art/paper-baked.json`,
  `src/v04/ui/paperBaked.ts`, `src/v04/ui/lazyScreens.ts`, `src/v04/ui/saveScheduler.ts`,
  `tests/perf-save-scheduler.test.ts`, `tests/perf-lazy-screens.test.tsx`.
- **Edited:**
  - `src/v04/ui/V04App.tsx`: lazy imports, `Suspense`, prefetch, save scheduler (surgical).
  - `src/v04/ui/art05.tsx` and `src/v04/ui/art.tsx`: `data-baked` attribute; narrower glob.
  - `src/v04/ui/v06.css`: outline rules and the Play glow.
  - `src/v04/engine/dungeon.ts` (`postOf` index) and `src/v04/engine/equip.ts` (`autoEquip`).
  - `vite.config.ts`: no asset inlining.
- **Re-encoded:** 435 sprite WebPs under `src/v04/art/`.

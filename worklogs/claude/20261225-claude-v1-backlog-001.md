# 20261225-claude-v1-backlog-001

- Change ID: 20261225-claude-v1-backlog-001
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude, engineer (v1.0 backlog team)
- Task ID and branch: docs/43 W8 "Split the Handbook, art tables and reward ceremony out of the first screen" (C10); v1-backlog on claude/focused-ptolemy-0g8hln (986fd0e)
- Status: built, in review

## What changed
- **Art URL table** (`scripts/art-table.mjs`, `scripts/art-table.d.mts`, `vite.config.ts`): a build-only Vite plugin swaps `src/v04/ui/artFiles.ts`'s eager glob for one string per art folder (`id:hash …`) and emits the same files under content-hashed names. `v05File` is unchanged and synchronous. Dev and vitest keep the glob. It is compact rather than lazy, because every first-screen sprite reads it synchronously, so a lazy table would flash.
- **Handbook**: `help/handbookCore.ts` (new) holds what the first screen shows: ids, types, limits, coach marks, explainers, glossary, page titles (`PH_PAGE_TITLES`, `pageTitle`, `pageSection`), and the handbook.json parse and merge helpers. `help/handbook.ts` now holds only the page bodies and re-exports the core, so the API tests use is unchanged. `help/HandbookDrawer.tsx` (new) holds `HandbookPageView`, the full drawer and the "?" page sheet. `Help.tsx` keeps `HelpButton`, `Explainer`, `Term` and the rest, and renders the drawer through `lazyScreens` (`HandbookDrawerScreen`, `HandbookPageDrawerScreen`, `handbookLoaded`). Coach, memoLog and RaidView (one import line) now import the core.
- **Reward reveal**: `reward/RewardHost.tsx` (new) holds the host, the confetti and `reward.css`. `RewardReveal.tsx` is a chunk (`RewardRevealScreen`), and `main.tsx`, `StatementJuice.tsx` and `reward/index.ts` are repointed.
- Both new chunks are in `prefetchScreens` (idle after the first paint), alongside the tabs.
- Tests: `tests/v1-art-table.test.ts` (new; the table expands to the glob's keys and each URL is an emitted hashed file), `tests/v1-lazy-chunks.test.tsx` (new; a closed drawer renders nothing before load, an open one arrives, and after prefetch the "?" sheet renders in the tap's own pass and a reward plays), and `tests/v06-help.test.tsx` (the drawer is imported from its module; core titles, sections and order match the page bodies). `v1-polish` and `v10-guidance` import the drawer from its module.

## Evidence
- Entry chunk (`npm run build` output): **1,709.85 → 1,485.03 kB raw** (−13.1%), **511.52 → 481.70 kB gzip** (−5.8%). New chunks: `HandbookDrawer` 23.58 kB (9.74 gzip), `RewardReveal` 7.55 kB (2.71 gzip). The CSS entry is byte-identical, with the same name `index-kCgzmPXy.css` as the base, so the cascade is unchanged. The service worker now lists 2,417 art files, up from 2,416: `boardkit/callcentre_decal_papers` has the same bytes as another decal and was deduplicated by Vite, but the plugin emits it under its own name.
- Composition from source maps, base: the glob was `artFiles.ts` 103 kB plus 157 kB of per-file URL modules. After: one ~70 kB string table.
- Art loads: a headless page on the new build loads 33 webp files with 0 errors and 0 failed requests, the same as the base.
- Timings (perf-probe method from doc 46 §6, run as an interleaved A/B, 7 runs each, 4× CPU, Slow 4G, 390×844). The load average was **72–81 on 4 cores** during the run, from other agents, so these numbers are noise and not evidence:
  - Base: cold FCP 3312 ms, Defend ready 15513 ms; warm FCP 3916 ms, Defend ready 10083 ms.
  - After: cold FCP 3344 ms, Defend ready 19118 ms; warm FCP 3192 ms, Defend ready 10672 ms.
  - Spread within one build was 12–23 s. A quiet machine or a phone has to settle it; the byte savings above are deterministic.
- tsc 0. Vitest: help, reward, juice, a11y, polish, guidance, navigation, content-gate, art-wire, first-session, qol, decisions, special-ui, platform, qa-fixes and system-lint all pass. One `v1-polish` axe test timed out at 5 s under load and passed alone.

## Shared files touched
- `src/v04/ui/RaidView.tsx` (raid team): one import line, `./help/handbook` → `./help/handbookCore`.
- `src/v04/ui/lazyScreens.ts`, `src/main.tsx`, `src/v04/ui/juice/StatementJuice.tsx` (one import each), `src/v04/ui/polish/memoLog.ts` (one import), `vite.config.ts`.

## Left
- Settled timings on a quiet machine or a phone.
- `artLibrary.json` (85 kB with whitespace) and the engine's Site Visit modules (~37 kB) are the next big entry-chunk items. Not part of this brief.

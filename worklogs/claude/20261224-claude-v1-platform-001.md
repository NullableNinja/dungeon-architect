# 20261224-claude-v1-platform-001

- Change ID: 20261224-claude-v1-platform-001
- Date/time (timezone): 2026-12-23 11:30 (America/Chicago)
- Actor / role: Claude, platform team (W8)
- Task ID and branch: v1.0 W8 (docs/43, C10/C11/C2); worktree branch off v1-int at b66b610
- Base commit: b66b610
- Status: see ledger entry

## Work performed
- PWA: `public/manifest.webmanifest` (standalone, portrait, `./` start_url/scope for the Pages sub-path, theme09 basalt colours), icons from the ui-kit gate via `tools/make-pwa-icons.py` (192, 512, maskable 512, opaque 180 Apple icon), index.html manifest link and Apple meta, title "Dungeon Architect", theme-color updated.
- Service worker without dependencies: `scripts/sw.template.js` rendered to `dist/sw.js` by the `scripts/sw-precache.mjs` Vite plugin. Shell (1.9 MB: page, all chunks, CSS, woff2, manifest, small icons) precached per build; art cache-first in a long-lived cache, pruned on activate, warmed in the background 12 s after the worker is ready (skipped on Save-Data/2G). Registration 3 s after load, production only.
- Update flow: a waiting worker shows "A new version is ready · Reload" (paper note, not in raid mode, dismissable). Only the tap flushes the save and sends SKIP_WAITING; reload on controllerchange only after that tap. Resume checks for updates at most every 30 min.
- CSP: `worker-src 'self'`, `manifest-src 'self'`; otherwise unchanged.
- Settings: Save code (copy, download, paste or file import → summary → "Replace my company", current save backed up first) and This device (saves protected from cleanup yes/no, plays offline with art progress, installed, Install button or iOS hint, Ask again). Settings backdrop scrolls when the sheet is taller than the screen.
- `src/v04/engine/saveTransfer.ts`: code = encodeSave envelope + optional `exported` note; import through decodeSave/repair; version guard for newer envelopes; tolerant of surrounding text.
- Perf: boot card in #root (FCP before JS); Remodel editor split into its own lazy chunk via `lazyScreen` (R-099 retry kept, prefetched on idle). Measured base vs after (docs/46 §6); found three >200 ms taps on the 20 h save at 4× (Crew first open, Defend, Collect all), all pre-existing render/layout costs in screen-team code; reported, not fixed.
- Tests: `tests/v1-platform.test.tsx` (22: round-trip, corrupt/foreign/cut-short codes, repair, version guard, v1 migration, malformed note, file name, SW manifest split/versioning/render, CSP, manifest/theme/icons, update flow incl. no self-reload, resume checks, blocked registration, persistence states, rendered import confirm/error/export-off and toast). `tests/e2e/offline.e2e.mjs` (phone smoke harness). `tests/e2e/perf-probe.mjs` (manual probe).
- docs/46_PLATFORM.md.

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run --maxWorkers=2`: 99 files passed, 9 skipped; 1,488 tests passed, 52 skipped.
- `npm run build`: OK; `[sw] 20 shell files precached, 1360 art files cached on use`.
- Phone smoke (local config importing ./playwright.config.mjs with the pre-installed Chromium on port 47410, not committed): 42/42 (the 40 existing + the new offline test on phone and small).
- Update toast end to end (scratch script): visit, change dist/sw.js, `reg.update()` → toast; Reload → new page, no toast, no console errors.
- Perf (4× CPU, Slow 4G, fresh company, median of 5): Defend ready cold 3.63 s → 3.16 s; warm 0.70 s → 0.56 s (service worker); FCP cold 1.09 s. Lighthouse simulated mobile median of 4 interleaved: FCP 1.99 → 1.06 s, SI 3.95 → 3.60 s, TBT 228 → 211 ms; simulated LCP/TTI worse (2.99/6.32 → 4.88/7.02 s), an artifact explained in docs/46 §6.

## Outstanding decisions / defects / handoff
- Tommy: home-screen short name ("Dungeons").
- Screen teams: >200 ms taps at 4× on the 20 h save (Crew first open ~450 ms, Defend ~240 ms, Collect all ~250 ms).
- Real-phone verification per docs/46 §7 (Android Chrome, iOS Safari).
- doc 43 W8 rows: lead to mark on merge.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-v1-platform-001 -->`

# 46 — Platform: install, offline, updates, save codes, speed (v1.0 W8)

Plan: [doc 43](43_V1_PLAN.md) W8, criteria **C10** (fast), **C11** (installable and offline) and **C2** (saves never lost). Change `20261224-claude-v1-platform-001`. No gameplay or save-format change: the save code adds one optional envelope field that older builds ignore.

## 1. What shipped

| Piece | Where | Notes |
|---|---|---|
| Web app manifest | `public/manifest.webmanifest`, linked from `index.html` | name "Dungeon Architect", short name "Dungeons" (home-screen label; Tommy may prefer another ≤ 12-character name), `display: standalone`, portrait, `start_url` and `scope` `./` (relative to the manifest, so it works on the GitHub Pages sub-path and anywhere else), theme `#3a2f2c` (`--v9-basalt`), background `#241c1a` (`--v9-basalt-dk`). |
| Icons | `public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png`, `public/apple-touch-icon.png` | Made by `python3 tools/make-pwa-icons.py` (Pillow) from the same ui-kit gate icon as the favicon, on a basalt tile with lava light underneath. The maskable icon keeps the gate inside the 80% safe circle; the Apple icon is opaque (iOS turns transparency black and rounds the corners itself). |
| Service worker | `scripts/sw.template.js` → `dist/sw.js` | Generated after `vite build` by a ~60-line plugin (`scripts/sw-precache.mjs`, wired in `vite.config.ts`). **No new dependency**: Workbox would add ~25 kB of runtime and a build dependency for three cache rules. |
| Page side | `src/v04/ui/platform/pwa.ts`, registered from `src/main.tsx` in production builds only | Registers 3 s after `load` (the first screen's art goes first), tracks a waiting update, checks for a new build on resume (at most every 30 min), asks the worker to fetch the rest of the art 12 s after it is ready. |
| Update toast | `UpdateToast` in `src/v04/ui/platform/Platform.tsx`, mounted in `V04App` | "A new version is ready · Reload" on the yellow paper note style, above the bar; never in raid mode; × hides it for this visit. |
| Settings | `SaveCode` and `DeviceStatus` (same file) | Save code (export/import), "This device": saves protected from cleanup, plays offline, installed, Install button (Android/desktop Chrome) or the iOS Share-menu hint. The Settings backdrop now scrolls when the sheet is taller than the screen. |
| Save codes | `src/v04/engine/saveTransfer.ts` | `exportCode`, `readCode`, `summarizeCompany`. |
| CSP | `index.html` | `worker-src 'none'` → `worker-src 'self'`; `manifest-src 'self'` added. Everything else unchanged (still `script-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`). |
| Boot card | `index.html` `#root` | A static paper card ("Opening the office…") paints before the script arrives; React replaces it on first render. |

## 2. Offline and caching

- **Install:** the worker precaches the app shell, ~1.9 MB: `index.html`, every JS chunk (including the lazy Crew, Gear, Company, Hire and Remodel screens), the stylesheet, the six woff2 fonts, the manifest, the favicon and the 192/180 icons. All files are fetched with `cache: 'reload'` into `da-shell-<version>`, where `version` is a hash of every shell byte, so each deploy is a new worker.
- **Navigation:** opening the scope (or `index.html`) gets the cached page: the game opens offline and always runs one build (its lazy chunks come from the same cache). This also covers the R-099 case where a deploy deletes old chunk files: a page from the old build keeps its own chunks until the player reloads into the new one. The chunk-retry button still works for anything not cached.
- **Art:** the 1,360 webp files (29 MB) are cache-first in one long-lived cache, `da-art-v1`. Names carry content hashes, so a cached file is never stale; on activation, files no longer in the build are deleted. Art is cached as it is first shown, and the page asks for the rest ("warm") 12 s after the worker is ready, four files at a time, skipped when the browser asks to save data or the connection is 2G. Settings shows "Plays offline: partly (art n of 1,360 saved)" until it finishes.
- Anything else on the origin: the network, falling back to any cached copy.

## 3. Update flow

1. A deploy changes `sw.js` (its manifest and version). The browser notices on the next navigation, or when the open game becomes visible again after 30 minutes or more.
2. The new worker installs alongside and **waits**. It never calls `skipWaiting()` by itself.
3. The page shows "A new version is ready · Reload" (not in raid mode; the raid screen is never interrupted).
4. Only a tap on **Reload** flushes the pending save, tells the waiting worker to take over, and reloads when it does (or after 4 s if the hand-over never comes). Another tab accepting the update never reloads this one.
5. A player who ignores the toast gets the new build the next time every tab of the game has been closed.

## 4. Save codes (export and import)

- **Export** (Settings › Save code): "Copy save code" puts the save on the clipboard; where copying isn't allowed, the code is shown selected in a box to copy by hand. "Download file" saves `dungeon-architect-rank-N-YYYY-MM-DD.txt`. Disabled while the stored save can't be read (the screen then shows a throwaway company, not the player's).
- **The code** is the ordinary save envelope (`encodeSave`: `{"format":"dungeon-architect-v04","version":2,"company":…}`) plus an optional `exported: { at, build, playMs }` note. `decodeSave` ignores the note, so a code loads anywhere a save does and a raw stored save pastes in as a code.
- **Import:** paste the code or choose the file, then "Check code". Text around the code is ignored (only the outermost `{…}` is read; zero-width characters from chat apps are stripped). The code goes through the normal load path (`decodeSave` → `sanitizeCompany` → `repair`), so a damaged-but-readable code is repaired exactly like a damaged save. The summary shows rank and title, dungeon, raids, crew, gold, play time (from the note; "not recorded" for a raw save) and when the code was made, next to the current company's rank, dungeon and raids. **"Replace my company"** is the confirmation; the current save is written to the backup slots first (Settings › Backups, newest three kept), so the import can be undone.
- **Refusals:** empty, "isn't a Dungeon Architect save code" (not JSON or another format), "incomplete or damaged" (cut short, or missing the company or crew), and the **version guard**: a code with an envelope version newer than this build reads (2) says it comes from a newer version and to update first. Version 1 (v0.4) codes migrate as saves do.
- Play time and the "Your stats" counters stay on the device; importing does not copy them.

## 5. Persistence

`navigator.storage.persist()` was already requested on every start (v0.9.2 R-004, `requestPersistence`): it asks once per load until granted, and does nothing where unsupported. Settings now shows **"Saves protected from cleanup: yes / no / not supported here"** (`navigator.storage.persisted()`), and when it is "no", explains that installing usually protects the save and offers "Ask the browser again". Browsers decide by themselves: Chrome grants it to installed apps and well-used sites without a prompt; Firefox asks; Safari grants it to Home Screen apps.

## 6. Performance (C10)

Measured on this container's Chromium (load average around 4 from other agents, so single runs are noisy), base = `v1-int` at b66b610, after = this branch. Probe: `tests/e2e/perf-probe.mjs` (instructions in its header) with 4× CPU and Slow 4G (150 ms RTT, 1.6 Mbps), 390×844, a fresh company unless noted.

| Measure | Base | After |
|---|---:|---:|
| Cold first visit: first paint (FCP) | after the script runs | **1.09 s** (boot card) |
| Cold first visit: Defend painted and enabled (median of 5) | 3.63 s | **3.16 s** |
| Warm visit: Defend ready (base: HTTP cache; after: service worker) | 0.70 s | **0.56 s** (FCP 0.22 s) |
| Warm visit offline | fails | **works** |
| Lighthouse mobile, simulated (median of 4, interleaved): FCP | 1.99 s | **1.06 s** |
| … Speed Index | 3.95 s | 3.60 s |
| … TBT | 228 ms | 211 ms |
| … LCP / TTI | 2.99 s / 6.32 s | 4.88 s / 7.02 s (see below) |
| Main JS (raw / gzip) | 1,206.96 / 365.05 kB | 1,199.6 / 362.7 kB, with ~10 kB of new platform code inside |
| CSS (raw / gzip) | 319.2 / 65.9 kB | 321.6 / 66.6 kB |

- Lighthouse's *simulated* LCP and TTI get worse even though the observed LCP is unchanged (431–673 ms vs 491–542 ms unthrottled): the boot card moves FCP ahead of the script, so the simulator charges the board's LCP with the requests that start before it, including the manifest and its 44 kB icon, which Chrome fetches at load. The real-throttle probe (above) shows Defend ready 0.5 s *sooner*. The devtools-throttled Lighthouse runs agree: FCP 2.2 s vs 4.5–6.0 s, LCP 5.3–5.7 s vs 4.7–6.0 s. (A 256-colour 192 icon would be 10 kB but bands the dark gradient visibly, so it stays full colour.)
- **Bundle composition** (main chunk, from source maps): react-dom 201 kB; UI 345 kB (art URL table `artFiles.ts` 53 kB, Handbook text 29 kB, RaidView 22 kB, V04App 15 kB, boardLegibility 13 kB, …); engine 267 kB; JSON content and art tables ~260 kB (monster looks 26 kB, UI art library 18 kB, …). The Crew, Gear, Company and Hire screens were already their own chunks.
- **Split this time:** the Remodel editor (`FranchiseEditor`, 19.4 kB raw / 7.1 kB gzip) loads when opened (between raids, from Dungeon 4), through the same `lazyScreen` helper so R-099's retry and online auto-retry cover it, and is prefetched on idle with the tabs. The other candidates in the brief don't split cleanly: the Handbook text feeds the explainers and coach on the first screen, the art tables are read synchronously by every sprite, and the reward reveal's confetti is imported by the raid statement. Further first-load gains need those modules restructured (an async art table, Handbook bodies split from titles), which is a W6/W7 conversation, not a platform patch.
- **The restructure (`20261225-claude-v1-backlog-001`, on v0.21.0):** the three modules above now leave the entry chunk (1,709.85 → 1,485.03 kB raw, 511.52 → 481.70 kB gzip, −13.1% / −5.8%; the CSS file is byte-identical, same hash, so the cascade is unchanged).
  - *Art URL table* (−225 kB raw): in a build, `scripts/art-table.mjs` swaps `artFiles.ts`'s eager glob (per file, a `new URL(…, import.meta.url)` constant run at start-up plus a long key: ~105 bytes × 2,400) for one string per art folder (`id:hash id:hash …`, ~30 bytes a file) and emits the same files with content-hashed names. Lookups stay synchronous, so no sprite waits; dev and tests keep the glob (`tests/v1-art-table.test.ts` checks the table expands to the glob's keys and every URL names an emitted file). The table is compact rather than lazy: every first-screen sprite reads it synchronously.
  - *Handbook* (23.6 kB chunk `HandbookDrawer`): the first-screen half (ids, coach marks, explainers, glossary, page titles and sections) is `help/handbookCore.ts`; the page bodies (`help/handbook.ts`, the full API for tests) and the drawer and "?" sheet (`help/HandbookDrawer.tsx`) are a chunk. A closed drawer renders nothing until the chunk has loaded, then stays mounted for its motion.
  - *Reward reveal* (7.6 kB chunk `RewardReveal`): `reward/RewardHost.tsx` keeps the host, the queue, the confetti (the statement uses it) and `reward.css` in the entry chunk.
  - Both chunks go through `lazyScreen` (retry, online auto-retry) and are prefetched on idle with the tabs (`prefetchScreens`), so a reward or a Handbook opened after the first second renders in the same pass as the tap (`tests/v1-lazy-chunks.test.tsx`).
  - Timings: see the change's work log; this container's load average (60–80 on 4 cores) swamped the probe.
- **Main-thread tasks over 200 ms, 20-hour golden save, 4× CPU** (long-animation-frame attribution, two runs each): loading the save 460–500 ms (React's first render; it is load, not play); opening **Crew** the first time 430–470 ms (React render ~225 ms plus a forced layout of the 30-monster list ~200 ms inside the room header's focus move); **Defend** (raid start) 220–250 ms (React plus the board's layout, forced by FloorPlan's viewport measure); **Collect all** ~250 ms. Base shows the same tasks. These are first-render costs of the Crew room and the raid board, owned by the screen teams; moving the forced layout elsewhere does not shrink it (tried: removing the scroll reset only moved it into `focus()`). C10's 200 ms budget is **not met** at 4× on the 20 h save for those three taps; every other tap stays under it.

## 7. How to verify on a real phone

Use the deployed preview URL (`https://nullableninja.github.io/dungeon-architect/` once released). Each step says what to see.

**Android (Chrome)**
1. Open the URL, play a minute, open Settings: "Plays offline: partly (art …)" counting up, then "yes" after a minute or two on Wi-Fi.
2. Install: Settings › "Install the game", or Chrome menu › Install app / Add to Home screen. The icon is the gate on dark basalt; launching opens full screen, portrait, with no browser bar.
3. Settings › "Installed: yes"; "Saves protected from cleanup" usually turns "yes" after installing (Chrome decides).
4. Offline: turn on airplane mode, swipe the app away, open it from the home screen: it opens, Defend works, the raid saves (swipe away and reopen: the raid resumes).
5. Updates: after a new deploy, open the app online and come back to it (or reopen it): "A new version is ready · Reload" appears on the Dungeons screen, never during a raid. Reload: the build stamp in Settings changes; the company is unchanged.
6. Save code: Settings › Save code › Copy save code, paste into a note. On another phone or browser, paste it into "Paste the code here" › Check code: the summary matches; Replace my company; Settings › Backups lists the replaced company.

**iPhone / iPad (Safari, iOS 16.4+)**
1. Open the URL in Safari, play a minute.
2. Share › Add to Home Screen. The label reads "Dungeons" and the icon is the opaque gate tile.
3. Open it from the Home Screen: standalone, no Safari bar. Settings shows "Installed: yes".
4. Offline, updates and save codes: as for Android. On iOS the Home Screen app and Safari have **separate storage**: a company started in Safari does not appear in the installed app. Move it with a save code (copy in Safari, paste in the app).
5. "Saves protected from cleanup": Safari can clear script-written storage of sites not used for seven days; Home Screen apps are exempt. Installing, or keeping a save code, is the protection.

**Automated:** `tests/e2e/offline.e2e.mjs` (part of the phone smoke) loads the built app via `vite preview`, waits for the worker, warms the art, goes offline, reloads, opens a raid with Defend, reloads offline again (the raid resumes) and checks no update toast appears for the same build. The update toast was also checked end to end once by hand: changing `dist/sw.js` after a visit made the toast appear, and Reload swapped builds with no console errors.

## 8. Open items

- Tommy: the home-screen short name ("Dungeons").
- ~~Screen teams: the three >200 ms taps above~~ Done in v1.0 W5 ([doc 47 §8](47_ACCESSIBILITY.md)): every task after them is now under 200 ms on the 20 h save at 4×.
- Real-phone checks in §7 (not possible in this container).

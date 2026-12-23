# Phone smoke tests

Install the game dependencies from the repository root, then install the isolated test package and its Chromium build. Run Playwright from `tests/e2e`.

```sh
npm ci
cd tests/e2e
npm ci
npx playwright install chromium
npx playwright test
```

Playwright builds the game and starts Vite Preview on `http://localhost:4173/`. The `phone` and `small` projects both use Chromium with touch and a device scale factor of 3, at 390×844 and 360×640 CSS pixels respectively. Leave port 4173 free for the test-owned server.

Open the PNGs in `out/phone/` and `out/small/` to inspect each screen. The terminal lists any visible button below 40 CSS pixels in either dimension that lacks an `aria-label`. Those are observations. Browser errors, sideways document scrolling and unexpanded copy fail the tests. Failed runs retain Playwright traces under `test-results/`.

The first-session smoke uses the app’s own new-company seed, follows the first options, and records the seed, roll count, and stages it encountered. The fresh company tab tour always runs. Each checked-in JSON save under `tests/fixtures/saves/` adds its own tab tour. If the corpus is absent, the runner reports a skip for that coverage. Role-based drawer checks also report any controls the fixture does not expose. The current Treasury control opens a Gear subtab, which the smoke verifies directly.

To verify saves from another worktree before C2 merges, set `C4_SAVE_DIR` to the absolute path of its `tests/fixtures/saves` directory. The runner reads the files and loads each into a separate browser context. Mid-raid overlays may require choosing the first option before HQ is reachable.

The headless phone models a device without vibration hardware. At the current base, a new briefing attempts to vibrate before the first tap and Chromium reports a policy error if the API is present, even with the saved Vibration preference disabled. The test captures all browser errors in this configuration. Crew’s live Break room count and its current numbered minion-room posting addresses are recognized in their specific controls. Numbered posting addresses are logged until the authored room names are wired. Other numbered room strings and unexpanded copy fail the smoke.

`offline.e2e.mjs` (v1.0 W8, docs/46_PLATFORM.md) runs with the rest: it waits for the built game's service worker, asks it to fetch all the art, switches the browser context offline, reloads, opens a raid with Defend, reloads offline again to check the raid was saved, and checks that the same build shows no update toast. `perf-probe.mjs` is a manual probe, not a test: see its header for the 4× CPU, Slow 4G load timings and the long-task check on the 20-hour golden save.

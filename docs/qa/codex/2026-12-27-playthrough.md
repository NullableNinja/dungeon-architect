# Independent phone playthrough

Tested the Vite preview of `claude/v1-build` at `1a9af3b9` with Chromium, using touch input at 390×844 and 360×640. The target is 300 GO taps for each of a new company and the 1 h, 8 h, 20 h and v0.22 40 h fixtures at both widths. At every tenth tap the runner attempts all available Town cards. It handles normal raid, onboarding and dismissible dialog steps in between, and counts only taps on the GO button.

## Confirmed findings, ordered by player impact

| Rank | Finding | Save and tap | Reproduction | Suspect | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | **GO can hide the gold cost of an immediately applied upgrade.** The training label needs 244 px within a 188 px allocation on the 390 px viewport. The ellipsis consumes the price. | 20 h, after GO 1. Also on 1 h, before GO 1. | Open the 20 h fixture in preview. Follow the first GO task until it offers “Train 2 levels: all five to Lv 60”. Inspect the cost line before tapping. | [GO caption clipping](../../../src/v04/ui/shell/v2-gobar.css#L24) | [390×844](receipts/go-price.png) |
| 2 | **The raid gold wallet has a 32 px tall touch target.** The player is expected to hit the same wallet repeatedly while looking at the board. | Fresh, before GO 1. | Accept the first Dungeon 1 assignment. Measure the Gold button in the upper right. It is 55×32 px on the 390 px viewport. | [Wallet element](../../../src/v04/ui/RaidView.tsx#L372), [raid HUD sizing](../../../src/v04/ui/raid/raidHud.css#L19) | [390×844](receipts/raid-wallet.png) |
| 3 | **The raid title clips at phone width.** “The One-Man Committee” is truncated while the nearby party context uses a separate line. The full title needs 138 px and receives 129 px. | Fresh, before GO 1. | Accept the first Dungeon 1 assignment. Read the title to the right of Dungeons. | [Title ellipsis](../../../src/v04/ui/raid/raidHud.css#L17) | [390×844](receipts/raid-title.png) |
| 4 | **The preview hub button is 24 px tall.** It is a main path to testing preview features, where the finger target should be at least 44 px. | 20 h and 1 h, before GO 1. | Open either fixture in preview at Town. Measure the “New” pill directly under the wallet HUD. | [Preview button height](../../../src/v04/ui/preview/preview.css#L3) | [390×844](receipts/preview-pill.png) |

The Playwright cases in `tests/qa/phone-findings.e2e.mjs` now assert these as passing regressions. On the v0.35.4 preview at `c6a3b4e9`, all four passed at both 390×844 and 360×640 (8 passed). The GO caption fix is in `89e3d09d`, the raid wallet and party title fixes are in `1c1206b7`, and the preview pill fix is in `995df7b0`.

Claude also reported fixes for the envelope loop, GO behind the away sheet, and the popup button under the bottom bar in v0.35.3 and v0.35.4. This focused run covered the four phone findings above.

## Reproduce

From the root of a checkout, with Chromium installed:

```sh
npm ci
npm ci --prefix tests/e2e
VITE_PREVIEW=1 npx vite build --outDir dist-preview
npx vite preview --outDir dist-preview --host 127.0.0.1 --port 4179 --strictPort
```

In a second shell:

```sh
PW_CHROMIUM_PATH=/usr/bin/chromium node tests/qa/codex-playthrough.mjs
PW_CHROMIUM_PATH=/usr/bin/chromium npx --prefix tests/e2e playwright test --config tests/qa/playwright.config.mjs
```

The runner accepts `QA_SAVES`, `QA_WIDTH`, `QA_GO_TAPS`, `QA_OUTPUT` and `QA_URL` for short reproductions. Set `QA_SPEED=4` to request the existing fast animation setting for a longer run. The runner executes one lane at a time and updates `findings.json` during play. Each checkpoint records GO touches, raid follow-ups, the Town cards available, attempted and tapped, and which sweeps finished. A lane is complete at its requested GO count with every required Town sweep performed. The captured save and tap refer to the displayed task, and receipt files preserve the unedited viewport. The report is based on the preview build. The GO feature is preview-only on this base.

## Coverage to date

The four visual defects reproduced at both widths as eight expected Playwright assertion failures across the recorded runs. The 1 h company at 390×844 reached 10 GO taps and opened six building pages. A Store entry initially sat under the fixed bottom bar, so the runner now scrolls a covered card into view before counting a touch. The 20 h sequence also reproduced the raid title truncation on “Dame Terribly Professional’s Elite” (190 px of text in 45 px).

The corrected runner verified the first Town sweep at GO 10 on the **1 h fixture at 390×844**. It attempted and touched all seven unlocked building cards and opened all seven. It reached GO 11 and proceeded through real raid follow-ups. The lane uses the same `1a9af3b9` preview on port 4179 with Chromium 156.0.8078.79 and the existing 4× speed setting. The full gate remains 300 GO touches per lane, with a Town sweep every tenth touch.

For the stopped legacy workers, the exact logged GO 10 checkpoints were six building opens on the 1 h fixture and zero on fresh at 390×844. Their last logged lower bounds were 15 GO on 1 h, 11 on fresh, 9 on 20 h, and 3 on the v0.22 40 h fixture at 360×640. The earlier runner wrote its aggregate at exit, so those workers supplied no final lane counters. Treat their headless control timeouts as harness limitations. Currency debits logged around a scheduled action require comparison with that action's displayed cost and timing before treating them as save regressions.

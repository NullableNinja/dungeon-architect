# Q1 playtest harness

Stream Q1 of the v1.0 build (docs/78 §1.4). A bot plays the built game on a 390×844 touch phone the way a first-timer does, and records every step as a screenshot plus one line. Reports built from its journals live in [`docs/qa/v1/`](../../../docs/qa/v1/README.md).

It is **report-only**. It asserts nothing and never fails a build. The pass/fail specs for new flows are the `*.e2e.mjs` files next door.

## Run

From the repository root, after `npm ci` and `(cd tests/e2e && npm ci)`:

```sh
node tests/e2e/playtest/run.mjs new              # (a) a brand-new player by hand, 20 player minutes
node tests/e2e/playtest/run.mjs auto             # (b) the same on Auto
node tests/e2e/playtest/run.mjs golden 3h 20h    # (c) golden saves (default: fresh 0.5h 1h 3h 8h 20h state-buyout)
node tests/e2e/playtest/run.mjs hub 3h 20h       # the preview's "New · N" entries (default: a new company and 3h)
node tests/e2e/playtest/run.mjs stuck            # play until a frontier is lost 5 times in a row; logs each loss's advice, keeps stuck-save.json
node tests/e2e/playtest/run.mjs all
```

To play a remote build such as Tommy's preview, set `PLAYTEST_URL=https://nullableninja.github.io/dungeon-architect/preview/`. The preview keeps its own save under `preview:`-prefixed keys. On first open it copies in the plain key, which the harness seeds, so golden saves load as usual. A remote build is identified by its Settings stamp, which `hub.mjs` reads, not by this checkout.

The runner builds the game and serves it with Vite Preview on port 4821. Port 4173 belongs to the e2e suite and 4803 to the soak. The scenarios are independent, so `new`, `auto` and `golden` can run in parallel against one server:

```sh
npm run build && npx vite preview --port 4820 --strictPort &
PLAYTEST_URL=http://127.0.0.1:4820/ node tests/e2e/playtest/run.mjs new  &
PLAYTEST_URL=http://127.0.0.1:4820/ node tests/e2e/playtest/run.mjs auto &
PLAYTEST_URL=http://127.0.0.1:4820/ node tests/e2e/playtest/run.mjs golden
```

| Variable | Default | Meaning |
|---|---|---|
| `PLAYTEST_URL` | none | Use a server that is already running; skips the build. |
| `PLAYTEST_SKIP_BUILD` | unset | `1` reuses `dist/`. |
| `PLAYTEST_PORT` | 4821 | Preview port when the runner serves. |
| `PLAYTEST_MINUTES` | 20 | Player minutes for `new` and `auto`. |
| `PLAYTEST_GOLDEN_MINUTES` | 10 | Player minutes of play on each golden save. |
| `PLAYTEST_SEED` | `q1-baseline` | Seeds `crypto.getRandomValues` and `Math.random`, so a new company is the same company every run. |
| `PLAYTEST_OUT` | `tests/e2e/out/playtest/<stamp>` | Output folder. It is git-ignored; copy the shots a report cites into `docs/qa/v1/shots/<NN>/`. |
| `PLAYTEST_MOTION` | `reduce` | `full` plays with full motion. |
| `STUCK_LOSSES` / `PLAYTEST_STUCK_MINUTES` | 5 / 75 | When `stuck` stops. |
| `PLAYTEST_CHROMIUM` | `/opt/pw-browsers/chromium` | Browser binary. |

## What it does

- **Time.** The bot plays in real time, so fights and animations run at the speed the player picked. **Player minutes** are wall-clock time. Only idle time jumps the game clock (`page.clock.fastForward`): half-way through each session the phone is pocketed for an hour and the bot records what greets it on return. The journal shows both player minutes and game minutes.
- **The first-timer** (`player.mjs`) uses only what is on the page. Each turn it looks for, in order:
  1. a dialog or tip on top: it reads it and taps the obvious way forward;
  2. a raid: roll, the first corridor, the first card, the first memo option that is enabled, keep the roll;
  3. a results statement: it follows the coach hand to Next raid;
  4. between raids: the loudest hint (a "Free", "claim", "N to do" or red-dot control). Inside the room it opens, it does the obvious thing (Hire, Claim, Go, Staff it…). Otherwise it taps Defend.
- **Auto** turns on Auto-continue at 4× from the raid's mode chip and lets the raids chain.
- **Golden saves** (`golden.mjs`) answer three questions per save:
  - What should I do next? (the menu's helper, if any)
  - Can I find it? (each bar room and what it highlights)
  - Does it pay off? (play on, pocket for an hour, then compare the save)
- **The hub** (`hub.mjs`) opens every "New · N" entry. In each it taps up to three obvious actions, then finds its way back by hit-testing the top-most back control, and records any new save slices.
- **Watchdog:** a turn that takes over 90 s is journaled and skipped.
- **Flags** a step can carry: `confused`, `dead-end`, `misleading`, `number`, `bug`, `note`. The bot raises them automatically when four taps change nothing, a hint leads nowhere, the raid view is lost mid-raid, a fight runs past 3 minutes, a browser error fires or the page scrolls sideways. Each flag is a lead, not a verdict. The tester reads the shots and writes the report.

## Output

`<out>/<scenario>/journal.md` (a table: step, player and game minutes, flag, line, save state, shot), `journal.json`, one JPEG per step, and `<out>/summary.json`.

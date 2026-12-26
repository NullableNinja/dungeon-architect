# v1.0 playtest reports (stream Q1)

Stream Q1 of [the v1.0 build plan](../../78_V1_BUILD_PLAN.md) owns this folder. A playtest bot plays each integrated build at 390×844, both from a brand-new company and from the golden saves, by hand and on Auto. The bot is documented in [`tests/e2e/playtest/README.md`](../../../tests/e2e/playtest/README.md).

| Report | Build | What |
|---|---|---|
| [00_BASELINE.md](00_BASELINE.md) | v0.31.0 (`claude/v1-build` 3afb784) | Baseline: every confusion, dead end, unexplained number, misleading button and bug, ranked by damage |
| [04_2026-12-26.md](04_2026-12-26.md) | preview `d9bb42ef` (H1 pass 2) | Stuck journey **PASS**: D2 cleared after 1 loss with "Train to the cap and file for promotion"; Q1-032/033 |
| [03_2026-12-26.md](03_2026-12-26.md) | preview `817f7252` (H1's scored advice) | Stuck journey pass/fail: the advice now leads to training and the fix is the red button (Q1-001/026/027 fixed); D2 cleared on try 5 (fails the bar by one); golden saves |
| [02_2026-12-26.md](02_2026-12-26.md) | preview `6bfdf15`, `962de0eb`, `af6fb6c9` (from `claude/v1-demo`) | **Where Tommy gets stuck** (D2 raid 1, and the cure the game never names), Remodel R1–R7, diff against 01, Q1-026 to Q1-031 |
| [01_preview.md](01_preview.md) | Tommy's preview: v0.31.0 784daa7, then v0.32.0 e4eeffb to cc1f32d | Diff against 00; the walkthrough and the "New · N" hub; Q1-018 to Q1-025 |

## How a report is made

1. Run the harness against the build:
   ```sh
   node tests/e2e/playtest/run.mjs all
   ```
   Alternatively, run `new`, `auto` and `golden` in parallel against one preview server; the harness README shows how.
2. Read every flagged step and its shot, then the unflagged ones around it. A flag is a lead, not a verdict. Check each finding by repeating it, either with the same seed or with a short script on the same save.
3. Write `NN_<date>.md`. Each finding gives:
   - what happened;
   - the exact repro: save or seed, steps, build;
   - a shot under `shots/NN/`;
   - which stream in doc 78 owns the fix.

   Later reports diff against the previous one under three headings: **fixed**, **still open** and **new or regressed**.
4. Hand the top items to the lead with `send_message`.

## Finding ids

`Q1-NNN`, stable across reports. A finding keeps its id until it is fixed and stays fixed. Reopened findings keep their old id.

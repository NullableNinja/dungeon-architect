# 20261223-claude-v09-redtape-001

- Change ID: 20261223-claude-v09-redtape-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, v0.9 WP-02 Red Tape engineer (subagent)
- Task ID and branch: v0.9 WP-02 "Red Tape, dice you can bend" (designer brief WP-02; lead decision docs/38); worktree branch off v08-int
- Base commit: 05df42e (v08-int)
- Status: see ledger entry

## Work performed
- Engine (`src/v04/engine/redTape.ts`, fenced `// v0.9 WP-02` in raid.ts): optional `RaidState.redTape` (0–3), set to 1 at raid start once the `red_tape` department is open. `rollDie(c, nudge)` takes −1/0/+1; a nudge spends one token and walks die±1 (1–6), with the die from `nextDie` unchanged, so the rng stream is untouched. `pendingDie` and `nudgeChoices` say when a roll can be bent (never on a boss-alarm turn, a net or a skipped turn). The log keeps `bent` (the rolled die) and a "Red Tape: the 4 becomes a 5." prefix.
- Sources: the pizza memo's hero heal becomes "Expense it in triplicate: +1 Red Tape". The shipped memo set renamed Pizza Party to Hero Concession Stand ("Authorize snacks"), so `RED_TAPE_MEMOS` names both ids. Every build site adds "File paperwork: +2 Red Tape (this raid)" as an extra option (no rng draw) while tokens are under 3. Cap 3. Tokens vanish with the raid.
- Defaults where the brief is silent: one nudge per roll; gates are alarm-timed (turns), so a nudge cannot skip one, and a gate turn offers no nudge; Auto-roll never spends (it keeps every roll); Auto-path and Auto-continue spend by `bestNudge` (forkChoice.ts: Auto-path's landing score, spent only on a strict improvement), as the brief says. Not shipped: the brief's R&D node 6 swap (random starting skill → +1 starting token), which the brief marks "needs Tommy".
- Rollout: `red_tape` feature after the Dungeon 2 clear (after the Forge), with a memo line. Grandfathered by a raid running with Red Tape or the `seen` mark `red_tape:used` written on the first nudge spent. Doc 35 tables updated.
- Saves: optional field only. `repair` clamps it to a whole 0–3 and drops junk; saveGuard accepts the `paperwork` build option.
- UI: `RedTape.tsx`: `RedTapeCount` on the raid header, `NudgeBar` (die, then −1 / Keep / +1 chips, each with the landing tile and its effect in numbers from `nudgePreview`/`landingQuote`, via `nudgeLandings`, which uses the same `walk` as the fork buttons; a fork on the way lists each corridor). Board highlights the candidate landings. Legend line, memo/paperwork event cards, memo quote, paperwork build copy. All colours are custom properties in one root block in `v09-redtape.css`; chips are at least 44 px tall and wide. No emoji (SVG ribbon token).
- Simulator: `SimOptions.nudges` ('off' default | 'smart') and `playRaid(..., nudges)`. Probe (`tools/sim/probe.ts`): third policy `nudge` (landing forks plus `bestNudge`), tile share and nudges-per-raid columns, and the Dungeon 3 champion (the first one Red Tape can reach) with nudges off and smart.
- Tests changed, with the reason: v08-unlocks "announcements" now lists `red_tape` after `forge`, because a new department exists.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean; `npx tsc --noEmit -p tools/sim/tsconfig.json` clean.
- `npx vitest run --maxWorkers=2`: 81 files passed, 2 skipped; 1,131 tests passed, 17 skipped. New tests/v09-red-tape.test.tsx: 23 tests.
- `npm run build` OK.
- Phone smoke: `cd tests/e2e && npm ci && npx playwright test --config <local config with executablePath /opt/pw-browsers/chromium> --workers=2 --trace off` gave 40/40 (local config not committed). raid-actions.mjs is unchanged: first-session raids have no Red Tape.
- Probe, 24 seeds (probe-a..x) × 6 raids, 1/3/5 h: `PROBE_SEEDS=probe-a,...,probe-x PROBE_HOURS=1,3,5 PROBE_RAIDS=6 npx vitest run --config tools/sim/vitest.config.ts tools/sim/attrition.sim.ts`.
  | age | landing wins | nudge wins | Δ | tile share landing → nudge | nudges/raid |
  |---|---|---|---|---|---|
  | 1 h | 41.7% | 41.7% | 0 | 42.3 → 42.3% | 0 (Red Tape not open yet) |
  | 3 h | 34.7% | 37.5% | +2.8 pp | 53.5 → 54.0% | 1.06 |
  | 5 h | 38.9% | 36.8% | −2.1 pp | 61.1 → 59.8% | 1.06 |
  The D3 champion's median attempts are 1 / 1 with nudges off / smart (median D3 clear 3.25 / 3.40 h). The default 6-seed run: 3 h −13.9 pp on 36 raids, which is noise; 24 seeds is ±0.
- Screenshots (390×844, production build): /tmp/claude-0/s/497567161513/scratchpad/v09-redtape/01-raid-header.png, 02-die-tumble.png, 03-nudge-bar.png, 04-after-plus-one.png, 05-build-paperwork.png, 06-build-paperwork-picked.png and 07-after-paperwork.png. Chip boxes measure 110×89 px. The +1 chip moved 5, the token count went 2 → 1, and the ticker read "Red Tape: the 4 becomes a 5." Paperwork took 2 → 3 (capped). No console errors.

## Outstanding decisions / defects / handoff
- At about one nudge per raid, smart nudging gains nothing measurable (win rate within ±3 points, tile share within ±1.3). Red Tape is a decision layer, not a power lever. If Tommy wants it to matter more, raise the start count or ship the R&D node 6 swap (needs Tommy). The policy players never take paperwork, because they pick build option 0.
- Art: the Red Tape token emblem and its 3-frame snip FX. The inline SVG ribbon is a placeholder.
- Theme re-skin: only the root block in v09-redtape.css needs new values. paper.css already restyles the chips to the dark card look.
- A reload mid-nudge has no saved pause stage, by design: the die is seeded, so the next tap shows the same die and chips.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v09-redtape-001 -->`

# 20261224-claude-v1-content-001

- Change ID: 20261224-claude-v1-content-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, lead developer / integrator (writer-engineer for this burst)
- Task ID and branch: v1.0 W7 "Content and tone", criterion C12 (docs/43); worktree branch off `v1-int` at 28fbd0d (v0.10.1)
- Status: built, in review. Copy is Claude's draft for the narrative owner; Tommy approves canon.

## What changed

1. **Line pools (R-020, R-089, DANA-05).**
   - New `src/v04/content/lines.json`, 15 pools, loaded and validated by `src/v04/engine/linePools.ts`:
     - trapHit 30 (with `{trap}`), winQuote 26, midTaunt 25 (the hero taunt at the mid-boss), lossQuote 18;
     - cardShrine 14, memoArrival 13, and 12 each for ambush, emptyRoom, corridor, ticketBooth, bossAlarm, buildSite, heroShrine, ashes, netted.
   - Validator: minimum size (24 for trapHit, winQuote, midTaunt; 12 otherwise), unique, length limit (trap lines measured with a 24-character trap name), only `{trap}`, no stray braces, no emoji. A bad pool falls back on its own to the line the code shipped with.
   - Grown in place: heroEvents campfire 12→16, vault 10→16, lap 8→16; staff Security 3→15 and both couriers 3→16; personality entrance lines 2→4 each; daily Briefing headers 5→12, allDone 3→12, streak 3→12, and every objective kind 8→12. Existing lines are all kept.
   - Shared picker `src/v04/engine/lineBag.ts`:
     - `rotation`/`rotationPick`: a fixed shuffled order per seed, so any n consecutive draws are n different lines. A reshuffle per pass cannot guarantee that window.
     - `LineBag`: the presentation bag. Same key, same line; `once()` speaks only for the first event of an occasion. Memory-only session seed.
   - Engine (text only, no rng stream touched):
     - `partyQuotes` in `startRaid` gives generated parties a win quote by `counters.raidsWon`, a loss quote by `counters.raidsLost` and a mid-boss taunt by `counters.raids`. Story parties and a champion's defeat line stay authored.
     - `dedupeLines` in `generateRaidParty`: no two heroes in one party say the same line; a duplicate takes a spare line of its own personality, without drawing from the rng.
   - Staff cameos: `staffQuip` keys with `#` are occasions, and each new occasion takes the next line of that staff member's rotation. Two one-line call-site key changes:
     - Security on a loss (DungeonsScreen: `stations#<company>:<dungeon>:<raid>:<raids>`);
     - the courier on each memo (RaidView: `memo#<raid seed>:<turn>`).
     - Plain keys keep the old stable line.
2. **Narration strip (R-013, DANA-04).**
   - `src/v04/ui/narration.ts` turns each log entry into the flavour line (a pool joke, or the party's own line) and the mechanic line (from the measured `ev`: "Emergency Fire Jet lv 1 · −47 HP each · 2 burning", plus Red Tape and ticket gold).
   - Repeat rules: a trap's joke only on the first hit by its type in a raid; other tiles only on the first landing of their kind in a raid; later events show the mechanic alone.
   - The mechanic fits one line (52 characters; drops its label first).
   - RaidView's `<p class="v6-ticker">` became `NarrationStrip`, still the same `v6-ticker` live region; new `narration.css` holds a fixed three-line height, the flavour at 2 lines and the mechanic at 1 line (12 px). The engine's log text is unchanged.
3. **Docs.**
   - [doc 48](../../docs/48_V1_ART_REQUEST.md): the v1.0 art request in the doc 39 format. It covers the 8 doc 45 wishes plus the 6 W6 stand-ins, with files, sizes, alpha, tiling, style notes and the place each is wired, and a manifest and validator spec. CHATGPT_QUEUE item 10 is READY.
   - [doc 49](../../docs/49_STORE_COPY.md): store name, subtitle, short and long descriptions, and 8 screenshot captions with the screen and save to capture each.
   - Doc 43 W7 and W6 statuses are updated, with a new W7 follow-up row.

## Evidence

- `npx tsc --noEmit` clean. `npx vitest run --maxWorkers=2`: 101 files, 1,548 passed / 53 skipped (baseline on 28fbd0d: 1,516 / 53). The new `tests/v1-line-pools.test.ts` has 29 tests.
- **Line-pool test (C12):** a 20-minute session on the simulator's own clock (`SECONDS`: roll 5 s, battle 22 s, choice 6 s) with the realistic player's spending. It runs 9 starts: seeds w7-a/b/c × a new company, after 2 h and after 8 h. Every flavour line goes through `narrate`, every loss shows Security, every memo shows the courier, and every generated party's quote and taunt is recorded. No pool repeats.
  - Largest draws per session: trapHit 14 of 30, other strip pools ≤ 5 of 12+, couriers ≤ 4, Security ≤ 3.
  - Stress probe, not a test: at the fastest clock (4× Auto-continue: roll 2.1 s, battles 3 s + 0.32 s an action, choices 0.5 s) a 20-minute session draws up to 34 trap jokes and 13 boss alarms. trapHit (30) and bossAlarm (12) then start their second pass in 2 of 9 starts, in the same order, never back to back.
- **Determinism:** a probe compared `simulatePacing` (two seeds × 6 h, realistic player), stripped of flavour text, between a clean `git archive` of v1-int and this tree. Both gave `DET 59589 1390614586`, byte-identical. The golden saves and sim-policy tests pass unchanged.
- `npm run build` OK. All 11 `art-source/*/validate.py` PASS (no art changed).
- Phone smoke 42/42 (phone and small), using a local config with Chromium at /opt/pw-browsers and port 4417. The config was not committed.
- Screenshot 390×844 (DPR 2): `/tmp/claude-0/s/497567161513/scratchpad/content/narration-strip-390x844.png`.
  - It shows "Return on investment: immediate, and slightly loud." over "Emergency Fire Jet lv 1 · −47 HP each · 2 burning".
  - I looked at it: both lines are readable, nothing is clipped, and the Autopilot row and Roll button are unmoved.
  - Other shots: strip-1…8.png in the same folder (ambush, net, vault, boss alarm, lap).

## Not done / follow-ups (doc 43 W7 new row)

- Workplace Incident fire lines still have one line each. Their cards live in BattleControls/BattleView, shared components the accessibility team is editing; they need per-incident pools.
- Story parties keep their authored quotes, so a retried story slot repeats its own line.
- The promotion ceremony's two cameos (V04App) and other fixed-key cameos keep one line per spot.
- R-089 class-specific hero pools and purpose-of-visit tied to the lead class need the narrative owner. This pass only dedupes within a party and adds spare entrance lines.

## Risks

- Strip lines are session-random by design (presentation only). Two players never see the same order, and a reload starts a fresh rotation.
- `staffQuip` with a `#` key reads session state. Plain keys are unchanged.

# 20261225-claude-pkgD-feel-002

- Change ID: 20261225-claude-pkgD-feel-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D feel and the HQ desk, sub-agent of the lead)
- Task ID and branch: Package D feel step 2, the reward ladder (docs/proposals/pkg-D §7, prototype 05); worktree branch worktree-agent-acedf2bcac5bb8a7b
- Base commit / target branch: 1502daf / claude/focused-ptolemy-0g8hln (the lead merges; not pushed)
- Scope / owned paths: src/v04/ui/system/{ladder.ts, feel.ts, feel.css, collect.ts}; tests/v1-ladder.test.tsx. Shared-file touches: reward/RewardReveal.tsx and reward/moments.ts (the tier, an optional `tier` field), LootCeremony.tsx (its pace), V04App.tsx (the promotion Ceremony only).
- Status: done

## Work performed
- **The ladder as a primitive** (`system/ladder.ts`): four tiers, S 700 ms, M 1,200 (M-short 800 for commons), B 2,200, H 3,600; skip from 300 / 500 / 800 ms (S never); haptics tick / medium / success / fanfare; chits and confetti per tier. `tierFor` (rarity picks it, more than 10 minutes of income steps it up, floor and cap), `ladderGate` (a ceremony the game started gets at most one B or H a minute and steps down to M; the player's own never does), `ladderBeats`, `ladderCues`, `useLadder` (skip rules, done, the haptic), `ladderRoot` (class, `data-tier`, `--lad-ms`) and `paceCss` (rescales an older ceremony's own CSS animations by playback rate, so its keyframes keep their shape and land on the tier's total). The API and where it plugs in are in the file header, for Package A's review letter, star chests and Petty Cash.
- **Applied:** the shared reveal (contracts, Mergers, chests, claims, collects) takes its tier from the moment's rarity (or `moment.tier`): commons are M-short 0.8 s and keep their chits (they fly from the tally to the wallet) and sound; rares and epics are B 2.2 s with a burst ring and two shakes on the chest art; legendary and up are H 3.6 s. Taps before the tier's skip point are ignored, and "Tap to skip" appears only from then. The statement's loot (vault and sack) paces itself as S for a loss and M (M-short with no gear) for a win. The promotion is H: the fanfare stand-in (two gold rings and a jolt), the review stamp and the jackpot cue.
- feel.ts gains `heavy`, `success` and `fanfare` haptics: one buzz each and a gold ring on every device (none under reduced motion).
- Deviation from the proposal, for the lead: the 60 s cap steps an extra game-started B or H down to M instead of queueing it for a minute (a queued reveal would hold the screen long after its cause).

## Evidence & reproducible steps
- `npx vitest run tests/v1-ladder.test.tsx` 12/12; tests/v08-reward.test.tsx, v1-juice, v1-a11y 77/77 (the reveal's CSS delays stay on its natural timeline; only the JS timers and playback rate follow the tier).
- Full gates in the ledger entry's gate run.

## Open
- Raid event cards (D2-09: the info lane to the ticker) and choose-1-of-3 boon cards after a B are not built. Package A's new ceremonies adopt `useLadder` + `ladderRoot` at merge.

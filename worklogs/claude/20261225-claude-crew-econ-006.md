# 20261225-claude-crew-econ-006

- Change ID: 20261225-claude-crew-econ-006
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, game systems engineer (Crew economy)
- Task ID and branch: merge origin/claude/focused-ptolemy-0g8hln at 1bbdf7a (v0.16.0) into the branch at 5126a09; worktree branch worktree-agent-aeab916251006ae17
- Status: merged; the 4-seed re-run and the gates follow in 20261225-claude-crew-econ-007 (merging ef7461a on top)

## Conflicts and resolutions
- PROJECT_LEDGER.md: one conflict block at the tail; both sides kept (theirs, then mine); 446 unique markers.
- tools/sim/marcus.ts (compile error after an auto-merge): Package C added `real-dedicated` and `real-idle-dedicated` with the same options as mine; theirs kept.
- Checked by reading, auto-merged: staffing.ts, data05.ts, GearScreen.tsx, balance.ts, docs/43.

## Shell work
- `GearScreen.tsx` RevealGrid and `TavernScreen.tsx` HireReveal: `useOverlay('reveal:treasury' | 'reveal:tavern', 'takeover', true, { origin: 'player' })`; `useBack` and `useDialogFocus` follow `shown`; nothing renders until the queue shows it.
- `ui/bulk/bulk.css`: raw colours, font sizes and the animation timing now use system tokens (`--role-danger-ink`, `--role-crew-ink`, `--surface-note`, `--surface-sheet`, `--ds-text`, `--ds-text-2`, `--edge`, `--t-caption` / `--t-body` / `--t-title` / `--t-h1`, `--m-base`, `--e-out`). `UPDATE_CSS_BASELINE=1` added only `src/v04/ui/bulk/bulk.css: 53`.

## Board-bites probes on the merged tree (12 seeds, random vs smart forks; guards: heal ÷ damage ≤ 0.5, tile ≥ 0.33, HP at final ≤ 0.66, smart − random ≥ 6)
| R3 / other | tile | HP at final | smart − random |
|---|---|---|---|
| 40% (as of -004) | 0.375 | 0.653 | 1.39 ✗ |
| 35% | 0.322 ✗ | 0.645 | 6.94 |
| 30% | 0.364 | 0.627 | 8.33 |
| 38% | 0.339 | 0.643 | 4.86 ✗ |
| 42% | 0.375 | 0.656 | 2.78 ✗ |
| 45% | 0.321 ✗ | 0.636 | 4.17 ✗ |
| 40%, souls 1.25 / 1.3 / 1.35 / 1.4 / 1.45 | 0.359 / 0.394 / 0.395 / 0.343 / 0.384 | 0.662 ✗ / 0.687 ✗ / 0.685 ✗ / 0.661 ✗ / 0.662 ✗ | 10.4 / 2.8 / 2.8 / 6.9 / 5.6 |
| 35%, souls 1.25 | 0.379 | 0.620 | 4.86 ✗ |
| 40%, R6 cap 6 / 8; R1 5%; R2 0 | identical to 40% | | (no effect on the 1–3 h probe) |
| **30%, R1 3%, R6 +60% (chosen)** | 0.364 | 0.627 | 8.33 |

## 4-seed run on the merged tree, flag on
- R3 40% / R1 4% / R6 +70%: every sim guard and band passed; only board-bites failed.
- R3 30% / R1 4% / R6 +70%: idle depth ÷ continuous 1.51 ✗, dedicated desks filled at 8 h 81.7% ✗.
- R3 30% / R1 3% / R6 +60%: see 20261225-claude-crew-econ-007.

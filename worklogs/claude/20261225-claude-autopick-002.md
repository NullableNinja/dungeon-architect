# 20261225-claude-autopick-002

- Change ID: 20261225-claude-autopick-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (cloud session delegated by the lead)
- Task ID and branch: ChatGPT queue item 25, re-run on the merged tree (after 20261225-claude-ladder-002) → claude/v1-ladder-autopick
- Base commit / target branch: ecbbdf1 / claude/v1-ladder-autopick
- Scope / owned paths: docs/proposals/competitor-autopick/AUTOPICK_STUDY.md (§6), PROJECT_LEDGER.md, this log
- Status: done. The conclusion holds; the runtime is unchanged

## Work performed
- Re-ran the Auto-pick study on the merged tree at 240 seeds, with the full rows for ship, set10-sm10 and k:l15_t10_a30, plus the nerf rows.
- k:l15_t10_a30 read 40.05% in chapter 1, so I re-ran it and ship at 480 seeds to rule out noise: 47.5% and 54.0%.

## Evidence & reproducible steps
- `AUTOPICK_STUDY=1 AUTOPICK_FULL=1 AUTOPICK_POLICIES=ship,set10-sm10,k:l15_t10_a30 SITE_VISIT_SEEDS=240 npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2AutoPick.sim.ts`, plus `random,sm8,set15,k:a30_s30` (screen rows); `AUTOPICK_EVERY='{"chain_lightning":4}'` for ship and k:l15_t10_a30; and `SITE_VISIT_SEEDS=480` for ship and k:l15_t10_a30.
- Gates: see 20261225-claude-ladder-003, the branch tip.

## Risks / handoff
- None new. Open for Tommy as before: a nerf package or a re-ruled guard.

# 20261225-claude-autopick-001

- Change ID: 20261225-claude-autopick-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (cloud session delegated by the lead; ChatGPT queue item 25 taken over while ChatGPT is offline)
- Task ID and branch: ChatGPT queue item 25 (docs/63 §2) → claude/v1-ladder-autopick
- Base commit / target branch: 94d33a2 (the WIP snapshot f903ce7 plus the Package C prototypes) / claude/v1-ladder-autopick
- Scope / owned paths: tools/sim/proposals/siteVisitV2AutoPick.ts and .sim.ts, tools/sim/siteVisitMeta.sim.ts (one comment), docs/proposals/competitor-autopick/** (new), docs/58 (as-built note), docs/43 (decision row), docs/CHATGPT_QUEUE.md (row 25), PROJECT_LEDGER.md, this log
- Status: done. **The guard is not met; the runtime Auto-pick is unchanged** (the brief's fallback)

## Work performed
- Reviewed the WIP snapshot's Auto-pick study (greedy, softmax, set lean, two per-visit plan policies) and kept it. Added:
  - one general policy, `leanPick` / `k:` names: plan set, plan active, plan department, set lean, softmax T, off-plan penalty, per-visit taste, deeper-not-wider;
  - per-card diagnostics (CEO rate with and without the card);
  - two study-only nerf knobs. Both are in-process and set after the raid reference is measured, so no engine edit is needed.
- Measured at 240 seeds × 8 classes, because 60 seeds puts a ±4.5-point noise floor on a max-of-12 statistic.
- **Result:** shipped 51.5%, random 50.0%, best policy (`k:l15_t10_a30`) 41.8% in chapter 1 and 38.8–48.9% in chapters 2–8. Every other guard holds for it (CEO 22.1%, spread 8.3, RE/min below a raid, full meta chapter 8 40.0%, tree 44.5 visits).
- **One-number nerf:** Chain Lightning every 4th swing in Competitor Analysis gives 49.6% (Middle Management and Blood Donation take over). Three numbers give 47.0%. So no nerf ships.
- **Why:** five cards carry a 2–3× CEO-rate lift. The report gives Tommy two options: a nerf package or a re-ruled guard.
- **Tried and dropped:** an engine cadence hook (`ACTIVE_EVERY` in siteVisitData/Core) was written for the nerf study and then reverted. The study patches the skill table in-process instead, with the same number (49.61%).

## Evidence & reproducible steps
- `AUTOPICK_STUDY=1 AUTOPICK_FULL=1 AUTOPICK_POLICIES=ship,sm8,set15,set10-sm10,k:l15_t10_a30,k:a30_s30,k:j25 SITE_VISIT_SEEDS=240 npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2AutoPick.sim.ts` → docs/proposals/competitor-autopick/2026-12-25-autopick-guards.json
- Nerf rows: the same command with `AUTOPICK_EVERY='{"chain_lightning":4}'` and `AUTOPICK_NERF='{"middle_management":[6],"blood_donation":[6]}'`, policies ship, set15-sm10, k:l15_t10_a30, k:l15_t10_s15.
- Diagnostics: `AUTOPICK_DIAG=1 AUTOPICK_POLICIES=ship,random SITE_VISIT_SEEDS=240 …`.
- Gates: see the ledger entry.

## Risks / handoff
- No runtime change, so there is no replay or save risk. The study-only knobs mutate shared tables in-process; they are read only by this sim file.
- The 240-seed rows show two older guards at their edge for the shipped Auto: chapter 4 and chapter 8 first-try CEO at 16.8% and 16.3% (doc 58 §14.4 says 18–35%), and the tree at 45.1 visits (36–46). P9 measured them at 60 seeds. I report this and did not act on it.
- Open, for Tommy: a nerf package (Chain Lightning, Blood Donation, Middle Management, Corner Office Plant, Paper Shield) or a re-ruled guard.

# 20261225-claude-chatgpt-int-casim-001 — the Competitor Analysis P7–P9 study on today's tip

- Change ID: 20261225-claude-chatgpt-int-casim-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- Task: queue item 19 receipt after merging #72 (it stays in `tools/sim/proposals/siteVisitV2*`).
- Command: `SITE_VISIT_V2=1 SITE_VISIT_SEEDS=60 SITE_VISIT_OUT=<scratch> npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2.sim.ts` (5 tests passed, 206 s at load average ~40). Report SHA-256 c283f2eb…c400 (the session scratchpad `chatgpt-int/ca-sim-study.json`).
- **Guards: 23/40 pass** on this tip, against 29/40 in the PR body (published on 6a32b1c). The simulator uses the released battle engine, which has moved since (v0.14–v0.16), so the rows shifted; no tuning was changed.

| Guard | Result |
|---|---|
| First-try CEO 18–35% (8 rows) | 7 pass; Slagworks 38.13% misses (Brimstone 33.96, Undertow 26.67, Ossuary 30.42, Gildmaw 31.67, Spire 34.79, Pandemonium 25.21, Holdings 32.92) |
| Class spread ≤ 20 pp (11 rows) | 1 pass (Gildmaw 20.0); misses 21.7–56.7 pp (full-meta Brimstone 56.67). The cleric is no longer always lowest (rogue and barbarian lead) |
| Pay vs raids (11 rows) | 11 pass (0.10–0.13 / 0.26–0.37 RE/min) |
| Full meta first/last | pass (58.75 / 37.08) |
| Merger build beats random by ≥ 8 pts | pass (+35.09: 64.04% vs 28.95%, 114 visits) |
| No card in > 40% of winning builds | **miss**: Hostile Takeover 84.5%, Burnout Culture 74.1%, Middle Management 73.5%, Paper Cut 64.6%, Severance Package 47.0% |
| Event choices within ±0.03 RE of walking past | pass (0.025) |
| Contract Terms −6 to −3 pp (5) | 1 pass (No Break Room −4.38); Stronger Foes −7.71, One Fewer Reroll −1.46, Extra Elite Aide −2.71, Mystery HP Cost −0.42 miss |
| Meta schedule +7% ± 1.5 per chapter | miss (+9.43%) |

# 20261225-claude-ca-rest-003

- Change ID: 20261225-claude-ca-rest-003
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (Competitor Analysis remainder, item 3)
- Task ID and branch: CA rest item 3 → claude/v1-ca-rest
- Base commit / target branch: 353ea37 / claude/v1-ca-rest
- Scope / owned paths: src/v04/engine/battle.ts (optional fields, inert when absent), src/v04/engine/siteVisitCore.ts (BUILD_RULES 3, hooks in agentStats), siteVisitData.ts (MergerSpec.hooks, dayGrowth), siteVisit.ts (the Chaperone's flag), content/siteVisit/siteVisitCards.json (hooks), siteVisitCardText.json (seven Merger effect lines), siteVisitRivals.json (two leanings), tests (new merger-hooks; build test updated), docs/audits/2026-12-25-ca-guards.md §6–7, PROJECT_LEDGER.md, this log. No Auto-pick code touched.
- Status: done

## Work performed
- **The Chaperone echo** (P8 finding, doc 58 risk 3): `Combatant.noSkills` (battle.ts) keeps a crew member out of the run-skill loop. The Site Visit's Chaperone sets it under build rules 3, so it fires only its species skill (doc 58 §5.5). Fights saved under rules 1–2 keep the echo and replay.
- **The Merger hooks** (doc 58 §6.3, P7 hand-back "Merger hooks needing engine changes"): optional `SkillMod` fields `burnStacks` (Burnout), `all` (Policy Update), `crit` (Restructuring), and `BattleMods` fields `frozenTakenPct` (Cold Shoulder 30), `thornsShock` (Static Office), `poisonLeechPct` (Toxic Positivity 3), `critBleedPct` (Paper Trail 8). Each is inert when absent, and none draws from the RNG unless set. Star Performer keeps P7's two volleys (each star strikes twice). `MergerSpec.hooks` in the card data replaces each Merger's P7 skills and stand-in stat lines under rules 3; rules 2 keeps P7's build for replays. The effect text says what each now does.
- **Balance study re-run:** the hooks alone move no CEO rate (Mergers are in 2–7% of day-30 Auto builds). Stopping the echo cost 3–5 points in every chapter and put chapters 2, 7 and 8 under 18%. Retune (lead's delegated call, reversible, new fights only because a fight stores its foes): `VISIT.dayGrowth` 1.048 → 1.047 (P8 had raised it for the Chaperone with its echo; 1.046 overshoots, Slagworks 39.4%), Pandemonium 1.05 → 1.049, Undertow's CEO hit 1.45 → 1.41 (chapter 2 was 17.71 at 1.047; its common foes' hit made no difference).
- Class spread analysed (noise and matchups) and one global candidate measured; recommendation in the report §7.

## Evidence & reproducible steps
- 600-battle replay corpus (`tests/v2-battle-replay.test.ts`) and the battle suites: 60/60 identical after the engine edits.
- New `tests/v2-site-visit-merger-hooks.test.ts` (8): each hook on the engine against its absence, the build under rules 3 and 2, the Chaperone's echo under rules 2 and none under 3.
- `tests/v2-site-visit-build.test.ts`: BUILD_RULES 3; Burnout's skill carries `burnStacks: 2` under rules 3 and P7's under rules 2.
- Shipped-engine study (`SITE_VISIT_META=1 SITE_VISIT_SEEDS=60`), after: first visit 27.92; chapters 18.33–33.33; RE a minute ≤ 55% / 47% of a raid at 1× / 4×; tree 41.2 visits; full meta ch8 43.13, ch1 91.04 (known). Attribution runs: hooks only (echo kept) 27.50/18.33/23.96/22.29/34.58/33.13/20.21/18.96; rules 3 untuned 24.58/14.79/20.83/19.17/29.38/27.50/17.29/16.46.
- Proposal model: byte-identical JSON (it plays neither engine hook).
- `npx tsc --noEmit` 0. Full vitest and LONG guards: see the ledger entry.

## Outstanding / handoff
- For the lead: the retune above is reversible (three numbers). Class spread: report §7 (restate the guard on 240 seeds or the 8-chapter mean; per-rival matchups).
- The Chaperone's Slime "mop" is the stat-free cleanse at 1 magic, so it heals about 1.6 HP, not doc 58's 4%. Making it a 4% heal is a further design change; not done.

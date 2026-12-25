# 20261225-claude-ca-rest-002

- Change ID: 20261225-claude-ca-rest-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (Competitor Analysis remainder, item 2)
- Task ID and branch: CA rest item 2 → claude/v1-ca-rest
- Base commit / target branch: 8494449 / claude/v1-ca-rest
- Scope / owned paths: tools/sim/proposals/siteVisitV2Cards.ts, siteVisitV2Run.ts, siteVisitV2.ts (model fidelity only), docs/audits/2026-12-25-ca-guards.md (new report), PROJECT_LEDGER.md, this log
- Status: done (fixes) · recommendations handed to the lead

## Work performed
- Re-ran doc 58 §14's guard study (PR #72's proposal model). It **did not load** on today's tip: the live pool holds all 77 cards since P7, and the model's v1 lookup crashed on the 28 new ones. Fixed by taking only v1's ids from the live pool (as designed); the result then equals the integration receipt, 23/40.
- Model fidelity to the shipped engine's Contract Terms (no balance number changed): the second elite aide now uses the engine's 0.7/0.8 from its own `sv-aide:<day>` stream (was 0.5/0.65); the Mystery toll is taken before the Mystery is seen, whatever is chosen (was: only if not walked past); No Break Room closes only the cycle's day-29 Break Room (was: also the quiet days 9 and 19). The model's tree price reads the shipped `TREE_COST` (2,935; was 2,400). Two type errors in `siteVisitV2Cards.ts` fixed with casts only (study JSON byte-identical before and after).
- Also ran the shipped-engine study (`tools/sim/siteVisitMeta.sim.ts`) as the authority for campaign rows.
- Report for the lead: `docs/audits/2026-12-25-ca-guards.md` (each failing guard, its cause, what was done, the recommended values with measurements).

## Evidence & reproducible steps
- `SITE_VISIT_V2=1 SITE_VISIT_SEEDS=60 npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2.sim.ts`: 5 passed; guards 23/40 before and after. Changes: `term_extra_elite_aide` −2.71 → −4.17 (pass), `term_no_break_room` −4.38 → −1.88 (fail: the earlier pass was the model closing three Break Rooms). Run twice after the cast fix: byte-identical JSON.
- `SITE_VISIT_META=1 SITE_VISIT_SEEDS=60 npx vitest run --config tools/sim/vitest.config.ts tools/sim/siteVisitMeta.sim.ts`: 1 passed (its asserted guards); first visit 27.71, chapters 18.33–33.75, pay below a raid at 1×/2×/4× everywhere, full meta ch1 92.08 (known miss), class spread 11.68 in ch1 but 30–40 in ch3–8.
- Terms measured with temporary knobs (reverted): Foes +5/6/7% → −4.79/−5.63/−6.88; toll 10/15/20% → −1.67/−2.50/−3.96; 2/3 fewer rerolls → −0.21/+0.62; No Break Room also on day 19 → −1.67.
- `npx tsc --noEmit -p tools/sim/tsconfig.json`: only the pre-existing `goldfind-equip.pending-test.ts` errors remain (7, untouched); root `npx tsc --noEmit` 0.

## Outstanding / handoff
- For the lead (balance): `TERM_FOES_PCT` 10 → 5; `TERM_TOLL_PCT` 5 → 20 (and its text); replace One fewer reroll and No Break Room (no value of either reaches −3).
- Class spread (balance): measured after item 3 (report §6).
- Card concentration: items 24/25 (other team). Full meta ch1: Tommy (P9).
- `meta_schedule`: the model pays 80.4 Intel a visit against the engine's 61.5; with the engine's income the estimate is 7.9% (pass). Codex owns the model's Intel.

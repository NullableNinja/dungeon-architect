# 20261225-claude-crew-econ-002

- Change ID: 20261225-claude-crew-econ-002
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, game systems engineer (Crew economy, Package B step 2)
- Task ID and branch: Package B "keep the strongest" merge rule; worktree branch on top of 20261225-claude-crew-econ-001 (base 5f8967a, v0.11.2)
- Status: built, not pushed

## Rule
`src/v04/engine/staffing.ts` `autoMergeMonsters`: the keeper of each Merger is the group's strongest by `monsterPower` (the PWR on the Crew tab), ties by posted, investment, roster order. Approved by the lead (doc 43 row "Package B merge rule"). The level rule is unchanged: the kept monster takes the highest level of the three. Donors are still the two least invested of the rest. `promoteMonster`, the manual Personnel-file Merger and the simulator's `mergeDuplicates` are unchanged.

## Test first
`tests/pkgB-merge-strongest.test.tsx`: on the 8 h golden save (gold raised to 10^7 so all six Mergers run) no donor out-powers its keeper; Velvet (the strongest) stays; every keeper takes the highest level of its three; crew power after is above the old 29,337; the sheet has no "is stronger" note and says the strongest stays. Ran red on the old rule (4 failed), green after.

## Numbers (8 h golden save)
| | Highest level (old) | Strongest (new) |
|---|---|---|
| Mergers with a stronger donor | 5 of 6 | 0 of 6 |
| Crew power after | 48,682 → 29,337 (−40%) | 48,682 → 34,415 (−29%) |
| Payroll / desks filled | 33 → 21 / 24 → 18 | same |
| Fees | 2,574 | 2,574 |

## Evidence
- `npx tsc --noEmit` 0; `npx vitest run --maxWorkers=2` 111 files passed, 11 skipped; 1,719 passed, 75 skipped.
- Screenshots (390×844, DSF 2) `crew-build/step2/08-merge-preview.png`, `09-merge-rows.png`, `10-merge-confirm.png`: looked at; 0 text under 12 px, 0 targets under 44 px.
- Build OK (smoke web server); 12 art validators PASS; processor test and bake check OK; phone smoke 54 passed (local config, port 4793).

# 20261225-codex-competitor-copy-001

- Change ID: 20261225-codex-competitor-copy-001
- Date: 2026-12-25 UTC
- Actors: Codex (copy and checker), production_a (event copy and review)
- Task: ChatGPT queue item 22, branch `codex/competitor-copy`
- Base: `6a32b1cd791d00c8fa95c674ecc0979195111b91` on `claude/focused-ptolemy-0g8hln`
- Owned paths: `docs/copy/competitor-analysis.json`, `tools/copy/check-competitor-copy.mjs`, ledger and this log
- Status: Ready for integration review

## Work performed

- Wrote house-voice copy for all 8 rivals and CEOs, 77 cards, 91 events, 22 elites, 12 Field Report headlines and 6 stop lines. Preserved company and personnel identities. Card flavour sits alongside the existing effects text. The numbers and mechanics remain owned by the data that executes them. Runtime files are untouched.
- Each rival's `beats` array holds briefing (day 1), leaked memo (day 15) and Field Report finding, in that order. `ceos[id].defeat` is the day-30 CEO exit line when the player wins. `victory` is spoken when the CEO wins. Put §8.3's fight-wide rule in the intro. `phase3` is timing-safe dialogue for the optional third presentation phase. Doc 58 supplies phase 1 and phase 2 effects per rival.
- The rival key `holdings` agrees with the prototype and item 19. Day elites use that rival key with `:10` or `:20`. Doc 58's six roamers lack a fixed rival or day, so their keys use `ambush:` and a lower-case, underscore-separated slug of the listed name. Roster aliases refer to existing monsters, including `wisp_consultant` and `werewolf_night_lead`.
- Keep event mechanics and copy paired by position. Each pass comes last. Event rows retain their ordered gameplay options. Where a table row lacks a free exit or lists a choice that looks like an exit but still has an effect, the free exit comes after it (§7.1). Six records therefore have four choices: `P2`, `P5`, `OQ1`, `SS5`, `PP4`, `PP5`. P2 and PP5 show distinct purchases and destinations, respectively. Rows like L4, M17, R1, S2 and S4 keep a single action that opens their picker.
- The copy follows Doc 58 where the separate item 19 simulator uses approximations. M17 uses one “pick a stat” action, with the stat options supplied by the picker. M4 uses Doc 54's race resolution, which Doc 58 references. OQ3 and S5 describe the CEO details in Doc 58. P5, M21, OQ1, GC4, SW3 and PP3 keep bare Red Tape where the table gives no sign or amount. L5 keeps “next Mystery +15%” as authored. Neither string settles the open mechanic.

## Card number handoff

Doc 62 requests numeric keys. Doc 58 §6.1 gives the group order, but its active and passive tables number their rows separately. The JSON uses contiguous numbers in §6.1 group order and §6.2 and §6.3 source order, including Doc 54 §4.1's order for inherited cards. This maps the delivery onto `V2_CARDS` at item 19 revision `42fd22b63cda2632996875afe0f0145f68f53c09`. Within each row below, IDs are in ascending numeric order.

| JSON keys | Stable IDs |
|---|---|
| 1–8 | `throwing_stars`, `paper_cut`, `arcane_memo`, `fireball`, `ice_shard`, `meteor`, `poison_cloud`, `chain_lightning` |
| 9–12 | `shredder`, `coffee_spill`, `hold_music`, `audit_trail` |
| 13–20 | `mandatory_fun_day`, `office_snack_stash`, `ergonomic_workshop`, `espresso_policy`, `peer_review`, `flexible_hours`, `constructive_feedback`, `free_pizza_friday` |
| 21–29 | `blood_donation`, `office_thistles`, `safety_briefing`, `team_building`, `hazard_pay`, `termination_notice`, `severance_package`, `cross_training`, `hostile_takeover` |
| 30–39 | `expense_account`, `open_door_policy`, `business_class`, `corner_office_plant`, `lanyard_of_authority`, `hot_desk`, `overtime_approved`, `morale_officer`, `whistleblower`, `paper_shield` |
| 40–49 | `second_opinion`, `team_lunch`, `inbox_zero`, `golden_handshake`, `synergy_consultant`, `performance_bonus`, `red_tape_dispenser`, `middle_management`, `burnout_culture`, `unpaid_intern` |
| 50–57 | `sig_knight`, `sig_paladin`, `sig_rogue`, `sig_ranger`, `sig_barbarian`, `sig_mage`, `sig_cleric`, `sig_bard` |
| 58–65 | `senior_knight`, `senior_paladin`, `senior_rogue`, `senior_ranger`, `senior_barbarian`, `senior_mage`, `senior_cleric`, `senior_bard` |
| 66–69 | `non_compete`, `golden_parachute`, `exclusivity_deal`, `zero_hours_contract` |
| 70–77 | `burnout`, `cold_shoulder`, `static_office`, `toxic_positivity`, `paper_trail`, `star_performer`, `policy_update`, `restructuring` |

## Evidence

- `node tools/copy/check-competitor-copy.mjs` printed `PASS: 224 entries`. It parses Doc 58 and inherited Doc 54 table rows for expected keys, validates the exact field sets and length limits, enforces Doc 51’s 12-word card line cap, checks 224 choice/result pairs in event source order and requires the last choice to be an exit. Five scratch mutations failed as expected for a missing event, an oversized choice, a deleted choice, a misplaced exit and an unexpected mechanics field.
- The coordinator independently accepted the delivered file and rejected nine isolated mutations: missing event, overlong setup, option/result mismatch, missing safe exit, misnumbered card, missing evolution for an active card, overlong CEO line, a 13-word card line and invalid JSON.
- `node --check tools/copy/check-competitor-copy.mjs` passed.
- `npm test -- --maxWorkers=1 tests/content-gate.test.ts tests/v1-line-pools.test.ts tests/v1-site-visit.test.ts` passed all 159 tests across three files on Node v24.22.3. These are existing game regressions. The new copy is an integration input under `docs/copy`; the dedicated checker above exercises it directly.
- `git diff --cached --check` and `python3 scripts/check_ledger.py --staged` passed.

## Handoff

Claude owns runtime integration and any resolution of the source ambiguities above. Apply the card crosswalk and preserve stable IDs and event outcomes. Phone-size review of the copy in the runtime awaits that integration.

Ledger marker: `<!-- change: 20261225-codex-competitor-copy-001 -->`.

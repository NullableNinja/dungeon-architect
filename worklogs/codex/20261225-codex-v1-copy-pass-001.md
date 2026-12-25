# 20261225-codex-v1-copy-pass-001

- Change ID: 20261225-codex-v1-copy-pass-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Codex, content pass and integration table
- Task ID and branch: queue item 13, `codex/v1-copy-pass`
- Base commit / target branch: `6af5b2b31f9fccb24a4984632527b90881897c45`, `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: 13 Doc 55 content JSON files, ledger and this work log. Code-held comparison table in the PR.
- Status: ready for review

## Work performed

- Reworked the Handbook and polished the Briefing, Case Files, careers, events, story parties, Director and employee lines in the Doc 51 house voice. Qualified first-raid and later boss alarm timings, cleared-dungeon staffing, Forge unlocks, loot and theft, and the actual supervisor income taper.
- Delivered 380 lines in 15 reusable line pools. The four frequent pools have 40 lines each. The other 11 have 20 each. Added 320 unique class lines across 8 classes. Each class has 12 introductory lines, 12 mid-raid lines, 8 win lines and 8 loss lines.
- Expanded employee names from 200 to 300 and rooms from 8 to 12 per theme. Kept prior ordering, IDs, numerical data, memo effects, placeholders and party members. Prepared the 121-row code-held replacement table with current text verified against the branch.

## Evidence & reproducible steps

- `npx vitest run tests/content-gate.test.ts tests/v1-line-pools.test.ts` passed as part of the 245-test focused run. `npx vitest run --maxWorkers=2` on the exact final content passed 1,684 tests with 75 skipped, and `npx tsc --noEmit` exited 0.
- `python3 -I art-source/ui-kit/validate.py` passed all Handbook ID and length constraints. Independent structural comparison covered protected data, unique lines, name counts and placeholders. `git diff --cached --check` and `python3 scripts/check_ledger.py --staged` exited 0.
- Fast-forwarded the branch from `0eb38e5` to `6af5b2b` before committing. All runtime, test and gate inputs were byte-identical across that update, and the exact final JSON diff SHA-256 remained `a13375e37b576ee350765f0ce72310e32ff1861f7f53fa4dfee8539e050a9075`.

## Outstanding decisions / defects / handoff

- Claude can wire the class pools and the expanded room-name pools into their existing readers. Keep story and champion lines on their current precedence paths and select the new class lines without moving gameplay RNG. The Briefing objective flavor is live, with the other authored pools available for the UI pass. Code-held changes are proposed in the PR table for the runtime owner.

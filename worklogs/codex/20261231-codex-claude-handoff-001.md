# Claude development handoff

- Change ID: 20261231-codex-claude-handoff-001
- Date and owner — 2026-12-31 (America/Chicago) · Codex · documentation and QA
- Assignment — Tommy requested the full prompt be available alongside the design and playable references.
- Branch — `codex/foldhaven-review-1228` in PR #179, based on `21c49f2a29d58f62c4b9f623290af899f48120eb`.
- Owned paths — the [development prompt](../../docs/foldhaven/claude/DEVELOPMENT_HANDOFF.md), the design and Claude indexes, the project ledger and this log. The playtest stays on its own branch.
- Planned checks — compare the reviewed revisions, verify links, confirm the local play instructions, review the scope and run the repository ledger guard.

## Work and evidence

Published the 13-section [brief](../../docs/foldhaven/claude/DEVELOPMENT_HANDOFF.md) alongside the existing Claude guide and linked it from both review indexes. Pinned the [source example](https://github.com/NullableNinja/dungeon-architect/tree/03f35bd098a94b30781145e7966a101a03ff8995/proofs-of-concept/four-modes) to the reviewed revision. The standalone Enterprise experiment is available. The first integration target remains one Defense shift. No prototype implementation has received design approval.

- Inspected PRs #179 and #180 and confirmed the current branch, head commits and source paths. Checked the 16 relative links against their target documents, including the heading fragments. Confirmed the pinned exercise heading, map and four mode entry files. Matched all seven commands in the prototype test script to their tracked test files.
- The local verification checkout contains the exact base ledger, guard and two indexes from GitHub. Verified the baseline files by Git object identity and checked the target head and ledger again before publication. The published tree uses the full remote parent.
- Reviewed the five staged paths. `git diff --cached --check` and `python3 scripts/check_ledger.py --staged` returned zero. The structural guard checks the marker and matching log. It cannot establish gameplay quality.
- No runtime, asset, save, release or approval change. The 40 prototype checks are a reference count. This documentation task did not rerun gameplay tests. Claude should perform the independent playthrough and record the actual outcomes, limitations and physical-device coverage before drawing conclusions.

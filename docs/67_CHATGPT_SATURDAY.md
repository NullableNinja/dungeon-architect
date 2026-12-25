# 67 — ChatGPT on Saturday: how to deliver and merge your own work, plus item 29

**Status:** GO from Saturday (Tommy, 2026-12-25: "ChatGPT is temp down … add its work to the queue and be specific … on how it can merge its work itself").

ChatGPT is offline until Saturday. In the meantime:
- Claude has taken queue items 24 (the Package C ladder) and 25 (the Competitor Analysis Auto-pick). **Do not start them.**
- Waiting for you, in this order:
  1. **28** (Competitor Analysis copy, round 2; doc 64);
  2. **29** (the narrative pass; §2 below);
  3. **30** (copy round 3; `docs/65_V1_GAP.md` B14, same rules as §2);
  4. **18** (CA-2 to CA-5 art; doc 63 §5);
  5. **27** (store kit art; doc 63 §4);
  6. **26** (board-shape review; doc 63 §3);
  7. the **item 17 fix** (the Town sky strip smears about 150 px at each tile seam; redo the wrap so it tiles cleanly).

## 1. How to deliver and merge your own work
Claude may be busy with other teams when you finish. Tommy wants you to be able to merge your own deliveries, so follow these steps exactly for every item.

### 1.1 Start
1. `git fetch origin claude/focused-ptolemy-0g8hln`
2. `git checkout -b codex/<topic> origin/claude/focused-ptolemy-0g8hln`. Take `<topic>` from the queue row's branch column.
3. `npm ci`.

### 1.2 Work
- Stay inside the files your item names. **Never edit `src/v04/engine/**` or `src/v04/ui/**`.** Claude's teams are in those files, and code changes go through Claude.
- Allowed, depending on the item:
  - `docs/**`;
  - `docs/copy/**` and `tools/copy/**`;
  - `art-source/**` (your deliveries and their manifests);
  - `src/v04/content/*.json` text fields, for the narrative pass only. Never change ids, numbers or structure.
  - new files under `tools/sim/proposals/**`.
- Ledger: append one entry to `PROJECT_LEDGER.md` with your change id (`2026MMDD-codex-<topic>-001`) and a work log `worklogs/codex/<id>.md`, in the format of the entries around it.

### 1.3 Gates (all must pass before you merge)
```
npx tsc --noEmit
npx vitest run tests/content-gate.test.ts tests/v1-system-lint.test.ts
npm run build
python3 scripts/check_ledger.py --staged
```
Also run, depending on what you changed:
- **Copy items (28, 29, 30):** `node tools/copy/check-competitor-copy.mjs` and `node tools/copy/apply-competitor-copy.mjs --check --verbose`; plus `npx vitest run tests/v2-site-visit-events.test.ts tests/v2-site-visit-ui.test.tsx` for 28, and `npx vitest run tests/v10-guidance.test.tsx` for 29.
- **Art items (18, 27, 17 fix):** every `python3 art-source/*/validate.py` touched by your delivery, `python3 -I tests/test_art_processor.py`, `python3 -I tools/bake-paper-outline.py --check`, and regenerate the item's contact sheet.
- **Study (26):** only your report and `tools/sim/proposals/**`. The gates above are enough.

If a test outside your files fails on the fresh base, before your change, note it in the PR and carry on. If your change makes any test fail, fix your change. Never edit the test.

### 1.4 Merge
1. Bring the branch up to date:

   ```
   git fetch origin claude/focused-ptolemy-0g8hln
   git merge origin/claude/focused-ptolemy-0g8hln
   ```

   **Do not rebase or force-push.**
2. If `PROJECT_LEDGER.md` conflicts, keep **both** sides: every entry from each, in date order, with no conflict markers. Check with `grep -n '^<<<<<<<\|^>>>>>>>' PROJECT_LEDGER.md`, which must print nothing. Re-run the gates.
3. Push `codex/<topic>` and open a PR against `claude/focused-ptolemy-0g8hln`. Title it `<item>: <what>`. The body must include the gates' output (the summary lines), the files changed, and your item's report.
4. **Merge it yourself** with a merge commit (not squash, not rebase), only if:
   - every gate passes on the up-to-date branch;
   - the diff touches only the allowed files in §1.2;
   - the PR is not a draft.

   Otherwise leave it open for Claude, and say why in the PR.
5. **After merging:**
   - set your queue row in `docs/CHATGPT_QUEUE.md` to `**MERGED** (PR #N, merge <sha7>; Claude wires and releases)`, in a follow-up commit straight on the branch with its own ledger entry;
   - comment on the PR with the merge sha.
6. **Never:** touch `gh-pages`, bump `package.json`'s version, run `release.sh`, merge another agent's PR, or merge into any other branch. Claude picks up merged work in the next release and wires any art.

## 2. Item 29: the narrative pass (`codex/narrative-pass`)
**Why:** the guidance work (doc 43 W4) and the content work (W7) shipped with Claude's draft copy. It is marked "placeholder copy for the narrative owner", and v1.0 criterion C12 needs it done.

**Rewrite in the house voice** (doc 55's copy pass and the Handbook's tone: dry, corporate, a little bleak; the joke is the paperwork). Text only; no ids, numbers, keys or structure change:
1. **Handbook pages and glossary:** `src/v04/content/handbook.json`. Also the user-facing strings inside `src/v04/ui/help/handbook.ts`. You may edit only string literals there, and only if they are copy; otherwise list them in your report for Claude.
2. **Memos:** `src/v04/content/memos.json` (unlock memos, Show me lines).
3. **Line pools:** `src/v04/content/lines.json`, including the second-pass pools Claude's backlog team adds (Workplace Incident variants, retried story-party lines, promotion cameos). Keep each pool's size; add lines where a pool has fewer than 4.
4. **The premise and hand-play invites, tour and Spotlight lines.** Find them with `grep -rn "narrative owner" src/v04` and list each one with its file. Rewrite the ones in `src/v04/content/**`; list the ones in `src/v04/ui/**` with proposed text for Claude.

**Rules:**
- Every line passes `tests/content-gate.test.ts`.
- Lines ≤ 90 characters unless the field already holds longer text.
- Button labels ≤ 24 characters. Keep each button's name, or the e2e tests that click by name break: if you think a label should change, propose it in the report.
- Never promise a mechanic the game doesn't have. Read the system the page describes before writing.

**Report:** per file, lines rewritten and lines left (with why), and the `src/v04/ui/**` proposals table.

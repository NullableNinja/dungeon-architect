# 20261223-claude-chatgpt-workpackages-001

- Change ID: 20261223-claude-chatgpt-workpackages-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, production coordinator (sub-agent of the lead developer)
- Task ID and branch: V05-RAID-BOARD (DEC-038), ChatGPT queue item 6; worktree branch worktree-agent-a69aca4ca4a5b58ed
- Base commit / target branch: c259332 / claude/focused-ptolemy-0g8hln (started at 7b567e5; the branch advanced to 3e25167 and then c259332 (v0.7.0 review fixes) during the work, and the doc was rebased each time. The review fixes change no ids that the packages use)
- Scope / owned paths: docs/33_CHATGPT_WORK_PACKAGES.md, this work log, PROJECT_LEDGER.md entry
- Status: ready for review (docs only)

## Work performed
- Wrote docs/33_CHATGPT_WORK_PACKAGES.md: paste-ready ChatGPT/Codex prompts for work that does not collide with Claude's active v0.8 teams (WP-01, 03/04, 05/11, 06, 07/09/10/14, 08, the Paper Material CSS, the board-event pop-ups and the performance audit). Each package has a `codex/<topic>` branch, a change ID, strict file ownership, the exact schema or exported API, and its checks.
  - Text: T1 careers.json, T2 daily.json, T3 caseFiles.json. Schemas come from content07.ts (merge functions and limits) and doc 29 §7.3/§8.2/§9.2, with doc 30's Title/Merger amendments.
  - Code: C1 Paper sound pack (`src/v04/audio/paperSfx.ts`, `scheduleSfx` API, fake-AudioContext test, audition page; `sound.ts` untouched); C2 golden save corpus and load test; C3 board attrition probe under tools/sim (the WP-01 targets); C4 Playwright smoke tests isolated in tests/e2e (*.e2e.mjs, own package.json; not run by vitest or tsc); C5 share card for layout codes (v0.9, optional).
  - Appendix A: `tests/content-gate.test.ts`, which fails on any rejected content entry (the loaders fall back silently) and lints copy.
- Reconciled with what landed mid-task (3e25167):
  - the art stack is merged, and directors.json (including the Director lines), talents, audit, buyout, divisions and handbook are delivered;
  - doc 30 batch 1 (queue item 1) already owns the 24 monsters.json entries, roomNames.json and the roster looks, so those were dropped from doc 33 (no duplicate assignment);
  - careers, daily and caseFiles text move ahead of their doc 30 art batches, with an overlap rule: whichever lands first wins, and the doc 30 batch then delivers art only.
- Deferred with triggers:
  - Handbook v0.7/v0.8 pages (numbers come from the engine; WP-03/04 is moving the ids);
  - memos and hero events (WP-01/WP-08 change the rules they describe);
  - board-event pop-up captions (the event kinds are not fixed);
  - further art (doc 30 queue only);
  - Remodel art (mockup sign-off first).

## Evidence & reproducible steps
- Verified the ids and contracts against the code:
  - OBJECTIVE_KINDS, PAGE_IDS and the 15 Special Cases ids (recomputed from parties.json/adventurers.json with album.ts slug rules);
  - CAREER_GRADES, MONSTER_IDS, THEME_IDS;
  - sound.ts (12 sfx, setSoundEnabled);
  - simulate/raid/save exports;
  - tsconfig include (src, tests) and the vitest default include, which is why the e2e specs must be .e2e.mjs and the probes live in tools/;
  - the nav tab labels.
- Appendix A was run with a node_modules symlink (not committed) and removed from tests/ afterwards. It is byte-identical to the doc (python comparison: IDENTICAL).
  - `npx vitest run tests/content-gate.test.ts`: 54 passed on 7b567e5; 78 passed on 7b567e5 plus the six bb470afcd454 content files; 78 passed on 3e25167 and on c259332 (with the career, daily and album tests: 110 passed, 4 files).
  - With tests/fixtures/v07-content/careers.mixed.json as careers.json: 1 failed ("careers.json: every entry accepted"). Same for daily.mixed.json.
  - `npx tsc --noEmit` exit 0 with the file in place. The first draft failed tsc on the `node:fs` types; fixed with the repo's `// @ts-ignore` convention and typed callbacks.
- `npx vitest run tests/v07-careers.test.ts tests/v07-daily.test.ts tests/v07-album.test.ts`: 32 passed on 3e25167. `tests/v04-content-delivery.test.ts tests/v07-roster.test.ts`: 42 passed on 7b567e5.
- Not run: the full suite and the build (docs-only change).

## Outstanding decisions / defects / handoff
- Lead: set docs/CHATGPT_QUEUE.md item 6 to GO. Consider committing Appendix A as tests/content-gate.test.ts on the integration branch.
- Tell the doc 30 batch 3/4 session to deliver art only if T1–T3 merge first.
- Tommy approves sending the packages. No gameplay rules change.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-chatgpt-workpackages-001 -->`
- Commit message must contain change ID; hash recorded externally (do not put a self-referential hash inside same commit).

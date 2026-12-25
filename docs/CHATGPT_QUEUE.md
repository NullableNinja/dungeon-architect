# ChatGPT work queue (start here)

**For ChatGPT / Codex:**
- Work through this queue top to bottom.
- Do only items marked **GO**. Items marked **HOLD** are waiting for Claude.
- Each item points to its binding spec; follow AGENTS.md for every delivery: a `codex/<topic>` branch, an appended PROJECT_LEDGER.md entry with a work log, and the validators passing. Stay inside the files each item names.
- Claude updates this file as items open. Always re-read it from the latest `claude/focused-ptolemy-0g8hln` before starting the next item.

**Last updated:** 2026-12-25 by Claude (items 12 board library and 13 copy pass GO; item 11 delivered as PR #42, awaiting Tommy's pick; items 8 and 10 GO; item 5 HOLD).

| # | Status | What | Spec | Branch |
|---|---|---|---|---|
| 1 | **MERGED** (PR #26, merge 342cca241) | Paper Material art, batch 1: the reference sheet, v0.8 emblems, ornaments, odds stamps, the epic and legendary new-monster looks, the 24 new monster text entries and the room names | `docs/30_PAPER_MATERIAL_ART_REQUEST.md`. Paste the box in §0 with `BATCH = 1`; attach the three references it names | `codex/paper-material-batch-1` |
| 2 | **MERGED** (PR #33, merge 20939c8f5) | Paper Material art, batch 2: remaining looks 01–02, the reward-moment kit, stamps, textures | doc 30 with `BATCH = 2`; attach the batch 1 reference sheet | `codex/paper-material-batch-2` |
| 3 | **MERGED** (PR #35, merge e404952b7) | Paper Material art, batch 3: career Title badges, Case Files art | doc 30 with `BATCH = 3` | `codex/paper-material-batch-3` |
| 4 | **MERGED** (PR #37, merge 00c400bae) | Paper Material art, batch 4: looks 03–06 for all 24 new types, the Briefing header | doc 30 with `BATCH = 4` | `codex/paper-material-batch-4` |
| 5 | **HOLD** (2026-12-25: the board redesign, doc 53, will replace the ring boards; do not start) | Paper Material art, batch 5: redo the Postal and Kitchen boards and tiles (flat walkway ring, like the six approved boards) | doc 30 with `BATCH = 5` | `codex/paper-material-batch-5` |
| 6 | **MERGED** (T1 PR #27, T2 PR #29, T3 PR #28) | Authored text T1 careers.json, T2 daily.json, T3 caseFiles.json | `docs/33_CHATGPT_WORK_PACKAGES.md` §T1–T3; every text package must pass `tests/content-gate.test.ts` (already on the branch) | `codex/v08-text-careers`, `codex/v08-text-daily`, `codex/v08-text-casefiles` |
| 7 | **MERGED** (C1 PR #31, C2 PR #30, C3 PR #32, C4 PR #34; Claude wires C1 into sound) | Code modules C1 paper sound pack, C2 golden save corpus, C3 board attrition probe, C4 Playwright smoke tests (new files only; Claude wires them) | doc 33 §C1–C4 | per package |
| 8 | **GO** (v0.9; Remodel and its layout codes ship in v0.9, doc 38) | C5 share card for Franchise layout codes | doc 33 §C5 | `codex/v09-share-card` |
| 9 | **MERGED** (PR #36, merge e9f6b09) | Paper Material art for the v0.9 theme (doc 37): singed-edge paper surfaces, a horned wax-seal set, Infernal Board stationery (letterhead, crest), a basalt-and-lava desk texture | `docs/39_V09_THEME_ART_REQUEST.md` (exact files, sizes, manifest, validator); look and intent in doc 37 | `codex/v09-theme-art` |
| 10 | **GO** (v1.0 C12: no placeholder art on shipped screens) | v1.0 art: the screen audit's eight wishes (binder page, story and champion frames, promotion letterhead, six stamps, boardroom seating chart, Divisions tabs, mugshot wall, clip and photo-corner kit) and the CSS stand-ins of doc 43 W6 (Remodel special rooms, permit emblem, synergy thread, Remodel emblem, ten incident emblems, the Red Tape complaint) | `docs/48_V1_ART_REQUEST.md` (exact files, sizes, manifest, validator); look in doc 37, doc 45 and `art-source/theme-library/` | `codex/v1-art` |
| 11 | **GO** (v1 redesign; Tommy picks P-A or P-B from the sheet; the rollout in doc 52 §10 waits for his pick) | Character style pilot: 3 heroes (knight_a_01, cleric_b_06, ranger_a_07) redrawn in two treatments, P-A "House style" and P-B "Mascot", idle and action, plus 2 champion busts, beside 3 existing monsters; the rollout (doc 52 §10) waits for Tommy's pick | `docs/52_CHATGPT_V1_PACKAGE.md` §1 (exact files, sizes, manifest, validator, copy-paste prompts); look in `docs/51_CREATIVE_DIRECTION.md` §3, §8, §9; attachments in `docs/style/character-audit/` | `codex/v1-character-pilot` |
| 12 | **GO** (board redesign, doc 53 §7.1 decided: diorama for loop boards, following-camera road for long boards) | Board library art in three batches, back to back: BR-1 the shared kit + the Foundry (pilot), then BR-2 basement, crypt, vault, sewer, tower, then BR-3 postal, kitchen. Start BR-2 as soon as BR-1's PR is open; do not wait for review | `docs/53_BOARD_REDESIGN.md` §8 (files, sizes, manifest, validator, copy-paste prompts); look at `docs/proposals/board/a-diorama/` and `b-commute/` for the target; `docs/51_CREATIVE_DIRECTION.md` | `codex/board-br1`, `codex/board-br2`, `codex/board-br3` |
| 13 | **GO** (v1.0 C12: no placeholder copy) | Copy pass: rewrite Claude's draft copy in the house voice (Handbook, line pools, memos, Briefing, Case Files, careers, names), class-specific hero lines (R-089), and a table of replacement lines for the drafts held in code | `docs/55_COPY_PASS.md` (scope, files, gates); voice in `docs/51_CREATIVE_DIRECTION.md` §4 | `codex/v1-copy-pass` |

**Notes:**
- Text overlap: doc 30 batches 3 and 4 also list careers, daily and caseFiles TEXT. Doc 33's text packages (#6) take precedence. When a batch reaches those items and the JSON is already merged, deliver the ART only.
- Doc 30 supersedes the remaining doc 29 art items. Doc 29's Directors, Buyout, Audit, Strategy Board and Divisions art are already delivered and merged.
- Item 11 (Creative Director, 2026-12-25): doc 52 also carries amendments to item 10 (doc 48 B1 note, new B7 Nemesis trophy and B8 stamp), a corrected palette for item 8's prompt (doc 52 §5), and proposes holding item 5 because the board redesign (doc 52 §3, doc 53) replaces baked ring boards. The lead confirms item 5's status; until then it stands.
- Do not edit `src/v04/ui/**` or `src/v04/engine/**` unless an item explicitly says so. Claude's teams are changing those files right now.

# ChatGPT work queue (start here)

**For ChatGPT / Codex:**
- Work through this queue top to bottom.
- Do only items marked **GO**. Items marked **HOLD** are waiting for Claude.
- Each item points to its binding spec; follow AGENTS.md for every delivery: a `codex/<topic>` branch, an appended PROJECT_LEDGER.md entry with a work log, and the validators passing. Stay inside the files each item names.
- Claude updates this file as items open. Always re-read it from the latest `claude/focused-ptolemy-0g8hln` before starting the next item.

**Last updated:** 2026-12-23 by Claude.

| # | Status | What | Spec | Branch |
|---|---|---|---|---|
| 1 | **GO** | Paper Material art, batch 1: the reference sheet, v0.8 emblems, ornaments, odds stamps, the epic and legendary new-monster looks, the 24 new monster text entries and the room names | `docs/30_PAPER_MATERIAL_ART_REQUEST.md`. Paste the box in §0 with `BATCH = 1`; attach the three references it names | `codex/paper-material-batch-1` |
| 2 | **GO after #1 is merged** | Paper Material art, batch 2: remaining looks 01–02, the reward-moment kit, stamps, textures | doc 30 with `BATCH = 2`; attach the batch 1 reference sheet | `codex/paper-material-batch-2` |
| 3 | **GO after #2 is merged** | Paper Material art, batch 3: career Title badges, Case Files art | doc 30 with `BATCH = 3` | `codex/paper-material-batch-3` |
| 4 | **GO after #3 is merged** | Paper Material art, batch 4: looks 03–06 for all 24 new types, the Briefing header | doc 30 with `BATCH = 4` | `codex/paper-material-batch-4` |
| 5 | **GO after #4 is merged** | Paper Material art, batch 5: redo the Postal and Kitchen boards and tiles (flat walkway ring, like the six approved boards) | doc 30 with `BATCH = 5` | `codex/paper-material-batch-5` |
| 6 | HOLD | Authored text and isolated code modules that don't collide with Claude's active work | `docs/33_CHATGPT_WORK_PACKAGES.md` (being written) | per package |

**Notes:**
- Doc 30 supersedes the remaining doc 29 art items. Doc 29's Directors, Buyout, Audit, Strategy Board and Divisions art are already delivered and merged.
- Do not edit `src/v04/ui/**` or `src/v04/engine/**` unless an item explicitly says so. Claude's teams are changing those files right now.

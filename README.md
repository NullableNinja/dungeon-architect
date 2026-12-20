# Dungeon Architect — team starter kit

**Working title:** Dungeon Architect · **Version:** design baseline 0.2 · **Prepared:** 2026-12-19 (America/Chicago)

> Build the dungeon. Break the heroes. Balance the books.

A mobile-first, reverse-perspective roguelite in which you establish dungeons, survive increasingly capable (and ridiculous) adventurers, develop monster employees, and ultimately automate a dungeon corporation. The first playable prototype will be a web game that Tommy can quickly test and potentially share as a public preview. The long-term goal is packaged mobile apps and, where viable, other platforms.

## Onboard in the repository

Original starter package imported to NullableNinja/dungeon-architect by Tommy’s request. If reading the repository, skip extraction/import and begin with the ledger and agent prompts below. For a fresh copy of the package:

1. Extract the ZIP into the **root** of the new Git repository. Merge any preexisting README or ignore rules deliberately; do not overwrite unrelated work.
2. Verify `AGENTS.md`, `CLAUDE.md`, `PROJECT_LEDGER.md`, `docs/`, `worklogs/` and `scripts/` are present at the root.
3. Commit the initial documentation baseline (see the bootstrap procedure in [workflow](docs/01_WORKFLOW.md)). It is documentation only; no game implementation is included.
4. Link Codex and Claude to the same repo. Give each its own branch/worktree and the onboarding prompt below.
5. Check [PROJECT_LEDGER.md](PROJECT_LEDGER.md) before assigning work. Choose one task with satisfied dependencies. Keep the first playable experiment deliberately small.

**Repository:** NullableNinja/dungeon-architect, main verified at import. Verify current branch/remote before acting; hosting, dependencies, title clearance, and deployed builds are not established. Public publishing and production store submissions need Tommy's explicit approval.

## Read in this order

| File | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) | Required working contract for all agents; Codex entry point |
| [CLAUDE.md](CLAUDE.md) | Claude entry point and implementation emphasis |
| [PROJECT_LEDGER.md](PROJECT_LEDGER.md) | **Living source of truth:** current decisions, scope, assignments, checklist, revision log |
| [01_WORKFLOW](docs/01_WORKFLOW.md) | Roles, handoff, independent work logs, concurrent Git and mandatory commit workflow |
| [02_GAME_DESIGN](docs/02_GAME_DESIGN.md) | Consolidated GDD: concept, gameplay, dungeon, generation, design examples |
| [03_PROGRESSION_REGISTRY](docs/03_PROGRESSION_REGISTRY.md) | All progression tracks; XP, combat stats, scale, persistence and prestige |
| [04_ECONOMY_AND_EMPIRE](docs/04_ECONOMY_AND_EMPIRE.md) | Headquarters, businesses, managers, branch tracks and economic design |
| [05_PROTOTYPE_SPEC](docs/05_PROTOTYPE_SPEC.md) | P00 implementation contract, provisional content and acceptance tests |
| [06_ARCHITECTURE_AND_MOBILE](docs/06_ARCHITECTURE_AND_MOBILE.md) | Technical architecture, saves, testing, developer tools, mobile and web preview strategy |
| [07_DELIVERABLES](docs/07_DELIVERABLES.md) | Prototype bursts, D00–D07, launch criteria and marketing checkpoints |
| [08_EXPANSION_BACKLOG](docs/08_EXPANSION_BACKLOG.md) | Captured future systems, modes, titles and separate Waste of Time concept |
| [09_VISUAL_AND_NAVIGATION](docs/09_VISUAL_AND_NAVIGATION.md) | Approved papercraft direction, HQ/active-run concept images, mobile navigation and staged marketplace |
| [10_NARRATIVE_AND_SCRIPT](docs/10_NARRATIVE_AND_SCRIPT.md) | Proposed narrative ownership, canon, dialogue and script workflow |

## Start prompts

**For Claude:**  
Read AGENTS.md, CLAUDE.md, PROJECT_LEDGER.md and the five linked documents pertinent to your next P00 task. You are lead implementer. Confirm branch, existing files, dependencies, current ledger and claimed task. Start with P00-01 only if unclaimed and ready; otherwise report the next dependency. Follow the merge-safe commit/log workflow and deliver a working browser build with real tests. Do not add HQ, businesses, branching, or production art in P00.

**For Codex:**  
Read AGENTS.md, PROJECT_LEDGER.md, the prototype spec and workflow. You are independent architecture/QA/review partner and may implement only explicitly allocated, nonoverlapping tasks. Review Claude's contracts, own tests/debug tooling as assigned, reproduce failures with seeds, verify actual deployed builds when provided, and report what you did not prove. Do not rewrite active implementation or mark unverified tests done.

**For either:** Acknowledge the current HEAD, task ID, owned paths, proposed acceptance evidence, dependencies, and ledger status before changes. Keep a running work log. Pull the latest ledger and merge your change entry before every commit; commit it alongside related work. Never blindly replace it with a stale copy.

## Status

This starter kit is a design and governance baseline, not a completed or tested game. The first objective is a **small playable web experiment**, not a full production platform. Numerical tuning and detailed combat defaults remain provisional and must be tested. The prior v0.1 GDD was used as source material; this kit supersedes it where later discussion changes direction.


## Run the P00 combat sandbox locally (stacked implementation branch)

This slice exposes a seeded starter selection, paid room/trap and roster planning, and one deterministic automated encounter. **Not yet a full playable 15-incident quarter or resumable save.** See [P00-02 slice contract](docs/11_P00_COMBAT_SLICE_CONTRACT.md).

Requirements: Node.js 22.12+ (verified using 24.24.0).

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Use the localhost URL printed by Vite. Enter a reproducible seed (e.g. `demo-001`), select Play, pick a free starter, plan room/monster/trap placement, and watch the first combat at 1×, 2× or 4× (pause available). Replay by starting another encounter sandbox with the same seed and choices. Gold, core status and the event log come from the simulation. The sandbox permits paid planning actions for testing; the normal incident director will restrict purchases to legal seeded offers. The Blacksmith support unlock is covered at the engine level; regular progression to the first review requires P00-03. Full runs, upgrades, save/resume, physical device QA and any preview are still gated. Do not deploy as a public game yet.

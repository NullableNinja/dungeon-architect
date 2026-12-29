# Dungeon Architect — team starter kit

> **For Claude and Codex · Wireframe D · Test only.** Tommy selected D for exploration. The design remains open. [Read the handoff](docs/foldhaven/wireframe/README.md) or [try the wireframe](https://nullableninja.github.io/dungeon-architect/wireframes/walk/index.html?wireframe=1d5bad8). Production decisions still follow the project ledger.

**Working title:** Dungeon Architect · **Version:** design baseline 0.2 · **Prepared:** 2026-12-19 (America/Chicago)

> **2026-12-22 — v0.4.0 hero-route candidate.2 (DEC-036).** The dice board is now the heroes' route through your dungeon: rooms sit on floor squares, heroes roll their class die (Paladin/Cleric D4, Warrior/Mage/Ranger D6, Rogue D8, champions D4), traps fire as they pass, guards fight only where they land, and personality picks the fork. Design: [docs/superpowers/specs/2026-12-22-hero-route-board-design.md](docs/superpowers/specs/2026-12-22-hero-route-board-design.md). Older saved shifts keep their original rules.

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

**Player-facing terminology:** Shift = a complete run, Phase = five incidents, Checkpoint = phase-end banking/review, Incident = encounter (DEC-031). Historical contracts and stable internal code/save identifiers retain their old names.

**Prior v0.2 playtest:** [Company operations & contracts](docs/16_V02_COMPANY_OPERATIONS.md) — six branches, managers, offline claims, company ranks, expanded research, difficulty contracts, 26 loot definitions, 10 events, extra gear slots and opt-in auto-roll. Prior saves remain readable.

**v0.3 candidate:** [Strategic shifts and company depth](docs/18_V03_CANDIDATE_CONTRACT.md) — six regions, doctrine drafts, staff and promotions, regional missions, museum, departure kits, large original art and motion expansion. 169 tests passed in candidate.1; Tommy acceptance not yet earned.

**v0.3 candidate.2 (current development):** [Campaign and mobile cohesion](docs/19_CAMPAIGN_MOBILE_EXPERIENCE.md) — every current owner feedback point, persistent stages/XP/prestige, expanding dungeon, room specialties, full-screen HQ navigation, follow-camera route remix, event tracks, dice movement and fast combat polish. 173 tests pass, Pages deployed and desktop smoke verified; physical phone/balance/owner approval pending. [Play candidate.2](https://nullableninja.github.io/dungeon-architect/?v=262d441b).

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
| [11_P00_COMBAT_SLICE_CONTRACT](docs/11_P00_COMBAT_SLICE_CONTRACT.md) | Deterministic combat and mutable planning contracts |
| [12_P00_QUARTER_CONTRACT](docs/12_P00_QUARTER_CONTRACT.md) | Full shift, incident offers, upgrades and versioned local save |
| [16_V02_COMPANY_OPERATIONS](docs/16_V02_COMPANY_OPERATIONS.md) | v0.2 economy, contracts and automation contract |
| [17_MOBILE_ROGUELITE_CASE_STUDIES](docs/17_MOBILE_ROGUELITE_CASE_STUDIES.md) | Eight research case studies and proposed original progression, automation, collection and humor priorities |

## Start prompts

**For Claude:**  
Read AGENTS.md, CLAUDE.md, PROJECT_LEDGER.md and the five linked documents pertinent to your next P00 task. You are lead implementer. Confirm branch, existing files, dependencies, current ledger and claimed task. Start with P00-01 only if unclaimed and ready; otherwise report the next dependency. Follow the merge-safe commit/log workflow and deliver a working browser build with real tests. Do not add HQ, businesses, branching, or production art in P00.

**For Codex:**  
Read AGENTS.md, PROJECT_LEDGER.md, the prototype spec and workflow. You are independent architecture/QA/review partner and may implement only explicitly allocated, nonoverlapping tasks. Review Claude's contracts, own tests/debug tooling as assigned, reproduce failures with seeds, verify actual deployed builds when provided, and report what you did not prove. Do not rewrite active implementation or mark unverified tests done.

**For either:** Acknowledge the current HEAD, task ID, owned paths, proposed acceptance evidence, dependencies, and ledger status before changes. Keep a running work log. Pull the latest ledger and merge your change entry before every commit; commit it alongside related work. Never blindly replace it with a stale copy.

## Status

The original starter kit was a design and governance baseline. This stacked branch adds an implemented, engine-tested P00 quarter; it is not a released game. The first objective is a **small playable web experiment**, not a full production platform. Numerical tuning and detailed combat defaults remain provisional and must be tested. The prior v0.1 GDD was used as source material; this kit supersedes it where later discussion changes direction.


## Play the hosted v0.3 candidate

[Open the live GitHub Pages v0.3 candidate](https://nullableninja.github.io/dungeon-architect/?v=23cd7815). Source `a61a22feea4e60e8bc84571f08f1a8cdf0290c60`, artifact `23cd7815b50950d592e0918801d29b726e2d656c`. Pages workflow succeeded; 169/169 tests. Live desktop smoke verified migration, craft/equip/consume, doctrine and replay, battle, checkpoint missions and museum, staff hiring and assignment. Phone, long-run balance and Tommy acceptance remain pending. See [candidate contract](docs/18_V03_CANDIDATE_CONTRACT.md) and [live receipt](worklogs/codex/20261220-v03-live-001.md). Feedback: capture seed and reproduction steps.

## Run the v0.3 candidate locally (stacked implementation branch)

This branch implements the first complete, original 15-incident dungeon shift (three phases), including deterministic adventurers, construction/recruitment/trap choices, upgrades, chance events, elite reviews, a champion, and local replay-based save/resume. The paper-token interface is a functional prototype, not production art. See [P00-03/04 contract](docs/12_P00_QUARTER_CONTRACT.md).

Requirements: Node.js 22.12+ (verified using 24.24.0).

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Open Vite's localhost URL. Enter a reproducible seed (e.g. `quarter-policy-001`) or leave it blank, select **Play**, pick a free starter room, and assign any unassigned defenders. Start automated encounters, choose from legal incident offers, and rearrange rooms/recruits between encounters. Pause, 1×, 2×, and 4× playback change presentation only. Review each incident, proceed through the phases, and defeat the champion or lose the core. Returning to the start pauses the session; **Resume shift** restores the saved offer or paused battle, including cursor and prior rewards. A new shift requires explicit replacement confirmation if one already exists. Save read/write failures are surfaced; an unreadable save is not silently deleted. You may elect to play without saving.

The local save is a versioned seed and command journal, not cloud sync or tamper protection. Do not open concurrent sessions/tabs for the same save; no cross-tab coordination is implemented. Content/rules changes require a save compatibility review or version increment. All run upgrades reset on a new shift. For P00, a bounded combat retreat counts as a defense; the interface reports it explicitly.

v0.2 adds persistent HQ, sell-only marketplace, gear, research, managed branch income, capped offline claims and six difficulty contracts. The branches are economic tracks rather than independently played dungeons. Native wrapper, full production art, real multi-board automation, purchases and launch are deferred. Numerical pacing, user enjoyment and physical-device behavior must still be verified. Review stacked PRs #1, #3, #4 and #5 in dependency order, reconcile reference art PR #2 and the shared ledger, and obtain Tommy’s approval for the next slice and any commercial publishing.

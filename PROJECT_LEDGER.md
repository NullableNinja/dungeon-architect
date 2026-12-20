# Dungeon Architect — living project ledger

**Baseline:** v0.2 · 2026-12-19 (America/Chicago) · **Product owner:** Tommy
**Current gate:** P00 / foundation in progress · **Game code:** foundation claimed on isolated branch; not yet reviewed or integrated · **Public playable release:** not authorized
**Canonical:** this file is the authoritative project status, decision register, scope, task ownership and revision history. Detailed specifications are linked below. Update this file on EVERY commit with the contributor's work log. Earlier GDD and chat examples are historical if inconsistent with the approved decisions here.

## Quick status

| Track | Lead | Status | Next action |
|---|---|---|---|
| Product & approval | Tommy | Direction agreed | Create repo, import package, assign first tasks; approve prototype assumptions via play |
| Architecture & independent QA | Codex | CLAIMED | P00-01 foundation implementation and P00-05 initial independent fixtures via separate agents; no completed gameplay claim |
| Implementation & integration | Claude | Ready; P00-01 reserved by Codex | Review foundation PR and coordinate P00-02 only after contracts are available; no overlap |
| Repository / hosting | Tommy + integrator | Repo confirmed | https://github.com/NullableNinja/dungeon-architect · main · initial documentation import; preview deployment not configured |
| Art / commercial | Tommy (creative approval); Codex / ChatGPT (art spec and review); Claude (integration) | Modular papercraft direction endorsed; concept handoff READY FOR REVIEW; production deferred | [Art style guide and reference gallery](docs/style/ART_STYLE_GUIDE.md); use lightweight state-driven P00 tokens; final assets and public preview at later gates |
| Narrative / game script | Proposed: ChatGPT | OPEN — Tommy to confirm author ownership | Narrative/writing brief proposed; Claude owns integration; Tommy final creative approval |

**Status vocabulary:** TODO (unclaimed), CLAIMED, IN PROGRESS, BLOCKED, READY FOR REVIEW, VERIFIED, ACCEPTED (Tommy), DEFERRED. Check boxes only when evidence has been verified; note Tommy acceptance separately for milestone gates. No fictional completed implementation.

## Decision register

Approved direction = explicit user endorsement or clear agreement. Working default = author proposal suitable for a reversible prototype, not final game rule. Expansion = favored idea but outside immediate scope. OPEN = unresolved or needs evidence. Dates are discussion/baseline date, not implementation dates.

| ID | Status | Decision |
|---|---|---|
| DEC-001 | APPROVED | Reverse dungeon roguelite; Capybara Go/Rogue Legend define accessible, encounter-driven auto-combat feel; original, distinct game. |
| DEC-002 | APPROVED | Mobile game, around 15-minute sessions, resumable progress; touch-first; web-first prototype to accelerate testing and potentially build audience. |
| DEC-003 | APPROVED | Fully automated combat; at least three speeds. Faster later possible. |
| DEC-004 | APPROVED | Absurd fantasy corporate satire; substantial permanent power growth; no direct recreation of reference assets or rules. |
| DEC-005 | APPROVED | Separate adventurer class and personality (including contradictory combinations); attribute-weighted procedural naming and reproducible IDs. |
| DEC-006 | APPROVED DIRECTION | Player runs dungeon company; multiple dungeon lords with eventually automated independent tracks; active play unlocks and develops branches. |
| DEC-007 | APPROVED | Hybrid monster ownership: persistent employees plus temporary run recruits, potential permanent hires. |
| DEC-008 | APPROVED DIRECTION | Modular placement, initially simple linear paths, support room unlocks and progressively richer templates; user endorsed room/construction concept. |
| DEC-009 | APPROVED DIRECTION | Randomized construction/encounters and preparation; controlled randomness, meaningful order and room configuration, shift reviews and forecast concepts favored. Exact timing/costs provisional. |
| DEC-010 | APPROVED DIRECTION | Many levelable systems and Disgaea-style long power ceiling; maintain progression registry, scope staged. No automatic enemy matching to player power as design default. |
| DEC-011 | APPROVED | Agent-based bursts, small deliverables, checklists, revision history, shared document updated at every commit + personal work logs. |
| DEC-012 | WORKING DEFAULT | Incidents (encounters), shifts (groups), quarters (runs), fiscal year (campaign), corporate era (prestige); terminology favored but not final UI copy. |
| DEC-013 | WORKING DEFAULT | P00 = 15 incidents, 1 region, 1 lord, 3 monsters, 3 classes, 4 personalities, 4 rooms, 3 traps, 10 upgrades, 5 events, 1 champion; no HQ/economy/persistent roster yet. |
| DEC-014 | WORKING DEFAULT | Initial target Android then iOS; React/TypeScript/Vite, platform-independent engine, PixiJS candidate, Capacitor packaging candidate after spike. Avoid requiring full renderer or native build for first graybox. |
| DEC-015 | WORKING DEFAULT | 1×/2×/4×, pause; manual advance; auto-advance and faster/instant options later. Simulation speed must not change outcomes. |
| DEC-016 | WORKING DEFAULT | Permanent troops temporarily KO during encounter, recover before subsequent encounter; core health persists; objective champion defeated vs core destroyed; final lord fight is a P00 experiment, not settled final rules. |
| DEC-017 | WORKING DEFAULT | Build via random blueprint offers, gold and space; free rearrangement between incidents; permits and major expansion at later milestone after testing. |
| DEC-018 | WORKING DEFAULT | Class/personality/motivation/origin/quirk separate; named adventurers stable IDs/seed/content version; persistent rivalries later. |
| DEC-019 | WORKING DEFAULT | Offline-capable, no mandatory ads/energy gates/pay-to-win, premium or free demo + paid full game candidate. Pricing, monetization and release platform approval open. |
| DEC-020 | OPEN | Exact combat formulas, turn order/status stacking, room capacity, boss/core interaction, action limits, recruitment cost and XP reward curve to validate. P00 reversible defaults in [spec](docs/05_PROTOTYPE_SPEC.md). |
| DEC-021 | OPEN | Art style beyond stylized readable cutaway 2D; production title and clearance, narrative details, exact economy/offline cap, prestige, long-run failure payout, physical device requirements. |
| DEC-022 | EXPANSION | Branches/complex wings, evolution, reincarnation, QA equipment runs, rivals/reviews, programmable traps, cross-branch economy, restructuring, more modes and Waste of Time integration. |
| DEC-023 | OPEN | Preview audience, public URL, marketing measurements, distribution/telemetry/privacy and commercial/store strategy; explicit approval before publication. |
| DEC-024 | APPROVED DIRECTION | Original layered, shaded papercraft visual language for HQ and the modular dungeon; concept references in [visual design](docs/09_VISUAL_AND_NAVIGATION.md). Earlier pixel/painted direction rejected; final UI and production asset specifications still open. |
| DEC-025 | APPROVED DIRECTION | HQ launches with prominent Play/Resume and accessible offline revenue claim when unlocked; Marketplace is a primary destination for selling recovered dungeon loot and purchasing goods. Staged unlocks; no permanent economy or full hub in P00. |
| DEC-026 | PROPOSED | ChatGPT/Codex leads narrative design and script writing, Claude owns runtime/dialogue integration, Tommy approves canon and copy. Narrative author assignment awaits Tommy's confirmation; code ownership unchanged. |
| DEC-027 | APPROVED DIRECTION | Tommy endorsed the layered paper dungeon cutaway and modular room scenes. Use independently reusable room shell/background/dressing, gameplay objects, actor cutouts, foreground/effects and live UI; keep portrait path, support attachments and state-driven rendering. Four new references and staged asset guidelines in the [art style guide](docs/style/ART_STYLE_GUIDE.md). Character names/designs remain provisional; exact palette, dimensions, asset formats and animation contract are working proposals, not frozen production specs. P00 scope unchanged. |

Use stable IDs for new decisions; amend rationale with a new revision rather than deleting history. Do not apply future features simply because their concept was welcomed.

## Current P00 implementation checklist

Claims below are authoritative; unclaimed tasks remain TODO. Use the task's testable contract in [05_PROTOTYPE_SPEC](docs/05_PROTOTYPE_SPEC.md). Owners below are suggested roles, not a claim. The first implementation burst should deliver P00-01 through P00-04 if practical; independent review and release gates may be separate bursts.

| Done | ID | Owner suggestion | Status | Dependency | Acceptance evidence |
|---|---|---|---|---|---|
| [x] | P00-00 | Tommy / ChatGPT | VERIFIED | — | Repo and main confirmed, push permission verified; package import commit + audit receipts |
| [ ] | P00-01 | Codex coordinated agents (Tommy kickoff) | CLAIMED | 00 | Minimal Vite/TS build + headless engine contract + schema + seeded RNG, responsive starting screen; build/test logs |
| [ ] | P00-02 | Claude | TODO | 01 | Room model, placement, generated heroes, auto combat, KO/core rules, 3 speeds; deterministic fixture |
| [ ] | P00-03 | Claude | TODO | 02 | 15 incidents, offers, events, champion, victory/loss/restart; seed and complete-run replay |
| [ ] | P00-04 | Claude | TODO | 01–03 | Save/resume including offers/combat/checkpoint, version/read errors, no rerolls/dupes; browser reload and same-state test |
| [ ] | P00-05 | Codex independent test agent | CLAIMED (foundation fixtures only) | 01 contracts available | Independent engine fixtures, deterministic replay and diagnostic inspector, edge cases; no overlapping feature files |
| [ ] | P00-06 | Codex | TODO | 02–04 | Manual browser + viewport QA, actual test receipt, bugs by seed/screenshot; independently inspect evidence |
| [ ] | P00-07 | Tommy + Claude | TODO | 01–06 | Tommy can play, win/lose/replay/resume; clear interaction/placement choices; documented session length and feedback |
| [ ] | P00-08 | Tommy + Claude | TODO | 07 | Private preview or approved public web teaser, version and deploy smoke check, no claims of untested platforms |
| [ ] | P00-09 | Claude + Codex | TODO | 07 | Minimal native Android packaging/storage/lifecycle spike before growth; real device check by Tommy; no assumption of store approval |

### Active task claims (append/update on claim — no simultaneous ownership)

| Task | Owner | Branch / worktree | Owned paths | Started | Status / blockers / next handoff |
|---|---|---|---|---|---|
| P00-01 | Codex engine agent / Codex UI agent / coordinator | codex/p00-01-foundation | src/engine/** (engine); src/App.tsx, src/main.tsx, src/styles.css, index.html (UI); package/config/docs/ledger (coordinator) | 2026-12-19 | Implement only data/validation/RNG/initial state and functional prototype entry; no combat/director/persistent economy |
| P00-05 (partial) | Codex independent QA agent | codex/p00-01-foundation | tests/foundation.test.ts only | 2026-12-19 | Independent foundational engine fixtures after agreed interface; rest of T01–T08 awaits implementation |

### Art direction handoff checklist (UX-002 / DEC-027; not additional P00 features)

| Done | Item | Owner / gate | Status / receipt |
|---|---|---|---|
| [x] | Archive new cutaway, four-room sheet and two character sheets as references | Codex / ChatGPT (docs) | Four reference files decoded and dimensions verified; character designs provisional |
| [x] | Shared art direction, modular layering, starter room map, workflow and review checklist | Codex / ChatGPT (docs) | [Art style guide](docs/style/ART_STYLE_GUIDE.md); linked in both agents' onboarding |
| [ ] | State-driven room tokens in working portrait prototype; independent UI check | Claude / Codex, P00-02–06 as assigned | Pending implementation/QA; no production art or new mechanics |
| [ ] | Approve representative reusable modules/actors and asset manifest/anchors | Tommy + Claude + Codex, after P00 | Deferred; first test a small slice, no mass generation |
| [ ] | Production visual polish and device performance | Claude / Codex / Tommy, D06 | Deferred; actual device/testing and creative acceptance required |

## Milestone checklist (do not execute all at once)

| Done | Gate | Outcome |
|---|---|---|
| [ ] | P00 | First playable web experiment (15 incidents); Tommy validates fun, speed, clarity |
| [ ] | D00 | Minimal foundation verified, preview builds and Android spike; reusable architecture |
| [ ] | D01 | First Dungeon — expand tested combat/construction content |
| [ ] | D02 | First Quarter — ~15-min standard run, 40 incidents/4 shifts candidate |
| [ ] | D03 | Monster Resources — persistent hybrid roster, levels, equipment |
| [ ] | D04 | Open for Business — HQ, basic managers and offline incremental economy |
| [ ] | D05 | Corporate Expansion — three distinct lords, branches and automation |
| [ ] | D06 | Mobile Alpha — coherent UX, art/audio, physical device and user testing |
| [ ] | D07 | Release Candidate — feature freeze, stability, store readiness |
| [ ] | V1 | Public native release explicitly approved; version/store availability verified |

## Feature index / scope boundary

| ID | Classification | First gate | Feature |
|---|---|---|---|
| COM-001 | CORE | P00 | Automated deterministic combat |
| COM-002 | CORE | P00 | Pause and three speeds |
| GEN-001 | CORE | P00 | Procedural class/personality/identity |
| GEN-002 | CORE/P00 subset | P00 | Attribute-based naming with stable IDs |
| DNG-001 | CORE | P00 | Modular linear dungeon; layout decisions |
| DNG-002 | V1/P00 subset | P00–D01 | Basic support room, attachment |
| DNG-003 | EXPANSION | Post-V1 | Branching/wings/region templates |
| INC-001 | CORE | P00 | Seeded events, upgrades, guaranteed milestones |
| SAV-001 | CORE | P00 | Automatic resumable state |
| DBG-001 | CORE | P00 | Seed, build, log, export diagnostics |
| PRG-001 | V1 | D03 | Persistent lord/monster levels |
| PRG-002 | V1 | D03 | Equipment, hybrid roster/collection |
| PRG-003 | EXPANSION | Post-V1 | Reincarnation/evolution/advanced tracks |
| ECO-001 | V1 | D04 | HQ and business income |
| ECO-002 | V1 | D04–D05 | Manager and branch automation |
| ECO-003 | EXPANSION | Post-V1 | Connected supplies and production chains |
| REL-001 | CORE | P00/D00 | Private web test build and native compatibility spike |
| REL-002 | EXPERIMENTAL | P00+ | Optional public web preview only with approval |
| UX-001 | CORE | P00 | Mobile-first portrait, accessible controls |
| UX-002 | V1 | P00 basic style / D04 HQ / D06 polish | Layered papercraft presentation, large Play/Resume, offline earnings and feature navigation; show only implemented functions |
| ECO-004 | V1 | D04 (D03 inventory foundation) | Marketplace for eligible loot sales and purchases; locked/equipped items protected; advanced merchant systems deferred |
| NAR-001 | V1 | P00 minimal event copy / D02+ staged | Narrative, character/personality dialogue, event and tutorial scripts; data-driven under approved canon |
| REV-001 | EXPANSION | Post-V1 | Persistent rivals, reputation and reviews |
| PRE-001 | EXPANSION | Post-V1 | Prestige, extreme scaling |
| WOT-001 | BACKLOG | Separate project | Waste of Time, optional crossovers |

Classification: CORE = functionally necessary; V1 = release scope; EXPANSION = favored deferred; EXPERIMENTAL = prove first; BACKLOG = not committed; REJECTED = excluded. Full content/economy/mode registries linked from README.

## Blockers and open design questions

| ID | Owner | Question | Effect / resolution |
|---|---|---|---|
| O-001 | Tommy | Preview permission and hosting target? | Repo/main verified; playable preview not authorized or deployed |
| O-002 | Tommy + architecture | Does lord fight at end, core vs lord health, persistent KO consequences? | P00 uses reversible documented defaults; test before locking |
| O-003 | Claude + Codex | Actual speed/feel, permits and basic room placement limits | Measure on phone-sized browser and physical device later |
| O-004 | Codex | Threat/XP/loot/economy parameters and choice balance | Simulate and test, do not call provisional numbers balanced |
| O-005 | Tommy | Title, production art details, public alpha and distribution | Papercraft direction approved; final production assets/style QA and playable release remain open |
| O-007 | Tommy | Confirm narrative/script lead and creative review split | Proposed ChatGPT as author/editor, Claude as implementation owner; no final assignment until approved |
| O-006 | Claude | Stack/native bridge and storage support | Prove with spike; verify official current docs before selecting versions |

## Revision log (append-only entries, newest added at bottom)

Each commit must include at least one new change marker. Include date/time with timezone, actor, task, summary, changes/spec decisions, actual test evidence, and next step. Change IDs are unique; look up actual commit hashes via commit message or Git, not by writing a hash inside the same commit.

<!-- change: 20261219-github-bootstrap-001 -->
### 20261219-github-bootstrap-001 — initialize empty GitHub branch
- Date: 2026-12-19 (America/Chicago); actor: ChatGPT; task: P00-00.
- Empty repo verified: NullableNinja/dungeon-architect, default main, push permitted; Tommy authorized package import.
- One-time technical exception: available GitHub empty-repo contents endpoint can initialize only one file. The first commit contained this in-ledger bootstrap log; separate tracked snapshot included with full import. This exception is not a precedent for later commits.
- No game code or deployment. Bootstrap commit: 3e1b1e776e834c80d5cd55fd0a657b45b93f1e1b.

<!-- change: 20261219-baseline-001 -->
### 20261219-baseline-001 — baseline creation
- Date: 2026-12-19 (America/Chicago); actor: ChatGPT / architecture; task: P00-00 preparation.
- Change: consolidated original GDD v0.1 plus later workshop into repo-ready Markdown, role instructions, ledger, work-log protocol, P00 contract and deferred roadmap.
- Decisions: DEC-001–023 captured with status; latest 15-incident web-first P00 supersedes older 10/40-incident initial prototypes. Standard full run remains ~15 minutes; 40/4 is a tuning target.
- Evidence: original GDD read, package source reviewed; no gameplay implementation or actual deployment claimed. Package validation recorded in handoff work log.
- Next: Tommy imports package and confirms repo; Claude/Codex claim non-overlapping tasks.

<!-- change: 20261219-github-import-001 -->
### 20261219-github-import-001 — import starter package
- Date: 2026-12-19 (America/Chicago); actor: ChatGPT / architecture; task: P00-00.
- Import all agent instructions, specs, ledger, templates, work logs and guard into the repository root with one package commit on main, as explicitly requested.
- Evidence: source package ZIP verified, relative links checked, audit guard tested in isolated temporary repo. Live repository metadata confirms owner, name, main, push access, previously empty. P00-00 documents-only gate; no game code or playable deployment.
- Next: Claude and Codex synchronize main and claim tasks; Tommy approves playtest and any future public playable preview.

<!-- change: 20261219-papercraft-001 -->
### 20261219-papercraft-001 — papercraft direction, HQ and marketplace
- Date: 2026-12-19 (America/Chicago); actor: ChatGPT / architecture; task: design clarification (no P00 code changes).
- Tommy endorsed the papercraft concepts after rejecting the painted/pixel drafts. Added HQ and active-run visual references, mobile navigation and marketplace design with an explicit staging boundary. Concept screenshots are illustrative and not final stats/rules.
- Decisions: DEC-024–025 approved direction; DEC-026 narrative author split proposed for Tommy's confirmation; prior art decision DEC-021 remains open for detailed production specifications.
- Evidence: original approved concept images preserved as dimension-matched web-optimized WebP references; reconciled with current main and checked document links and work-log marker. No gameplay, real-device or deployment testing performed.
- Next: preserve graybox P00; adopt design system incrementally, implement HQ/Marketplace and offline revenue at planned gates; Tommy confirm narrative ownership.

<!-- change: 20261219-p00-kickoff-001 -->
### 20261219-p00-kickoff-001 — reserve P00 foundation and independent fixtures
- Date: 2026-12-19 (America/Chicago); actor: ChatGPT/Codex coordinator; tasks P00-01 and P00-05 (partial). Tommy requested agents begin implementation.
- Verified remote main at 4bcc490cddde0bf5bb46735428325010adc67c98 with no visible implementation branches/issues or active ledger claims. Reserve branch codex/p00-01-foundation; agents own non-overlapping files and coordinator integrates. Claude retains lead integration role and later unclaimed tasks. No public deployment, scope expansion, gameplay completion or canon assignment.
- Evidence: GitHub branch/commit/ledger checks; this is an assignment, not a code or QA completion. Next: agents build/test foundation and coordinator requests review; dependencies for P00-02 through 04 remain gated.

<!-- change: 20261219-modular-art-001 -->
### 20261219-modular-art-001 — modular papercraft dungeon and character concepts
- Date: 2026-12-19 (America/Chicago); actor: ChatGPT/Codex architecture; task: UX-002 design clarification, DEC-027.
- Tommy endorsed the latest dungeon images and requested reference/guideline handoff in GitHub. Add the four new web-optimized, full-dimension illustrations and an art style guide anchored to the four canonical P00 room IDs, layered rendering, visual consistency and phased implementation. Character sheets remain provisional; no additional characters, rooms, mechanics or production assets approved.
- Evidence: base tree verified against current main (40a7a7e80221f8ba20c2f51ae335b176d2bb6a52); all four WebP files decode at 1536×1024; static references, onboarding links and staged ledger guard checked in the exact-tree QA snapshot. See [work log](worklogs/codex/20261219-modular-art-001.md). Documentation/art references only; no gameplay, browser or physical-device testing, no deployment.
- Next: review this isolated documentation handoff and reconcile ledger entries before integrating foundation PR #1; Claude uses the art direction within claimed P00 work, Codex reviews actual rendered states when available. Tommy approves later production art; no scope expansion.

<!-- append new entries below -->

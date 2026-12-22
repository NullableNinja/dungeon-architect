# v0.3 candidate — strategic shifts and a company worth building

2026-12-20 (America/Chicago). Tommy rejected the shallow v0.2 content expansion, approved further work and requested 10× artwork and animation. This is a **candidate**, not accepted v0.3 or a commercial release.

## Play and progression
- Six regional dungeon contracts feature distinct 24-tile routes and regional rules; unlock via company rank. Fifteen incidents per shift, three phases and checkpoint banking. New shifts use deterministic v5 rules; legacy replay schemas 1–4 retain their behavior.
- Three doctrine drafts before incidents 3, 7 and 11, from 18 options; doctrines change actual combat or economy. Four pre-shift standing orders change automatic decisions. Six supervisors provide different ability conditions, with promotion effects.
- Eight monsters, six adventurer classes, eight personalities, eleven rooms, six traps, seventeen upgrades and twenty-two events in the new content pool. Choices and synergies change the run rather than just its cost.
- HR: six named permanent staff, three promotions, field XP and paid branch assignment; a supervisor can benefit the field or an income track, not both simultaneously. Existing six business tracks, managers, rank, research, gear and capped offline claims remain.
- Six regional missions with three milestones each; rewards are banked once. 98 loot definitions (72 new, 26 retained); museum tracks discovered definitions. Legacy archive initializes from existing warehouse, not historical sold items. Six purchase/craft departure kits are selectable and consumed when starting a successful new shift. Stock and equipped item sale protection remain.
- Movement, choices, battles and checkpoint progress persist. Auto-roll pauses for decisions; actual combat remains automated with 1×/2×/4× and pause. No ads or energy system introduced.

## Visual delivery
Original 48 existing illustrated atlas cells (board 16, room scene 4, treasure 12, battle 16). Twelve new 6×6 WebP atlases add 432 cells, total 480: 10× by atlas-cell count. Original generated papercraft employee portraits, adventurers, gear, oddities, regions, room scenes, doctrines, incidents, FX and three pose sheets. New compressed assets ~6 MiB, loaded through the UI; some cells are reserve variants, not separate playable characters. Character identity is maintained across action poses when a matching pose exists; fallback portraits animate without changing identity.
366 distinct named CSS animation tracks, versus 33 in v0.2 (11.1×). Includes 150 character choreography clips across 15 profiles, 85 primary and 30 secondary visual effect tracks, 12 status and 20 support tracks, and additional region/dice/decision/employee animations. These are authored CSS channels (some layered simultaneously), not 366 individually drawn animated sprites. All 36 effects cells bound to semantic effect cues. Pause, speed and reduced-motion support. Mobile rendering/performance must still be assessed.

## QA contract
- [x] TypeScript and Vite production build.
- [x] Entire test suite: 169/169 across 14 files. 26 more than v0.2. Actual seeded shifts, conditional effects, exact replay, checkpoint idempotency, employee assignment, missions, archive, supplies, legacy migration and UI/presentation tests.
- [x] Art inventory and animation count verified from source. Motion tests check named bindings, actual event cues, identity, speed, pause and reduced motion. Does not prove every track visually played.
- [x] Exact Pages candidate artifact published and workflow verified; source/tree/artifact recorded in ledger.
- [x] Desktop browser smoke: legacy profile, kit crafting and consumption, new shift, doctrine, combat, checkpoint/milestone banking, exact resume and staff hire/assignment. Detailed receipt and limitations in [work log](../worklogs/codex/20261220-v03-live-001.md).
- [ ] Tommy assesses multi-run depth and whether v0.3 is earned.
- [ ] Balance, pacing, physical Android/iOS device and narrower-viewport QA, long-run progression and performance. No production approval.

Implementation ownership: Codex coordinated independent workstreams for shift engine, company engine and combat motion; integrated original art and mobile surfaces. Claude reviews PR #5 and the contracts upon reset; Tommy owns acceptance. Continue ledger+worklog on every commit. Deferred: independently simulated passive dungeon boards, full rotating merchant and equipment purchasing, prestige/reincarnation, native app and commercial launch.

Known polish backlog: distinguish doctrine and encounter gold in incident receipt (aggregate correctly reflects ledger); refine representative kit icons and room scene backgrounds with occupants.

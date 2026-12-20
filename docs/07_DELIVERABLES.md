# Deliverables and implementation bursts

The project is AI-agent based; progress can happen fast in bursts but tool usage is finite. Prioritize working slices, low-cost deterministic tools, independent tests and Tommy feedback. No dates or release promises. Earlier rough 19–41 week human-style estimate superseded for planning by burst-based readiness; not a delivery guarantee. P00 first, then validate before D00–D07. Do not duplicate work done in P00; carry evidence forward.

## Immediate bursts

| Burst | Objective | Lead / parallelizable |
|---|---|---|
| 00 | Repo and minimal build, pure engine contracts | Claude; Codex review contract |
| 01 | Rooms/automatic combat and simple mobile UI | Claude; Codex isolated fixtures |
| 02 | Procedural names & classes, trait outcomes | Claude; Codex test combinations |
| 03 | 15-incident run, event/upgrade/build choices, result | Claude; Codex replay/invariant tests |
| 04 | Exact resume + prototype feedback | Claude fix; Codex independent browser QA; Tommy play |
| 04a | Native Android minimal packaging/lifecycle spike | Claude; Tommy actual device; Codex review |
| 05 | Approved HQ/business progression after D03 | Claude + allocated tasks |
| 06 | Lord track content | Claude, Codex balance |
| 07 | Branch automation | Claude, Codex economy QA |
| 08 | Cohesive presentation | Claude integration, Tommy style approval |
| 09 | Native alpha/beta and release preparation | Claude + Tommy, Codex independent check |

The first burst can combine tasks if one owner and acceptance evidence remain clear. P00-IDs/status in PROJECT_LEDGER. At end of each burst retain playable build, save fixture, docs and logs; no agent marks next gate done merely because code compiled.

## D00 — Foundation
Minimum architecture selected and configured, source control, versioned content, immutable IDs, deterministic RNG, save format, tests/logging, actual browser build and native spike. Lay seam for future progression/economy/effect queue, **do not implement future generic systems prematurely**. Definition of done: install simple Android test app when device available; generate seeded hero, save, close/reopen and recover exact identity; browser preview works. No elaborate graphics. P00 can occur before native spike for speed.

## D01 — First Dungeon (expanded combat/construction)
Candidate budget 1 lord, 6 monster species, 6 hero classes, 6 personalities, 4 motivations (144 base combinations), 6 encounter rooms, 3 supports, 6 traps, 12 equipment items, 5 status effects, region and boss. Not required to hit quota if fewer are polished. Procedure: verify P00 fun; expand meaningful skills/traits/traps/equipment, order, support and recovery. Real tests prove changing room order/monster assignment/traps changes outcomes. Full class/motivation logic staged. Definition: player understands why hero survived, sees interaction not merely bigger stats. Mobile controls verified.

## D02 — First Quarter
Standard candidate 40 incidents/4 shifts, 25 event definitions, 30 temporary upgrades, 6 directives, 2 merchant types, 3 elite types, 1 champion. Include guaranteed construction, weighted/conditional choices, shift reviews/forecast, permits only if useful, merchant, run save/resume and settlement. Definition: different seeds/layouts yield meaningful choices, typical play ~15m, safe loss/retire/replay. Reload cannot reroll or repeat reward. Reduce count/increase pacing if 40 is too much.

## D03 — Monster Resources
Permanent hybrid roster and lord/monster XP, limited starting employees; temporary recruits and permanent offers; equipment inventory and enhancement, base compendium, regional difficulty tiers. Definition: persistent levels/equipment make previous content easier; attach to favorite monsters; distinct temporary builds still matter; no item/XP duplication. Reincarnation/evolution trees/QA dungeons defer. Run gold vs treasury clearly distinct.

## D04 — Open for Business
HQ, three businesses, three managers, time-based generation, ×1/10/100/max purchases, offline time calculation, basic corporate upgrades, and basic Marketplace using D03 inventory foundation (sell eligible loot and buy goods; lock/equip protections, atomic transactions). Home shows Play/Resume, offline collection when available and direct Marketplace navigation. [Approved papercraft visual guide](09_VISUAL_AND_NAVIGATION.md) is the direction, not a P00 production asset requirement. Definition: active runs reward investments; authorized passive progress and atomic offline settlement; income never substitutes completely for active play, no NaN/overflow. Don't animate idle threads while closed.

## D05 — Corporate Expansion
Candidate budget three lords (Goblin King, Lich, Dragon), 3 regions, 15 monsters, 10 classes, 10 personalities, 8 motivations, 15 encounter rooms/8 supports, 40 items, 60 events, 75 upgrades. These are totals, not additive or hard requirements. Independent branch mastery/automated tracks and simple policies. Definition: automate first lord while actively developing another; all three genuinely distinct; no permanent resource duplication; branch production summarized; test rate balance. Interconnected resource graph deferred.

## D06 — Mobile Alpha
Mobile-first navigation, gradual tutorial and original style, lightweight combat feedback/animation/audio, reduced motion/contrast/text, physical device profiling and interruption tests, migration/recovery, offline testing, human and automated balancing. Definition: new player installs/learns independently, completes first run, usable on verified supported devices, no misleading claims about untested platform. Recruit consenting external testers. Native Android first, iOS candidate after packaging validation.

## D07 — Release Candidate
Feature freeze; crash/recovery, device compatibility, performance, UI, store current requirements, signing/privacy/legal/asset licensing, working title clearance, release and version verification, feedback and rollback plan. Tommy approves distribution. V1 should favor fewer stable features over protracted feature expansion; explicitly mark unvalidated issues.

## V1 scope
Automated combat with >=3 speeds, procedural classes/personality/naming, randomized construction/events, linear and support rooms, room order, hybrid progression, experience/equipment upgrades, multiple lords, incremental businesses/managers/offline income/branch automation, saves, mobile UI. Expansion: branching wings, complicated reputation/reviews, rival persistence, evolution, reincarnation, QA adventures, programmable traps, advanced policies, connected production chains, prestige, endless/daily/challenge modes, new lords and Waste of Time. See backlog for full concepts.

## Scope budget and approvals

Score proposed feature qualitatively on implementation, UI, content, QA interactions, learning. Procedural names cheap/high variety; classes and personalities medium; auto combat and equipment require high QA; branching/recurring heroes moderate; evolution high content; programmable traps / interlinked economy / QA adventures high complexity; prestige high balance cost. Avoid giant content or art expansions before mechanics. Use agents on independent ownership with defined APIs; lower cost models/scripts for boilerplate/content/calculations; high reasoning for design/contracts/review. Human playtest remains bottleneck. New requests classified in ledger then assigned to a gate, not silently added.

## Preview and marketing checkpoint
Optional limited private web test after P00 receipts; if Tommy approves a public teaser, freeze demo scope, clarify not full game, quality-check real URL/phone, provide feedback path, safe saves and version, evaluate voluntary replay/interest and confusion. Do not publish automatically with merge. For commercial launch later, validate audience, competitor/title/license, price, app store requirements, privacy and telemetry. No guarantee of virality or effortless native release. Preliminary marketing hypothesis only.

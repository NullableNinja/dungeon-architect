# Reference game case studies — Dungeon Architect
**Research date:** 2026-12-20 (America/Chicago) · **Owner:** ChatGPT/Codex research coordinator · **Status:** Research complete; recommendations proposed for Tommy's decision, not approved mechanics or committed implementation scope.

Tommy identified Monopoly GO, Rogue Legend, Capybara Go, Disgaea 1, the original Blood Brothers, DragonSoul, Soda Dungeon 2, and Conker's Bad Fur Day as reference games. Eight independent agents researched these titles. Sources are developer/store descriptions, historical reviews, interviews and player guides. This is desk research, not hands-on comparative testing or proprietary analytics. Reported commercial figures are attributed estimates or publisher statements, not evidence of which features cause retention. Our goal is a rewarding, original game, not a reproduction of another title or the use of coercive reward pressure.

## Executive synthesis

We already have v0.2's 24-space board, dice options, company income, managers, rank and contract progression, auto-roll, loot and research. The next leap should be **interconnection**, rather than another collection of disconnected stat multipliers.

| Reference | Verified design pattern | Our original application |
|---|---|---|
| Monopoly GO | Board-driven rewards overlap property progress, collections and events | Tactile rolls, nested objectives, visibly evolving branches, relic museum |
| Rogue Legend | Dice encounters, auto-fights, choice of upgrades after battle, persistent hero development | Short shifts with operational decisions that change the current build |
| Capybara Go | Randomized encounters, automatic combat, temporary skills and permanent companions/gear | Dungeon Doctrine drafts and conditional room, relic and employee synergies |
| Disgaea 1 | Interacting character/class/item/shop development, repeatable item-specific battles | Room specialization, staff mastery, field-testing equipment, optional later restructuring |
| Blood Brothers (2012) | Collectible familiars, formations, evolution, automated board encounters | Monster HR, employee promotions and recruitment contracts |
| DragonSoul (2015) | Named role-based heroes, team composition, gear progression, multiple purposes for a roster | Distinct monster employees, role-based staffing, targeted loot and specialist contracts |
| Soda Dungeon 2 | Repeatable automatic dungeon runs, programmable behavior, town upgrades, permanent development | Standing Orders, meaningful HQ unlocks, managed branch policies |
| Conker's Bad Fur Day | Juxtaposition of cute presentation and mature, absurd situational comedy | Paper monster corporation with distinct character voices and player-driven punchlines |

## 1. Monopoly GO — board and layered objectives

Sensor Tower estimated lifetime in-app purchases exceeded $6 billion in 2025. Established IP, distribution and marketing matter; no causal claim about individual mechanics follows. The board provides quick action, movement, landing and reward feedback, while construction and collectible sets create longer-term goals. Live events feed regular activity rather than requiring an entirely separate core loop.

**Takeaways:** Make each roll visibly meaningful; communicate what it just accomplished and what it advanced. Show tangible expansion rather than only level numbers. Introduce a permanent illustrated relic museum with deterministic set rewards and duplicate salvage/crafting. Optional shift objectives should progress naturally through normal play; archive scenario challenges instead of expiring earned progress. Social sharing of challenge seeds may come later, not as a requirement or PvP dependency.

**Sources:** [Sensor Tower milestone (estimated IAP revenue)](https://sensortower.com/blog/monopoly-go-app-revenue-milestone); [ESRB parent guide](https://www.esrb.org/blog/a-parents-guide-to-monopoly-go/); [AppMagic live-operations study](https://appmagic.rocks/research/live-ops-monopoly-go?lang=ko); [LA Times reporting](https://www.latimes.com/entertainment-arts/business/story/2026-06-25/how-culver-city-based-scopely-built-monopoly-go-into-mobile-games-juggernaut).

## 2. Rogue Legend — frequent consequential decisions

The PocketHaven game combines rolled movement, varied encounters and auto-combat, with three post-battle upgrade options and permanent hero, gear, talent, pet and mount progression. The official Google Play listing shows 1M+ installs at research time. Review complaints about clarity, repetitive gameplay or progression friction are anecdotal, not representative or proof of unfair RNG.

**Takeaways:** The roll is a delivery system for decisions. Build variety is more important than number of tiles. Offer periodic Field Reports with an operational decision: specialize a room, change staff policy or accept a risky bargain. Three illustrative approaches: Tollhouse (profit from affluent intruders), Attrition Lab (trap and status interactions), Monster Union (guards benefit from support and placement). Show why choices affect the next battle and which unlock follows the next contract. Keep failure informative and preserve earned progress.

**Sources:** [Google Play official listing](https://play.google.com/store/apps/details?hl=en_US&id=com.pockethaven.roguelegend); [iOS listing and version history](https://apps.apple.com/us/app/rogue-legend-roguelike-rpg/id6754965520).

## 3. Capybara Go — simple input, deep builds

The Habby game's listings and published guides describe randomized encounters, automated turn combat, skill picks, gear and companion roles, persistent progression and alternate challenges. Android listing showed 10M+ downloads at retrieval; PocketGamer.biz reported AppMagic's estimate of $100M gross spending less than three months after global rollout. Neither demonstrates which mechanics cause retention. Older community guides may differ from the current version.

**Takeaways:** Proposed **Dungeon Doctrines** are temporary, tagged modifiers selected from a small seeded draft every few incidents (approximately three, to tune). The best choice varies according to room, monster, relic, manager and adventurer tags. Examples: Haunted Infrastructure reinforces adjacent supernatural rooms; Employee of the Month rewards surviving staff; Aggressive Accounting converts profitable defenses into resources; OSHA Violations strengthens traps at repair cost. Telegraph elites and champions, show synergy activation and a readable combat receipt. Offer permanent unlocks that enable new strategies, not just larger values.

**Sources:** [Google Play](https://play.google.com/store/apps/details?id=com.habby.capybara); [MiniReview](https://minireview.io/adventure/capybara-go); [Community skill reference](https://capybara-go.game-vault.net/wiki/Skills); [Beginners guide](https://theriagames.com/capybara-go/guides/beginners); [PocketGamer.biz / AppMagic estimate](https://www.pocketgamer.biz/habbys-capybara-go-surpasses-100m-in-gross-player-spending/).

## 4. Disgaea: Hour of Darkness (original, 2003) — nested progression

Contemporary PS2 reviews and later official release materials describe character/class development, weapon proficiency, team attacks and board effects, randomized item-specific dungeons, item enhancement, shops and class changes retaining some power, optional bosses and a 9,999 level cap. The mobile remake, **not the original**, adds automated battles and speeds up to 8×. Long-term depth comes from choosing which project to develop and seeing those systems feed one another.

**Takeaways:** Room and employee mastery should progress by actual use; at thresholds choose contrasting specializations (e.g. barricade retaliation vs revenue). Adjacency bonuses should be readable. Later, Field Testing selects a relic for an optional short mini-contract nested inside an existing shift, banking calibration per encounter and unlocking a mutually exclusive affix at a milestone. Mentorship could give a trainee one of a veteran department's specialties. An optional charter reset may retain selected relics, records and blueprints, but only after testing post-rank-6 progression and previewing all changes. Never make compulsive hour-long farming a requirement.

**Sources:** [RPGFan 2003 PS2 review](https://www.rpgfan.com/review/disgaea-hour-of-darkness/); [RPGamer review](https://rpgamer.com/review/disgaea-hour-of-darkness-review/); [RPG Site review](https://www.rpgsite.net/review/2742-disgaea-hour-of-darkness-review); [Disgaea PC official feature description](https://store.steampowered.com/app/405900/); [Disgaea 1 Complete mobile listing](https://play.google.com/store/apps/details/?hl=en_US&id=jp.nippon1.disgaearefine).

## 5. Blood Brothers (DeNA, original 2012) — collecting and developing a roster

Historical accounts describe branching board exploration, automated encounters, recruitment of familiars, warlord/team selection, formations, experience, combining and evolving duplicates, and raids or PvP. DeNA reported 35M+ original-game downloads in its 2015 sequel announcement. Contemporary reviews disagreed about the extent of tactical agency: a useful warning that having formation mechanics isn't enough unless they change results.

**Takeaways:** Monster HR should offer a small original identifiable roster, specialized assignments and promotions that unlock behavior, abilities and art. A Goblin Clerk might become a Senior Clerk and then Regional Nuisance; these are draft ideas, not canon. An Exit Interview can let a defeated adventurer become a prospective employee through a visible contract objective rather than paid chance. Surplus contracts earn predictable training credits; no irreversible bad-fusion trap. Show the promotion preview, earned mastery, and how inactive staff contribute through branch work. Test alternate compositions in seeded battles.

**Sources:** [DeNA 2012 announcement](https://dena.com/intl/news/1323/); [DeNA 2015 announcement documenting original game's reach](https://dena.com/intl/news/2160/); [Pocket Gamer launch report](https://www.pocketgamer.com/blood-brothers/become-a-vampire-and-an-army-of-rampaging-apes-in-blood-brothers/); [Pocket Gamer review](https://www.pocketgamer.com/blood-brothers/review/); [148Apps review](https://www.148apps.com/inc/blood-brothers-review/); [Gamezebo historical guide](https://www.gamezebo.com/walkthroughs/blood-brothers-walkthrough/) (search extract available, direct access uncertain).

## 6. DragonSoul (PerBlue/GREE, 2015) — characters with a purpose

Archived feature and roster pages describe five-hero teams, roles, chapter fights, gear/enchantment/runes and different challenge types. A contemporary guide describes auto basic attacks with manually timed special powers, repeatable stages, item-to-mission findability and crafted gear promotions. PerBlue reported nearly 10 million players within a year; marketing was significant. The lead designer's retrospective describes a deliberate contrast between impressive fantasy artwork and eccentric characters and equipment. This historical game is not a template for live-only dependency.

**Takeaways:** Start with 4–6 persistent employee archetypes across guard, damage, medic and disruption roles, with a few crew slots and distinct mechanical/visual skills. For example, a warden protects a fragile Goo Archivist while a trap status primes an ambush. Unlike DragonSoul, keep all combat actions automated: trigger abilities based on deterministic conditions and tell players why they activated. Item Find It links show eligible contracts or branches; deterministic salvage/crafting and explicit recruitment milestones reduce aimless grind. Promote employees with new roles and appearances, not only stats. Specialty contracts should reward different teams.

**Sources:** [PerBlue original developer history](https://perblue.com/our-games/); [Archived features](https://dragonsoulgame.com/features); [Archived heroes](https://dragonsoulgame.com/heroes); [2015 guide](https://www.touchtapplay.com/dragonsoul-cheats-tips-strategy-guide-to-beat-all-stages-get-all-heroes/); [Lead designer Steven Johnson](https://www.sven.gg/dragonsoul); [2016 developer recap](https://capitalentrepreneurs.com/2016-recap-perblue/).

## 7. Soda Dungeon 2 — automation as a strategic reward

Official descriptions confirm automated dungeon runs, equipment and town development, custom character behavior, alternate dimensions and offline Battle Credits. Player guides explain ordered condition/action scripts, class assignments, different campaign/loot teams, relics and class mastery. Avoid copying the setting, scripts, formulas or assets.

**Takeaways:** Standing Orders develop automation into a chosen strategy. Start with accessible presets (Protective, Frugal, Aggressive, Salvage); after players understand roles, optional advanced rules can select up to three approved condition/action pairs. Examples: core health below threshold → reserve repair resource; greedy intruder → prioritize toll; shielded enemy → prioritize shield-breaking. Use typed data, not arbitrary code. Report why an order executed; use deterministic replay and tests. Give branches a meaningful HQ upgrade path and differentiated assignments. Managed income is currently an economic calculation, not a simulated dungeon; later active automation should respect unresolved choices, while offline payouts remain conservative and capped. Optional corporate charter prestige is a later decision.

**Sources:** [Official Soda Dungeon site](https://sodadungeon.com/); [Steam official listing](https://store.steampowered.com/app/946050/Soda_Dungeon_2/); [Community scripting guide](https://thesovietgaming.com/guides/scripts-guide/); [Team composition guide](https://gameslikefinder.com/article/soda-dungeon-2-best-team/); [Relic progression guide](https://gameslikefinder.com/article/soda-dungeon-best-relic-guide/).

## 8. Conker's Bad Fur Day (Rare, original N64 2001) — gameplay is the joke

The original contrasted colorful presentation and mature humor, used genre shifts and parody, and sometimes integrated comedy directly into gameplay. Programmer Chris Marlow discusses that creative direction. Director Chris Seavor acknowledged that acclaim did not translate into strong sales; reviews criticized some compulsory cutscenes and repetitive gross-out material. Mature 17+ is the original ESRB rating, not a recommended or guaranteed Dungeon Architect rating.

**Takeaways:** Foundation: warm tactile paper art, formidable fantasy characters and mundane corporate absurdity. Play the situation straight while characters have inconsistent motives and competing incentives. Give every major manager a distinct vocabulary, motive, delivery and reaction to loss/profit. Class and personality combinations affect both comedy and outcomes. Use a quick setup → decision → visible consequence, with readable costs and no compulsory long cutscenes. Rotate callbacks and escalation; avoid borrowed characters, catchphrases, levels, brand-driven parodies, slurs and graphic content. Example draft events:
- **Unscheduled Inspection:** a spike pit lacks a guardrail. Pay for safety and weaken traps this shift; or relabel it an executive lift and risk an audit penalty.
- **Union Negotiations:** skeleton staff request overtime compensation because they lack both benefits and organs. Pay for a defensive bonus or send staff home, trading coverage for a repair opportunity.
- **Accounts Payable Mimic:** negotiate wages payable in stale coins or make an expensive but useful hire.
- **Expense Report of Doom:** a skeletal payroll specialist's attack stamps a target PAID (original concept, not finalized).
- **The haunting claim:** a ghost tries to expense a body it no longer possesses.

Tommy described borderline adult absurdity. Provisional proposal: witty adult-oriented office satire, innuendo, occasional mild language, stylized violence, not explicit sex/gore. Seek owner decision on rating/voice before canon or production; ratings are assigned from actual content, not a promised label.

**Sources:** [Xbox retrospective](https://news.xbox.com/en-us/2015/06/16/xbox-rare-celebrates-its-30th-anniversary-with-a-massive-30-game-collection/); [Chris Marlow interview](https://www.splicetoday.com/digital/conker-s-bad-fur-day-programmer-discusses-cult-classic); [Chris Seavor interview](https://www.nintendolife.com/news/2012/11/ex_rare_staffer_explains_how_he_created_a_profanity_packed_n64_cult_classic); [LA Times contemporary review](https://www.latimes.com/archives/la-xpm-2001-mar-29-tt-43926-story.html); [ESRB original rating](https://www.esrb.org/ratings/5327/conkers-bad-fur-day/); [ESRB rating guide](https://www.esrb.org/ratings-guide/); [Apple ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions).

## Prioritized roadmap for discussion, not an assigned sprint

**First validate v0.2:** Tommy plays multiple shifts on mobile and desktop; inspect time to first hire, rank 2/3, choice comprehension, long-run economy/caps, difficulty, sprite readability, downtime and save/resume. Review source PR #5. Record actual outcomes before selecting the next release.

| Priority | Proposed experiment | Acceptance or falsification criteria |
|---|---|---|
| P0-A | Temporary Doctrines / meaningful build choices | Three viable approaches; at least two different builds solve a common seeded challenge; each draft has obvious effects; auto-roll stops at choices; deterministic versioned replay. |
| P0-B | Monster HR / named roles, staffing and adjacency | 4–6 starters; distinct behaviors, limited crew slots; room combinations change outcomes; receipts explain interactions; use progression without new mandatory currencies. |
| P0-C | Next goals and presentation | Show a reachable unlock, per-shift objective and tangible feedback on rewards; first meaningful choice by ~90s, target 12–15 min shift at normal pace; no accidental duplication. |
| P0-D | Comedy event templates | Draft 12 reusable conditional incidents with tagged outcomes, distinct reactions and costs; owner approves voice before shipping; repeated scenes skippable. |
| P1-A | Standing Orders | Unlock presets after initial learning; later add validated condition/action options; pause for critical decisions and never silently lose progress/cargo. |
| P1-B | Collection and equipment mastery | Permanent archive, item findability, set milestones, duplicate salvage/crafting, optional field-testing; no useless duplicates and no paid random rewards. |
| P1-C | Branch specialization and visible HQ evolution | Distinct branch purposes and lord skills; prove branch economics and actual simulation separately; automate cleared activities only; show forecast/claim cap. |
| P2 | Optional charter prestige, rival audits, challenge seeds, later cooperation | Meaningful playstyle unlocks, clear reset preview, no enforced reset, no expiring progress required to participate. |

**Suggested v0.3 vertical slice:** P0-A + the smallest necessary P0-B + P0-C, with a few P0-D events. Do not attempt all rows together; owner chooses slice and agents claim nonoverlapping work. Design the contract and data schema before handing off engine, presentation and narrative. No new mandatory premium currencies, paid randomized loot, energy limits, scarcity countdowns, mandatory streaks or penalty for taking a break.

**Core engagement hypothesis:** every shift should let players (1) enjoy immediate readable action, (2) make a strategic decision that matters, (3) build toward a known persistent goal, and (4) have a funny story or memorable character to return to. Measure via observed play and feedback, not maximizing session duration. Ask by shift 3: Can the player explain a synergy, name the next goal, and choose a different valid strategy? What felt arbitrary, repetitive or confusing? How many decisions were actually consequential? Retain reproducible seeds and receipts. Release only by Tommy's approval.

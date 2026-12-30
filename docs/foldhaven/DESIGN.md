# Dungeon Architect — Living Game Design

**Revision:** 0.27 · 2026-12-29<br>
**Status:** Active creative redevelopment; not a production implementation specification
**Working title:** Dungeon Architect (rename under consideration; no replacement selected)<br>
**Product owner and final design authority:** Tommy<br>
**Design collaborators:** Tommy, ChatGPT, Claude and Codex<br>
**Audience:** Game design, engineering, art, narrative, balancing and QA contributors

> This document establishes our current creative direction and records the decisions, proposals and unresolved questions that will shape Dungeon Architect. It is intentionally editable. Agreement on a direction is not approval of a particular formula, content quantity, feature schedule or implementation.

**Repository design snapshot.** Future direction for discussion alongside the current shipped game. [Start here](README.md) for the integration boundary and [story treatment](STORY.md) for the proposed resolution of DA-018. See [Dungeon Enterprise](ENTERPRISE.md) for the proposed competition and acquisition rules. DA-051 through DA-054 cover Enterprise. [DA-055](#player-choice-in-town) covers navigation and player choice. [DA-056](#how-the-story-guides-play) explains how the story guides that choice.

## 1. Vision

**Read first.** [Gameplay and economy for Claude](claude/GAMEPLAY_AND_ECONOMY.md) walks through the four modes, shared progression, optional transfers and sample balances. All world, company, character and region names in draft material are placeholders. Use roles for gameplay decisions and keep technical identifiers separate from display names. The project title remains open.

**Approved scope · 29 December 2026.** Start with the [eight priorities and four playable loops](claude/GAMEPLAY_AND_ECONOMY.md#four-mode-scope-review). DA-061 through DA-067 govern the redesign wherever older explorations suggest extra features. The [expansion register](EXPANSIONS.md) preserves deferred ideas. Exact prices, prototype counts, story specifics and release dates remain open.

Dungeon Architect is an original, mobile-first, paper-craft fantasy game in which the player develops **both sides of the conflict between heroes and monsters**. The player builds profitable dungeon operations, defends against adventurers, develops heroes, embarks on roguelite expeditions and manages an adventurer's guild.

The two sides should reinforce one another, creating an ecosystem of progression rather than four isolated games. Each primary mode must be entertaining on its own. The player's preferred mode should remain a viable way to spend their time, with benefits for exploring the other modes but without compulsory daily chores.

The world should be colorful, tactile, imaginative, expressive and unmistakably handcrafted. Corporate satire remains available as a source of humor; it should not require every location, character or interface to resemble an office.

**Product promise:** Build both sides of a ridiculous fantasy world, discover unexpected combinations, collect memorable characters and equipment, and grow a remarkably successful operation at your own pace.

### Inspirations, not templates

- **Monopoly GO:** Spatial boards, anticipation, unusual spaces, rotating events and satisfying reward presentation.
- **Rogue Legend and Capybara Go:** Accessible randomized progression, run-specific builds, automated encounters and compelling long-term equipment progression.
- **AdVenture Capitalist:** Genuine incremental business growth, exponential numbers, automation, milestones, reinvestment and prestige.
- **Soda Dungeon / Soda Dungeon 2:** Adventurer recruitment, party formation, equipment, automated dungeon battles and progression through stronger parties.
- **Paper-crafted fantasy and absurd comedy:** Distinctive physical-looking materials, expressive characters, visual humor and imaginative settings.

These references inform design principles. Create original game rules, interface layouts, art, characters, content, terminology and progression curves; do not recreate proprietary games or their assets.

## 2. Decision language and governance

Use these statuses throughout the design process:

| Status | Meaning |
|---|---|
| **AGREED** | Tommy has approved the underlying direction. Details and balance may remain open. |
| **PROPOSED** | A candidate design that must be reviewed before becoming a commitment. |
| **OPEN** | A question requiring further design work or a decision. |
| **DEFERRED** | Do not make implementation commitments or design other systems around this idea yet. |
| **HARD LINE** | Non-negotiable product constraint unless Tommy explicitly revisits it. |

All numerical examples, sample items, names, formulas, probabilities, rarity colors, durations other than the agreed initial expedition target, and release scopes are provisional unless specifically ratified.

Do not silently promote a proposal to an agreed decision. Record changes in the revision log and decision register. Update affected sections and dependencies when a decision changes. When code or documentation conflicts with this living document, identify the conflict and ask for a resolution; do not assume the current implementation overrides the new direction or that this draft authorizes rewriting the application.

### 2.1 Decision register

| ID | Status | Direction |
|---|---|---|
| DA-001 | AGREED | Four substantial primary gameplay modes spanning monster and hero sides. |
| DA-002 | AGREED | Monster active mode uses varied board shapes, dice movement, randomized events, dungeon defense and roguelite choices. |
| DA-003 | AGREED | Monster passive mode is a complete original incremental business game, not a simple income timer. |
| DA-004 | AGREED | Hero active mode uses a visually prominent traveling adventurer, randomized encounters, automated combat and run-specific ability builds. |
| DA-005 | AGREED | Begin hero expeditions with a 30-day/30-roll standard; 60-day and other formats are possibilities, not initial commitments. |
| DA-006 | AGREED | Hero income mode is an adventurer's guild with party formation, equipment, automated battles and mission progression. |
| DA-007 | AGREED | Both sides provide meaningful benefits to the other without requiring constant alternation. |
| DA-008 | AGREED | Shared blacksmith, partly universal and primarily faction-specific gear; leveling and duplicate merging to increase rank. |
| DA-009 | OPEN | Beyond Mythic rarity should lean into absurd comedy rather than default fantasy escalation; **Absurd** is the leading proposed name. Ascendant is not selected. |
| DA-010 | AGREED | Both procedurally generated recruits and a substantial roster of authored, named characters and monsters. |
| DA-011 | AGREED | Gold cannot be the only meaningful resource; include Gems and Souls and consider Bones as a monster crafting material. |
| DA-012 | HARD LINE | No pay-to-win, mandatory repetitive daily chores or overwhelming task burden. Optional competition is welcome. |
| DA-013 | AGREED | Keep business Revenue separate from adventure Gold. Currency conversion programs are deferred under DA-063. |
| DA-014 | HARD LINE | Prefer four deep, enjoyable modes over numerous shallow menus and timers. |
| DA-015 | HARD LINE | Build data-driven, extensible content systems. ChatGPT will assist with content architecture, resource catalogs, schema/validation design and scalable production planning; implementation ownership is coordinated with the development team. |
| DA-016 | DEFERRED | Sending player-owned heroes into player-owned dungeons, live PvP and UGC dungeon raids. No economic or combat system should rely on these features. |
| DA-017 | AGREED | Paper-craft remains fundamental; broaden the visual world beyond dull corporate office imagery. |
| DA-018 | DEFERRED | Detailed story, lore, character arcs and in-world explanation of the dual-sided premise will be explored separately. The broad viewpoint concept may be explored now (DA-023) without fixing canon. |
| DA-019 | AGREED | Special board spaces and events within the four modes can grant rewards. DA-057 defers separate minigames. |
| DA-020 | AGREED | One interconnected fantasy world and shared world map; regions can introduce coherent content across all four modes and shared systems. Exact unlock conditions remain open. |
| DA-021 | AGREED | Use a board roguelite for Defense. Permanent construction, room editing and trap networks move to the [expansion register](EXPANSIONS.md#dungeon-defense). Preserve existing code. Temporary effects can be tested within a shift. |
| DA-022 | OPEN | Consider renaming Dungeon Architect to reflect the broader dual-faction world and four gameplay modes. No final title, branding, or repository rename is approved. |
| DA-023 | AGREED | A third-party observer/narrator follows two primary playable protagonists, one hero and one monster, with the story alternating perspectives across a shared world, including retelling shared events from both sides. Exact narrator, character identities, narrative cadence and story/gameplay details remain open. |
| DA-024 | AGREED | The commander travels the board with selected companions and temporary reinforcements. Monster mutations, evolving boards and escalating lap invasions shape the run. Party size needs testing. DA-039 governs health persistence. |
| DA-025 | AGREED | Hybrid protagonists: two authored leads with distinctive established identities and personalities, combined with player customization of their presentation, equipment and combat builds. Exact appearance options, identity naming, and mechanical customization remain open. This approval is about the protagonists, not dungeon construction. |
| DA-026 | AGREED | Named characters form a recurring ensemble of companions, rivals, operational specialists, regional characters and shared-world figures. They have optional personal stories and meaningful roster roles where appropriate. Exact cast structure and acquisition rules await design approval. |
| DA-027 | AGREED | Hero job system. Specific unlocks and mastery rewards remain open. |
| DA-028 | AGREED | Permanent Attack, Defense and HP training with milestone boosts, longer ranks and increasing stage difficulty. |
| DA-029 | AGREED | Each faction shares its own training baseline across current and future recruits. Characters retain individual levels, mastery, equipment and signature abilities. |
| DA-030 | AGREED | Monster evolution serves the same progression role as hero jobs. Species have branching forms, including secret evolutions. |
| DA-031 | AGREED | Switch unlocked jobs or forms freely outside runs. Mastery unlocks limited inheritance. Named characters can have exclusive paths. |
| DA-032 | AGREED | The illustrated Grand Compendium tracks discoveries and offers hints. |
| DA-033 | AGREED | Heroes and monsters can optionally spend Souls to reincarnate for better individual growth. |
| DA-034 | HARD LINE | Plan for mobile screens, sprite production and scripting effort before expanding content. |
| DA-035 | AGREED | Automatic combat and ultimates by default. Allow manual ultimate timing. Pause for player-selected roguelite choices. |
| DA-036 | AGREED | Elemental affinities and LCK as a seventh primary attribute. Exact effects and values are proposals. |
| DA-037 | AGREED | Keep all 15 conditions with playful paper names. Final names await review. |
| DA-038 | OPEN | Front and back rows remain undecided. Test without formations first. |
| DA-039 | AGREED | Surviving heroes and monsters retain current HP and ultimate energy between encounters within a run, including across save and resume. |
| DA-040 | AGREED | Equipment has no durability, wear, breakage or repair costs. |
| DA-041 | AGREED | Temporary knockouts, commander last stand, free active-run rescue and Guild return on wipe. Keep earned rewards. See 14.7. |
| DA-042 | AGREED | The Guild offers repeatable regional dungeons and one central endless dungeon. |
| DA-043 | PROPOSED | Test ten-floor checkpoints, target farming and automated retreat. See 7.4. |
| DA-044 | AGREED | Four adventurers per Guild party for mobile readability. |
| DA-045 | AGREED | Full per-character combat automation with ordered conditions and actions. |
| DA-046 | AGREED | Guild dispatch captures a departure snapshot. Assigned heroes remain available for active Hero Expeditions. |
| DA-047 | PROPOSED | Tommy favors Hand-cut Puppet for characters. Validate across more silhouettes before final approval. |
| DA-048 | AGREED | Use Stitched Squares (concept 01) as the preferred board tile design. |
| DA-049 | AGREED | No visible equipped weapons on puppets. Retain gear and statistics. See 13.8. |
| DA-050 | AGREED | Dark corporate fantasy with a sincere emotional core. The friendly tutorial guide is the final villain. Tell shared events monster first, then hero. Exact pacing, names and resolution remain proposed. |
| DA-051 | AGREED | Hybrid Dungeon Enterprise. Each business can earn independently. Supply chains, specialized staff, synergies and automation reward deeper management. |
| DA-052 | AGREED | Corporate headquarters and regional subsidiaries. One parent company expands into distinctive local operations. Avoid repeating routine management at every branch. |
| DA-053 | AGREED DIRECTION | NPC corporations compete for local market share. Some rivals have hidden ties to the same corporate network. Explore acquiring competitors. Market rules, ownership transfers, prices, exact story clues and rival identities remain proposals. |
| DA-054 | AGREED | When acquiring a competitor, the player chooses absorption for immediate economic benefits or a branded subsidiary for longer-term strategic benefits. The exact benefits, timing and ability to reorganize later remain open. |
| DA-055 | AGREED | Navigate through the world. Players choose what to grind, stay in one mode or switch and resume. No universal GO button, recommended activity or forced rotation. See [Player choice in Town](#player-choice-in-town). |
| DA-056 | AGREED DIRECTION | [The story shapes where players invest time](#how-the-story-guides-play). They can follow a lead or spend a whole session upgrading for the pleasure of it. The story can wait. |
| DA-057 | DEFERRED | [Standalone minigames and individual progression](#expansion-ideas-only) are expansion ideas only. Keep the current game independent of them. |
| DA-058 | AGREED | [Different growth curves](#53-economic-isolation-and-conversion). Use incremental RPG numbers for combat (B) and extravagant exponential growth for Dungeon Enterprise (C). Specific values and how Revenue helps other modes remain open. |
| DA-059 | AGREED | Keep [investors and prestige](#investor-prestige) in the core game. The player can start the businesses over with investors who increase future profits. |
| DA-060 | AGREED | [Investor prestige](#investor-prestige) restarts the businesses only. Preserve progress in Dungeon Defense, Hero Expeditions and the Adventurer’s Guild. Exact business carryover remains open. |
| DA-061 | AGREED | [Defense](claude/GAMEPLAY_AND_ECONOMY.md#dungeon-defense) starts with one changing board. Simplify preparation, reinforcement choices, events, temporary traps and reward collection. Keep dice, mutations, escalating battles, Auto Roll and persistent evolution. |
| DA-062 | AGREED | [Expeditions](claude/GAMEPLAY_AND_ECONOMY.md#hero-expeditions) start with one traveler and 30 rolls. Keep scrolling art, automatic battles, complementary abilities, jobs and mastery. Other formats and road parties move to expansion. |
| DA-063 | AGREED | [Enterprise](claude/GAMEPLAY_AND_ECONOMY.md#dungeon-enterprise) starts with production, bulk upgrades, supervisors, offline income and investors. Add simplified regional subsidiaries, market share, specialists and acquisitions later in core. Automate supply links. Reserve manual logistics, research trees, policy systems, insurance, subsidies and exchange for expansion. |
| DA-064 | AGREED | [Guild](claude/GAMEPLAY_AND_ECONOMY.md#adventurers-guild) begins with one four-person party, presets and optional full tactics editing. Keep regional routes, endless descent and offline battles. Defer parallel parties, departments, extensive assignments and automated salvage. |
| DA-065 | AGREED | [Shared progression](claude/GAMEPLAY_AND_ECONOMY.md#what-to-share) uses the world, dual story, equipment, discoveries, Blacksmith and faction training. Keep reincarnation for later in core. Simplify recipes, avoid extra currencies and compulsory cross-mode tasks. |
| DA-066 | AGREED | Use the [eight priorities](#15-development-strategy--next-steps-not-release-commitments) in order. Keep the [expansion register](EXPANSIONS.md) separate. Product scope is approved. Implementation, tuning, migration and release still require their own review. |
| DA-067 | AGREED | [Hybrid movement](#hybrid-movement) for Dungeon Defense. Use dice for routine movement, a choice of visible landings at forks and occasional earned abilities to influence movement. Pause Auto Roll for the decision. |

## 3. The gameplay ecosystem

The game has two factions, each with an active mode and a longer-term progression/income mode.

| Side | Active play | Income and progression play |
|---|---|---|
| Monsters | Dungeon Defense | Dungeon Enterprise |
| Heroes | Hero Expeditions | Adventurer's Guild |

Working names are descriptive placeholders, not approved branding.

Shared infrastructure includes the Blacksmith, staff recruitment, equipment and inventory, progression unlocks, and selected resources. Use the illustrated Compendium to track discoveries. The marketplace remains open. Corporate research trees are deferred.

```mermaid
flowchart LR
    DD[Dungeon Defense] -->|Raid salvage and discoveries| DE[Dungeon Enterprise]
    DE -->|Optional discoveries| DD
    HE[Hero Expeditions] -->|Loot, recruits and discoveries| AG[Adventurer's Guild]
    AG -->|Party progression and mission rewards| HE
    DD -->|Biomes and discoveries| HE
    HE -->|Blueprints and monster discoveries| DD
    DE --> S[Shared systems]
    AG --> S
    S --> DD
    S --> HE
```

### 3.1 Four distinct player motivations

- **Dungeon Defense:** Roll the dice, react to uncertain events, withstand raids, and discover powerful monster/defense synergies through temporary roguelite builds. Permanent dungeon construction is not assumed.
- **Dungeon Enterprise:** Reinvest earnings, optimize production, automate businesses, reach exciting numerical milestones and accumulate enormous fictional wealth.
- **Hero Expeditions:** Adventure through an illustrated world, survive difficult encounters, experiment with powerful ability combinations and seek treasure.
- **Adventurer's Guild:** Discover recruits, assemble parties, equip them, set them loose on automated missions and build increasingly capable teams.

The modes should share a world and meaningful progression, not identical interfaces, mechanics or reward loops. A player may focus on a single mode for an evening, take a break, or switch modes naturally.

### 3.2 One interconnected world

**AGREED — strong product pillar.** All four modes inhabit the same navigable fantasy world. Regions on a shared world map should feel like places with their own visual identity, encounters, resources, inhabitants and opportunities rather than four separate lists of stages.

An illustrative regional content package (working name: The Fungal Wilds):

| System | Regional content candidate |
|---|---|
| Dungeon Defense | Fungal Caverns board, fungal defenders, invading NPC explorers and spreading spore events. |
| Dungeon Enterprise | Mushroom cultivation or other region-linked business opportunities. |
| Hero Expeditions | Adventures through layered paper mushroom forests and caverns. |
| Adventurer's Guild | Automated spore collection, exploration and monster-hunting assignments. |
| Blacksmith | Fungal equipment recipes and regional materials. |
| Recruitment | Named and generated fungal monsters, adventurers and specialists. |
| Events | Localized encounters or optional region-themed challenges. |

Other candidate regions: a haunted estate, a volcanic dragon realm, an enchanted forest, a clockwork fortress, or an underwater kingdom. Names, content and lore are illustrative.

New regions become reusable units of content production, supporting distinctive layouts, scenes, enemies, staff, loot, businesses and missions without introducing another primary gameplay mode. A region does not need to add every type of content on every release; curate additions that serve its identity and avoid superficial reskins.

**OPEN:** Discovery routes, the exact map layout, whether regional access can be unlocked by any relevant mode or uses multiple optional paths, difficulty tiers for each faction, and the distinction between shared access and mode-specific milestones. Prefer allowing discovery in one mode to reveal a region for the others while letting each mode progress at its own appropriate difficulty; this is a proposal, not a finalized gate. Do not require players to clear every activity in a region simply to advance their favored mode. Story and geopolitical explanations remain deferred.

### 3.3 Dual perspectives — agreed narrative framing

Tommy approved viewing the story through an outside observer who follows two main playable characters: the player as a hero, and the player as a monster. The narrator alternates between the two sides of the same world and can recount the same event from each perspective. Both leads use the approved hybrid model: authored identities and distinctive personalities with room for player-selected appearances, equipment and combat specialization. This is an agreed framing direction, not a completed plot or fixed character roster.

- One world, two recurring protagonists with their own motivations and progression. Neither is automatically the good or bad side.
- A third-party storyteller or observer can contextualize transitions and contrast what the two protagonists know. Whether this observer is a character within the world, an omniscient voice, or a framing device such as a magical paper chronicle is open.
- Narrative events could be revisited from different perspectives, allowing comedy, misunderstandings, consequences, sympathy and surprising connections across the factions.
- Hero Expeditions and the Adventurer's Guild can express the hero's viewpoint; Monster Defense and Dungeon Enterprise can express the monster's viewpoint. The protagonist may lead, represent, or participate in the relevant roster depending on the combat model selected.
- A proposed presentation is alternating illustrated storybook chapters or short paper-craft cutscenes. Alternation should be narrative, not a mandatory schedule that forces players to swap gameplay modes after every run. Repeatable gameplay remains freely accessible under the existing no-compulsory-play constraint.
- The shared region map provides a natural narrative anchor: a single local incident can have different consequences for both protagonists and four associated gameplay modes. Do not tie the factions' power curves together or require player-owned hero-versus-monster combat to tell such a story.

**Illustrative, non-canon example:** In a mushroom region, the hero sees a disappearing supply of healing ingredients as a mystery; the monster sees the same situation as extraordinary demand for a newly opened mushroom enterprise. The observer can highlight the miscommunication without pre-deciding their motives or attributing a single villain. The same location supports distinct challenges and story beats.

**OPEN:** Specific customization options and whether protagonist names are fixed or editable; which characters can be chosen in repeatable runs; whether either lead can command companions; observer identity and tone; whether protagonists know about or meet each other; chronology and how story unlocks remain compatible with the player's preferred activity. Keep detailed lore, protagonist names, character arcs, and title selection for the separate story workshop.

## 4. Monster side — Dungeon Defense

### 4.1 Active dungeon gameplay

Dungeon Defense (working mode name) is a board-based roguelite. Dice rolls move a visible piece through a spatial board. As the run unfolds, spaces trigger raids, randomized events, resource discoveries, temporary upgrades and strategic choices. Adventurers arrive to challenge the monsters. Dungeon architecture is no longer assumed to be a core player activity.

**DA-021 and DA-061.** Let the commander travel a changing board. Keep monster collection, equipment and evolution across shifts. Temporary effects can change a run. Leave permanent construction and trap editing in the expansion register. Do not delete existing implementations.

A representative loop:

1. Select a region/dungeon board, monsters or defenders and applicable equipment.
2. Enter a run and view its board and objectives.
3. Roll dice and travel visibly from space to space.
4. Resolve the landed space: an encounter, raid, investment, discovery, decision or event.
5. Adapt the defense build and acquire run-specific abilities, reinforcements, traps or synergies without requiring permanent room placement.
6. Survive escalating raids and pursue the run objective.
7. Resolve the run, retain earned rewards and reinvest in permanent progression.

#### Hybrid movement

**DA-067 · Option D.** Let most rolls resolve without intervention. When a roll reaches a fork with movement left, pause Auto Roll. Show the steps remaining and highlight the exact landing tile on each route. Let the player choose, spend the remaining steps on that path and resolve the landing once. Keep the roll and choice intact across save and resume.

Earned abilities occasionally let players influence movement. A reroll, a one-space adjustment in either direction, a doubled roll, a choice between two rolls or a jump to a tile type are examples only. Decide which to use, how they are earned and how they interact with gates after testing the [basic fork](claude/GAMEPLAY_AND_ECONOMY.md#first-playable-shift).

### 4.1.1 Monster shift prototype

The player selects a commander and companions from eligible owned monsters. The commander travels the board. Start testing with two companions and up to three temporary reinforcements. Check that six combatants plus summons remain readable on a phone. Reduce the cap if necessary.

Test five laps. Each lap ends in an automated invasion, escalating from novices through organized adventurers, veterans and elites to a legendary party. Between invasions, change the board visibly. A spreading fungus can alter tiles, a bridge can unfold or a merchant can arrive. Preview major changes before the next roll.

On a mutation space, offer a choice that changes how the party fights. For example, dividing slimes can explode on defeat and return as skeletons. Limit generations and resurrection triggers so the chain ends. Show the outcome in combat even at accelerated speeds.

Survivors retain HP and ultimate energy between encounters (DA-039). Sanctuaries, resurrection and replacement recruits offer recovery. Test whether an unlucky stretch leaves a viable route back. See 14.7 for commander recovery and payouts.

Victory over the final invasion advances the stage. Show salvage, permanent loot and discoveries separately from temporary mutations and reinforcements that expire. Keep owned characters and equipment. Verify that save and resume preserve the party, current health, changes to the board and the next invasion.

### 4.2 Board diversity

The board must not be restricted to one square layout. Use different sizes, structures and themes, with meaningful gameplay differences. A camera that follows the current piece can support larger boards; dice rolls and movement should visibly animate.

| Example biome (proposed) | Board concept | Possible distinctive mechanic |
|---|---|---|
| Goblin Hideout | Compact circuit | Unpredictable resource theft |
| Haunted Mansion | Branching corridors | Cursed or possessed tiles |
| Dragon's Lair | Spiral | Escalating risk and treasure |
| Fungal Caverns | Interconnected loops | Spreading environmental effects |
| Clockwork Fortress | Linked or moving sections | Mechanical traps and timing |
| Mimic Sanctuary | Irregular path | Untrustworthy treasure spaces |

Square boards can feature special corner events; other layouts should have appropriate landmark or milestone spaces rather than forcing a corner mechanic onto every board. Layouts are authored or generated from validated topology rules, not hardcoded screen coordinates.

### 4.3 Space and raid taxonomy (proposed)

| Space | Role |
|---|---|
| Adventurer Raid | Defend against an invading party; resolve combat using the selected monsters and run-specific build. Rooms and traps are optional mechanics, not prerequisites. |
| Reinforcement | Gain a temporary improvement, recruit help or select a modifier for this shift. |
| Recruitment | Opportunity to encounter or acquire potential employees. |
| Treasure | Equipment, resources or discoveries. |
| Trap Workshop | Obtain or improve dungeon defenses. |
| Merchant | Purchase useful items or access a distinctive offer. |
| Chaos | A contextual random event with potential upside or downside. |
| Supervisor | Operational benefit or business-related opportunity. |
| Event | Earn optional event tokens or contribute to event milestones. |
| Elite / Boss Raid | A higher-stakes invasion with appropriate rewards. |
| Portal | Transition to another legal board region. |
| Choice | Choose among run-specific upgrades. |

Resolve routine pickups on the board. Offer Roll and Auto Roll, combat speed controls, clear results and the option to resume. Follow DA-067 at forks.

### 4.4 Failed adventurer raids

When invading adventurers fail, the dungeon earns recoverable fictional treasure, loot, materials and other rewards. This feeds the monster economy and creates a natural connection to enterprise businesses.

**Working term:** Raid Salvage.

Other names to explore: Dungeon Dividends, Heroic Leftovers, Adventurer Forfeitures and Unclaimed Treasure. The narrative name and humorous flavor may be different from the technical resource/event ID.

Dungeon defense should be meaningful: monster composition, equipment and ability synergies should affect outcomes beyond a single power score. Temporary traps or environmental defenses may add tactical flavor without requiring architectural room arrangement. Permanent building and room editing are deferred.

**OPEN:** Party size, enemy composition, combat pacing, which temporary effects work best, and what part of raid salvage becomes venture capital, gold, equipment or materials.

## 5. Monster side — Dungeon Enterprise

### 5.1 Incremental game philosophy

Dungeon Enterprise is a genuine original incremental business-management game. It must make exponential growth, investment, automation and increasingly ridiculous numerical milestones satisfying in their own right. Do not reduce it to an hourly passive payout.

Core mechanics:

- Businesses with purchase costs, production times, income and increasing upgrade costs.
- Buy one, buy ten, buy one hundred and buy maximum affordable upgrades.
- Supervisors that automate specific operations.
- Business-specific upgrades, global upgrades and production-speed milestones.
- Visible production feedback, earnings per unit time and next milestone information.
- Unlockable business categories and higher operational tiers.
- Continued income while away, governed by transparent offline rules.
- [Investor prestige](#investor-prestige) lets players rebuild their businesses with a lasting profit boost.
- Appropriate numeric representation and formatting for very large values.
- Simple optional discoveries or benefits across modes. Keep Revenue within Enterprise.

#### Investor prestige

**DA-059 and DA-060 · Approved for the redesign.** A player can stay with the current company or start the businesses over with investors who increase future profits. Keep this in the base game. The restart affects Enterprise alone. Preserve adventure Gold, gear, training, roster, levels, jobs, monster evolutions, world and story progress, unlocked activities, Guild records, dispatches and both active runs. Preserve shared discoveries even if a business must be rebuilt.

**Separate decisions.** Buying a rival expands the current business. Choosing investor prestige starts the businesses over. Reincarnation spends Souls on a single character. A choice in one of these systems cannot trigger the other two.

**Open.** Decide what attracts investors, how profits scale, and what happens to Enterprise Revenue, supervisors, upgrades, branch operations, ownership and regional contracts. Keep the current [buyout implementation](../../src/v04/engine/buyout.ts) and old saves intact pending a migration plan. Its broader reset is historical behavior. See [the proposed comparison and safety checks](claude/GAMEPLAY_AND_ECONOMY.md#investors-in-the-core-game).

### 5.2 Businesses and regional subsidiaries

**AGREED • DA-051 and DA-052.** Start with a viable independent business. Offer optional supply links, specialist staff and automation. Expand one parent into regional subsidiaries, with headquarters for company-wide choices. A player should be able to enjoy growth without repeating the same setup for every location.

**Later example.** The business catalog is an idea pool. DA-063 defers its advanced policy and research features. Use Raid Salvage or an equivalent Enterprise start to fund a Slime Farm. Automate it, choose a destination for surplus gel and open a regional subsidiary through a one-time charter. The [business catalog](ENTERPRISE_CATALOG.md) carries forward six proposed industries and 24 candidate businesses, their optional links, staff, corporate policies, regional growth, landmarks and possible unlocks. It supersedes the earlier illustrative list for discussion. Names and scope remain open.

### 5.3 Economic isolation and conversion

**DA-058 · Agreed direction.** Let damage grow into large, readable RPG numbers while gear, team composition and tactics continue to matter. Let company income and valuations race through trillions and beyond. Price business investments against that economy. Never use company wealth to scale enemy difficulty. Example damage values, prices, training times and exchange rates remain open. See [what Enterprise can fund](claude/GAMEPLAY_AND_ECONOMY.md#what-enterprise-can-fund) for a proposal to test alongside the exchange options below.

**AGREED:** Enterprise Revenue and shared adventure Gold are separate ledgers. Enterprise earnings can grow exponentially without becoming freely spendable adventure Gold. Business investment and ordinary supervisor acquisition should primarily use enterprise resources or recruitment mechanisms, not compete unnecessarily with the adventure equipment budget.

**Deferred · ENT-06.** DA-063 supersedes the earlier exchange recommendation. The following alternatives and their tests are archived for a possible expansion. The base game uses zero currency conversion.

**Earlier proposal.** Tommy suggested an exchange inspired by the purpose of Mega Bucks in an incremental economy. A player converts a progressively more expensive amount of business revenue into a controlled amount of spendable Gold. The system should not replicate another game's exact formulas, naming or implementation.

Candidate mechanisms:

| Mechanism | Behavior | Trade-off |
|---|---|---|
| Escalating revenue cost | Each exchange costs more by transaction index or bracket. | Preserves incremental growth; must handle exponential income. |
| Progression-tier entitlement | Dungeon or world milestones unlock higher conversion rates or allowances. | Limits economic runaway; risks artificial gates if excessive. |
| Redeemable Treasury Notes (working name) | Revenue buys discrete notes at escalating prices; notes redeem a known amount of Gold. | Makes conversion legible; adds a currency-like object and interface. |
| Hybrid | Combine increasing costs with generous, progression-scaled redemption capacity. | Stronger control but requires careful tuning and explanation. |

A possible test formula, **not an approved formula**:

```text
exchangeCost(k, tier) = baseCost(tier) × growthFactor^k
goldAward(tier) = fixedGoldPerExchange(tier)
exchangeCount = k
```

A separate entitlement or bounded award budget can be introduced if the cost curve alone does not keep up with enterprise income. An escalating price without a bounded supply is insufficient if enterprise earnings grow faster than that price. Avoid permanent punishment for exchanging early; define what resets per business prestige, what persists, and whether unused entitlements can accumulate.

**Only if reopened.** Compare direct escalating conversions against Treasury Notes and a hybrid in an economy simulator before deciding. Prefer the fewest understandable rules that actually hold up. Do not impose a business-level cap as a substitute for reliable modeling unless we decide that such a cap supports the player experience.

The test must measure *combined* adventure Gold from enterprise conversion, hero guild rewards, active runs, events and shared progression. A huge balance in the enterprise ledger must not permit instant acquisition or maximum upgrades of all combat equipment, but enterprise success must feel genuinely helpful. Conversion should never be required every day, and missed days must not create a punitive catch-up burden.

### 5.4 Regional competition and acquisitions

**AGREED DIRECTION • DA-053.** NPC firms compete in local markets. Some have hidden ties to the same network. Explore gaining share through play and buying competitors. Competition should respect offline play, story order and the independence of all four modes.

**AGREED • DA-054.** Give the player the choice to absorb an acquisition into the parent business or keep its brand operating as a subsidiary. See the [Lowchimney comparison](ENTERPRISE.md#absorb-or-keep-the-brand) for a proposed way to show the tradeoff on the deed.

**PROPOSED.** Start with one regional market. Earn customer orders, meet rival-specific conditions and review a local acquisition paid from Enterprise Revenue. A player can achieve full coverage through organic expansion. Keep existing ladder rewards and the game's Investor Buyout separate. Read the [market rules and worked example](ENTERPRISE.md) and [implementation plan](ENTERPRISE_PLAN.md). All numbers, requirements, proposed firms and evidence are provisional. Wireframe D's single wallet remains a demo shortcut.

## 6. Hero side — Hero Expeditions

### 6.1 Active adventure

Hero Expeditions should feel like moving through a colorful handcrafted fantasy world, not moving another token around the same board.

The visual focus is a large, animated paper-craft scene. The chosen adventurer visibly hops, walks or otherwise progresses as environments shift, with battles, treasure and events occurring along the journey. Scene presentation should convey distance, progression and changing places. Use restrained overlays and a readable main action.

The initial target is **30 days, with one roll advancing one day**. Each day resolves the next encounter, decision or discovery. Players build a run-specific set of abilities and navigate rising danger.

Representative loop:

1. Choose a hero, equipment and expedition destination.
2. Begin a run at day 1.
3. Roll/continue, triggering movement and a new encounter.
4. Resolve automated combat, a meaningful choice, discovery or event.
5. Select complementary abilities when offered; adapt to the current build.
6. Reach expedition milestones and attempt the final encounter.
7. Resolve success or failure and bank persistent rewards.

Auto-travel, adjustable combat speeds, pauses for important decisions, resumable sessions and optional faster presentation are desirable. Automation must not quietly choose irreversible purchases or major build decisions without an explicit policy selected by the player.

### 6.2 Expedition formats

| Format | Status |
|---|---|
| Standard, 30 days | Agreed starting target; balance this first. |
| Extended, 60 days | Expansion only. More room for a build. |
| Short, 15 days | Expansion only. Quick travel. |
| Grand, 100 days | Expansion only. Long adventure. |
| Endless | Expansion only. Sustained challenge. |

The real-time session duration, encounter frequency and number of build choices require playtesting. Longer expeditions should provide new decisions, not merely repeat identical content with inflated rewards.

### 6.3 Roguelite ability model

Run-specific abilities should create memorable emergent builds. They unlock satisfying combinations, with timing and stacking behavior that is consistent and understandable.

| Example ability | Working behavior |
|---|---|
| Opening Thunder | Trigger three lightning strikes at the beginning of a battle. |
| Blade Rhythm | Throw a shuriken every two combat rounds. |
| Vampiric Grip | Eligible attacks have a chance to restore health. |
| Iron Resolve | Increase attack or another core attribute for the run. |
| Wildfire | Enable burn effects to spread between enemies. |
| Retribution | Blocking retaliates against the attacker. |
| Frostbite | Repeated eligible hits build towards a freeze. |
| Harvest | Improve relevant treasure or event rewards. |

Example lightning build: Opening Thunder → Arc Jump → Static Charge → Overloaded Storm. Each ability introduces a readable interaction: extra targets, a status stack, or a subsequent bonus strike. These are original working examples, not a requirement to match another game's skill list or balance.

Ability data must model triggers, effects, targets, cooldowns or round intervals, chance, prerequisites, stacking rules, exclusions, synergy tags, per-run scope and reset behavior. Protect against recursive proc chains, unbounded damage and invalid combat states while retaining intentionally wild but bounded combinations. Permanent upgrades must be distinguishable from temporary run upgrades.

**Open.** Tune hero-specific skills, encounter pools and the frequency of active decisions for one traveler.

### 6.4 Permanent training and job mastery

The first prototype gives each training track ten upgrades per cycle in any order. Each purchase improves that stat immediately. Completing all three tracks awards a substantial stat boost once, then resets only the counters. The final cycle also promotes the hero. Preserve training through job changes. Offer bulk upgrades with a cost preview.

| Current rank | Cycles | Upgrades this rank | Cumulative on promotion |
|---|---:|---:|---:|
| 1 | 1 | 30 | 30 |
| 2 | 2 | 60 | 90 |
| 3 | 3 | 90 | 180 |
| 4 | 4 | 120 | 300 |

The early curve is provisional. Required cycles already create quadratic cumulative work. Measure time between boosts before raising prices or extending the curve. Verify that reloads and bulk purchases preserve progress and award each milestone once.

**Proposed stage tuning.** Set difficulty by stage against expected training, gear and job progress. Keep earlier stages stable. Compare rounds to win and remaining HP in the same seeded fight before and after a boost. Test the next stage across jobs with ordinary gear.

### 6.5 Shared training and individual growth

Hero training applies to every hero. Monster enhancement applies to every monster. New permanent recruits receive their faction’s current baseline immediately. Each recruit develops personal levels, mastery, equipment and signature abilities. Heroes specialize through jobs and monsters through evolution. Keep temporary mutations from a single shift separate from persistent evolution progress.

### 6.6 Evolution, mastery and inheritance

Outside active runs, switch freely among unlocked jobs or forms. Preserve identity, personal level and accumulated mastery. A form changes appearance, stats, active skills, passives and affinities. Keep each named character recognizable across forms. Named heroes can have signature jobs and named monsters can have exclusive evolutionary branches alongside standard paths.

Species trees include multiple branches and secret discoveries. A slime might follow Fire into Magma or Infernal, Water into Frost or Abyssal, Toxic into Plague or Corrosive, or King into Emperor or Divine. A secret royal evolution could retain the recruit’s crown, mustache and monocle across several forms. These examples illustrate design range without committing the art team to every variant.

Unlock conditions can include levels, materials, regional achievements, status applications, party challenges, mastery, business milestones and hidden feats. Provide alternative routes for essential progression. Mastery lets the player equip a limited selection of earned traits across forms or jobs. For example, a Toxic Slime could inherit fire resistance. Test one slot first. Decide which signature skills stay exclusive and how duplicate effects stack.

### 6.7 Optional reincarnation

An eligible hero or monster spends earned Souls to reset its individual level, improve future growth and increment its reincarnation count. A level 100 to level 1 reset is illustrative. Keep mastered jobs, unlocked jobs and evolutions, learned abilities, equipment and faction training. Enterprise prestige resets selected business progress separately. World stages and regional discoveries persist through both systems.

Show the immediate stat change, retained progress, cost and future benefit before confirmation. Apply the debit and reset once together. Test reloads and repeated taps. Keep normal progression viable without reincarnation. Compare capped or diminishing gains and measure time to regain prior strength before choosing a curve. Soul sources, cost, eligibility, partial mastery retention and assignment restrictions remain open.

### 6.8 Grand Compendium

Record discoveries across monster species and forms, hero jobs including secrets, named characters, equipment and sets, abilities and combinations, regions, bosses, businesses, personal chronicles and achievements. Use silhouettes, progressive hints and category counts. Preserve discoveries through switching and resets. Reuse portraits and catalog art. A discovered entry can exist independently of current ownership.

Training prices, rank pacing, inheritance limits and temporary reinforcement scaling remain open. Familiars and skill fusions remain proposals.

## 7. Hero side — Adventurer's Guild

**AGREED — strong priority.** The guild is the hero-side counterpart to Dungeon Enterprise, inspired by the appeal of Soda Dungeon's recruitment and automated dungeon progression.

The guild must be a genuinely engaging party-building and automated combat game, not a dispatch screen that hides everything behind a timer.

### 7.1 Core loop

1. Recruit adventurers from a varied candidate pool.
2. Assemble and equip parties based on class, strengths, specialties and synergy.
3. Choose an assignment or automated dungeon route with meaningful risks and rewards.
4. Observe automated battles and party performance when desired.
5. Allow eligible missions to progress while the player is elsewhere or offline.
6. Claim rewards, inspect results, improve equipment and adjust party composition.
7. Unlock harder missions, deeper dungeon floors, additional guild services or new recruits.

Ideas for GLD-03 include goblin patrols, herbal expeditions, caravan escorts, ruin exploration, monster hunts and long expeditions. Different assignments favor different party compositions and produce different mixtures of Gold, materials, equipment, reputation and discoveries. Mission times are tunable, and deeper routes may feature escalating floors or stages.

### 7.2 Depth and automation

- Meaningful party roles, class mix, equipment loadouts and character synergy.
- Visible or reviewable automated battles; adjustable playback speed without affecting simulation outcomes.
- Clear expected risk and reward; informative defeat reports and reasons to improve a party.
- Repeatable routes or missions, optional repeat settings and clear stopping conditions.
- Guild staff who automate suitable tasks as progression advances.
- Offline catch-up based on elapsed time and actual party capability, with bounded accounting.
- No additional mandatory daily guild chores simply because the guild exists.

### 7.3 Two destinations (agreed)

Regional dungeons belong to the shared world map. Return to a region for distinctive encounters and targeted loot. The central endless dungeon tracks the Guild’s deepest advance and gives trained parties a long-term challenge. Both use the same roster, equipment, automated combat and defeat rules. Either destination can be played independently.

### 7.4 Guild workshop (proposed)

**Regional runs.** Test a ten-floor route with a local boss. Show likely drops, hazards and a guaranteed completion material before departure. Let a player pin a recipe at the Blacksmith and send a party directly to the relevant route. Repeat until the inventory contains the requested quantity, then return. Reserve spending and crafting for the player.

**Endless descent.** Test a boss every ten floors. A defeated boss permanently unlocks the following floor as a starting point. Track the highest floor cleared separately. A wipe on floor 47 leaves floor 46 as the record and floor 41 as the latest starting point. Allow earlier starts for farming. Award first-clear prizes once. Remixed regional mechanics and enemy combinations make deeper floors distinct without requiring a unique sprite per floor.

**Party planning.** Start with one four-person Guild party. Test role combinations and saved plans. Parallel dispatches are deferred under DA-064.

**Repeat and recovery.** Carry HP and energy between floors in a sortie. Recover at the Guild before a new sortie. Offer repeat until target, retreat after a knockout, or push until defeat. Stop after two consecutive wipes on the same floor and explain the cause. Apply the same policies offline. Reconcile elapsed time once and summarize loot, deepest floor, stopping reason and one useful combat observation. No offline bonus for opening the battle viewer.

**Example.** An endless boss uses Ink Blot faster than the healer can remove it. A regional mushroom route supplies thread for a resistant cloak. The player can also change jobs or equip a cleansing ability. Keep alternative solutions available so neither mode becomes compulsory.

**Mobile test.** Reuse one combat viewer, party editor, results panel and dungeon simulation. Prototype one region and two ten-floor endless blocks with existing units before authoring further bosses. Check identical rewards online and offline for equal actions and elapsed time, safe resume during a wipe and no duplicate first-clear rewards. Check combined income from the Guild and active runs. Keep Enterprise Revenue separate.

### 7.5 Combat tactics (approved system, proposed interaction details)

Each adventurer has an ordered list of conditions, targets and actions. A player can start with Balanced, Aggressive, Defensive, Boss Hunter, Treasure Hunter, Experience Farming or Survival, then edit a copy. Use touch-friendly rows with move up/down, enable, duplicate and test controls. A preview explains which rule will fire against a sample encounter. Keep basic presets available from the start.

At each decision, scan from the top. Execute the first rule whose condition is true, target is valid and action is available. Skip cooldowns, missing abilities, insufficient energy and invalid targets. Fall back to a legal basic attack or pass if incapacitated. A manual ultimate request takes priority when legal. Offline parties use saved automatic rules. Use the same evaluator for preview, live combat and offline simulation.

| Priority | Cleric condition | Target and action |
|---|---|---|
| 1 | An ally is down | Revive a fallen ally |
| 2 | Lowest ally HP is below 30% | Greater Heal on that ally |
| 3 | Two or more allies below 60% | Group Heal |
| 4 | An ally has Ink Blot | Cleanse the affected ally |
| 5 | Boss present and party lacks blessing | Cast Defensive Blessing |
| 6 | Otherwise | Basic attack |

Example test. One ally is down, another is at 22% HP with Ink Blot and Revive is cooling down. Skip rule 1 and heal the injured ally. If Revive is available at the next decision and the fallen ally remains down, rule 1 wins. An assassin can instead prioritize enemy healers, execute weakened enemies and reserve an ultimate for bosses.

### 7.6 Dispatch and active play

**Agreed.** Take a snapshot of the four adventurers’ equipment and stats at departure. Any dispatched hero remains available for active Hero Expeditions. Changing equipment during active play leaves the current Guild battle intact.

**Proposed safeguards.** Include job, inherited skills and tactics in the snapshot. Keep HP and energy separate by run. Snapshots hold combat values only and grant no inventory copies. Apply each earned reward and XP event once to the shared account or character. Refresh at the next departure, including auto-repeat. Preview changes and flag unavailable skills. Test a gear swap, a job change, a reload and simultaneous reward claims. Decide how reincarnation during deployment handles outstanding XP before implementation.

### 7.7 Guild growth and mobile scope (proposed)

- Use a shared illustrated tavern with existing sprites. Group recruitment and roster functions in the tavern and barracks, dispatch and tactics at the quest board, and endless progress at the dungeon entrance. Add visual upgrades as Guild services unlock.
- GLD-02 reserves separate staff departments for later. Keep core automation free and available early.
- Try objectives for depth, farming and experience. A freshly reincarnated character can train alongside three veterans. Offer start-floor, retreat, repeat and loot filters. Automated salvage belongs to GLD-04.
- The return report shows time away, floors gained, loot, levels, job mastery, discoveries and the reason each party stopped. Recommend changes using observed combat events. Render only the selected battle. Measure offline simulation cost before scaling dispatch count.

## 8. Cross-faction progression

This is an agreed defining feature of the project: playing either side produces benefits for the other, within one interconnected world (see section 3.2).

### 8.1 Proposed connections

| Monster achievement | Possible hero benefit |
|---|---|
| Explore or unlock a dungeon biome | Reveal corresponding expedition locations. |
| Research new monster types | Discover relevant combat knowledge or abilities. |
| Improve manufacturing and salvage operations | Unlock blacksmith recipes or useful resources. |
| Repel an elite raid | Reveal a relic, blueprint or collectible. |
| Expand enterprise operations | Improve selected shared services or expedition opportunities. |

| Hero achievement | Possible monster benefit |
|---|---|
| Encounter and defeat a monster species | Discover recruitment or research opportunities. |
| Explore ruins | Reveal trap, defense or equipment blueprints; room blueprints only if the hybrid is retained. |
| Reach expedition milestones | Unlock new business opportunities or tiers. |
| Recover artifacts | Reveal shared crafting or research options. |
| Build guild reputation | Attract new types of NPC adventurer raids. |

These examples are conceptual, not a hard dependency chain. Unlocks should be designed as meaningful encouragement, not constant roadblocks.

### 8.2 Independent challenge scaling

Do not automatically scale every dungeon to the player's strongest hero or every expedition to the player's strongest monster. Doing so could make one faction's success punish the other.

Use authored difficulty bands, explicit challenge tiers and independent character/dungeon progression. Cross-faction rewards can unlock options or improve efficiency without creating self-defeating scaling requirements. No side should lose progress merely because the other becomes powerful.

**DEFERRED — player-owned heroes raiding player-owned dungeons.** Tommy identified the risk of forcing an overpowered hero to be matched by an overpowered dungeon, along with exploitability and economic implications. Treat this as a future experiment, not a foundational mechanic.

If revisited, start with a voluntary, reward-free test arena or carefully isolated challenge model. Evaluate weak-dungeon farming, intentional losses, runaway rewards, stat normalization (if appropriate), ownership rules and effects on existing modes before introducing any meaningful payout or competitive system. Multiplayer, player-created dungeon raids and related rankings are likewise not assumed.

### 8.3 An important distinction

A shared world does not require the player's actual heroes and monsters to fight one another. NPC raid parties and expedition enemies can be independently authored or generated from shared species, biome and encounter definitions, preserving thematic connections without coupling the two power curves.

## 9. Shared blacksmith and equipment

Equipment stays fully functional through battles and defeats. Omit durability meters, breakage, repairs and associated currencies.

The Blacksmith supports both heroes and monsters. This creates shared loot value while preserving faction identity.

### 9.1 Gear ownership and overlap

A provisional target is roughly 30% universal gear and 70% faction-specific gear across the catalog. The ratio is not a rule for loot drop rates or a locked production target.

- **Universal:** Rings, amulets, trinkets, selected boots, relics and broadly compatible weapons.
- **Hero-specific:** Equipment associated with heroic class archetypes, defensive armor, ranged weapons and enchanted staves.
- **Monster-specific:** Claws, carapaces, cursed implements, mimic shells, skeletal equipment and unusual monster anatomy.

Use equip restrictions and compatibility tags rather than maintaining two essentially identical item catalogs. Avoid meaningless faction restrictions on otherwise identical gear. Consider class-specific or species-specific items where they create interesting builds.

### 9.2 Equipment progression

- **Level:** Improve base statistics using appropriate resources and/or Gold.
- **Grade:** Advance item quality through duplicate merging and relevant materials; unlock better stats or effects.
- **Refinement (proposed):** Tune attributes or specialized bonuses after basic leveling and grading are satisfying.

Current working grade ladder:

| Tier | Working label |
|---:|---|
| 1 | Common |
| 2 | Uncommon |
| 3 | Rare |
| 4 | Epic |
| 5 | Legendary |
| 6 | Mythic |
| 7 | **Absurd** (leading proposal, not finalized) |

Other final-tier name candidates: Ridiculous, Preposterous, Ludicrous, Nonsense and Mythic-ish. The joke is that going beyond Mythic is already silly; the final label should lean into that. Do not treat Ascendant as approved.

Additional candidates: equipment sets, enchantments, salvage, recipe discovery, protected/favorite items, loadout presets and fair material recovery when replacing equipment. Keep the core upgrade flow comprehensible; do not introduce every possible upgrade axis just because similar games have them.

The item system must distinguish reusable item definitions from individual item instances (level, grade, owner, equipped slot, locked state and provenance). Prevent accidental consumption of equipped or protected items, double-use of duplicates, invalid faction assignments and ambiguous shared inventories. Whether equipment can move freely between characters or factions remains open.

**OPEN:** Merge ratios and duplicate requirements, drop distribution, maximum grades, item level caps, material recovery, equipment ownership/assignment, crafting recipes and the exact purpose of refinement.

## 10. Recruitment, staff and character collection

Recruitment is a primary progression pillar, not another frustrating Gold sink. It should create reasons to return to the roster, experiment with staff and celebrate new discoveries.

### 10.1 Staff categories

| Category | Monster side | Hero side |
|---|---|---|
| Combat staff | Dungeon defenders and monster fighters | Adventurers, heroes and party members |
| Operational staff | Business supervisors and managers | Guild administrators and mission coordinators |
| Specialists | Trap engineers, alchemists, creature handlers | Scouts, healers, researchers and trainers |

A character can have compatible tags or specialties without automatically filling every category. Recruitment, assignment and operational effects should be clear. Decide whether an employee can hold multiple assignments; avoid ambiguous double-staffing.

### 10.2 Two complementary roster systems

**Named roster (authored):** A substantial collection of distinctive named heroes, monsters and employees with stable identities, expressive artwork, authored abilities, personalities and room for individual story arcs. They are memorable collectible characters, not simply procedurally generated stat sheets. Their lore and exact roster are deferred to the narrative workshop.

**Random hires (generated):** A renewable pool of recruits with varied original names, classes or species, roles, rarity, attributes, specialties, traits and compatible assignments. These should be genuinely useful, discoverable and fun to collect.

Named characters and random hires must coexist. Random generation must not accidentally produce reserved names or duplicate the identity of authored characters. Named characters should not invalidate all procedural hires; role fit, combinations and progression can make a generated employee worthwhile.

Candidate acquisition routes: rotating hiring hall, earned contracts, guild missions, expedition discoveries, monster research, reputation milestones, guaranteed recruits and special events. If recruitment has randomness, make outcomes and costs understandable, include fair duplicate handling and protect players from getting stuck behind repeated bad luck. Avoid pay-to-win or real-money random power acquisition.

### 10.3 Staff design depth

Potential differentiators include species/class, role, rarity, growth pattern, abilities, specialization, traits, personality, equipment, promotion and assignment compatibility. Prioritize a readable set of meaningful differences rather than arbitrary stat inflation.

A mining supervisor could reduce production costs. A treasure hunter could detect caches and resist traps. Both are examples of roles, with names and identities still open.

**OPEN:** Roster size, promotion and duplicate systems, persistence and progression of named characters, recruitment pricing and guarantees, hiring refresh rules, staff capacity, collection incentives and assignment constraints.

### 10.4 Named characters as an ensemble cast

The two main protagonists are the narrative anchors, not the only important people in the world. The supporting cast model creates a wider ensemble of distinctive authored characters, each with a mechanical purpose, narrative presence, or both. Characters can span categories rather than fitting a rigid single-role taxonomy.

| Cast role | Narrative contribution | Gameplay contribution candidates |
|---|---|---|
| Recurring companions | Develop relationships with a lead; appear across regional story chapters. | Combat roster, companions, expedition abilities, guild parties or monster squads. |
| Rivals and recurring antagonists | Challenge, misunderstand or occasionally help the leads; can show up differently in each perspective. | Memorable bosses, recurring encounters, optional challenge rewards; some may eventually become recruitable. |
| Operational personalities | Make businesses, the guild and support services feel populated and distinctive. | Supervisor specialties, guild administration, specialist roles and useful automation. |
| Regional characters | Embody local culture and recurring regional subplots. | Regional missions, events, discoveries, recruits, quests, recipes and specialty services. |
| Shared-world figures | Appear naturally to both protagonists, with the narrator revealing different relationships and information. | Shared blacksmith, recurring merchant or other services; some may be NPCs rather than recruitable units. |

**Illustrative non-canon example:** A pompous knight appears as a respected guild member in the hero's story and a recurring nuisance in the monster's story. Later, a regional incident reveals the knight has a peculiar fear or a motive neither protagonist understood. The same character can provide recognizable dialogue, encounters and perhaps optional recruitment without requiring the player's own hero and monster rosters to fight.

Named characters can offer personal chapters, relationship arcs or optional side stories unlocked by meeting them, recruiting them, achieving a relevant milestone or visiting their region. Prefer crafted personality and distinctive role over automatic stat superiority. In repeatable runs, players can select eligible recruited combatants while the two protagonists retain their main story roles. Guild and enterprise assignments follow staff specialties. Eligibility details remain open. Operational characters should be collectible and meaningful too, not forced into combat.

Separate story knowledge/encounters from roster ownership and current assignment. Main story scenes should not become incoherent or blocked because a randomly acquired character has not been recruited, is away on a guild mission, or has different equipment. A character can appear as an NPC before recruitment. Guaranteed gameplay-based acquisition paths for story-critical recruitable characters are a recommended safeguard; optional character arcs can provide predictable unlock routes, cosmetics, discoveries or thematic abilities without paid advantages or FOMO.

For continuity and scalable authoring, use stable character IDs, role/region tags, relationship references, encounter and story flags, acquisition and assignment state, and independently versioned narrative references. No character's final identity, relationship arc, recruitment route or stats are approved by this section.

## 11. Resource economy

### 11.1 Principles

- Every persistent resource must have a distinct purpose, understandable source and worthwhile sink.
- Reduce competition for the same Gold by giving major systems appropriate alternative inputs.
- Prevent exponential enterprise revenue from short-circuiting adventure progression.
- Avoid currency proliferation, needless intermediaries and many visually similar balances.
- Give players predictable earned access to essential progression.
- Never use economic frustration to drive real-money purchases.

### 11.2 Resource catalog: direction and candidates

| Resource | Status | Primary source candidates | Primary purpose candidates |
|---|---|---|---|
| Gold | AGREED | Active runs, Guild rewards and in-mode events | Common purchases, upgrades and shared services |
| Enterprise Revenue | AGREED | Business sales and eligible salvage | Reinvestment, upgrades, supervisors and local acquisitions |
| Gems | AGREED resource, uses open | Potential earnable rewards and optional purchases if monetization is later approved | Premium resource; cosmetic and non-power benefits are the safest baseline |
| Souls | AGREED for reincarnation | Boss victories, rare encounters, prestige or suitable milestones | Optional individual reincarnation for either faction |
| Bones | PROPOSED | Monster raids, monster salvage and appropriate encounters | Monster equipment, traps or monster crafting recipes |
| Crafting materials | AGREED direction | Loot, salvage, missions, crafting collection | Equipment levels, grades, recipes and optional defenses as appropriate |
| Recruitment Contracts | PROPOSED | Both active modes, guild assignments and milestones | Staff recruitment and guarantees |
| Event Tokens | PROPOSED | Relevant spaces and event objectives | Optional, earned-token event participation |
| Research Points | PROPOSED | Discoveries, experiments and milestones | Unlock recipes or technologies |
| Prestige Essence | OPEN | Major milestones/prestige | Consider merging with Souls rather than introducing a redundant resource |

Potential faction material distinction: Bones can anchor monster crafting, while heroes may recover ore, leather, cloth or magical fragments as ingredients. Use a small, useful material taxonomy; shared materials and recipes should create bridges between modes. Do not equate every new flavor name to a new currency or inventory category.

The final catalog and any resource caps must be selected based on the full economy model, not adopted simply because they were listed here.

### 11.3 Gems and fairness

Premium resources are not permission to sell combat superiority. Gold bundles, power-bearing gear, paid-only characters with gameplay advantages, stat multipliers, paid competitive entries or increased ranked rewards purchased through Gems would conflict with the no-pay-to-win hard line if they create a material advantage.

Proposed safe uses include cosmetic outfits, paper-craft decorations, visual effects, purely cosmetic collection items and non-competitive personalization. Earnable Gems and optional spending should be transparent. Any proposed convenience purchase requires review for indirect progression and competitive advantages. No monetization model has been approved; no system may assume real-money purchases are required.

### 11.4 Economy simulation

Model sources and sinks separately by mode and account progression stage. Include early, mid and long-term progression, multiple play styles, offline earnings, enterprise prestiges, failed runs, equipment merging, guild success rates, event rewards and recruitment access.

Test scenarios:
- Focus on monster modes versus hero modes versus balanced play.
- Large enterprise balances late in progression.
- Many hours offline followed by collection.
- High-frequency event participation.
- A player with unlucky recruitment or gear drops.
- A player who prefers manual play versus one using extensive automation.
- Spending on several progression systems simultaneously.
- Duplicate items, repeated reward claims and accidental transfers between ledgers.

Track affordability, time to meaningful upgrades, resource accumulation, surplus or bottleneck, economic leakage, and whether players can progress without purchases. Avoid selecting final reward curves until these simulations and playtests establish acceptable behavior.

## 12. Optional special events and minigames

A board landing can still offer a choice, a surprise encounter or a reward inside the current run. Resolve it with the existing rules. Players should be able to enjoy and progress through all four modes without opening a separate game.

### Expansion ideas only

**DA-057 · Deferred.** Save the idea of minigames with their own levels, collections and mastery for a possible future expansion. The earlier concepts below are reference notes. Leave their screens, art, currencies, locations and links to Enterprise out of current work. No core reward, achievement or story beat should depend on them. There is no scheduled expansion.

These earlier concepts are indexed in the [expansion register](EXPANSIONS.md#standalone-minigames-and-events).

- Goblin Pachinko — drop an earned token into a fantasy prize apparatus.
- Mimic Jackpot — a playful randomized treasure reveal using earned non-purchasable event tokens.
- Treasure Excavation — uncover artifacts from a grid.
- Dungeon Derby — race collectible creatures.
- Potion Panic — match ingredients or solve an alchemical pattern.
- Monster Bingo — complete optional objectives.
- Dragon Hoard — progress toward collectible milestone rewards.
- Carnival of Chaos — rotate original small activities.
- Boss Invasion — optional shared challenge, subject to scope and fairness review.

Daily, weekly, monthly and seasonal rotations are possible, not requirements. Events may offer flexible entry from both factions but should not require a daily task list, real-money entry or exhausting attendance. Rewards must be capped and included in economic modeling. Avoid real-money wagers, buying more random chances, transferable prizes or paid competitive advantage. Design chance-based minigames as brief, transparent fantasy reward activities, without cash-out or loss-chasing incentives.

**OPEN:** Event cadence, token sources, reward tables, offline behavior and whether event availability should rotate or remain accessible in an archive. Favor reasonable windows, return paths and earned rewards rather than punishing missed days.

## 13. Player experience: non-negotiable rules

### 13.1 Play at your own pace

- No compulsory four-mode daily checklist.
- No requirement to log in every day to maintain progress, retain hard-earned rewards or remain viable.
- No punitive streak resets or pressure to collect rewards at unreasonable intervals.
- No artificially complicated overhead added merely to extend play time.
- Label the actions available at each destination. Give help on request. Show progress without ranking the player's options.
- Reward players for going deeper into their chosen activity. Cross-mode benefits can make a detour appealing while leaving the current activity worthwhile.

#### Player choice in Town

**DA-055 · Agreed.** The world is the navigation. Tap the dungeon entrance to defend, the adventurer to travel, headquarters to manage Enterprise or the Guild to direct a party. Let players spend a whole session in any unlocked mode, repeat it after a win or loss, or leave and return without forfeiting progress. No universal GO button, recommended destination or automatic rotation. The narrator can tell the monster account first and the hero account second without scheduling the player's turns.

**Example to test.** A player leaves the board on lap 3 with a mutation undecided. They send the Guild after thread and take their hero down the road. On returning to Town, the dungeon gate still says “Lap 3” and the traveler shows “Day 12.” Tapping the gate restores the same mutation choices. The Guild keeps its own schedule. Neither active run spends a roll or chooses an upgrade while parked. A raised flag at the Guild can show that the party has returned. The player can ignore it.

**Review with Claude before implementation**

- **Stay.** Play a full session in each mode on its own. A defense player should find a worthwhile next fight or upgrade without being sent on a hero errand. Check for equivalent goals in all four modes.
- **Switch.** Leave at a pending choice, play elsewhere, close the app and resume. Check the original position, HP, energy, choices and rewards. No reroll or duplicate payment. Test with both active runs present and the two idle activities earning.
- **Find the action.** Show readable labels and tappable scenery. Progress cues must work with motion disabled. Back and Town should leave control with the player. Roll and other actions stay inside the activity the player picked.
- **Audit gates.** The existing campaign's GO prompts, Market Research check and cross-faction caps need separate review. Replace steering in the redesign. Flag any rule that stalls a preferred activity. One candidate is a local route to essential progress with a faster route through another mode. Exact unlocks, saves and balance still need design and testing.

#### How the story guides play

**DA-056 · Tommy’s direction.** Give the player a reason to care about a person, place or problem. Let that interest draw them into an activity. A chapter can give a particular dungeon, hero or business a new purpose. DA-055 still leaves the player in charge of what they do next.

**Example using the existing opening.** The monsters call for help. Someone shuts the gate. A player curious about those boots overhead may spend the evening with the heroes to understand why. Another may stay underground training the crew. A third may spend the entire session buying upgrades because watching the numbers climb feels good. All three are successful sessions.

Let the player set the story aside without losing their place, access to unlocked activities or ordinary rewards. When they return, the scene or a character can remind them what mattered. The player may still need to pursue a particular story objective to learn what happens next. Unrelated grinding need not advance the plot.

**For playtesting.** After the scene, ask what players wanted to do and why. Could someone who ignored the lead still enjoy an evening of upgrades? When they returned, did they remember what they wanted to find out? A rising number alone can be a good reason to keep playing.

The eight-chapter example illustrates how a change of perspective might redirect interest. Chapter count, plot, scene order and unlock conditions remain separate decisions.

### 13.2 Competition is opt-in

Optional leaderboards, challenge modes and other forms of competition may appeal to players who want them. They must not become the default progression treadmill or a prerequisite for essential equipment, staff or major story content. Design fair scoring and access rules; examine every proposed purchase, paid convenience and time gate for competitive effects.

### 13.3 No pay-to-win

This is a hard line. Do not design around spending to obtain material gameplay or competitive power. No intentionally painful progression designed to make spending attractive. Players must be able to enjoy meaningful long-term progress through gameplay alone. Monetization details require separate product-owner approval.

### 13.4 Presentation and game feel

The visual redevelopment work proceeds independently as a set of non-functional prototypes. The eventual app should feel mobile-native: tactile animated dice and movement, expressive paper-cut characters, cinematic scenes, satisfying loot presentation, readable combat effects, uncluttered navigation and clear feedback.

Avoid forcing the visual design into a corporate dashboard. A whimsical fantasy scene, dungeon diorama or guild interior can act as the interface. The story and humor may reference management and corporate absurdity without reproducing beige-office aesthetics.

### 13.5 Character and tile art exploration

The leading character treatment combines rounded cut-paper silhouettes, textured cardstock, exposed cream edges, selective stitching and brass joint pins. Preserve the expressive faces and bold shapes of the folded-card study. Use the purple Necromancer’s idle, cast and hit poses as visual references. Check readability at 64, 96 and 128 pixels. Standardize foot anchors and separate moving parts before rigging. The current concept sprites are single images.

Tommy prefers Stitched Squares from the hybrid comparison. Use clipped square corners, layered cardstock, colored paper faces, contrasting stitches and brass fasteners. Center an illustrated paper icon on each event tile and use a gold face under the occupied pawn. Keep tile faces, event icons and the occupied highlight independent so boards can change without new scene artwork. Test the commander silhouette against adjacent event icons at phone scale.

### 13.6 Selected visual references

![Idle](art/Puppet-Idle.png)
![Cast](art/Puppet-Cast.png)
![Hit](art/Puppet-Hit.png)

![Stitched Squares with event icons](art/Stitched-Squares.png)

### 13.7 Roster studies · draft

Start with familiar RPG silhouettes. Reserve unusual designs like the teapot golem for named characters with story arcs. Keep hands empty. Companions may stand separately at the feet.

Each sheet reads left to right. Rows one and three show neutral poses. The row below each shows combat poses. The captions identify roles for art review. Names and designs are provisional. Before production, align feet, check costume continuity and test tiny bats and slimes alongside large ogres and bosses.

#### Heroes 1

- Top pair — Knight, Warrior, Ranger, Monk, White Mage.
- Bottom pair — Thief, Paladin, Berserker, Black Mage, Bard.

![Heroes1 pose study](art/Heroes1.png)

#### Heroes 2

- Top pair — Samurai, Summoner, Lancer, Ice Mage, Ninja.
- Bottom pair — Gunner, Dancer, Druid, Duelist, Spellblade.

![Heroes2 pose study](art/Heroes2.png)

#### Monsters 1

- Top pair — Slime, Goblin, Skeleton, Orc, Dragon.
- Bottom pair — Bat, Mimic, Necromancer, Ogre, Stone Golem.

![Monsters1 pose study](art/Monsters1.png)

#### Monsters 2

- Top pair — Imp, Spider, Zombie, Werewolf, Minotaur.
- Bottom pair — Ghost, Kobold, Vampire, Lich, Demon Lord.

![Monsters2 pose study](art/Monsters2.png)

### 13.8 Equipment presentation

Retire the taped grip study and all runtime weapon overlays, including in attack poses and previews of dressed puppets. Show gear as standalone item art in inventory, forge and equipment slots. Preserve stats and abilities. Test readable slash arcs, impact marks and spell effects without drawing the equipped object. Verify empty hands during equip, swap, combat and restore.

## 14. Data-driven content and technical design

**HARD LINE:** New content must not require routine changes to core engine logic. This is a design contract for scalable production, to be refined against the actual codebase before implementation. Do not assume any particular framework, file paths or data format currently exists.

### 14.1 Content definitions

| Domain | Required definition concepts |
|---|---|
| Characters and recruitment | Stable ID, authored/generated status, faction, species/class, roles, rarity, stats, growth, traits, abilities, assignment tags, acquisition, art reference, optional narrative reference. |
| Equipment | Stable item definition ID, category/slot, grade rules, compatible factions/classes/species, effects, level curves, recipe, merge and salvage rules, drop tags, art reference. |
| Abilities | Stable ID, trigger, effects, targets, conditions, chance, duration, priority, cooldown, stacking, prerequisites, exclusions, synergy tags, scope. |
| Encounters and combatants | Enemy definitions, difficulty range, faction, possible rewards, encounter conditions, composition, battle rules, scene/art references. |
| World regions | Stable region ID, visual biome, map connections, availability/discovery rules, independent mode challenge tiers, linked boards/expeditions/businesses/missions/recruits/resources/recipes, asset references. |
| Dungeon boards | Node/edge topology, permitted moves, space types, biome, landmark rules, region transitions, encounter pools, progression requirements, visual references. |
| Temporary defenses and traps | Roles, availability, upgrade/selection costs, synergy tags, duration/scope and effects; placement constraints and room definitions only if a hybrid construction system is approved. |
| Businesses | Production cycle, base revenue, growth curve, cost curve, milestones, tier requirements, automation eligibility, art reference and prestige behavior. |
| Enterprise markets | Region, industry, local rival and brand IDs, customer orders, gates, capacity, deal valuation, receipt, staff and evidence references. See [proposed contracts](ENTERPRISE_PLAN.md#proposed-data-and-command-boundaries). |
| Guild missions | Party constraints, scenario/floor configuration, duration or completion conditions, risk profile, reward tables, repeat/offline eligibility. |
| Resources | Stable resource IDs, display metadata, provenance, precision, source/sink rules, limits, eligibility and exchange rules. |
| Events within an existing mode | Trigger, eligibility, choices and rewards. Separate minigame systems are deferred under DA-057. |
| Progression | Milestone definitions, unlock conditions, dependencies, reward grants and any difficulty or tier rules. |

Store definitions in versioned, schema-validated catalogs or equivalent data sources. Keep engine behavior reusable across definitions and separate assets, display strings and balance parameters where useful.

### 14.2 Suggested implementation contracts (proposed)

1. **Shared identifiers:** Stable machine IDs independent of display names, preserved across ordinary renames. Explicitly version schemas and data revisions.
2. **Type-safe effects:** A finite set of reusable, validated trigger and effect operators; no per-item executable code or unsafe dynamic expressions in ordinary content.
3. **Simulation boundary:** Separate authoritative combat, progression, dice, rewards and economy simulation from UI, animation and playback speed. The same seeded state and actions should reproduce the same result where determinism is expected.
4. **Definitions versus instances:** Item and character catalogs describe content; owned instances hold progression and per-player state. Temporary run state resets independently.
5. **Transactional reward accounting:** Record unique grant/claim identifiers, reason and source, enforce currency and item semantics, prevent duplicate payouts and preserve inventory invariants.
6. **Offline progression:** Use elapsed time and declared limits, reconcile reward state consistently, avoid duplicating production/mission rewards on reload, and handle unexpected clock changes appropriately.
7. **Large numbers:** Select a precision-safe strategy for enterprise balances and conversions, with deterministic formatting and overflow handling. RPG resource balances require explicit precision and rounding semantics.
8. **Dependency graph:** Unlock conditions are declarative or otherwise inspectable; validate broken references, cycles, impossible progression requirements and faction lockouts.
9. **Version/migration strategy:** New content and balancing changes must preserve existing save identities or use explicit migration. Remove definitions using a controlled deprecation/fallback process.
10. **Test and tuning surface:** Provide seeded simulation fixtures, validation scripts, reward/economy reporting, representative example catalogs and clear developer-facing diagnostics.

Do not use these proposed contracts as an instruction to replace the existing architecture wholesale. Claude/Codex should inspect the project, identify reusable systems and propose a migration plan with risks and test evidence.

### 14.3 Content production workflow

ChatGPT can help maintain:

- A shared design vocabulary, stable ID conventions, definition schemas and a canonical content registry.
- Authoring templates for character, species, equipment, ability, board, business, mission and event definitions.
- Batch content design with coherent tags, clear power budgets and original art requirements.
- Validation rules and linting: duplicate IDs, broken references, invalid values, missing assets, unintended stack behavior, inconsistent grade/assignment rules and unreachable content.
- Balance test matrices, economy scenarios and acceptance criteria.
- A content ledger showing proposed, approved, authored, validated, integrated and deprecated records.

Claude and Codex should coordinate implementation and verification responsibilities, with Tommy approving significant design or scope changes. Art, narrative and mechanical data should share stable IDs and references but not require modifying each other for every ordinary addition.

### 14.4 Mobile combat workshop (proposed)

Use one automatic round system for hero expeditions, monster raids and guild parties. Each living unit takes one action in speed order with stable ties. Default to a living target in stable order without requiring rows. Skills can override targeting. Resolve triggered effects in a predictable queue with limits on split, resurrection and retaliation chains. Test simultaneous deaths and establish a draw rule. Distinguish victory, defeat and any surviving health that carries into the next encounter.

First test a hero against three enemies, then reuse those units in a monster raid. Compare one opening strike, a shield and a recurring attack. Test a crowded encounter with repeated units before commissioning larger rosters. Use a small set of poses plus reusable movement, impact and status effects. Keep signature silhouettes visible. Treat each new body shape, animation set and custom script as an explicit production cost.

Replay identical encounters at 1×, 2× and 4×. Compare actions, final HP and rewards. Group minor hits at high speed while preserving visible attacks, defeat cues and decisive abilities. Verify survival, memory use, frame pacing and small-screen legibility on representative phones. These are prototype goals, with no performance results yet.

### 14.5 Combat controls and conditions

Auto-roll and auto-travel pause for player choices including abilities, mutations and reinforcements. Preserve unanswered offers on resume. Combat and ultimates operate automatically by default. Players can take over ultimate timing. Proposed manual behavior holds a full gauge until tapped and queues the ability at the next legal action boundary. Use auto for offline guild battles.

All effects below are approved. Names and mechanical details are drafts. Show plain effects and duration on tap. Share each icon and overlay across all character sprites.

| Effect | Working name | Prototype behavior |
|---|---|---|
| Burn | Scorched | Damage each round |
| Poison | Ink Blot | Stacking recurring damage |
| Freeze | Laminated | Lose an action unless shattered by a hit |
| Shock | Static Cling | Amplify the next lightning hit |
| Bleed | Paper Cut | Take damage when acting |
| Stun | Hole-Punched | Skip the next action |
| Blind | Misprint | Reduce accuracy |
| Silence | Redacted | Disable special skills |
| Weakness | Crumpled | Reduce outgoing damage |
| Vulnerability | Perforated | Increase incoming damage |
| Taunt | Kick Me Sticker | Redirect eligible attacks |
| Regeneration | Self-Adhesive | Restore HP each round |
| Barrier | Bubble Wrap | Absorb damage before HP |
| Haste | Express Delivery | Increase SPD |
| Enrage | Paper Jam | Trade defense for attack |

### 14.6 Damage and balance worksheet (proposed)

Primary stats are HP, ATK, DEF, MAG, RES, SPD and LCK. Retain three training tracks. Physical attacks use ATK against DEF and magic uses MAG against RES. Element is independent of damage type. A flaming sword can deal physical fire damage. Candidate elements are fire, water, earth, wind, lightning, ice, light and darkness.

For a landed hit use attack A, defense D after penetration (minimum zero), skill coefficient S and positive stage constant K fixed for both teams. Set K near expected defense for each stage tier and keep it independent of actual player stats.

    raw = A × S × K / (K + D) × affinity × critical
    damage = max(1, floor(raw + 0.5))

Round once before barrier absorption. Misses and immunities deal zero. Start with S = 1 for basic attacks, affinity 1.25 for weakness, 1 for neutral or 0.8 for resistance, and critical 1.5 on a crit or 1 otherwise.

| A | D | Affinity | Critical | Damage | Hits to clear 300 HP |
|---|---|---|---|---|---|
| 100 | 100 | Neutral | No | 50 | 6 |
| 120 | 100 | Neutral | No | 60 | 5 |
| 100 | 200 | Neutral | No | 33 | 10 |
| 100 | 100 | Weak | No | 63 | 5 |
| 100 | 100 | Resistant | No | 40 | 8 |
| 100 | 100 | Weak | Yes | 94 | 4 |

Examples assume K = 100, S = 1, identical hits, no healing or shields. Full encounter tuning remains outstanding.

**Luck experiments.** Higher LCK wins SPD ties, then a seeded draw settles equal LCK. Set L = LCK / (LCK + 100) for nonnegative luck. Test a 5% × L chance per normal action for one extra basic strike that cannot repeat or generate ultimate charge. Separately test a 10% × L chance for the commander to soften a harmful mystery outcome. Keep visible dice and tiles honest. Low luck leaves base danger intact. Display a clover when luck intervenes. Test favorable defensive rounding separately because it disproportionately affects small hits.

Compare equal-budget builds on fixed stages across luck levels, party sizes and affinities. Record win rate, rounds, playback time, remaining HP, bonus strikes and ultimate usage. Verify automatic play remains viable and training improves outcomes against the same enemies.

### 14.7 Attrition and recovery (agreed)

Survivors carry HP and ultimate energy between encounters within a run. Save and resume preserve both. Resolve pending revival effects before declaring a wipe. Knockouts never delete permanent recruits. Revived units return with zero ultimate energy.

**Monster shift.** A companion stays unconscious until revived. A temporary reinforcement may also be replaced. If the commander falls, suppress the commander aura and let the squad finish. Victory with a standing party member restores the commander at 25% HP. Temporary combat summons alone cannot sustain a last stand. A full party wipe offers one free rescue per shift. Restore the commander at 30% HP. A second unresolved wipe ends the shift.

**Hero expedition.** Offer one free resurrection per expedition at 30% HP. Abilities, familiars where available and rare events can supply additional revivals. Exhausting all rescue options ends the expedition. In both active modes, a rescue resumes the same battle with enemies at current HP and spent abilities preserved. No paid continues or Soul charges. Souls fund voluntary reincarnation.

**Guild.** Fallen adventurers stay down until revived through healing or returned to the Guild. A full wipe ends that sortie and returns the party with earned rewards. If repeat is enabled, recover and redeploy according to the selected rules. The active-mode rescue prompt never blocks offline Guild progress.

**Recovery opportunities.** Sanctuaries, campfire choices, potions, scrolls, revival skills, lap recovery, luck-sensitive fountains and emergency first aid can provide recovery. Tune availability and strength by mode.

**Rewards.** Keep collected Gold, equipment, experience, job mastery, materials, discoveries and event tokens on defeat or victory. Only victory grants the corresponding stage completion rewards and advancement. Clear temporary run abilities when a run ends. Test simultaneous defeats, save and reload during a rescue, aura removal and reward duplication.

## 15. Development strategy — next steps, not release commitments

**Immediate playtest.** Tommy requested a standalone Dungeon Enterprise prototype first to identify gaps. Keep its state separate from the live game. DA-066 still governs integration.

**DA-066 · Approved order.** Use the [Claude handoff](claude/GAMEPLAY_AND_ECONOMY.md#four-mode-scope-review) for the playable boundaries and test questions. Existing releases and saves remain intact. Scope approval leaves integration and release decisions with Tommy and Claude. The team can produce art in parallel. Before implementation, map existing components and saved progress to the revised design, review migration with Claude and test economy and combat separately from the public build.

| Order | Deliverable | Evidence to look for |
|---|---|---|
| 1 | One complete Dungeon Defense board | The player sees a roll, chooses a route, adapts to an invasion and wants another shift. |
| 2 | One complete Hero Expedition | One traveler finishes a 30-day trip. A new combination changes how the next fight plays out. |
| 3 | Dungeon Enterprise with investor prestige | Businesses earn, automate and rebuild faster after a voluntary restart. All three other modes retain progress. |
| 4 | One four-person Guild party | Defaults work immediately. Changing one tactic changes a battle. Regional and endless routes have distinct goals. |
| 5 | Shared progression, gear and characters | Equipment, discoveries and training persist. Each mode stays rewarding alone. |
| 6 | World navigation and storytelling | A story lead offers a reason to move. Leaving and resuming a pending choice works. |
| 7 | Regional expansion, competition and acquisitions | Compare organic growth, absorption and keeping a rival brand. Investors are already in play. |
| 8 | More content and long-term balance | Compare a 15-minute session with three hours in each mode. Add variety and tune progress. |

Step 8 expands content within the four modes. It does not activate the [expansion backlog](EXPANSIONS.md). Reuse common combat and save behavior from the first test. Step 5 connects progression across modes.

### 15.1 Evidence for a successful design

- Each mode has a satisfying independent loop and a reason to return; do not judge success by feature count alone.
- Intended visual and interaction differences between monster board play and hero scene travel are evident.
- Multiple viable roguelite builds exist; abilities resolve predictably and combat speed does not change outcomes.
- Enterprise progression feels exponential. Investor prestige preserves the other modes. No Revenue exchange is needed.
- Guild parties are meaningfully different; automated battles produce explainable outcomes.
- The recruitment roster supports authored identities and varied generated hires.
- Named content and new boards, items, missions or businesses can be added through validated data without per-entry engine rewrites.
- Players focusing on preferred modes remain viable; no compulsory attendance or paid power is needed.
- Cross-faction activity is helpful but does not create a forced hero-versus-owned-dungeon arms race.
- Save/resume, reward grants, migration, inventory and offline accounting remain consistent.

Specific balance thresholds, performance budgets, milestone durations and implementation scope must be defined before the corresponding production task.

## 16. Open questions and design workshop queue

The following topics should be discussed incrementally. Do not force every question into the next conversation.

| ID | Topic | Key question |
|---|---|---|
| Q-01 | Monster board fantasy | Can players read the commander, companions and summons at speed? How much recovery does persistent health need? |
| Q-02 | Defense shift | DA-067 settles route previews and the remaining roll. Which earned movement effects should be available, how often, and what happens to extra steps at the invasion gate? |
| Q-03 | Guild depth | How should checkpoints, repeat settings and optional tactics editing work for a single party? |
| Q-04 | Hero expeditions | How many consequential ability choices fit one traveler’s 30 rolls? |
| Q-05 | Progression structure | How can a player keep making progress in their chosen mode when Market Research or a cross-faction cap would otherwise block them? How do regions and difficulty unlock? |
| Q-06 | Enterprise benefits | Which single passive discovery or optional benefit is worth testing first? Currency exchange belongs to ENT-06. |
| Q-07 | Resource taxonomy | Soul income and reincarnation costs, uses for Gems and Bones, which candidates can be combined or eliminated? |
| Q-08 | Recruitment | Named-character unlock paths, random hires, guarantees, specialties, duplication and assignment rules. |
| Q-09 | Equipment | Final rarity name above Mythic, faction ratio, shared ownership, merge requirements and crafting tiers. |
| Q-10 | Long-term progression | Investor prestige stays inside Enterprise (DA-059 and DA-060). What makes an offer attractive, how much faster should rebuilding feel and how do earlier investors count? |
| Q-11 | Minigames (deferred) | Revisit only if Tommy decides to pursue an expansion. No active design or production tasks. |
| Q-12 | Narrative framing agreed / detailed story deferred | How can a story beat make players want to spend time in a particular activity? What makes it easy to return after a long detour? Plot and exact chapter structure remain open. |
| Q-13 | Own-dungeon raids (deferred) | Isolated experiment only if the independent economies and difficulty curves work first. |
| Q-14 | Project title | Explore a replacement name once the identity of the broader dual-faction game is clear. Keep the working title and repository unchanged for now. |
| Q-15 | Protagonists and combat roster | Hybrid protagonists are approved; what customization is offered, and how do repeatable runs use collectible characters, squads or commander companions? |
| Q-16 | Named ensemble | Which named characters are recurring companions, rivals, staff, regional figures or shared NPCs? Which can be recruited, and how do personal stories and roster ownership relate? |
| Q-17 | Local competition | Do capacity, customer wins and the option to buy a division produce genuinely different strategies? |
| Q-18 | Regional ownership | Which business assets, supervisors, deeds and branch settings carry through investor prestige? Can a player reorganize an acquired company later? |

### Workshop notes: candidate dots to connect next

These are discussion starters, not new approved requirements.

- **World discovery (agreed pillar; mechanics proposed):** One shared map with region-linked mode content. Consider discovery by either faction, independent difficulty per mode and optional regional completion rewards.
- **Dungeon reputation:** A dungeon might attract new varieties of NPC raid parties as its reputation grows. A stronger dungeon could offer better salvage without matching player-owned heroes.
- **Guild knowledge:** Automated guild parties and active expeditions could discover monster patterns or recipe ingredients, while monster operations discover new materials and locations. This provides reciprocity beyond simply funneling money into every system.
- **Optional specialization:** Players may become enterprise enthusiasts, monster-run strategists, active adventurers or party optimizers. Cross-faction rewards should complement those identities, not invalidate them.
- **Staff collection:** Named and procedural recruits can use the same assignment and ability engine while offering a different emotional experience. Story hooks for authored characters are reserved for the narrative discussion.

For Defense, continue with Q-01 and Q-02. The [ownership comparison](ENTERPRISE.md#absorb-or-keep-the-brand) and [acquisition test](ENTERPRISE_PLAN.md) belong to priority 7.

## 17. Revision log

| Revision | Date | Summary |
|---|---|---|
| 0.1 | 2026-12-28 | Consolidated the agreed gameplay redevelopment discussion. Established four modes, guild automation, staff roster model, shared equipment, separate enterprise economy, Gems/Souls/Bones direction, fairness hard lines and data-driven content requirements. Recorded unresolved exchange mechanics, above-Mythic naming and deferred own-dungeon raids/story. |
| 0.2 | 2026-12-28 | Tommy enthusiastically approved the interconnected world/shared regional map (DA-020). Recorded a preference for dedicated monster roguelite play rather than architectural construction, with a lightweight hybrid still open (DA-021). Recorded interest in a future game rename (DA-022), not an approved new title. Updated the monster loop, region content contracts and workshop questions to remove assumptions of mandatory construction. |
| 0.3 | 2026-12-28 | Recorded Tommy's proposed third-party narrator/observer and dual playable protagonists with alternating perspectives (DA-023), distinguished narrative framing from deferred detailed story, and preserved champion/squad/commander combat identity as an open decision (DA-024). Added non-canon illustration and protagonist/roster questions. |
| 0.4 | 2026-12-28 | Tommy approved the narrator telling both sides of the same story (DA-023) and the hybrid authored/customizable protagonist model (DA-025). Added a proposed supporting ensemble cast with distinct narrative/mechanical roles and optional personal arcs (DA-026, pending approval). Monster combat format and detailed narrative remain open. |
| 0.5 | 2026-12-28 | Tommy endorsed the ensemble direction (DA-026), optional personal stories and roster selection for repeatable play. Individual recruits, eligibility and monster combat format remain open. |
| 0.6 | 2026-12-28 | Tommy endorsed the monster run direction (DA-024). Five laps, party limits and persistent health are working playtest assumptions. |
| 0.7 | 2026-12-28 | Added hero jobs, training cycles and stage tuning. Ownership and balance remain open. |
| 0.8 | 2026-12-28 | Tommy approved separate faction training baselines with individual development and monster evolution as the counterpart to jobs. Form switching and inheritance remain proposals. |
| 0.9 | 2026-12-28 | Approved evolution paths, switching, inheritance, named exclusives, Compendium and Soul reincarnation. Recorded mobile production constraint and proposed combat test. |
| 0.10 | 2026-12-28 | Approved combat controls, LCK, affinities and all conditions. Formations remain open. Added proposed names and damage worksheet. |
| 0.11 | 2026-12-28 | Confirmed HP and ultimate carryover and removed equipment durability. Added proposed defeat rules. |
| 0.12 | 2026-12-28 | Approved recovery rules and both Guild destinations. Added draft party, checkpoint, loot and offline rules. |
| 0.13 | 2026-12-28 | Approved four-person Guild parties, full conditional tactics and active hero availability during snapshot-based dispatch. Added rule examples and proposed mobile safeguards. |
| 0.14 | 2026-12-28 | Recorded the Hand-cut Puppet preference and three modular tile studies. |
| 0.15 | 2026-12-28 | Recorded Stitched Squares as the preferred board treatment. |
| 0.16 | 2026-12-28 | Added selected puppet and tile graphics, 40 draft pose pairs and a taped weapon study. |
| 0.17 | 2026-12-28 | Repository snapshot recording DA-049 and DA-050. |
| 0.18 | 2026-12-29 | Added DA-051 through DA-053. Recorded hybrid operations, regional subsidiaries and NPC competition with Goodwill connections. Linked proposed catalog, Cinderpeak acquisition example and staged engineering plan. |
| 0.19 | 2026-12-29 | Tommy chose DA-054. Players can absorb an acquired rival or retain its brand as a subsidiary. Added a proposed comparison and test cases for both paths. |
| 0.20 | 2026-12-29 | Tommy approved DA-055. Players navigate through the world and choose whether to focus, switch or resume. Updated Q-05 and added playtest cases. The earlier GO and rotation plan is superseded for the redesign. |
| 0.21 | 2026-12-29 | DA-056 records how the story guides player interest alongside DA-055. Tommy clarified that grinding for its own sake is a satisfying session. Updated Q-12. No story rewrite or fixed chapter count. |
| 0.22 | 2026-12-29 | Tommy deferred standalone minigames and their progression to a potential expansion (DA-057). Clarified DA-019, section 12, event data and Q-11. |
| 0.23 | 2026-12-29 | Linked the four-mode handoff and replaced draft character labels with roles in the gameplay reference. World and cast names remain provisional. Repaired the tactics heading and corrected the Gems row to match DA-033. All decision statuses are unchanged. |
| 0.24 | 2026-12-29 | Tommy chose incremental RPG combat and exponential Enterprise growth (DA-058). Added a services proposal for the three other modes and a purchase example. Q-06 and all rates remain open. |
| 0.25 | 2026-12-29 | Tommy retained investor prestige and confirmed that only the businesses restart (DA-059, DA-060). Updated Q-10 and Q-18. [Four-mode review](claude/GAMEPLAY_AND_ECONOMY.md#four-mode-scope-review) proposes priorities without changing earlier approvals. |
| 0.26 | 2026-12-29 | Tommy approved the four-mode review and build order. DA-021 moves from open to agreed. DA-061–066 set boundaries for the base game. Track later concepts in [EXPANSIONS.md](EXPANSIONS.md). First discussion covers Defense movement and pacing. |
| 0.27 | 2026-12-29 | Tommy approved hybrid Defense movement (DA-067). Updated Q-02, the fork test and the handoff. The standalone Enterprise playtest comes first. Integration order is unchanged. |

### Update template

For subsequent revisions record:
- Decision ID and previous/new status.
- What changed, why, and who approved it.
- Affected systems, content definitions and dependencies.
- Required follow-up and validation.
- Updated open-question and revision-log entries.

**End of current revision.**

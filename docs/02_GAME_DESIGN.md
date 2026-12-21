# Consolidated game design — v0.2

**Premise:** Dungeon Architect (working title) — Build the dungeon. Break the heroes. Balance the books. You are the founder of a dungeon corporation employing dungeon lords. Establish a branch through a sequence of randomized incidents, hire monsters, construct rooms and traps, automatically fight adventurers, develop outrageous combinations, defeat regional champions, and reinvest in persistent employees and businesses. Eventually each established lord operates their own automated track while the player expands into new territories.

This is the post-workshop design baseline. [PROJECT_LEDGER](../PROJECT_LEDGER.md) controls approval/status; the [P00 spec](05_PROTOTYPE_SPEC.md) limits the first build. Examples and numbers are hypotheses, not balanced rules.

## Inspiration and identity

- Capybara Go! / Rogue Legend: Tommy's gold-standard roguelike feel. Short sequential encounters, simple choices, automated combat, randomized upgrades, equipment and persistent power. Not a direct reproduction; use distinct UI, assets, encounters, mechanics and UI terminology.
- Boss Monster: attract heroes and defeat them with a built dungeon. Dungeon Keeper: recruit monsters and develop a lair.
- Soda Dungeon (beloved, not a direct competitor): party composition, recruitment, equipment, tavern/HQ development, automated battles and dimension loops.
- AdVenture Capitalist: idle businesses, managers, multipliers, passive income, eventually automation tracks.
- Disgaea: collecting and growing almost everything, absurd power ceilings, specialization and equipment investment. Balatro: simple rules producing emergent combinations. Spell Compiler / automation: composable triggers as later inspiration.
- Original design differentiator: heroes are threats, customers and resources; both defense and business are valid builds. Dungeon layouts influence who visits; procedural tastes, jobs and objectives influence routes and outcomes. Develop an empire of independently running lords.

## Experience pillars

Understandable within a minute; one meaningful choice at a time; approximately 15-minute standard session, interruptible and resumable at any time; many viable builds, rare interactions and outrageous scaling; persistent value even on losses; automation as a reward for mastered content, not mandatory disengagement; original absurd corporate fantasy; respect player time. Reach mobile audiences with portrait, one-handed touch. Large vision, small shipped slices.

## Three loops

1. **Incident** (seconds): prepare/forecast → resolve (hero combat, merchant, event, recruit, upgrade, discovery or business) → reward/outcome → optional dungeon change → advance.
2. **Shift** (~15 min): select region/lord/loadout, start small, earn run gold, choose random rooms/upgrades, survive escalating phases and final champion, bank rewards and discoveries. Temporary state resets at settlement; failed run still retains eligible rewards later.
3. **Corporation** (weeks/months): upgrade HQ, hire and equip persistent employees, grow branches and research, unlock lords/regions, hire managers, automate proven operations, expand. Eventually prestige and production chains.

### Vocabulary workshop

**Canonical player-facing terms (DEC-031, Tommy 2026-12-20):** Shift = full run (~15 minutes); Phase = group of incidents (five in the prototype); Checkpoint = phase-end banking/review; Incident = encounter. The 15-incident prototype has three phases. Campaign and prestige labels remain provisional. Legacy engine identifiers, save fields and RNG streams still use the original names. Historical documents use “quarter” for Shift and “shift” for Phase.

| Alternatives for encounter counter | Tone |
|---|---|
| Incidents, shifts, cycles, turns, events | operational |
| Transactions, operations, appointments, work orders, tickets, business hours | business/bureaucracy |
| Interruptions, situations, problems, complications, matters, affairs | comedy |
| Customers, opportunities, milestones | commerce |

Open for Business = start; Resume Operations = continue; Handle Next Incident = next; Performance Review = checkpoint elite/boss; Shift Survived = victory; Operational Failure = defeat; Early Closure = retreat; Shift Report = summary; Corporate Restructuring = prestige; Operational Risk = difficulty; Mandatory Training = daily challenge; Employee Recognition = achievements; Unpaid Overtime = endless; New Employee Orientation = tutorial.

### Encounter generation (standard run candidate)

A standard shift candidate has 40 incidents, four phases of ten. Guaranteed starting construction at 1; construction at 5,15,25,35; elite/performance reviews at 10,20,30; regional champion at 40. The P00 15-incident version is a smaller separate schedule. Intro target 20–25 (5–10m), advanced 50–75 (15–25m), quick challenges 10–15 (3–5m), endless unlimited, future tuning. Normal random slots use weighted pools with prerequisites, not independent pure dice rolls; ensure enough building opportunities, viable options and boss preparation.

| Suggested random-slot type | Weight % |
|---|---:|
| Adventurer combat | 35 |
| Upgrade | 15 |
| Construction | 10 |
| Random event | 10 |
| Merchant | 8 |
| Monster recruitment | 7 |
| Treasure discovery | 5 |
| Business opportunity | 5 |
| Rare encounter | 4 |
| Legendary encounter | 1 |

Weights = 100 before filtering; renormalize eligible rows, handle zero eligible with safe fallback; save selected offers and outcomes before choice. P00 uses only eligible supported types and different explicit weights. Tags alter weights based on rooms, traits, upgrades and prior events without hard-countering every build; e.g., treasure → greedy heroes, undead → paladins, dragons → hunters, traps → disarmers, profit → investors/tax collectors, goblins → unions, magic → researchers/mishaps, low morale → strikes, high reputation → celebrities, escape history → negative reviews/revenge. No mandatory hidden punishment; show known costs, risks, explicit probability when relevant.

Checkpoint review: report heroes processed/escaped, revenue, integrity, casualties, satisfaction, management rating; opportunity to repair, reorganize, equip, spend, expand, adopt directive. Policies: Profit Above All (revenue/risk), Workplace Safety (reduce casualties), Aggressive Expansion (building), Customer Acquisition (hero frequency), Research Initiative (upgrade chances), Cost Cutting (expenses/morale), Mandatory Overtime (power/fatigue), Creative Accounting (volatile finance), Treasure Bonanza (loot/difficulty). Partial incident forecast may reveal general type, class, personality, motivation via reception/intelligence; allow retuning before battle. Auto-advance later pauses for choices, rare/boss encounters, high risk, major loot; never auto-pick consequential choices by default.

## Dungeon construction

**Mobile modular layout; avoid corridor micromanagement.** Start linear (entrance → path rooms → lord/core), add support attachments that occupy separate slots, later branching and specialized wings; no freeform grid in V1. Order matters: spike → poison → goblins weakens hero before melee; blacksmith buffs attached barracks.

```
ENTRANCE -> [Spike corridor] -> [Poison chamber] -> [Goblin barracks] -> [Lord/Core]
                                                        ^
                                                    [Blacksmith]
```

Later branching: reception → treasure/mimic route or undead crypt route → dragon lair → lord. Personalities/motivations drive route preference; signage, illusions, treasure and reputation influence it. Specialized wings: treasure, horror, arcane. Region templates: cave linear; crypt branch; haunted mansion interconnected; dragon mountain wings; wizard tower vertical; corporate HQ departments; labyrinth mutable; underwater environmental restrictions. Grid construction explicitly deferred because it could undermine short phone sessions.

### Building and room anatomy

Blueprint unlocks expand offer pool; random 3-way offers select room or alternative (free milestone or paid merchant/event); insert into valid available slot. Run gold + capacity, later permits for build/expansion (replace permit optional). Rearrange/assign free outside combat when appropriate; demolish no refund or clearly disclosed salvage, upgrade/install trap cost gold. Ordinary changes optional; checkpoint reviews larger changes. No forced rebuild each incident; preview placement bonuses, move/swaps, target support accurately, allow undo prior to combat if safe. Capacity/cost/permit choices testable defaults only.

Room properties: stable type/instance ID, level, rarity, path/support role, occupant capacity, trap capacity, modifier slots, special/adjacency/environment effects, durability (deferred), specialization. Separate room from occupants/traps/equipment/modifiers; fewer art pieces, many combinations. P00 subset only. Room levels initially run-specific; blueprint mastery permanent later. Support rooms are buffs/infrastructure; choose between defense and profit.

| Encounter rooms | Function |
|---|---|
| Barracks, Goblin Barracks | Monster capacity, cheap attackers |
| Spike Corridor | Entry damage |
| Poison Chamber | Status damage |
| Treasure Vault / Suspicious Treasure Room | Lure, gold and theft risk |
| Mimic Chamber/Nest | Treasure ambush |
| Labyrinth | Exhaust/delay heroes |
| Dragon Lair | Elite monsters |
| Crypt | Undead encounters |
| Reception | Forecast, ticket fees and routing |
| Gift shop | Extract money from eligible surviving heroes |

| Support rooms | Function |
|---|---|
| Kitchen | Health, food; later café/poison kitchen |
| Blacksmith | Weapons/equipment; armor forge/enchanting/weapons factory |
| Necromancy Lab | Resurrect/convert defeated heroes into undead |
| Treasury | Income/attraction incentives |
| Hatchery | Recruit/breed |
| Arcane Library | Magic/research |
| Accounting Office | Revenue/efficiency |
| Infirmary | Recovery |
| Soul Refinery | Convert souls |
| Laboratory | Mutation/poison/arcane reactor |

Upgrade branches: improved barracks → War Barracks (power), Goblin Nursery (more), Goblin Factory (traps); Vault → Mimic Nest/Royal Treasury/Cursed Vault; Crypt → Skeleton Factory/Vampire Tomb/Lich Sanctuary; laboratory → mutation/poison/arcane; kitchen → buffet/poison/adventurer café; blacksmith → weapons/armor/enchanting; reception → ticket booth/tourist center/extortion office. Synergies: poison + crypt/undead healing; vault + mimics; smith + barracks; kitchen + dragon; lab + skeleton resurrection; treasury + accountant; slime + mutation lab; library + wizard. Upgrades should change function, not only numbers.

## Automated combat direction

No reflex/action inputs. Player prepares dungeon and chooses encounters/upgrades; combat resolves on its own. 1×, 2×, 4× from start; pause. 8×/16×/instant resolution as possible mastery/QA options. Simulation must be speed-independent; render only meaningful events, readable combat recap/explanation. Heroes enter rooms, entry traps → turns/effects → defeat/exit → next room, final lord/core, surviving heroes may escape/steal/damage. Dungeon lord final fighter is a working experiment. Hero party coordination, physical/magic stats, status effects, equipment and traits expand later. P00 uses a bounded simpler model; combat exact formulas open. Defeated monsters KO for encounter, return before next ordinary incident (working default); permanent death only later if approved, not for early roster. Damage/status persistence between rooms and core health between incidents matters; avoid players losing due to incomprehensible RNG.

Effect queue: explicit timing priority entry/action/damage/defeat/exit, stable tie-breaking, per-event IDs and once guards, capped recursion/chain/action budget; deterministic seeds and replay; simultaneous deaths and boss immunity handled explicitly. Stats registry and threat model in [progression](03_PROGRESSION_REGISTRY.md).

### Builds that break the rules (intended, bounded)

- **Necromancer:** defeated hero → skeleton → death generates souls → resurrection → permanent-in-run attack growth → lich summon.
- **Capitalist:** admissions → gold → upgrades/spending bonus → stronger monsters; treasure rooms attract more; gold automated investments.
- **Poison:** trap applies poison → spread → toxic cloud → undead healed.
- **Mimic:** chest becomes mimic → consumes equipment → strength → duplication/chest generation.
- **Chaos:** random effect triggers another → failed effect earns energy → legendary outcomes mutate room.
- Examples of additional future composable traps: entry → poison cloud → ignite → explosion → skeleton per defeat; monster dies → mana → resurrect + damage. Not a visual programming system in P00/V1 unless explicitly approved.

Three randomized upgrades where possible; common reliability, rare interactions, legendary rule changes. Offer broadly useful choices, weighted tags without forced archetypes. Temporary upgrades interact but guard infinite loops, cap runaway interactions thoughtfully so powerful synergies still feel special.

## Adventurer / procedural identity system

Class = combat role; personality = how they behave; motivation = objective. These independent axes deliberately produce paradoxical combinations (greedy mage, lazy paladin, reckless cleric, heroic necromancer). Origin = name/appearance/regional trait; background = backstory/skills; quirk = unusual modifier; experience = level; equipment = stats/affixes. Eventual pools aspirational: ~20 classes, 25 personalities, 20 motivations, 15 origins, 50 quirks, 25 backgrounds, 10 experience tiers, 500 first names, 500 surnames. 20×25×20×15 = 150,000 base combinations before other attributes; not 150,000 hand-authored assets. Begin tiny P00.

| Class | Behavior / niche |
|---|---|
| Warrior, Paladin | durability/physical; protection/anti-undead |
| Mage, Rogue | elements; trap avoidance/crit |
| Ranger, Cleric | ranged/hunt; heal/cleanse |
| Barbarian, Bard | rage; buffs/disruption |
| Necromancer, Alchemist | summons/revival; consumables/status |
| Monk, Artificer | multihit/evasion; technology/disarm |
| Druid, Warlock | nature/form; curse/sacrifice |
| Summoner, Merchant | companions; negotiation/economy |

| Personality | Mechanical preference (future unless in P00) |
|---|---|
| Greedy, reckless, cowardly, cautious | treasure, danger, retreat, inspect/disable |
| Arrogant, heroic, scholarly, gluttonous | underestimate, protect, magic, food |
| Vengeful, mercenary, paranoid, curious | retaliate, bribe, distrust, investigate |
| Lazy, sadistic, honorable, impulsive | avoid work, vulnerable targets, refuse unfair advantage, unpredictable choices |

Motivations: treasure/wealth, monster hunting, fame, stolen artifact recovery, revenge, research, rescue, employment, religious duty, tourism, debt repayment, lost. Example: Dave, lazy barbarian seeking employment, accepts job offer; greedy rogue seeks vault, cautious mage inspects, reckless paladin advances, cowardly cleric retreats, bard narrates. No one class forces morality.

### Names, dialogue and debugging

Weighted pools by attributes, with about 50 words per large class/personality as a future authoring target, validity filters and deterministic selection. Paladin titles Sir/Dame/Guardian/Templar; mage Professor/Magister/Scholar; rogue Shadow/Whisper/Fingers. Lazy: Snooze/Eventually/Halfhearted/Later; greedy: Coinpurse/Penny/Copper/Moneybags; reckless: Crash/Headfirst/Charges/Breakneck; cowardly: Nope/Tremble/Shivers; arrogant: Magnificent/Supreme/Unmatched; gluttonous: Gravy/Biscuit/Secondhelping. Use ordinary names occasionally for contrast (Kevin). Templates: title + first + trait surname; first + epithet; title + trait; class surname; quirk title; ordinary first; nickname + surname. Examples: Sir Reginald Eventually (lazy paladin), Professor Copperpockets (greedy mage), Bjorn the Reluctant (cowardly barbarian), Dave (lazy warrior), Mortimer Happybones (cheerful necromancer). Unique ID, not unique human name, is primary key.

```json
{"entityId":"ADV-00018429","generationSeed":"84920173","displayName":"Sir Reginald Eventually","classId":"PALADIN","personalityId":"LAZY","motivationId":"FAME","originId":"IRONHOLD","quirkId":"CHRONICALLY_LATE","level":14,"generationVersion":1}
```

Persist resolved attributes/name, generation version and seed, use separate random streams for cosmetic/name vs mechanics so adding a word does not change combat. Future versioning retains original rules/content for historic replays or clearly marks incompatible. Debug search name or ID, show seed/class/traits/AI decisions/damage/encounter history. Dev laboratory can force combinations. Context-dependent dialogue: entering ("Can we get this over with?" vs "I was told there was treasure."), treasure ("Is it heavy?" vs "MINE."), undead, low health, retreat, returns. Extend to monsters, merchants, managers, parties (The Moderately Competent Fellowship), rivals and corporations. Template composition needs grammatical QA (titles, noun agreement, inappropriate combinations). No external AI service required to generate routine content.

### Persistent rivals and reviews (expansion)

Retain notable survivors/escaped heroes' IDs/name, levels, gear, experience and bounded history. Example Reginald: levels 4→12→28→65→140→300→750, becoming champion from recurring encounters; adapt gear to history (poison resistance/mimic suspicion), title from feats (The Unreasonably Persistent, Goblin's Worst Nightmare, Chest Inspector, The Financially Ruined, The Strategically Absent). Avoid unavoidable universal counters. Reputation (treasure paradise, horror, tourist attraction, undead sanctuary, dragon territory, financial institution, death trap, beginner-friendly, legendary) alters visitors, prices and event chances. Surviving hero's review reflects personality + actual outcomes: "Nearly died. Excellent treasure. Would return." / "Chest ate my brother. Refund denied." Reviews influence attraction/reputation, not P00 scope.

## Events and humor catalog

Goblin union (wages/recruit/production); dragon room rental (income/slot); lost hero (directions/recruit/fight); mimic eats accountant (income/promotion); merchant with cursed artifact or egg that hatches dragon; necromancer wants job; inspector (pay/repair), negative review/rematch, wandering bard reputation/danger, skeleton discovers capitalism; permit inspector, collapse, unauthorized renovation, engineering accident, property auction, dimensional anomaly, hostile acquisition, suggestion box, mimic infestation, impossible accounting error. Fraud/absurd unethical bureaucracy is fictional comedic flavor, not instructions for real-world wrongdoing.

Departments: Human Resources (acquiring humans), Monster Resources (hire/fire/promote/transfer/train), Loss Prevention & Customer Retention (don't let heroes leave), QA (trap testing), Legal (curses/contracts), Accounting (missing gold), R&D (workplace hazards), Facilities (dragon damage), Marketing (lure), Customer Service (complaints), Risk Management (casualties), PR (skeleton employees). Sample notification: "Human Resources would like to clarify that the department's name is not a description of its inventory." Tone is absurd, systematic and witty, not merely funny item names. Original layered papercraft cutaway dungeon, readable expressive silhouettes, accessible status icons and clear touch areas. User approved papercraft direction and HQ/marketplace concepts; final production assets and UI remain provisional. See [visual and navigation guide](09_VISUAL_AND_NAVIGATION.md) and [narrative/script brief](10_NARRATIVE_AND_SCRIPT.md).

## Other design choices

Hero defeat versus profit is a potential strategic tension (charge entry, sell gear, defeat/resurrect; souvenirs/escape may cost integrity or stolen loot). Victory: defeat champion, unlock progression, reward; defeat: retain disclosed eligible reward; voluntary closure banks eligible gains with opportunity cost; later insurance may pay safe failure return, but no intentional-loss exploit. Perfect/legendary victories offer bonuses/unique discoveries. No mandatory loss/monetization loops. See economy, progression, backlog and milestones.

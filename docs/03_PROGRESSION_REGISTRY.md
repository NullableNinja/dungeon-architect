# Progression registry & scaling

The long-term vision is "everything can grow, specialize and eventually be automated." This does **not** mean implement every track at once. Registry is the authoritative inventory of proposed progression, not an implementation checklist for P00. All numeric examples are provisional. Track IDs below are stable for documentation; do not create save fields until the track is implemented. Keep source, scope, persistence, cap, reward, reset and tests explicit in each future contract.

## Layers

| Layer | Example | Reset |
|---|---|---|
| Operational | Run gold, layout, temporary room levels, modifiers, integrity, recruits, directives | Quarter settlement |
| Individual | Lord/roster monster, equipment, manager mastery, unlocks | Permanent unless explicitly reincarnated |
| Corporate | HQ, branch capacity, businesses, research, collection and region unlock | Permanent unless expressly restructured |
| Prestige | Growth potential, equity, patents | Retained across clearly specified resets |

P00 has no permanent economy, roster or XP loop; only temporary upgrades and level-generated opponents. D03 starts permanent RPG tracks, D04/D05 business tracks. V1 values and caps must be motivated by playtest. Economic power should not eliminate strategy at frontier difficulty; early content should become easy with growth (no adaptive player-level matching).

## Master registry

### Characters

| ID | Track | Earn / effect | Scope / stage |
|---|---|---|---|
| CH-01 | Lord level | XP, stats | Permanent D03 |
| CH-02 | Lord mastery | Run milestones, playstyle objectives, unlocks automation | Permanent D05 |
| CH-03 | Lord rank | Promotion | Expansion |
| CH-04 | Lord skills | Skill points/specialization | D03 simple / expand later |
| CH-05 | Monster level | Combat XP | Permanent roster D03; run recruits temporary |
| CH-06 | Species mastery | Use species; unlock options | Expansion |
| CH-07 | Evolution | Materials + milestones, role change | Expansion |
| CH-08 | Rarity | Ascension | Expansion |
| CH-09 | Affinity | Compatible coworkers, bonuses | Expansion |
| CH-10 | Companion level | XP | Expansion |
| CH-11 | Manager level | Operate businesses | D04 basic; expansion detailed |
| CH-12 | Manager rank | Promotion | Expansion |
| CH-13 | Employee proficiency | Assigned jobs | Expansion |
| CH-14 | Adventurer level | Region/threat generation, later experience | P00 per encounter; expansion persistent |
| CH-15 | Adventurer class mastery | Recurring use of class | Expansion |

### Equipment

| ID | Track | Method | Scope / stage |
|---|---|---|---|
| EQ-01 | Equipment level | Enhancement materials or XP | D03 |
| EQ-02 | Rarity | Ascension | Expansion |
| EQ-03 | Quality | Refinement | Expansion |
| EQ-04 | Affixes | Enchant/reroll | Expansion |
| EQ-05 | Weapon/equipment mastery | Family use | Expansion |
| EQ-06 | Socket capacity | Upgrade | Expansion |
| EQ-07 | Rune level | Fusion/XP | Expansion |
| EQ-08 | Artifact level | Specialized resources | Expansion |
| EQ-09 | Awakening | Achievement milestones | Expansion |
| EQ-10 | Set mastery | Use sets | Expansion |
| EQ-11 | Trap level | Enhance | D01 run subset / D03+ |
| EQ-12 | Trap mastery | Successful triggers | Expansion |

### Dungeons

| ID | Track | Method | Scope / stage |
|---|---|---|---|
| DG-01 | Dungeon level | Successful operations | D05 |
| DG-02 | Room level | Construction investment | P00/D01 temporary minimal; never silently permanent |
| DG-03 | Blueprint mastery | Build/use room | Expansion |
| DG-04 | Room specialization | Branching upgrades | Expansion |
| DG-05 | Blueprint rarity | Ascension | Expansion |
| DG-06 | Capacity | Milestones/building | D01 run, D05 region |
| DG-07 | Integrity | Repairs/structural upgrades | P00 run HP; expansion structural |
| DG-08 | Reputation | Reviews, outcomes | Expansion |
| DG-09 | Regional mastery | Challenge completion | D03/D05 |
| DG-10 | Difficulty | Player-selected tiers | D03 baseline |
| DG-11 | Environment mastery | Operate regional conditions | Expansion |
| DG-12 | Automation | Research/mastery | D05 |

### Corporation

| ID | Track | Method | Scope / stage |
|---|---|---|---|
| CO-01 | Corporate level | Company-wide achievements | D04 |
| CO-02 | HQ level | Infrastructure | D04 |
| CO-03 | Department | Investment | Expansion |
| CO-04 | Business levels | Repeat purchases | D04 |
| CO-05 | Branch level | Reinvest/operate | D05 |
| CO-06 | Branch mastery | Objectives | D05 |
| CO-07 | Franchise | Expansion | Expansion |
| CO-08 | Research level | Investment | D04 basic, expansion depth |
| CO-09 | Automation level | Manager/tech capabilities | D05 |
| CO-10 | Reputation | Company activity | Expansion |
| CO-11 | Corporate rank | Milestones | Expansion |
| CO-12 | Prestige | Optional restructuring | Expansion |
| CO-13 | Production efficiency | Research/infrastructure | D04 base/expansion |
| CO-14 | Storage | Warehouse upgrades | Expansion |

### Collection

| ID | Track | Method | Stage |
|---|---|---|---|
| CL-01 | Monster compendium | Species discovery | D03 |
| CL-02 | Adventurer compendium | Class/personality discovery | D03+ |
| CL-03 | Equipment collection | Discovery | D03 |
| CL-04 | Room collection | Blueprints | D01/D03 |
| CL-05 | Artifact collection | Discover artifacts | Expansion |
| CL-06 | Regional collection | Explore regions | D03/D05 |
| CL-07 | Encounter collection | Discover events | D02+ |
| CL-08 | Recipe collection | Crafting discoveries | Expansion |
| CL-09 | Achievement level | Complete achievements | D06+ |
| CL-10 | Museum | Donate discoveries | Expansion |

Collection progression, capacity, reputation, rarity and ranks are distinct from numeric XP; don't reinvent or impose a level curve on everything. Multiple tracks per object must add meaningful decisions, not duplicate inflation. Keep UI progressive (display only unlocked/relevant tracks).

## Level and threat curve

Level generation is independent of player's current level. Candidate components: regional base + incident progress + selected risk tier + encounter rarity/tier + bounded seeded variation + recurring hero growth. Use actual budgets to tune party composition/skills/equipment and avoid stacking every multiplier twice. Reputation attracts more dangerous *types/tiers*, not automatic level matching. Stronger lords may obliterate early dungeons.

| Region (illustrative, not final campaign order) | Adventurer levels |
|---|---:|
| Abandoned Basement | 1–10 |
| Goblin Cave | 5–25 |
| Forgotten Crypt | 20–50 |
| Haunted Mansion | 40–80 |
| Underground Fortress | 70–125 |
| Dragon Mountain | 100–200 |
| Arcane Citadel | 175–350 |
| Demonic Realm | 300–600 |
| Corporate Hell | 500–1,000 |
| Interdimensional Dungeon | 1,000–2,500 |
| Dungeon at End of Time | 2,500–9,999+ |

Other GDD settings: volcanic stronghold, floating castle, wizard tower, underwater ruins, infinite labyrinth. Region introduces mechanics/environment/class rather than just inflated HP. Standard 40 incident shift threat budgets 1.0×/1.5×/2.2×/3.2×; early solo heroes/basic gear/few skills, later parties, enchanted kit, resistances, coordinated skills. These are budgets, not direct global stat multipliers. P00 uses simpler explicit region progression.

Ordinary XP candidate: `ceil(100 * L^1.35)` to advance from L to L+1. Both XP awards and cost progression must be simulated jointly; no stated time-to-level is validated. Example approx: L1=100, L10≈2,239, L100≈50,119, L1000≈1,122,019. Use integer rounding convention in engine and tests, not hardcoded table values. Character/equipment XP polynomial or material costs; business purchases exponential; mastery by use/objectives; promotion by milestone; research by tiers; collection by discoveries; automation by capability; prestige by thresholds. Unlock 10/25/50/100/250/500/1000/2500/5000/9999 and higher are aspirational milestones (specialization, new skill, ascension, mastery, equipment, legend, reincarnation, mythic, transcendence, increased ceiling), not guaranteed V1. Level 25k/100k+ aspirations only.

Generic progression definition (future D03+, not P00):

```json
{
  "progressionId": "DUNGEON_LORD_LEVEL",
  "scope": "ENTITY",
  "persistence": "PERMANENT",
  "startingLevel": 1,
  "maximumLevel": 9999,
  "curve": {"type":"POWER","coefficient":100,"exponent":1.35},
  "experienceSources": ["COMBAT","INCIDENT_COMPLETION","CHAMPION_DEFEAT"],
  "milestones": [{"level":25,"unlockId":"ADVANCED_SPECIALIZATION"}]
}
```

Do not generate 60+ independent level systems. Support multi-level gains, precise rounding, configurable/versioned definitions, migration when curves change, idempotent awards, overflow/NaN safety, debuggable logs and test simulator. Use separate model for enormous business numbers; don't conflate XP with arbitrary-precision money. Later achievements unlock vertical stats, horizontal options, mechanical changes, automation.

## Combat and economic stat registry

Candidate primary stats: HP, ATK, MAG, DEF, RES, SPD, ACC, EVA, LCK (P00 subset: HP/physical attack/defense and magical attack/resistance as needed; speed/tie break simple). Secondary: critical chance/damage; armor/magic penetration; lifesteal/regeneration; block chance/strength; status application/resistance; counterattack; multi-hit; cooldown reduction; healing efficiency; summon capacity. Add only when it creates a strategic choice with clear UI and deterministic behavior. Final formulas must specify units, caps, operation order, rounding, min and overflow behavior.

Economic: gold find, loot find, rarity find, soul harvest, research yield, operating efficiency, customer attraction/retention, construction efficiency, employee productivity, insurance recovery. Track bonuses explicitly in ledger rather than creating arbitrary nested multipliers.

## Hybrid ownership and evolution

Player starts with lord and limited permanent roster employees chosen by loadout; temporary recruits join through random events, shops, rooms, and offers. Eligible recruits may receive permanent employment offers at settlement (approved design, D03). Each owned monster stable individual ID/level/equipment; non-owned recruits distinct instance. Temporary run injuries/status/room state reset; permanent XP and eligible loot bank at settlement with idempotency. No silent equipment duplication when transfer/recruit, and no permanent death without separate approval. Use limited party slots and simple equipment assignment; later automatic equips, saved layouts, bulk upgrades. Duplicates can become evolution progress/materials, transparent conversion. 

Illustrative evolution tree: Goblin → Hobgoblin → Chief → Warlord (combat), Engineer → Inventor → Technocrat (traps), Accountant → Auditor → CFO (economy). Future "Career Change" / "Professional Reinvention" / "Mandatory Retraining": level 1000 → level 1, growth potential 100%→125%, retains collection/species mastery/learned mastery; gains future potential but temporarily weaker. Promotions: Unpaid Intern, Associate, Specialist, Senior Specialist, Manager, Director, VP, SVP, EVP, Board Member, Too Big to Fail. A level 9,999 skeleton might be Executive VP of Calcium Acquisition.

Equipment QA mode (later): stress test durability, damage assessment, enchantment inspection, defect, unauthorized mutation, QA boss increases potential. Rusty Sword → Questionably Functional Sword → Certified Workplace Hazard → Legendary Liability → The Reason We Have Insurance. Original mode not a copy of a specific game's item dungeon. Favorite gear should remain worth investing in.

## Simulation tools

XP reward/curve timelines (time to milestones, no droughts), headless battle distribution (not just wins), loot/drop rate, difficulty, economy buys/production, offline/clock rollback, prestige, procedural identity, room combinations, build diversity, monster & recruit/transfer invariants. Generate deterministic charts/CSV from configuration. Simulations identify issues, not prove fun. Full progression and extreme numbers deferred until their gate.

## 2026-12-21 candidate.2 implementation overlay
See [DEC-035 campaign rules](19_CAMPAIGN_MOBILE_EXPERIENCE.md) for authoritative provisional runtime behavior: banked stage/XP, dungeon level, tier every 100 stages, prestige seals, carnival and relay, expanded room capacity. Room specialties and shift upgrades are run-local; prestige retains company assets and event history. Earlier registry proposals are not automatically implemented.

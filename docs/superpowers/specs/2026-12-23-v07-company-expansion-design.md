# Dungeon Architect v0.7 — "Company Expansion": Directors, Item Audits, Investor Buyout, Case Files, Daily Briefing, Strategy Board, Divisions

**Decision:** Tommy, 2026-12-22: "I agree with all of your ideas, please design them and implement them." Builds on v0.6 (Corporate Hell, Forge & Treasury). Numbers marked *(Claude call)* are tuning targets checked by the simulator.

## 1. Why
- Tommy wants depth and longevity like Capybara Go, Rogue Legend, Disgaea, AdVenture Capitalist and Monopoly GO, in this game's own voice (a corporation in Hell), not pets.
- Ideas Claude proposed and Tommy approved (all seven):
  1. Directors (demons as management);
  2. Item Audits (Disgaea Item World);
  3. Investor Buyout (prestige);
  4. Case Files album;
  5. Daily Shift Briefing;
  6. Strategy Board talent tree;
  7. Expansion Divisions.

## 2. Phasing *(Claude call)*
- **v0.7a:** Directors, Item Audits, Investor Buyout, Case Files, Daily Briefing, Strategy Board. Each stands alone but shares the company save.
- **v0.7b:** Expansion Divisions. It needs Investor Buyout as its unlock and a second board ruleset, so it ships after 7a is stable.

## 3. Directors — demons are management
- **Who:** each dungeon theme's Lord (`dungeons.json` `lordName`; e.g. Grumbles the Goblin King, Countess Overdue, Baron Compound Interest, The Grand Clog, Forgemaster Overtime, Archmage Red Tape) joins as a **Director** the first time you clear a dungeon of that theme. Six Directors exist.
- **Tenure:** clearing a later dungeon of the same theme (dungeon 7 repeats basement, and so on) grants **+1 Tenure**, which is +10% Director stats.
- **The Director's Chair:** a dedicated slot in each dungeon's Dungeon Heart, on top of the boss slots. One Director per chair, and a Director sits in one dungeon at a time.
  - The seated Director fights in the final-boss battle as a boss unit (crew side, `boss: true`).
  - Their **aura** applies to every battle in that dungeon.
- **Stats:** `base = 3 × goblin_grunt base` scaled by `1.12^(level − 1) × (1 + 0.1 × tenure) × rank stat multiplier` *(Claude call)*.
- **Levelling:** levels cost **souls**: `round(20 × 1.18^(level − 1))`. Max level = 25 × rank.

| Theme | Director | Aura (whole dungeon) | Ability (every 3rd action) |
|---|---|---|---|
| basement | Grumbles the Goblin King | Goblins +20% attack | **Mob Rule**: all crew +30% speed for 2 actions |
| crypt | Countess Overdue | Burn, poison and bleed +50% | **Late Fees**: drains 8% max HP from every hero, healing herself |
| vault | Baron Compound Interest | Raid pot +25% | **Compound Interest**: hits for 1.2×, +20% per previous use |
| sewer | The Grand Clog | Heroes start each fight poisoned | **Backflow**: poison every hero, ×2 if already poisoned |
| foundry | Forgemaster Overtime | Traps +40% damage | **Overtime**: crew deal ×1.5 damage for the rest of the fight (Overtime starts early) |
| tower | Archmage Red Tape | Freeze chance +15% for all ice effects | **Bureaucracy**: freeze every hero once |

- **Text and art:** ChatGPT provides full-body art (idle and action) and portraits (resource list D1). Until then, the theme's board art plus a crowned monster placeholder.

## 4. Item Audits — the Item World
- Any item can be **audited**: a dive into its own floors to raise **Mastery** beyond level 100.
- `ItemInstance.mastery: number`, default 0. Effective level for stats is `level + mastery`; the level cap stays 100, but mastery is uncapped. Merges keep max(mastery).
- **An Audit run:**
  - Choose the item, then a crew of up to 4 monsters. Default: the item's wearer plus the strongest monsters in the break room.
  - Floors are single battles against **Internal Auditors**, generated adventurer parties scaled by `rarityMult × (1 + 0.15 × floor) × itemLevel/20` *(Claude call)*.
  - Each floor cleared gives **+1 mastery**; every 10th floor is a **Senior Auditor** boss giving +3 mastery plus bones.
  - HP carries between floors, with a 30% heal after each floor.
  - The run ends when the crew falls or the player cashes out. Mastery gains are kept either way.
- **Entry fee:** bones, `round(20 × RARITY_COST[rarity] × (1 + item.mastery / 10))`.
- **Deepest floor reached:** recorded per item, shown as "Audited to floor N".
- **Reuse:** the battle engine as-is; no new board.

## 5. Investor Buyout — repeatable prestige (approves design v0.5 §15)
- **Unlock:** clear dungeon 8. The Company tab shows **Sell to Investors** with a preview of shares.
- **Shares:** `floor((deepest cleared − 5) ^ 2.2)` new shares per buyout; they accumulate. Each share is **+2%** gold, XP, bones and monster stats (multiplicative bucket).
- **Resets:**
  - gold, company attributes and rank;
  - dungeons (back to dungeon 1, boards rebuilt), supervisors, the Daily Briefing streak;
  - monster **levels** (back to 1).
- **Keeps:**
  - every monster (identity, personality, gear, loadout pins);
  - inventory with levels and mastery;
  - souls and soul tuning;
  - the Strategy Board, bones, gems and chest pity;
  - Directors (levels kept, seats cleared);
  - Case Files and lifetime stats.
- **Ceremony:** a boardroom scene, the investors' pitch, a signed share certificate with stamps.
- **Open (defaults applied, Tommy may override):** monsters reset to level 1 *(Claude call: the standard prestige feel)*.

## 6. Case Files — the album (Monopoly GO stickers)
- Every hero you **down** files a card. Cards are keyed by appearance id (216 looks), so the album is the **Rogues' Gallery**: 8 pages, one per class, 24–29 cards each.
- Story parties add **Special Cases** cards: one per authored story party (12 now), filed on defeating that party, plus champion cards.
- `CompanyState.album: Record<cardId, number>` counts copies.
- **Rewards:**
  - completing a page: 30 gems plus a Rare Chest;
  - Special Cases complete: a Legendary Chest;
  - duplicates: each 5 duplicate copies can be **shredded** for 1 gem.
- **UI:** Company tab → Case Files: a binder with pages, card grid (silhouette when missing), page progress and a "Shred duplicates" button.

## 7. Daily Shift Briefing
- **Three objectives per day.** "Day" is the local date (yyyy-mm-dd); a new day re-rolls from the company seed and the date.
- Objectives come from **templates over existing counters**. Progress is the current counter minus the snapshot taken at briefing start. `CompanyState.daily: { date, objectives: { id, kind, target, base }[], claimed: boolean[] }`.
- **Kinds:**
  - down N heroes (N 6–20);
  - down N heroes of class X;
  - win N raids (1–3);
  - upgrade N rooms or traps;
  - hire N monsters;
  - merge N items;
  - open a chest;
  - collect supervisor income;
  - herd the party through N of your traps.
- **Rewards:**
  - each objective: 5 gems;
  - all three: a free Supply Crate;
  - a streak of 7 consecutive complete days: +20 gems *(Claude call)*.
- **UI:** a clipboard card on Home ("Today's Briefing · 1/3"), opening a drawer.

## 8. Strategy Board — talent tree
- **Four branches** of 10 nodes, bought with **souls** at `round(15 × 1.35^(nodesOwned))` *(Claude call: price grows with total nodes, so branch order matters)*. Each node requires the previous node in its branch.
- **Operations:** trap damage +8% per node; room level bonus +1% per node; build costs −4% per node; node 5 adds a 4th build option; node 10: traps also apply their status twice.
- **HR:** hire cost −5% per node; monster XP +6% per node; node 5 gives +1 slot in every minion room; node 10 gives +1 slot in every boss room.
- **Finance:** gold +5% per node; supervisor income +8% per node; theft −5% per node; node 10: thieves never take items.
- **R&D:** skill damage +6% per node; node 3: card shrines offer 4 cards; node 6: raids start with a random level-1 skill; node 10: evolutions happen at level 4.
- **UI:** Company tab → Strategy: four vertical lanes of nodes in gold deco frames, with current and next effect and cost.
- **Old soul tuning:** stays as-is (the flat per-stat track).

## 9. Expansion Divisions (v0.7b)
- **Unlock:** after the first Investor Buyout.
- A **Division** is a parallel company branch with its own endless dungeon track, board rules and party types, sharing the crew, gear, Directors and currencies.
- **Purgatory Postal Service:**
  - parties carry **parcels**; delivery tiles score them;
  - new tile kind `sorting` (the party loses a turn);
  - `dead_letter` (you steal a parcel for gems).
- **Hell's Kitchen:**
  - a **heat** meter rises each turn; at 100 every battle starts in Overtime;
  - new tile kind `walk_in` (freeze the party);
  - `grill` (burn).
- The Divisions screen (Company tab) switches the Home dungeon list between divisions.
- **Art and text:** resource list D7.

## 10. Cross-cutting
- **Save:** additive fields, repaired to defaults on load (`directors`, `mastery`, `shares`, `album`, `daily`, `talents`, `division`). The save format version stays 2.
- **Simulator:** the policy player buys talents, levels Directors, does an audit run when an item hits level 100, and claims dailies (simulated days = 4 hours of play each).
- **Pacing targets:**
  - first buyout around 25–35 h;
  - the second run reaches the previous deepest dungeon in under half the time;
  - gems from dailies plus the album are about 60% of gem income.
- **Tests:** each feature's engine rules (costs, unlocks, resets, determinism, save repair). UI tests render each new screen.

## 11. Approaches considered
1. **Ship the seven as one huge drop.** Rejected: too much at once to review or tune; Divisions depends on Buyout.
2. **v0.7a (six features) then v0.7b (Divisions)** (chosen).
3. **One feature per version.** Rejected: too slow for Tommy's momentum. The features are independent enough to build in parallel.

## 12. Employee careers (from ChatGPT's PR #10 proposal; Tommy, 2026-12-22) — v0.7a
- **Career grade** derives from a monster's level and shows as its title. Each grade adds a small permanent bonus *(Claude call: +2% all stats per grade above Intern)*.

  | Level | Grade |
  |---|---|
  | 1 | Intern |
  | 10 | Associate |
  | 25 | Specialist |
  | 50 | Senior Specialist |
  | 75 | Lead |
  | 100 | Principal |
  | 250 | Distinguished |
  | 500 | Legend |
  | 1000+ | numbered Legendary distinctions |

  Monster level caps move from `20 × rank` to `25 × rank + 25 × renewals` *(Claude call)*, so later grades are reachable.
- **Specialisation** (`MonsterInstance.career?: string`): chosen once on reaching Associate, from 3 paths per monster type (PR #10 table). Respec costs gems.

  | Type | Paths |
  |---|---|
  | Goblin | Enforcer (+15% crit), Safety Inspector (traps in its dungeon +10% damage), Foreman (room upgrades in its dungeon −10% cost) |
  | Slime | Absorption Specialist (shield on start), Recycling Specialist (+bones per fight), Sanitation Lead (cleanses one status per fight) |
  | Shaman | Arcane Auditor (ignores 20% resistance), Elemental Technician (+1 skill level in fights), Ritual Coordinator (heals the post 10% after each fight) |
  | Skeleton | Claims Medic (heals +30%), Records Archivist (+20% XP to its post), Compliance Officer (heroes −10% attack) |
  | Mimic | Revenue Collector (+10% raid gold), Vault Custodian (vault grabs −50%), Procurement Lead (better loot rarity) |
  | Imp | Campaign Blaster (AoE specials), Brand Hexer (weaken on hit), PR Director (memo choices pay +50%) |
  | Ogre | Enforcer (taunt + 20% HP), Security Specialist (+def/res), Shift Marshal (all crew +10% speed) |
  | Spider | Toxic Relations (poison stacks), Benefits Specialist (+5% stats for the post), Recruitment Lead (hires −10%) |

  Exact numbers are tuned by the simulator. Path names and flavour come from ChatGPT (resource list D8).
- **Career Renewal** (personal prestige, optional):
  - available at the level cap;
  - resets the monster to level 1 and keeps name, look, personality, gear, career and loadout pin;
  - grants **+1 Renewal star**: +10% all stats, permanent, also kept through Investor Buyouts;
  - costs souls `round(50 × 2^stars)`.
- **Art (incremental, per PR #10):**
  - **now:** grade badges (9) and a promotion burst effect;
  - **later:** career outfit accents at Lead and Principal for a pilot of 8 monsters (32 frames) before expanding.
- **UI:** the personnel file shows grade, career and stars, and a "Choose your career path" card at Associate. A Renewal button appears at the cap, with a confirmation that it's optional and what's kept.

## 13. Expanded Roster — 8 → 32 monster types (Tommy, 2026-12-22: "we need like dozens of types of demons") — v0.7a
- **Types are data plus an ability kit.** A type is `{ id, role, attack, base stats, special, taunt?, targetsBack?, rarity, unlockRank }` in `MONSTERS`, with its text in `monsters.json` and its looks in the monster library. Missing text or art falls back to a placeholder, so a type never blocks on content.
- **New specials (battle.ts):**

  | Special | Effect |
  |---|---|
  | `charm` | target hero's next action hits its own ally |
  | `raise` | revive a fallen coworker at 30%, once per fight |
  | `regrow` | heal 6% max HP every action, ×2 below half HP |
  | `gaze` | freeze the highest-attack hero |
  | `howl` | all crew +20% attack for 2 actions |
  | `scream` | stun all heroes, 40% chance each |
  | `cleanse` | remove statuses from an ally and heal it |
  | `hoard` | damage +1% per 1,000 gold banked, capped +50% |
  | `trapcraft` | passive: traps in its dungeon +15% |
  | `counter` | strikes back 50% when hit |
  | `drain` | lifesteal 50% on hit |
  | `multi` | hits 3 random heroes at 0.5× |

- **Rarity and unlock:**

  | Tier | Rarity | Unlock | Hire price | Types |
  |---|---|---|---|---|
  | Common | existing 8 | rank 1 | ×1 | the current 8 |
  | Uncommon | 8 types | rank 2 | ×2 | Hellhound Courier, Gargoyle Night Guard, Kobold Trap Technician, Orc Union Rep, Mummy Records Clerk, Gremlin IT, Cultist Compliance Officer, Will-o'-wisp Consultant |
  | Rare | 8 types | rank 4 | ×4 | Succubus Sales Rep, Lich Accountant, Minotaur Middle-Manager, Werewolf Night-Shift Lead, Banshee Receptionist, Plague Doctor, Brimstone Golem Doorman, Wraith Auditor |
  | Epic | 4 types | rank 6 | ×8 | Fallen-Angel Chaplain, Beholder Auditor, Djinn Concierge, Chimera Cross-Department Liaison |
  | Legendary | 4 types | gem **Hiring Contracts** only (Treasury: 150 gems, guaranteed legendary-type recruit, pity like chests) | — | Hydra Board Member, Dragon CFO, Kraken Logistics Chief, Archdemon Vice President |

  The tavern rolls each candidate's rarity by rank *(Claude call: rank 6 is 50 / 30 / 15 / 5 % across common / uncommon / rare / epic)*.
- **Careers:** each new type gets 3 specialisation paths (§12), designed with ChatGPT.
- **Art:** a first pass of 6 looks per new type (144 looks; 288 idle/action frames), in the monster-library format (manifest `monsterId` = new type id). Resource list D9.
- **Balance:** the simulator hires across tiers; rarity raises base stats by `1.0 / 1.15 / 1.32 / 1.52 / 1.75`. Pacing bands are re-checked.

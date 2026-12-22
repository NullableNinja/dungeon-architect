# Dungeon Architect v0.4 — Monster Crew design

**Decision:** DEC-037 (Tommy, 2026-12-22). This replaces the hero-route board (DEC-036) and the v0.3 system pile as the direction of the game. v0.4 is a rebuild of the core game, not a patch. Rules marked *(Claude call)* are Claude's proposals inside Tommy's direction; numbers are tuning targets that the economy simulator must hit, not final values.

## 1. The game in one paragraph

You run a dungeon company. Your crew of monsters, recruited in a local tavern ("Now Hiring: goblins, no experience necessary"), fights off ever-stronger parties of adventurers in side-on auto-battles. A **shift** is a Capybara Go / Rogue Legend–style run: waves of adventurer parties, with a pick-one-of-three upgrade after every wave. Between shifts you spend gold and souls on the company. Company **attributes** level up at an ever-rising cost until the company earns its next **corporate rank**. Monsters gain levels, wear **loot taken from defeated adventurers**, and that gear levels 1–100 and merges into higher rarities at the **Blacksmith**. Floors never end. Later ranks unlock offline auto-defence, side businesses with managers and an investor prestige, and a dice board of daily rewards.

## 2. Why (Tommy's own words, summarised)

The v0.3/hero-route builds felt like "a game someone made in five minutes": no depth, no quality mobile feel, no reason to keep playing, and beaten in a couple of hours. Tommy wants a Capybara Go / Rogue Legend backbone with his own content and spin, plus:
- Soda Dungeon: assemble a party, with endless auto-played levels.
- Monopoly GO: the habit-forming layer.
- AdVenture Capitalist: managers and investor prestige.
- Disgaea: absurdity, and levelling everything.

## 3. Pillars
1. **Watching your crew win is the core fun.** Team battles must be readable, punchy and funny within 30 seconds of the first launch.
2. **Number go up, for months.** Every currency has a sink with a rising cost curve; progression is designed in weeks, not hours.
3. **Everything levels.** The company, monsters, gear, and later businesses and floors.
4. **The game opens up as you rank up.** New buildings and systems unlock by corporate rank, so the first session is simple and day 30 is deep.
5. **Absurd corporate fantasy, played straight.** Humour lives in names, descriptions, barks and gear, never at the cost of clarity.

## 4. Non-goals (v0.4)
- No paid randomness, energy timers, ads or pay-to-win (DEC-019 stands).
- Businesses/managers/prestige and the dice board are designed here but built after the core is fun (section 12).
- The old token board, hero-route floor, doctrines, v0.3 HQ panels and museum are retired from the v0.4 app; their code stays in git history.

## 5. Anti-goals (failure even if it works)
- Beatable in an afternoon, or a wall the player hits on day one.
- Fights that are long strings of 1-damage hits.
- Screens that read like web forms (no native dropdowns in core flows).
- Gear or monsters that become useless trash with no merge or level path.

## 6. Core loop

```
Tavern (hire / level crew) ─▶ Shift on Floor N: 10 waves, pick 1 of 3 cards after each
        ▲                                   │  loot: gold · souls · gear · monster XP
        │                                   ▼
Company (attributes → rank) ◀── Blacksmith (gear levels, merges) ◀── spend
```

### 6.1 Shift (the run)
- **Floors** are numbered 1, 2, 3, … without end. A floor is 10 **waves**: waves 1–4 and 6–9 are ordinary parties, wave 5 is an **elite** party, and wave 10 is a **champion** party (a named boss leading a party).
- Each wave is one **team battle** (section 7). Winning a wave gives gold, souls and monster XP, and may drop one item. Then the player **picks 1 of 3 upgrade cards** (run-only buffs; duplicates stack).
- Between waves every monster recovers 25% of max HP *(Claude call)*. A knocked-out monster revives at 25% HP for the next wave.
- **Losing** (crew wiped) ends the shift: run cards are lost; gold, souls, items and XP already earned are kept. **Clearing wave 10** unlocks floor N+1 and pays a floor-clear bonus.
- Target pacing: about 15–25 seconds per wave at 1×, and 5–8 minutes per floor including picks. Speeds are 1×, 2× and 4×; outcomes don't depend on speed (DEC-015).
- The player may restart any cleared floor (for farming) or the highest unlocked one.

### 6.2 Upgrade cards
- About 36 cards in three rarities (common 70%, rare 25%, epic 5%); each offer shows three different cards. Effects come only from the effect list in section 10.4.
- Card effects stack within a shift and reset when it ends.

## 7. Team battles
- **Sides:** the crew (up to 3 monsters at rank 1, 4 at rank 2, 5 at rank 5) versus an adventurer party (1–4 by floor and wave). Side-on view: crew on the left, adventurers on the right.
- **Turn order:** each unit has an action gauge that fills by SPD; a full gauge acts and resets. Deterministic; ties break by side (crew first), then slot.
- **Targeting:** attacks hit the front-most living enemy unless a role says otherwise. Tanks draw hits (taunt); casters hit the lowest-HP enemy; healers heal the lowest-HP ally.
- **Damage:** `damage = power × 100 / (100 + defence)`, rounded, minimum 1. Here `power` is ATK for physical attacks or MAG for magic, and `defence` is DEF or RES to match. Crit: chance CRIT%, multiplier `1.5 + CRITDMG%`. Dodge: chance DODGE% to take 0. Fights are tuned to finish in about 6–12 actions per unit, so hits are big and readable, not 1s.
- **Abilities:** every monster and adventurer class has one special that fires every Nth action (N = 3 by default) from a fixed list of mechanics (section 10).
- **Bounds:** a battle ends at 120 total actions; if both sides still stand, the crew is exhausted and **loses** the wave *(revised 2026-12-22: the economy simulator showed tanky crews clearing any floor by outlasting the cap)*.
- **Determinism:** seed = shift seed + floor + wave; same inputs give the same event log. The event log drives all animation, as today.

## 8. Company attributes and ranks

### 8.1 Core and sub-attributes
| Core (gold) | Sub-attributes (souls fine-tuning) |
|---|---|
| **Might** | ATK, CRIT DMG |
| **Grit** | HP, DEF |
| **Hustle** | SPD, DODGE |
| **Luck** | CRIT%, GOLD FIND |
| **Sorcery** | MAG, RES |

- **Core levels cost gold.** Each level **compounds** its scaling sub-attributes for every monster (Might ×1.04 ATK per level; Grit ×1.04 HP and ×1.03 DEF; Hustle ×1.01 SPD; Sorcery ×1.04 MAG and ×1.03 RES), and adds points to crit, crit damage and dodge (+0.25–1 per level) and +3% gold find per Luck level. Compounding keeps level 100 worth as much as level 10 against compounding adventurers *(tuned by simulator)*.
- **Sub-attribute fine-tuning costs souls**, is permanent, and adds `+2%` per level to that one sub-attribute *(Claude call)*.

### 8.2 Costs (the "first hit is free" curve)
- Core level cost: level 1 is free; level L costs `round(c0 × g^(L−1))` gold with `g ≈ 1.10` *(target band 1.08–1.15)*. Pure doubling was rejected: it passes 1,000,000 gold by level 21 and walls the player within a day.
- Each **rank-up** multiplies future core costs by a rank step (≈1.6) and adds a large permanent bonus, so ranks are the big jumps and levels are the steady climb.
- Soul fine-tuning: `round(s0 × 1.15^L)` souls.

### 8.3 Ranks (corporate ladder)
- Rank R caps every core at `10 × R` levels. When all five cores reach the cap **and** the player has cleared the rank's **performance review floor** (3, 10, 20, 32, 45, 60, 75, 90, 110, 130, 150), they can file for **Promotion** *(review floor added 2026-12-22 after simulation: it lets floors pace ranks without walling progress)*: a rank-up ceremony, a permanent ×1.15 multiplier to all crew stats, a higher cap, and an unlock.
- Twelve ranks to start (names written by ChatGPT, section 10.5). Rank unlocks *(Claude call)*:

| Rank | Unlock |
|---|---|
| 1 | Tavern, floors, Company attributes, 3 crew slots |
| 2 | 4th crew slot, souls fine-tuning |
| 3 | **Blacksmith** (gear levelling and merging) |
| 4 | **Unpaid Overtime** (offline auto-defence of the best cleared floor) |
| 5 | 5th crew slot; tavern stocks rare monsters |
| 6 | Businesses and managers (section 12; locked "coming soon" in v0.4) |
| 7 | The Board (section 12; locked) |
| 8 | Investor prestige (section 12; locked) |
| 9–12 | Bigger multipliers, deeper monster level caps, absurd-tier gear |

### 8.4 Pacing targets for the simulator (cumulative active play)
| Milestone | Target |
|---|---|
| Rank 2 | 20–40 minutes |
| Rank 3 (Blacksmith) | 1–2.5 hours |
| Rank 4 | 3–6 hours |
| Rank 5 | 6–12 hours |
| Rank 6 | 12–24 hours |
| Rank 8 | 30–60 hours |

*(Ruling 2026-12-22: the first draft mixed days and hours, e.g. rank 3 at 1–2 h but rank 4 on "day 2" at 30 min/day, which contradicts itself. Targets are now cumulative active hours; offline income (R4+) will shorten calendar time later.)*
These are pass/fail checks for a seeded simulator (`tests/v04-economy.test.ts`), using a sensible spending policy. Adventurer party power grows about 7–9% per floor, plus jumps at elite and champion waves; player power must keep pace only if the player keeps spending.

## 9. Crew, tavern, gear, blacksmith

### 9.1 Monsters (crew)
- Hired at the Tavern for gold (cost rises with each hire). The tavern shows 3 candidates, refreshed after each shift (free) *(Claude call)*. Eight monster types in v0.4 (section 10.1), with four unlocking at rank 1 and the rest by rank.
- Monsters gain **XP** from waves; levels come automatically. The level cap is `20 × rank`. Stats are `base × 1.03^(level − 1)`, then the company attribute and rank multipliers, plus gear.
- Each monster has **three gear slots**: weapon, armour, trinket.

### 9.2 Gear
- **Source:** loot from defeated adventurers. Each won wave has a drop chance (≈35%, elite 70%, champion 100%) for one item. LUCK raises rarity odds slightly. Drops roll an item from the catalog (section 10.3) and a rarity.
- **Rarities and multipliers:** Common ×1, Uncommon ×1.5, Rare ×2.2, Epic ×3.2, Legendary ×4.6, Mythic ×6.6, **Absurd** ×9.5 (merge-only, rank 9+).
- **Levels 1–100 with gold** (the same rising-cost idea: `round(e0 × 1.07^(level−1) × rarityCostMult)`). The item stat is `base × rarityMult × (1 + 0.10 × (level − 1))`, so even a level-100 wooden sword is a respectable meme build.
- **Merging (Blacksmith):** 3 copies of the same item at the same rarity make 1 copy at the next rarity. The result keeps the highest level of the three, so no gold is wasted. Equipped items can be merged. Locking an item protects it from merges and sales.
- **Before rank 3** gear can be equipped but not levelled or merged; the Blacksmith building shows "Opens at Manager".
- **Inventory** holds 200 items; excess common and uncommon items auto-sell for gold *(Claude call)*.

### 9.3 Adventurers
- Eight classes (knight, mage, cleric, rogue, ranger, barbarian, bard, paladin) with roles and specials. Personalities modify them (+/− small stats) and give names and barks. Parties scale by floor: size 1–2 on floors 1–3, up to 4 by floor 10, and elites/champions get bonus stats.
- **Champions** (wave 10) are named characters with a fixed class, cycling every 10 floors with escalating stats and titles.

## 10. Content contract (shared IDs; ChatGPT writes text, Claude owns mechanics)
Fixed IDs used by code, data and art file names. Text fields are written by ChatGPT; numbers and mechanics are Claude's.

### 10.1 Monsters
| ID | Role | Attack | Special (mechanic, Claude) | Unlock |
|---|---|---|---|---|
| `goblin_grunt` | bruiser | physical | every 3rd action: double strike | R1 |
| `slime_intern` | tank | physical | taunts; every 3rd action: absorb shield 20% max HP | R1 |
| `goblin_shaman` | caster | magic | every 3rd action: hits all enemies for 60% MAG | R1 |
| `skeleton_clerk` | support | magic | every 3rd action: heals lowest-HP ally 35% MAG×2 | R1 |
| `mimic_accountant` | bruiser | physical | first attack each wave crits; +gold on kill | R2 |
| `imp_marketing` | caster | magic | every 3rd action: −20% enemy ATK for 3 actions | R3 |
| `ogre_bouncer` | tank | physical | taunts; 25% chance to stun the attacker for 1 action | R4 |
| `spider_hr` | caster | physical | every 3rd action: poison 3 ticks of 25% ATK | R5 |

### 10.2 Adventurer classes
`knight` (front tank), `mage` (AoE magic), `cleric` (healer), `rogue` (fast, crits), `ranger` (hits the back row), `barbarian` (high ATK, low DEF), `bard` (buffs the party's SPD), `paladin` (tank with a self-heal). Champions: `champion_paladin`, `champion_archmage`, `champion_bard`.

### 10.3 Gear catalog
60 items: 20 weapons, 20 armour, 20 trinkets. Each has a `statProfile` from the fixed list (ATK, DEF, HP, MAG, RES, SPD, CRIT, CRITDMG, DODGE, ATK_SPD, HP_DEF, MAG_RES, GOLDFIND). Claude maps each profile to base numbers.

### 10.4 Upgrade card effects (allowed list)
`stat_pct` (stat ∈ atk, def, hp, mag, res, spd, crit, critdmg, dodge), `heal_after_wave`, `revive_once`, `lifesteal`, `thorns`, `gold_pct`, `souls_pct`, `double_strike_chance`, `shield_start`, `execute_below`. Each carries one integer `value` (a percentage).

### 10.5 Ranks, attributes and voice
- Ranks: 12 entries (title, one-line description, promotion speech).
- Attributes: the fixed IDs `might`, `grit`, `hustle`, `luck`, `sorcery` with flavour descriptions.
- Barks: personality and monster lines for entering, critting and being knocked out; tavern hire lines.

## 11. Presentation (quality bar)
- Portrait, one-handed, with a bottom tab bar: **Floor · Crew · Company · Blacksmith · Tavern**. Locked tabs show their unlock rank.
- The battle stage is a landscape arena band in the upper half; cards, rewards and speed controls sit below.
- Every hit gets a punch animation, a damage number, a crit flash and a KO poof. Rank-ups get a full-screen promotion ceremony. Gear rarity is shown by frame colour, glow and label.
- **Sound** is required for v0.4 quality (hits, crits, coins, level-up, rank-up, UI taps). It may come from small original procedural Web Audio effects if no assets are available *(Claude call)*. It's mutable, and the setting persists.
- Haptics through `navigator.vibrate` where supported, with a toggle.
- Numbers abbreviate (1.2K, 3.4M, 5.6B, …, then aa, ab) for Disgaea-scale values.

## 12. After v0.4 (designed now, built later)
- **Unpaid Overtime (R4, in v0.4 if time allows):** the best cleared floor auto-defends while you're away, earning gold, souls and XP at 50% of the active rate, capped at 8 hours, claimed on return.
- **Businesses and managers (R6):** dungeon side-businesses (gift shop, souvenir stand, tavern franchise, haunted B&B) run on timers; hire a manager to automate one. Income feeds the same gold sinks.
- **Investor prestige (R8):** "Sell to investors". Reset floors, attributes and businesses (keeping crew, gear and souls) for investor shares that multiply all income.
- **The Board (R7):** dice earned from shifts and daily play move a piece around a board of rewards, collection sets and timed events; it never replaces the core loop.

## 13. Engineering approach
- New, self-contained code in `src/v04/`: a pure TypeScript engine in `src/v04/engine/` and React UI in `src/v04/ui/`. `src/main.tsx` renders the v0.4 app. Old code stays in the repo (its tests keep running) until removed in a later cleanup.
- Content lives in JSON at `src/v04/content/` and is validated by tests against TypeScript schemas. Art lives in `src/v04/art/` as WebP; until ChatGPT's art arrives, placeholders come from existing atlases.
- New save key `dungeon-architect:v04:company`, versioned envelope, never touching old saves. Battles are deterministic and seeded; the save stores state plus the active shift's seed and choices.
- Tests: battle determinism and bounds, the cost curves, rank gating, merge rules, save round trip, content validation, and the economy simulator pacing targets (section 8.4).

## 14. Approaches considered
1. **Rebuild the core in a fresh module, keeping the repo, stack and deploy (chosen).** v0.3's engine assumes rooms, boards and solo heroes; adapting it would drag that shape into a team-battle game. Same React/Vite/TypeScript stack and Pages deploy, so nothing is lost operationally.
2. Evolve the v0.3 engine. Rejected: its core assumptions (solo hero, rooms in order, board incidents) are exactly what made it feel thin.
3. Switch to a game engine (Phaser/PixiJS) now. Deferred: React plus CSS animation can reach the quality bar for a portrait auto-battler; revisit if frame rate on phones demands it (DEC-014).

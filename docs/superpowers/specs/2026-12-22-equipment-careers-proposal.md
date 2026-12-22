# Dungeon Architect — Equipment mastery and employee career design

Date: 2026-12-22 (America/Chicago). Author: ChatGPT / Codex (design and art). Owner: Tommy (product decisions); Claude (implementation and integration). Status: **proposal**, except explicitly approved decisions below. This is a companion to the v0.5 raid-board design and art production brief, not a replacement. Do not ship new mechanics merely because an art batch exists.

## 1. Decisions and observed behavior

| Topic | Decision/status |
|---|---|
| Loot pool | Tommy approved theme-weighted dungeon pools rather than merging different items in a family. Current Claude implementation: deterministic per-theme pool up to 60, favorites weighted 3×. Keep exact-item merges. |
| Departure loot | Tommy explicitly said EVERY adventurer drops equipment when they leave the dungeon. In Claude's latest implementation defeated heroes drop gear but survivors keep gear. Resolve this mismatch: every departing survivor pays gear too. Proposed initial rule: defeated heroes drop all carried gear; each survivor surrenders at least one carried item as an exit toll (champion additional item handling TBD). Each award once per hero/item, no reroll or duplicate payout. |
| Souls | Defeated heroes become a glowing collectable soul and pay souls once even if their party succeeds; surviving exits pay no soul. Visual and receipt should match. |
| Grounding | Tommy dislikes floating characters. Claude reports front/back rows on a floor band with contact shadows and nameplates. Require feet alignment with floor, at every speed and crowd size, not arbitrary image-center positioning. |
| Employee prestige | Tommy selected optional prestige that permanently strengthens the same employee, not mandatory reset or replacement. Preserve personal identity and favorites. |
| Scale | Mobile-first, meaningful ~15 min sessions, resumable; near-infinite progression. Use explicit milestones and unlocks, not an artificial short content ceiling. |

As-built snapshot inspected: 60 gear definitions (20 weapons, 20 armor, 20 trinkets; 13 stat profiles), seven rarities (Common, Uncommon, Rare, Epic, Legendary, Mythic, Absurd), level 1–100, three identical-copy merging; company has 12 ranks and Blacksmith unlocks at company rank 3. Existing combat looks include 192 monster appearances. These counts describe the inspected build, not future caps. Keep IDs/save data stable; Claude owns authoritative schemas.

## 2. Equipment: collection × investment × specialization

The long game is building favorite items, not constantly invalidating them with larger numbers.

- **Identity:** a fixed item definition and family; standalone art per definition, not per stat roll. The existing three gear slots are enough initially. Families describe gameplay: blades, axes, polearms, ranged/foci (weapon); light/medium/heavy/robes (armor); tokens, charms, accessories, office relics (trinket). Do not change existing IDs to fit categories.
- **Quality:** keep the seven rarity tiers. Common can be useful as a foundation; rarity is readable through UI treatments, never required inside icon art. Proposed affix capacity: Common 0, Uncommon 1, Rare/Epic 2, Legendary/Mythic 3, Absurd 4. Final tables need simulation.
- **Level:** existing 1–100 local levels. Use gold/materials and meaningful raid rewards rather than demanding endless duplicates for every level.
- **Mastery:** optional reforge at local level 100, returning local level to 1 and adding one mastery band; display effective mastery level (100 × reforge count + local level). E.g. R1 L1 = mastery 101, R9 L100 = mastery 1000. Preserve the item, rarity, identity, locked affixes and accumulated power; a reforge unlocks modest new specialization choices. No mandatory downgrade. Eternal investment with finite rarity art.
- **Build identity:** bounded pools of affixes (offense, defense, recovery, economy, support), curated legendary effects that change behavior, and later small set bonuses. No proc chains without limits, no mandatory single BiS set. Example concepts: Unpaid Overtime (blade; controlled bonus attack), Clipboard of Unreasonable Authority (trinket; first shield refresh), OSHA Violation (armor; retaliate on block). These are proposed names, not reserved IDs.

### Loot, Blacksmith, and marketplace

Use stable, well-telegraphed theme-weighted pools; show favored items and dungeon source in the collection detail. With 60 items, random drops alone can still take time, especially exact-rarity duplicates. Measure duplicates per hour, median/p90 time to useful merge by rarity, no-donor dry streaks, and inventory pressure. Adjust weights or schedules before adding complex pity systems. Later: targeted work orders tied to ordinary raids (no separate mandatory minigame); choose item family/theme or a featured definition, with clear guarantee and capped rewards. Keep general loot relevant.

Three identical copies of the same definition/rarity remain the merge recipe. Preserve the selected target's investment and identity; the two donors must be unlocked and unequipped and never silently selected if invested. Preview result, cost, rarity, stat changes, donor loss and next action; reject invalid operations transactionally. Confirm before consuming rare or upgraded stock. Do not require all three copies to have identical random affixes. Exact upgrade/rarity recipe behavior remains current until Claude proposes a migration.

Inventory: item instances with stable IDs; stack only truly identical, uninvested stock if safe. Search/filter by slot, source, rarity, equippable, duplicate count and locked/favorite. Protect equipped and locked items from auto-sell and salvage. Sell to fund dungeon operations; later offer salvage for bounded crafting material recovery. Player chooses sell versus keep versus fuse versus equip. One-tap comparison and batch preview, not five menus. No real-money requirement. Loot receipts list gear from survivors and defeats separately from souls, including loss and interrupted-run recovery.

### Delivery slices

1. Correct departure loot and persistence; validate drop pools/duplicates; existing inventory/Blacksmith/marketplace work as one loop.
2. Gear inspection and lock/favorite/compare; selected-target merges and safe batch actions. First playable depth: upgrade/merge/equip/raid without friction.
3. Repeatable mastery vertical slice on a small representative subset; extend data-driven to all gear after progression simulation.
4. Curated affixes and distinctive effects, sets and targeted orders only after core loops prove fun. Avoid adding hundreds of items whose only distinction is +1 damage.

## 3. Employee careers: a person, not a disposable card

Keep four separate progression axes: experience level (what they can do), grade (career status), specialization (how they contribute), personal renewal/prestige (long-term investment). Company rank and future company prestige are separate; do not use one ambiguous "rank" field. Existing hire/look, class and personality systems remain. Employee grade milestones are proposals:

| Cumulative career level | Grade | Purpose |
|---:|---|---|
| 1 | Intern | Learn the job |
| 10 | Associate | First passive |
| 25 | Specialist | Pick one career path |
| 50 | Senior Specialist | Deeper path perk |
| 75 | Lead | Room/team synergy |
| 100 | Principal | Optional first Career Renewal |
| 250 | Distinguished | High-investment recognition |
| 500 | Legend | Major visual distinction |
| Beyond | Legend + distinctions | Repeatable, scalable milestones |

Cumulative career level tracks investment across renewals; local level may optionally reset within a band but power remains at least equivalent before choosing renewal. Level gates grant access; performance reviews add role-relevant achievements (damage dealt, allies protected, healing, support uptime, resources generated, or room operations). Do not penalize support and noncombat staff for low kill counts. No forced promotion choices or irreversible mistakes without preview; allow a reasonable respec rule. Initially implement one passive per specialization, not a full talent tree.

### Proposed specializations (8 existing combat archetypes; labels subject to current canonical class mapping)

| Archetype | Path A | Path B | Path C |
|---|---|---|---|
| Goblin grunt | Enforcer (damage) | Safety Inspector (guard) | Foreman (room efficiency) |
| Slime | Absorption Specialist (tank) | Recycling Specialist (loot) | Sanitation Lead (cleanse) |
| Goblin shaman | Arcane Auditor (debuff) | Elemental Technician (damage) | Ritual Coordinator (team buff) |
| Skeleton | Claims Medic (heal) | Records Archivist (utility) | Compliance Officer (defense) |
| Mimic | Revenue Collector (money) | Vault Custodian (guard) | Procurement Lead (loot) |
| Imp | Campaign Blaster (burst) | Brand Hexer (curse) | PR Director (buff) |
| Ogre | Enforcer (damage) | Security Specialist (tank) | Shift Marshal (team protection) |
| Spider | Toxic Relations (poison) | Benefits Specialist (support) | Recruitment Lead (team synergy) |

These are career concepts, not a claim that current abilities already exist. Map actual roles before coding. Office staff can eventually get noncombat paths and manager automation milestones based on meaningful contributions. Do not force all staff to fight for XP.

### Career Renewal (optional employee prestige)

At a major milestone (first proposed at cumulative level 100), offer a review: continue normally or renew. Keep the same employee ID, randomized name, appearance ID, personality, history, grade, specialization, equipment and assignment. Bank accumulated progress and award a permanent, capped-per-effect specialty boost or token toward a choice; local XP-band restart is optional, not a loss of power. Career level and total renewal count remain visible. Define later renewal criteria with escalating effort and meaningful choices; avoid trivial repeated resets. Preview before/after, confirm, preserve across reload. Company prestige operates on different scope and needs its own spec (e.g. major dungeon milestone); do not make employee renewal reset a company or dungeon.

## 4. Art scaling and visual evolution

Identity is precious. Do not regenerate a new random face at rank up. The paper-cut style, same eye/face shape, silhouette, body proportions, paper grain and layered shadows are the anchor. Existing cosmetic look ID is immutable for that employee.

Phase A: code-drawn grade badge, nameplate or rank plaque, subtle promotion burst; show the career path on profile. No new sprite required. Keep effects out of the footprint, grade legible in small mobile cards. Avoid randomly pasting helmets and equipment onto an unrelated image.

Phase B: selected enhanced sprites derived from exact base references. Propose two cosmetic milestones (e.g. Professional at Specialist, Executive at Principal) and 8 representative looks, each idle + attack pose for a **32-frame pilot**. Preserve facial identity, proportions, facing (right for canonical source), color palette, canvas cell, scale, visual foot baseline (roughly y=225 on 256 px cell; match existing atlas conventions), and contact-shadow contract. Add tailored clothing/accessories and visual detail with rank, not simply larger figures. Use per-look+cosmetic-tier mapping and original look+badge fallback when a variant is missing. Upgrade poses must be visually coherent. Never change mechanics because a cosmetic variant is absent.

If all 192 existing combat looks received eight distinct grade sheets with two poses per grade, that would be 3,072 frames; this is why we pilot first. Expand only if visual quality and size budgets hold. Add animation poses later according to Claude's asset contract, not duplicated sheets for every level. Item icon art follows approved art brief: stable IDs, standalone symbols, rarity UI, optional select L50/L100 variant if justified; art changes do not implicitly add game mechanics.

## 5. Dungeon pacing: avoid the exponential cliff

In the inspected source src/v04/engine/data05.ts, required raids = round(5 × 1.25^(dungeon-1)). This reaches 37 at dungeon 10, 347 at 20, 3,231 at 30, 280,260 at 50, and 19,636,373,861 at 100. This is mathematically incompatible with reaching stage 100 in a reasonable play span.

Proposed correction: cap clears-per-dungeon near 20–25 (exact curve to simulate), then difficulty increases via enemies, mechanics, boss milestones and flexible builds rather than billions of repeats. Consider a short 5–10 raid early progression, faster first meaningful unlocks, and major milestone roughly every 100 stages (not a committed calendar). Distinguish dungeon stages from individual raids, employee career levels and item mastery levels. Benchmark manual/auto timings, offline earnings, manager automation and likely hours to first prestige. Test increasing difficulty without effectively requiring impossible rolls. Use finite bounded chance, defense mitigation, cooldown/proc frequency and crit rules; large cumulative currencies/stats require safe numeric representation beyond JS integer precision. No unrestricted exponential multiplicative synergies. Show next reward and progress; resumable and fair at 1×, 2×, 4×.

## 6. Implementation ownership / acceptance checklist

Tommy approves the numbers, humor, priorities and playtest results. ChatGPT supplies design, naming/copy, concept art and validated asset source, reviews cross-system coherence. Claude controls runtime schemas, balancing, migrations, integration, tests and Pages publication. Confirm IDs and exact visual contract before production. Follow the shared PROJECT_LEDGER and each actor's worklog, refresh before every commit, no overwriting other agents' updates.

- [x] Capture Tommy's theme weighting and optional same-person prestige preferences; identify all-departure loot discrepancy.
- [x] Audit existing equipment scope and progression formula; propose bounded pacing.
- [ ] Claude: verify survivor exit award and one-time defeated loot/soul receipts (success, loss, reload/abandon, auto-roll, multiple speeds); exact champion rule review.
- [ ] Claude: test stage baseline against each crowd/layout and soul substitution at all speeds.
- [ ] Claude: simulate raid curve and duplicate availability with actual weighted pools; publish tuning evidence.
- [ ] Tommy: review equipment mastery and career grade/path/renewal proposals before implementation.
- [ ] Claude: design migration that preserves inventory, gear assignments, XP, employee IDs and appearance. Validate safe number representation.
- [ ] Claude: ship one complete equipment investment loop and career grade vertical slice; test with mobile layout and save/resume.
- [ ] ChatGPT + Claude: select approved representative visual references and agree pilot manifest before producing redesigned sprites.
- [ ] Claude: integrate pilot variants with fallback, profile rank display, foot baseline, animation speed and memory checks.
- [ ] Tommy: playtest session(s); verify meaningful further progression after three runs, manager automation, and a coherent raid → inventory → upgrades → stronger roster → deeper raid loop.

No new runtime mechanics or gameplay deployment in this design commit. Approval of the above concepts is not approval of every numerical example. Future project ledger entries must record implemented behavior and deviations from this proposal.

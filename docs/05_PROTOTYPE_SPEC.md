# P00 — The Playable Experiment (implementation contract)

**Goal:** a small original playable web roguelite within one or two focused implementation bursts if possible, not a generic framework or full V1. Tommy can play in phone browser, provide feedback and optionally share a limited preview later. No time guarantee. This is the newest prototype scope, superseding the older ten-incident/2-lord v0.1 and full 40-incident D02 proposals.

**Status:** reversible author-proposed defaults below for first implementation, not approved final game balance. Owner may choose technically equivalent implementations, record differences and test evidence; material gameplay changes require confirmation. Questions: exact lord/core fight, room limits, KO and encounter curve to validate. Keep rules/data versioned so adjusting them is straightforward.

## Content budget (not quotas for later art)

1 lord (Goblin King), 1 region (Abandoned Basement), 3 monsters, 3 classes, 4 personalities, 4 room types, 3 traps, 10 randomized temporary upgrades, 5 random events, 15 incidents, 1 champion. Temporary-only units, no persistent roster, HQ, research, businesses, managers, prestige, branching, production art, online accounts, paid services or elaborate AI. Motive/origin/quirk may be optional identity fields, no behavior needed initially. Use original simple CSS/placeholder art, no asset dependency or imitation of reference UI.

## Playable flow

Start screen → new quarter (show generated seed, optional user seed for dev) / resume → choose first room → automatic encounters and choices → elite reviews → final champion → summary → replay.
Phone-first single screen scrollable sections, sticky navigation/actions, never horizontal page overflow; room cards in ordered vertical path with optional attached support. Header shows incident count, HP/integrity, gold, current threat; next/choice actions; visible hero class/personality and meaningful perks; battle log/reason and results. Buttons: pause, 1×, 2×, 4×; no timer while making choices. Dev instant resolve distinct from normal player speed. No need for PixiJS before simple combat works.

## Initial provisional rules and content

Use data IDs and schema. Proposed seed fixture: `demo-001`. Integer stats/values for predictable tests, all editable in a single content source.

| Dungeon entity | HP | ATK | DEF | Notes |
|---|---:|---:|---:|---|
| GOBLIN_KING | 40 core HP | 5 | 2 | Final defense; core health same as lord HP in P00, persists |
| GOBLIN_GUARD | 14 | 4 | 2 | Recruitable melee; start assigned in barracks if chosen |
| SPIDER | 10 | 3 | 0 | First attack applies poison 2×2 turns |
| MIMIC | 12 | 5 | 1 | Bonus +2 first attack vs Greedy |

| Hero class | Level 1 HP | ATK | DEF | Ability |
|---|---:|---:|---:|---|
| WARRIOR | 18 | 4 | 2 | No special, reference |
| MAGE | 14 | 6 | 0 | Ignore 1 physical DEF (abstract prototype spell) |
| PALADIN | 20 | 4 | 3 | +1 ATK while at or below 50% HP (placeholder; anti-undead later) |

P00 threat level `1 + floor((incident-1)/5)`; non-champion HP +4×(L−1), ATK +1×(L−1), DEF unchanged. Elite +4 HP/+1 ATK; final champion named e.g. Dame Terribly Professional (Paladin, Reckless, L4, 32 base-from-level HP + 6 bonus = 38, +2 ATK beyond level scaling, DEF 3). Solo heroes only in P00. Threat independent of player power.

Personality: GREEDY (mimic bonus/explain visits suspicious boxes); RECKLESS (entry trap takes +1 direct damage); CAUTIOUS (entry trap direct damage reduced by 1, min 0); LAZY (first normal hero action in each encounter reduced by 1 ATK, min 1). Classes and traits separate, every combination valid; name templates class title + first + trait surname etc, occasional plain name. IDs and seeds durable; use separate cosmetics RNG stream. No path selection until branching. Show exact trait on hero preview/log.

| Room | Type | Cost | Capacity/effect |
|---|---|---:|---|
| SPIKE_CORRIDOR | Path | 12g | Entry 4 direct damage, 1 trap slot, no occupant |
| GOBLIN_BARRACKS | Path | 16g | 2 occupant slots, 1 trap slot; on first build includes Goblin Guard only if pending free starter/explicit recruitment reward |
| MIMIC_NEST | Path | 16g | 1 occupant (free Mimic on starting room selection or explicitly included build reward), trap slot, Greedy synergy via occupant |
| BLACKSMITH | Support | 14g | Attach to one occupied path room; occupant ATK +2; no path traversal |

Start 25g, 40 core HP, choose one of three path rooms free (barracks/nest include their one starter; spike starts without monster but receives recruited Guard waiting for later placement). All other recruitments disclosed; no hidden duplicate unit. Path capacity max 3, support max 1. Start with 3 path slots and one support slot unlocked after first shift review; choose construction offers, pay costs unless explicitly free, build in valid slot; if no usable option, offer skip/upgrade instead. Free rearrange/swap/assign between incidents; allow removal only by explicit confirm, no mandatory costs for free movements, no gold refund. Unassigned recruits held in simple run roster. Support follows assigned room by instance ID rather than index; on removal detaches, player reassigns. Current combat layout locked. One simple trap per eligible path room, no stacking beyond slots. No permits until D02 tuning.

| Trap | Cost | Effect |
|---|---:|---|
| DARTS | 6 | Direct entry damage 3 |
| POISON_DART | 8 | Apply poison: 2 damage at start of next 2 hero turns |
| NET | 5 | Skip first upcoming hero turn (single use per encounter) |

Room entry applies room effect then installed trap, with personality modifier to direct damage. Trap resets per encounter. Poison refreshes to max remaining duration (no additive stacks), starts on subsequent hero turn; tick before attack, no tick after defeat. DOT bypasses DEF. Net prevents normal action but not poison tick. Trap and status source shown in log. Future status framework (burn, freeze, shield etc.) not implemented unless approved.

### Minimal combat state machine

1. Pre-battle snapshot dungeon + hero seed/stats; freeze edit controls. Core HP stored persistently. For each path room in order, apply entry effect and trap, then process defeat checks. If hero defeated, player wins encounter. Empty room advances.
2. Each occupied room: living monsters act in explicit roster order, one attack each round; hero acts once if alive, targeting first living monster. Damage `max(1, attack - max(0, defenderDef - penetration))`; direct damage outside this formula as defined. Hero class modifiers, personality, support buffs and poison apply from data in documented sequence. At start of hero action tick status; skip if net. Check defeat after every damage event. All units KO at 0 HP; no negative HP. No simultaneous actions in P00.
3. Defeated monsters do not fight again within this encounter. Hero proceeds only after all monsters there KO; retains HP/status across rooms. Max 50 rounds per room; if reached, mark timeout with deterministic visible loss/retreat for hero (record this fallback for tuning, not a silent infinite loop).
4. If hero reaches lord/core, alternate lord attack and hero action using same timing; poison may tick; core HP = lord HP. If core 0, quarter lost. If hero defeated, win encounter with core remaining. After encounter living/KO ordinary monsters return to full HP, transient statuses clear; core HP persists. Lord attack stat unchanged unless upgrade affects it. Victory can occur even with core damage. Reward +8g regular hero defeated, +12g elite, +20g champion; no permanent payout in P00. Failed/abandoned summary records progress, no reward claim twice. Champion defeat with core >0 wins run.
5. Sim engine produces structured event records (entry, trap, attack, damage, KO, room exit, reward, settlement) with stable sequence IDs and source/target. Deterministic seed stored; animation and pause/speed consume event stream but never decide outcomes. Persist an event cursor/phase, reward transaction id and combat state or deterministic snapshot + immutable replay sufficient to resume precisely. On speed change/skip, no duplicate dispatch. Defeat simultaneous tie handling future (P00 sequential).

### Upgrade draft (choose up to 3 eligible, no duplicate same ID in offer)

| ID | Effect (run only) |
|---|---|
| U_GOBLIN_TOOLS | Guard ATK +2 |
| U_TOUGH_HIDE | All monster max HP +3; heal added HP outside combat |
| U_TIGHT_SCHEDULE | Lord ATK +2 |
| U_HAZARD_PAY | Direct entry trap damage +2 |
| U_TOXIC_VENTS | Poison tick +1 |
| U_CUSTOMER_FEES | Regular/elite win gold +3 |
| U_CHEAP_BOLTS | Trap costs −2, min 1 |
| U_BREAK_ROOM | Restore core 6, cap max |
| U_EXTRA_STAFF | Recruit one Guard if roster cap 4 not full |
| U_BETTER_CHEST | Mimic ATK +2 |

Prefer no repeat upgrades in P00 beyond eligible repeatable recovery, choose skip if none, avoid dead offers (e.g., no poison bonus if impossible to acquire poison; guards can still be recruited). Default non-repeatable. Show effect and gold price, always legal choice/continue.

### Five random events

- Goblin Union: pay 5g → recruit Guard (if capacity) or decline.
- Suspicious Egg: pay 6g → Spider joins; decline (future egg/dragon delayed event).
- Dungeon Inspector: pay 4g → repair core 4; decline no effect (P00 safe).
- Lost Tourist: charge directions +4g or offer employment → Guard if space (no combat).
- Mimic Accountant: accept risky pre-disclosed coin roll (50% +8g/50% −4g, require ≥4g; save choice outcome once), or decline.

Merchant list from three trap IDs, legal cost/capacity or skip; construction selection includes at most 3 legal rooms (first starter three path types), explain costs, no offer invalidates after save. Recruitment may offer Guard/Spider/Mimic for 6/8/10g, cap roster 4; offer skips. P00 exact balance is disposable candidate, not a spec for final.

### Incident director

Three shifts of 5 for P00. Guarantees (do not overwrite):
1 initial build; 2 routine combat (teach auto battle); 4 construction + choose/skip; 5 elite/review unlock support; 6 upgrade; 9 construction; 10 elite/review; 12 upgrade; 14 preparation (free rearrange and optional merchant; no mandatory purchase); 15 champion. Slots 3,7,8,11,13 roll weights from supported combat 45 / event 25 / upgrade 15 / merchant 10 / recruit 5 (renormalize if ineligible). Repeat events possible; avoid identical consecutive choices if practical. Preview at least immediate known event or type. Review shows integrity/gold/defeated heroes; policy directives and wider forecast deferred to D02. Flat schedule data not hardwired UI. Shift review does not increment incident separately. Players advance manually; build, upgrade, merchant choices only once. Persist pending offer and any generated hero before user interaction.

## P00 acceptance evidence checklist

| ID | Requirement / test |
|---|---|
| T00 | `npm run build` and project test script pass from clean checkout; dependency versions lock, no secret requirement. Produce actual receipts. |
| T01 | Same seed + identical recorded commands yields same heroes/names/offers/combat event stream, rewards, final state; different seeds produce varied runs. Cosmetic name draw changes do not affect combat sequence. |
| T02 | Room reorder or support assignment changes a known fixture outcome; illegal build/assignment/capacity or mutation during combat rejected atomically. Gold never negative. |
| T03 | Trait × class independent; all 12 combinations generated in fixture, unique IDs and same-name distinct entities. Trap and trait changes appear in log. |
| T04 | 1×, 2×, 4× and instant dev replay same simulation; pause does not advance; no lost/duplicated result. Damage, poison/skip, KO and core interactions assert actual values; max-round bounded. |
| T05 | Complete seed fixture champion win and fixture loss, restart new run, due milestone slots and 15 incidents; demonstrate at least two materially different viable layouts or record failure to Tommy. |
| T06 | Refresh/close on unresolved offer, mid-combat and before/after settlement; exact state/seed/choices return; duplicate click/grant and reroll prevented. Corrupt/version-incompatible save shows recovery, not silent wipe. |
| T07 | Browser test at suggested 360×800, 390×844, 412×915 plus enlarged text and desktop. No horizontal overflow, clipped controls or tiny action targets; core gameplay usable touch/keyboard; screenshots + actual interaction assertions. |
| T08 | Dev view can specify seed, inspect identities, show next incident, force test encounter in separate dev save, replay combat and export diagnostic JSON with rules/build/seed/actions/log; no cheats in public production. |
| T09 | Tommy personally plays real run(s), observes clarity, meaningful decisions, "one more run" appeal, actual duration and pain points. If not fun, fix before expanding. |
| T10 | If preview approved, check real deployed URL, exact commit/build, base path reload, offline strategy documented, no private logs/cheats. No public publish until decision. |

### Stop rule
Do not build full generic effect engine, economy, XP registry, art, advanced class AI, multiple regions or mobile-store integration to achieve P00. Favor pure typed functions and a simple state machine, clear data, small valid save envelope/test fixtures. If P00 rules need changes after user test, update this spec + ledger before expanding. P00 is a web experiment, not release readiness.

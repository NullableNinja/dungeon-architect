# How the four modes play and pay

**Design handoff for Claude · 29 December 2026 · Review branch**

One player runs both sides of a dungeon company. On defense, the player wants a crew that survives the next invasion. On an expedition, they want a traveler whose abilities work together before the final fight. At headquarters they want to grow income without doing every job themselves. At the Guild they want to build a team that wins when they are away. Each session can pursue just one of those goals.

**How to read this guide.** The [decision register](../DESIGN.md#21-decision-register) records Tommy’s rulings. **Agreed** identifies design direction. **Example** and **test** describe candidate interactions and illustrative numbers. **Open** calls out decisions that affect implementation. [Current build](#current-build-and-integration) describes separate release behavior. Preserve saves and existing contracts until the integration plan is reviewed. No fictional setting, personal name, draft asset or story incident is a prerequisite.

[Scope review](#four-mode-scope-review) · [Investors](#investors-in-the-core-game) · [Defense](#dungeon-defense) · [Expeditions](#hero-expeditions) · [Enterprise](#dungeon-enterprise) · [Guild](#adventurers-guild) · [Economy](#what-crosses-between-modes) · [Enterprise funding](#what-enterprise-can-fund) · [Worked balances](#one-account-across-four-modes) · [Tests](#acceptance-checks)

## Four-mode scope review

**Approved by Tommy · 29 December 2026.** [DA-061–066](../DESIGN.md#21-decision-register) establish the four loops, the simplifications and [build order](../DESIGN.md#15-development-strategy--next-steps-not-release-commitments). Core features may arrive in stages. The [expansion register](../EXPANSIONS.md) holds work outside this scope. Retain earlier demos and calculations as reference. Numerical examples, test settings and release timing remain open.

**Immediate standalone playtest.** Start with [Dungeon Enterprise](#dungeon-enterprise) to find gaps in the economy and controls. Isolate its progress from the live game. The integration order stays unchanged.

**First integration priority** is [one complete board](#first-playable-shift). Then build the single-traveler trip, Enterprise through its first investor restart, and one Guild party. Connect shared progression, integrate world and story, then expand into regional rivalries. Add content and balance the four modes before revisiting expansions.

### Dungeon Defense · Read the board

- **Keep.** Visible dice and a commander on a changing stitched board. Companions, temporary recruits, mutations and escalating invasions make the route matter. Permanent monster evolution gives players a reason to repeat.
- **Simplify.** First test one board that changes between laps. Show the next invasion. Play routine pickups on the tile and pause Auto Roll for forks or build decisions. Show the fight where it happened. Carry wounds and ultimate energy forward.
- **[Expansion](../EXPANSIONS.md#dungeon-defense).** A permanent room editor, detailed trap construction and separate event campaigns. A temporary trap can still be a shift choice.
- **Test.** At 38% HP, is a sanctuary worth giving up a retaliation mutation? Run the same fork with a healthy crew. If both crews always want the same branch, improve the choice before adding tiles.

### Hero Expeditions · Build a different hero each trip

- **Keep.** A visible traveler crossing scrolling scenery, 30 days in 30 rolls, encounters, automatic fights, temporary ability combinations and lasting job mastery.
- **Simplify.** Test one traveler and one trip length. Put the interaction with the current build directly on each offer. Let routine travel flow. Show the effect in the next fight. Keep hero jobs and monster evolution available between runs.
- **[Expansion](../EXPANSIONS.md#hero-expeditions).** Sixty-day trips, endless travel and separate party management on the road. Leave four-person planning to the Guild for now.
- **Test.** A hero opens with three hits. Do bouncing strikes clear the mob faster? Does healing on every hit help against a boss? Can the player explain why the same hero felt different on the second trip?

### Dungeon Enterprise · Grow, automate and rebuild faster

- **Keep.** Independently profitable businesses, bulk upgrades, supervisors, visible income, offline progress and investors. Leave room in the base game for regional subsidiaries, specialists, market share and the choice to absorb a rival or keep its brand.
- **Simplify.** Start with two businesses. Compare faster production with hiring a supervisor. Test the first investor offer before multiplying regions. Later, show one automatic supply link as its net profit, let headquarters carry settings to branches and introduce one local rival. Organic growth stays viable.
- **[Expansion](../EXPANSIONS.md#dungeon-enterprise).** Manual freight routing, policy menus, research trees, insurance and sponsorship budgets. Reserve depot services, subsidies and exchange programs for later. An optional passive discovery could reveal an ordinary recipe that salvage also uncovers. Keep the crafting price unchanged.
- **Test.** Can a player explain why they would take the offer now or keep building? After restarting, can they see a familiar business reach a milestone sooner?

### Adventurer’s Guild · Coach a team

- **Keep.** Four adventurers, equipment, watchable automatic combat and editable ordered tactics per recruit. Regional routes hunt particular loot. The endless dungeon measures depth. Heroes on assignment remain available to travel.
- **Simplify.** Begin with one party and a ready-to-use plan. Show advanced rules when requested. After a wipe, show the event that turned the battle and let the player adjust one rule and retry. Use the same combat rules and rewards offline.
- **[Expansion](../EXPANSIONS.md#adventurers-guild).** Simultaneous parties, separate support departments, elaborate mission catalogs and automated salvage. Keep ordinary inventory management shared.
- **Test.** The healer spent the turn attacking while an ally was at 22% HP. Can the player move healing above attacking, retry and watch the healer make a different choice?

### What to share

Keep one illustrated map, one roster and inventory, one Blacksmith, common combat controls and one place to resume each activity. Retain faction training, mastery, equipment leveling and duplicate merging. Show relevant conditions as they occur. Leave advanced inheritance and optional reincarnation for later in the core progression. Keep the 15 combat conditions and the full tactics model available without teaching them all at once.

The story gives the player a reason to move. No other activity should be an errand required to keep grinding. Start with shared discoveries and compatible loot. The twelve links below are examples. Skip anything requiring a deferred feature. Prefer simple recipes and existing resources over new currencies. Avoid four separate daily lists, mandatory visits, new exchange currencies, and a screen for every payout. Standalone minigames remain deferred under DA-057.

**Two playtests per mode.** After 15 minutes, ask what changed and whether it is safe to stop. Resume at an unresolved decision and verify the same choices, health and rewards. Over three hours in one chosen mode, look for a new strategy, a worthwhile purchase or a higher personal best. Record any point where play stalls for an unrelated visit. In a separate switch test, leave both active runs paused, keep a Guild party out and accept an investor offer.

### Investors in the core game

**Approved · [DA-059 and DA-060](../DESIGN.md#investor-prestige).** Choosing investors starts the businesses over with higher future profits. Preserve Dungeon Defense, Hero Expeditions and Adventurer’s Guild progress. This is the core Enterprise prestige decision. Avoid adding a second sale on top of it. Buying a competitor and reincarnating an individual have separate effects.

**Suggested offer.** Show current and proposed profit multipliers, the items that restart and what the player keeps. Let the player keep building or explicitly confirm a restart. Show one familiar operation at equal production. For example, at 1.0× it earns 100 Revenue a minute and at 1.5× it earns 150. At that rate a 3,000 Revenue purchase takes 20 minutes instead of 30 from zero with no other income or costs. The rebuilt company starts smaller. This compares equivalent businesses, not the total time to regain the old empire. All numbers are illustrative.

**Test the boundary before integration.** Take an offer with a mutation pending, the traveler on day 12 and a Guild party away. Compare at the same simulation time. Preserve both choices, HP, energy, adventure Gold, inventories, monster levels, training, jobs, player rank, map progress, discoveries, story, Guild depth and the party’s departure state. Settle prior income once before applying a new multiplier. A declined offer changes nothing. Reloading or double-tapping cannot grant a second bonus. Check that combat rewards and enemy strength remain independent of company wealth.

**Existing builds.** The [current Investor Buyout](../../../src/v04/engine/buyout.ts) also resets Gold, rank, training, dungeons and monster levels. Do not reuse that reset unchanged for the redesign. Preserve earned investor benefits for review during migration. The [acquisition study](../ENTERPRISE_PLAN.md) deliberately isolates a local purchase. Run the investor test separately. Exact eligibility, multipliers and retention of business assets, contracts and staff remain open.

## What the player sees first

| Tap in the world | Immediate view | Decision worth coming back for |
|---|---|---|
| Dungeon gate | The commander, the next fork, crew health and the approaching invasion | Do I repair the damage from the last fight or risk a stronger build? |
| Adventurer on the road | Current day, traveling character, scenery and trip abilities | Do I push the combination I started or cover its weakness? |
| Headquarters | Operating businesses, income rate and the next investment | Which bottleneck is costing me the most right now? |
| Guild | Four recruits, a route and the orders they follow | Why did my party collapse on this floor, and what can I change? |

**Design direction · DA-001, 007, 014, 020, 055–057.** The player chooses a destination. A story beat can make them curious about another side. It never picks the next activity. No GO button, ranked recommendations, required rotation, mandatory daily checklist or standalone minigame work. Show where each activity was left. A story objective can wait while ordinary progress continues.

**Mobile test.** Keep the scene visible. Use a short objective above the action, a large playable center and one obvious action near the thumb. Show progress on the relevant building or character. A tap on a fork, ability or order previews the consequence before spending anything. Let the player skip travel animation and read the result. Make a short visit worthwhile and allow a longer session of repeat play. A roughly 15-minute active run is a pacing target, never a cutoff.

## Dungeon Defense

**Agreed · DA-002, 024, 035, 039, 041, 048.** Play a monster commander traveling a changing dungeon board. Keep the stitched tiles, animated die, party and actual battles in view. The tension comes from carrying damage into the next encounter while improving the crew for a stronger invasion.

1. **Prepare.** Choose a region, commander, eligible companions and gear. Show the objective, the next invasion and what a clear earns. A resumed shift returns to its exact tile or unresolved choice.
2. **Roll.** Animate the die and follow the commander. At a fork, show the remaining steps and exact landing tile for each route. Spend only the remaining steps on the chosen path. Resolve the landing once. Quick rewards can appear on the tile. Use a choice only when the outcome is meaningfully different.
3. **Adapt.** A landing can trigger a raid, recovery, loot, a mutation or temporary help. Pause Auto Roll for a fork or build choice. Keep the crew strip visible so current injuries inform the decision.
4. **Defend.** At the end of a lap, show the invading party and resolve automatic combat. Explain the decisive effect. On survival, change the board visibly and preview the next invasion. Only winning the final invasion advances the stage.
5. **Settle.** Separate permanent loot, experience and discoveries from shift-only mutations and temporary reinforcements. Keep earned rewards after defeat. Offer another shift, a return to Town or inspection of the last fight. Existing recruits survive.

**Example to test.** The commander is at 38% HP. The short route reaches a sanctuary before the invasion. The longer route offers a retaliation mutation and one extra fight. If the free rescue is gone, the sanctuary may be worth more than damage. If the crew already blocks frequently, retaliation could carry the next two invasions. Show the block and counterattack together so the player can see why the choice worked.

**What pays off next time.** A stronger monster from training or evolution can survive the same opening fight with more HP. Extra HP makes the risky branch attractive next shift. A temporary mutation alone cannot improve the next shift.

**Test values.** Two companions, up to three temporary reinforcements and five laps are adjustable examples. Party limits, temporary effects, movement abilities and salvage amounts await review. Permanent construction is deferred. [Defense details](../DESIGN.md#411-monster-shift-prototype)

### First playable shift

**Goal.** In about 15 minutes a player can start, see a die move a commander across a stitched board, make a choice that changes a battle, face an invasion and keep something worth using next time. Show the world in motion. Keep routine pickups on the board and the next invasion visible. Let the player resume even halfway through a choice.

**Approved · [DA-067, Option D](../DESIGN.md#hybrid-movement).** Most rolls resolve automatically. Pause Auto Roll for a fork, preview each exact landing and spend the remaining movement after the player chooses. Earned ways to influence a roll should be uncommon.

**Example.** A roll of five brings the commander to a fork after two spaces. Pause Auto Roll with three steps left. Show where each branch would land. One path ends at a sanctuary and the other at a retaliation mutation. Tap the route, spend the remaining three steps and resolve the landing once. No extra roll. Test the decision at 38% HP and again at full HP. If the same route always wins, revisit the tradeoff.

| Still open | What to compare |
|---|---|
| Movement abilities | Which effects add a real decision? Try a reroll or a one-space adjustment. The effects, timing and frequency are open. |
| Invasion gate | If a roll crosses the gate, stop there or carry extra steps after battle? |
| Pacing and recovery | How many laps, fights and meaningful choices fit a short shift? Can an injured crew recover without a lucky roll? |
| Permanent reward | What improvement can a player afford after a loss? Preserve loot on defeat and reserve stage advancement for winning the last invasion. |

**Playtest.** Leave at the fork, reopen, and verify the same roll, remaining steps, HP, energy and options. Choose a path, see the result in battle and reload after settlement. Verify one payout. Repeat on the same board with a different crew. Check the die, branches and party on a phone before requesting a full set of boards.

## Hero Expeditions

**Agreed · DA-004, 005, 027, 035, 039, 041.** The traveler moves through scrolling environments. One roll spends one in-game day. The initial trip is 30 days and 30 rolls. The player builds a combination of abilities across encounters.

1. **Depart.** Choose a traveler, unlocked job, destination and equipment. Show destination rewards and day count. A hero already on Guild duty is still selectable.
2. **Travel.** Follow the traveler through a visible change of place. A roll can lead to an automatic battle, treasure, a discovery or a choice. The day counts once even if a battle has several rounds or the app closes on the offer.
3. **Build.** Show what each offered ability adds to the current build. Explain targets, trigger, stacking and duration. Pause on choices. In the next fight, show the interaction that actually fired.
4. **Finish.** Resolve the last encounter within the 30-day format. Bank collected loot, personal progress and discoveries. A failed trip forfeits the clear reward. Trip abilities expire in either case. Keep the job, mastery, owned gear and unlocked paths.

**Example to test.** The traveler opens each battle with three strikes. On day 12 choose between a bounce to a second target and healing on eligible hits. Bounces can clear groups before they attack. Healing protects a wounded traveler against a single tough enemy. Display whether extra hits can trigger other effects. For this test, prevent bounces from recursively generating more bounces. Leaving mid-offer must retain day 12, the same offers, current HP and the remaining rescue.

**What pays off next time.** Mastering a job can change a future starting build or a Guild assignment. The three opening strikes disappear unless earned again during the next trip. The player can replay for a different combination even when the destination is unchanged.

**Open.** Tune the number of choices, reward tables and relationship to the existing rival ladder. Use one traveler for 30 rolls. Additional formats and road parties stay deferred. [Trip and skill details](../DESIGN.md#63-roguelite-ability-model)

## Dungeon Enterprise

**Agreed direction · DA-003, 013, 051–054, 058–060.** Run an incremental business with independently profitable operations. Supply links, specialists and regional strategy give players more ways to grow. An automated business keeps making progress while players do something else.

1. **Produce and sell.** Show what one cycle makes, time remaining, the sale value and current rate. Let a single business make money on its own. Show the next upgrade cost and resulting rate before purchase.
2. **Reinvest.** Compare a production upgrade with a supervisor who automates cycles. Preview bulk purchases, including the total spend and next milestone. Report the actual change in earnings after buying.
3. **Restart with investors.** Preview the increase to future profits, the businesses that restart and what persists. Let the player continue building or explicitly accept. See [investor prestige](#investors-in-the-core-game).

**Later in the base game · priority 7.**

1. **Connect operations.** Automate surplus deliveries when beneficial and show the net effect. Preview the lost sale as well as the gain downstream. For a test batch, selling earns 12 Revenue. Diverting it adds 17 downstream, a net gain of 5. If capacity limits the gain to 8, diverting loses 4. The same batch cannot be sold and delivered.
2. **Expand.** Make common decisions at headquarters. A regional branch should inherit routine settings. Show local demand, owned orders, how many can be served and what limits growth. The player can improve capacity, win customers or consider a rival.
3. **Acquire or keep competing.** Preview the price, remaining Revenue, contracts that actually transfer, waiting customers and immediate income under both ownership choices. Absorption favors immediate benefit. Keeping the brand favors longer-term opportunities. Only execute the chosen purchase after confirmation.

**Worked acquisition test.** The [existing business study](../ENTERPRISE.md) uses 100 local contracts. You own 35, can serve 50 and earn 2 Revenue per served contract per minute. A competitor has 20 contracts. The sample quote is 600 + 20 × 30 = 1,200 Revenue. Starting with 2,000 leaves 800 after buying. The following figures cover contract income alone.

| Choice | Owned | Capacity | Served | Waiting | Revenue/min | What changes |
|---|---:|---:|---:|---:|---:|---|
| Wait | 35 | 50 | 35 | 0 | 70 | Keep the cash and pursue orders individually |
| Absorb | 55 | 55 | 55 | 0 | 110 | Five extra service slots immediately |
| Keep brand | 55 | 50 | 50 | 5 | 100 | A specialist can qualify a later bid. Expanding to 55 also reaches 110/min |

Settle time at the old rate before changing ownership. With 2,000 at the start of a ten-minute wait, purchase and then wait another ten minutes. Absorption ends at 2,000 + 700 − 1,200 + 1,100 = **2,600**. Keeping the brand ends at **2,500**. Neither operation changes adventure Gold. Reopening at the same instant adds zero. Refresh changed terms or ownership and recheck funds on confirmation. Routine income alone leaves a quote valid.

**[Investor prestige](#investors-in-the-core-game) is part of the core game.** The first business, charter conditions, industry list, prices, staff benefits, supply ratios, offline limit, investor formula and business carryover remain open. The [local acquisition test](../ENTERPRISE_PLAN.md) isolates the takeover from prestige and currency conversion. A branch opening or takeover cannot be required for a combat clear.

## Adventurer’s Guild

**Agreed · DA-006, 041, 042, 044–046.** The player manages a four-adventurer party and sees the consequences of its orders. Regional routes target particular loot. The central endless dungeon measures depth. Both routes support repeat play.

1. **Prepare.** Pick a route, inspect likely rewards and hazards, then choose four recruits, gear and abilities. Provide working presets. Let players edit ordered rules with a condition, target and action when they choose.
2. **Dispatch.** Capture equipment and stats at departure. Keep the hero available for active expeditions. A later gear change applies to the next dispatch. A record of an equipped item grants no additional copy of it.
3. **Resolve.** Evaluate rules in priority order. Skip a false condition, missing target or unavailable ability. Use the first valid action. If none qualifies, make a legal basic attack or pass. Observing a fight and leaving it unattended should produce the same result for identical inputs.
4. **Return.** Show the last cleared floor, what stopped the party, loot and mastery earned, and one decision that affected the result. A wipe ends the sortie with earned rewards. No offline rescue prompt.
5. **Adjust.** Change a tactic, replace a recruit or target protective gear. Replay the same route to compare survival, or push for a new depth record.

**Example to test.** Priority one revives a fallen ally. Priority two heals the weakest ally under 30% HP. One ally is down and another is at 22%. Revive is cooling down, so the healer uses rule two. At the next action with Revive ready and the ally still down, rule one wins. A useful report reads “Revive unavailable for one more turn. Healed the wounded ally at 22% HP.”

**Offline test.** Start the same party twice with the same saved tactics, random seed and elapsed time. Watch one and leave the other offline. Within the supported time allowance, compare actions, remaining HP, floors, drops and stop reason. Settle only elapsed time since the last checkpoint. No second payout for watching the replay.

**Open.** With the single party, test saving skills and tactics at departure and compare repeat-until-target with stop-on-wipe. A ten-floor checkpoint interval is experimental. If the team falls on 47 after clearing 46, a test restart at 41 should preserve the depth record and prior first-clear rewards. Automatic retreat, automatic repeating until the target quantity, away limit and pending XP during reincarnation need rulings. [Tactics and dispatch](../DESIGN.md#75-combat-tactics-approved-system-proposed-interaction-details)

## Shared combat and recovery

**Agreed · DA-028–031, 033, 035–037, 039–041.** Combat and ultimates run automatically. Players can take over ultimate timing. Active automation pauses for decisions. Carry surviving HP and ultimate energy between fights and through saves. Resolve pending revivals before declaring defeat. Revived units start with zero ultimate energy. Resolve each fight once regardless of playback speed.

| Situation | Result |
|---|---|
| Commander knocked out | Suspend the aura. Keep fighting. If a real party member wins, restore the commander at 25% HP. Temporary combat summons alone cannot sustain the last stand. |
| Defense party wiped | Offer one free rescue per shift. Restore the commander at 30% HP. A second unresolved wipe ends the shift. |
| Expedition would end | One free resurrection at 30% HP per trip. Earned ability or event revivals may also apply. End the trip when recovery runs out. |
| Active rescue accepted | Continue the same battle. Preserve enemy damage and spent abilities. No currency charge, enemy reset or extra loot roll. |
| Guild party wiped | Return with the earnings. Recovery and any next departure follow the saved policy. |
| Run ends | Keep collected rewards, recruits, mastery and discoveries. Award clear-only loot and stage progression on victory. Discard temporary effects. |

Keep the 15 [combat conditions](../DESIGN.md#145-combat-controls-and-conditions), elemental affinities and Luck. Condition names, timing, damage coefficients, proc rates and formations remain open. The three permanent training tracks are distinct from the combat attributes. Test a single seeded fight at 1×, 2× and 4×. The ending state should match with identical inputs.

## What crosses between modes

**Agreed · DA-007, 008, 011, 013, 020, 029, 032–033, 040.** One account holds the roster, discoveries and inventory. Each faction trains its own recruits. Set enemy strength by stage. Increasing hero power must never silently make a familiar monster stage harder, or vice versa. NPC adventurers invade the dungeon. Do not send the player’s own heroes against their defenses. Enterprise keeps its own money. Cross-mode help should make another activity more attractive while leaving each mode worth playing alone.

| Value | Where it comes from | Where it goes | Limit or unresolved choice |
|---|---|---|---|
| Adventure Gold | Defense and trips. Guild payout is a candidate. | Ordinary purchases, training and Blacksmith services | No unrestricted Revenue conversion. Tune total Gold per hour with idle activities running. |
| Enterprise Revenue | Sales and paid work. A portion of raid salvage is a candidate. | Businesses, automation, regional growth and deals | No shopping for combat power with an exponential balance. No automatic conversion. |
| Materials and gear | Active loot, salvage and targeted Guild drops | Shared Blacksmith, equipment levels and duplicate merges for grade | Some equipment is universal, most is faction-specific. No wear or repair. Exact tables, ratios and ingredients remain open. |
| Faction training | Permanent Attack, Defense and HP purchases | Existing and future recruits on that side | A monster upgrade never silently trains the heroes. Price curve and milestone counts are test values. |
| Experience and mastery | Eligible encounters and assignments | Individual levels, hero jobs, monster evolutions and limited inheritance | Apply each award once to its owner. An active mutation never becomes a permanent evolution automatically. |
| Souls | Earned sources still to tune | Voluntary individual reincarnation | Preserve the distinction from free in-run rescue. Confirm the reset and retained gains before payment. |
| Gems | Separate premium resource | Uses still open | No paid rescue, paid combat advantage or required progression. No Gem cost for reincarnation. |
| Intel and ladder Market Share | Rival trips and ladder milestones in the current model | Intel supports services. Ladder Market Share is a persistent bonus. | These do not count as a local business’s customers. Integration with the redesign remains open. |
| Discoveries | Encounters, regional exploration, mastery and ownership milestones | Shared map and illustrated Compendium | A revealed region, a cleared challenge and an owned recruit are distinct facts. |

**Permanent progress.** Spend on a faction’s Attack, Defense or HP to help every current and future recruit of that faction. Personal levels and mastery stay with the individual. Outside active runs, a hero can change unlocked jobs and a monster can change unlocked evolution branches. Limited inheritance rewards mastery. Keep gear attributes functional without drawing equipped weapons on puppets.

**Training test.** Give each track ten purchases per cycle. At 10 Attack, 10 Defense and 9 HP the next HP purchase grants that improvement and one milestone boost. Reset the three counters, retain the gains and never reissue the boost on reload. Try one, two and three cycles across the first three ranks for 30, 60 and 90 purchases respectively. Measure time between boosts and turns to victory against the same enemy before choosing the curve. [Training details](../DESIGN.md#64-permanent-training-and-job-mastery)

### Optional connections to test

Each row below is a **proposal**, including its fallback. It shows what an extra link would do before anyone commits to a currency or unlock tree. The route on the right avoids a compulsory detour.

| From | What another mode could gain | If the player never switches |
|---|---|---|
| Defense → Expeditions | Charting a dungeon reveals a trail in the same region. | Travelers can discover it on the road. |
| Defense → Enterprise | Business salvage covers the same first-operation grant. | Starting at headquarters grants the same start once. |
| Defense → Guild | A recovered universal item improves a future party. | A regional route can supply compatible gear. |
| Expeditions → Defense | Seeing a species reveals a recruitment lead. | Monster research can reveal the same lead. |
| Expeditions → Enterprise | Mapping a region can satisfy discovery for a branch. | Headquarters can survey it. Other charter costs still apply. |
| Expeditions → Guild | Earned job mastery opens a new tactic on the next dispatch. | Train that recruit on Guild routes. |
| Guild → Defense | A route supplies ore for an eligible monster item. | Defense salvage also supplies ore. |
| Guild → Expeditions | A party brings back gear suited to a travel hazard. | A traveler can find protection or build around the hazard. |
| Guild → Enterprise | A survey report reveals a market to inspect. | Local business expansion can reveal the same market. |
| Enterprise → Defense | A manufacturing milestone reveals a defensive recipe. | Salvage research can uncover it too. |
| Enterprise → Expeditions | A branch reveals a supply stop along a trail. | Travel can uncover the stop directly. |
| Enterprise → Guild | A regional contract reveals a route’s likely drops. | Scouting at the Guild provides the information. |

Discovering the same route twice should reveal it once. Discovering a recipe still leaves the crafting cost to pay. An optional business benefit should never raise the enemy level or consume the materials of an unrelated party.

### What Enterprise can fund

**Archived proposals · [ENT-05 to ENT-07](../EXPANSIONS.md#dungeon-enterprise).** Keep the following depot, sponsorship and exchange experiments outside the base game. DA-063 takes priority. The worked account in the next section still uses separate ledgers.

**Agreed · DA-058 and DA-013.** Combat uses incremental RPG growth (B). Dungeon Enterprise uses extravagant exponential numbers (C). Enterprise Revenue stays separate from adventure Gold. Keep the first business test at zero transfer. Everything below is a proposal for a later comparison. No exchange, price or percentage has been selected.

**What would a player notice after buying a regional supplier?** They could reinvest Revenue to set up a depot in the region. Put it beside the road on the map. Its carts carry the chosen stock into the other three modes. Offer the same depot through organic expansion. Keep the existing proposal for absorbing a rival versus preserving its brand. An acquisition could provide the supplier sooner.

| Activity | What the depot changes | How to get the same help locally |
|---|---|---|
| Dungeon Defense | At an existing supply tile, choose a healing kit or a temporary reinforcement instead of receiving a random delivery. The player still has to land there and can take only one. | Research supply planning with salvage from shifts. |
| Hero Expeditions | At a fork, see which route has a healing stop and which has a merchant. The hero must still travel that route and pay normal prices. | Scout the trails on expeditions. |
| Adventurer’s Guild | Set a standing order for ore. On every fifth eligible common material drop, the crew can keep ore instead of a different common material from that encounter. | Earn the same order by mastering the route. |

**Protect the value of the hunt.** Only count eligible drops that already include the target in their common pool. Restrict substitutions to comparable quantities, availability and value. Keep the original if the preference cannot improve it. Resolve rarity first and never roll an extra item. Preserve progress across trips, restarts and offline settlement. Record the order at dispatch, then use a stable event order across parties. A second depot or local unlock expands coverage or unlocks another choice. It cannot duplicate the service. For example, three eligible drops now and two later still yield five drops with one substitution opportunity. A route without ore always yields zero ore from this order.

**An alternative way to spend repeatedly.** Test a company contribution at the shared Blacksmith. Show both costs on the existing purchase button. For eligible gear, a player can opt to pay the quoted Revenue bill instead of up to 10% of the Gold charge. Use a posted Revenue price for the project tier. The company can cover a bill for either faction, including a recruit who also serves in a Guild party. A local Blacksmith mastery benefit could earn the same discount. Apply the better offer once. The party already in the field keeps its original equipment snapshot.

| Example payment for the same upgrade | Gold spent | Ore spent | Revenue spent |
|---|---:|---:|---:|
| Standard price | 100 | 3 | 0 |
| Company contributes | 90 | 3 | 1,000,000 |
| Local mastery earned | 90 | 3 | 0 |

**Limits to test.** Calculate the maximum contribution as the base eligible Gold price divided by ten, rounded down. Never stack discounts. Require the item, its tier unlock and every material. Even unlimited Revenue leaves the same 90 Gold and 3 ore due. Credit no Gold to the wallet. Preview the standard price if company funds fall short, then let the player confirm. Charge both accounts and grant the upgrade once. Refund only the amounts paid in their original currencies. Exclude any upgrade whose resale or salvage would turn the discount into a profit loop.

**Compare playstyles.** With 900 Gold, enough ore and identical repeat purchases at 100 Gold each, the standard price buys nine and the test price buys ten. If the player has just three ore, both routes buy one. Check upgrade timing at 15 minutes and three hours with and without headquarters, including offline Guild income and several subsidiaries. Do players pursue the same goal sooner, or feel obliged to leave the activity they enjoy? If the discount becomes mandatory, keep the services and drop the discount. Do not layer the trial on top of a Gold exchange.

### One account across four modes

**Arithmetic example only.** Assume one compatible item, one shared stock of ore and a candidate upgrade costing 100 Gold and 3 ore. The balances below are totals **after** each event. The business is already operating. This ten-minute example credits contract income only. All other production and automatic spending are disabled. Amounts are deliberately small so a tester can check them by hand. Use separate data for drop rates and release tuning.

| Event | Gold | Ore | Revenue | Check |
|---|---:|---:|---:|---|
| Open account | 50 | 1 | 2,000 | No award yet |
| Defense earns 30 Gold and 1 ore, then loses the invasion | 80 | 2 | 2,000 | Keep collected loot. No stage clear. |
| Expedition earns 20 Gold | 100 | 2 | 2,000 | Still one ore short. No spending occurs. |
| Guild returns 10 Gold and 1 ore | 110 | 3 | 2,000 | Enough to upgrade. Viewing the report again adds nothing. |
| Settle ten minutes of 35 contracts at 2 Revenue each per minute | 110 | 3 | 2,700 | Business income alone cannot buy the upgrade. |
| Confirm upgrade at the Blacksmith | 10 | 0 | 2,700 | One item level gained. Its owner sees it on the next eligible run. |
| Invest 1,200 Revenue in the local acquisition | 10 | 0 | 1,500 | Do not deduct Gold or increase combat stats. |
| Reload at the same time and reopen both receipts | 10 | 0 | 1,500 | No duplicated income, upgrade or acquisition. |

**Alternate playstyle test.** From the same opening account, two defense payouts of 30 Gold and 1 ore each reach 110 Gold and 3 ore. The same upgrade is affordable without a trip, dispatch or conversion. If the player stays exclusively at headquarters they can grow production and win customers on Revenue alone. These examples test access. Compare elapsed effort before concluding that either route is balanced.

**Deferred · ENT-06.** Keep conversion at zero. If reopened, compare the [historical alternatives](../DESIGN.md#53-economic-isolation-and-conversion) using combined earnings, offline play and prestige. Do not design a daily exchange task.

## Switching activities without losing a turn

**Example to test · DA-039, 046, 055.** Leave a mutation choice pending on lap 3. Dispatch a four-hero party. Select one of those heroes for an expedition. Change their equipment before departure. Verify that the expedition uses the new gear, the Guild keeps its original stats and inventory still has one copy of each item. Stop on day 12 at an ability offer. Check headquarters and return to the board.

| State | On switching or reconnecting |
|---|---|
| Defense shift | Restore location, lap, board changes, upcoming invasion, roster, HP, energy, rescue use and identical pending offers. |
| Active expedition | Restore the day, equipment used for this trip, build, encounters and offer. No extra roll or auto-selection. |
| Guild | Use departure values for the current sortie. Pay its earned rewards once. Use the new loadout at the next eligible departure. |
| Enterprise | Apply elapsed time once using the old production and contract rates. Change rates only at the effective time of a confirmed action. |
| Shared account | Reflect settled loot, Gold, Revenue, equipment ownership and discovery flags. No duplicated item from a dispatch snapshot. |

**Suggested implementation checks.** Keep a stable run or dispatch identifier, the pending decision and its generated choices, random state, earned reward references and last settled time. Apply a debit, its outcome and its receipt together. Double taps, a second tab or a failed save must never allow half a purchase or pay twice. Show a clear failure if a purchase cannot be saved. Test the clock moving backward and forward. Advance the time checkpoint over both credited time and any excess beyond the away limit. Retain fractional production earned during credited time. Final persistence design belongs to Claude.

## Current build and integration

Reference point is [v0.36.13 source at 12d40257](https://github.com/NullableNinja/dungeon-architect/tree/12d40257c6ac0ec39876cb6a936ef0ee51f79ba9). Check [feature defaults](../../../src/v04/engine/features.ts) and active overrides in the branch under test. A design example does not change release behavior.

| Existing behavior or risk | Decision for integration review |
|---|---|
| The current dungeon sends raiders through staffed posts toward a Heart. | The design puts the commander on the board. Prototype this separately. Permanent construction is deferred. |
| The [current campaign](../../../src/v04/engine/acts/state.ts) opens the Tavern after HQ dungeon 3 and changes acts at ladder level 10. It uses GO guidance. | Keep the distinction between teaching a mode and forcing a rotation. The redesign drops GO. The current milestones are not new chapter requirements. |
| [Cross-faction caps](../../../src/v04/engine/leapfrog.ts) can hold the next dungeon after a rival trip while existing dungeons remain playable. | Check how long each mode remains productive in isolation. Test a local path to essential progress before changing gates. The final rule is open. |
| [Auto-continue](../../../src/v04/engine/autoplay.ts) requires a prior clear or eligible re-clear. | Treat repeating a run, rolling inside one run and resolving an automatic battle as three different controls. No unsolicited auto-purchases. |
| [Rival trips](../../../docs/43_V1_PLAN.md), current branches and the [Investor Buyout](../../../src/v04/engine/buyout.ts) have saved meanings. | Preserve ladder progress, existing branch behavior and investor rules. A local acquisition buys a rival. An Investor Buyout sells the player’s business. Optional reincarnation resets one recruit. DA-059 and DA-060 confine the redesigned restart to Enterprise. The rules for individual business assets remain open. |
| [Economy v2](../../../src/v04/engine/econV2.ts) is a preview setting. The existing rank model differs from the proposed training loop. | Do not transplant preview prices or overwrite existing stats. Test the new progression separately before choosing a migration. |

## Acceptance checks

Run the following as reproducible playtests after integration is authorized. Capture build, switches, starting save, input sequence, seed, elapsed time and before/after balances. These checks describe expected behavior. Gameplay testing remains pending.

| Test | What a reviewer should be able to verify |
|---|---|
| First defense | See the die, the moving commander, one consequential landing, an invasion and a result. Explain what survived and why. |
| First expedition | Watch the world scroll, make a build choice and see its effect. Exactly 30 rolls complete the standard trip if the traveler survives. |
| First business | Compare two investments, automate one, leave, return and explain the earnings. Test a voluntary investor restart. Check acquisitions separately at priority 7. |
| First Guild assignment | Predict the first valid tactic, observe it, change it after a loss and compare the next run. Offline and watched results match under identical conditions. |
| Stay or switch | Play one mode repeatedly without an unrelated chore. Then run the switching sequence above. No missing choices or repeated rewards. |
| Failure and recovery | Try the commander last stand, first rescue, second wipe, expedition revival and Guild wipe. Check the exact retained inventory and energy. |
| Economy | Reconcile the two worked examples. Try the no-switch route. An arbitrarily large Revenue balance cannot buy a combat upgrade directly. |
| Phone readability | At 320, 390 and 430 CSS pixels wide, check tap reach, enlarged text, reduced motion, Back, pending choices and results. Confirm clarity on a physical phone before sign-off. |

**Next decisions for Tommy.** For the [first playable shift](#first-playable-shift), settle movement abilities, gate crossings, lap pacing and the reward for a failed defense. Treat trial values as adjustable. The [later ideas](../EXPANSIONS.md) do not block this board.

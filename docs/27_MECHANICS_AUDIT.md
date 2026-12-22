# 27 — Mechanics audit: bugs and exploits where systems meet (v0.6.1)

**Change:** 20261222-claude-mechanics-audit-001 · **Base:** v0.6.1 (`1ed798b`), rebased onto `7f8afc2` (v0.7 and v0.7b merged while the audit ran) · **Scope:** the engine under `src/v04/engine/`. The fuzzer also drives the v0.7 systems: careers, merge promotion, contracts, Directors, Item Audits, talents, divisions, buyout, Case Files and the Daily Briefing. UI files were not edited; UI issues are listed for the UI owner.

**Status tags:**
- **FIXED**: a failing test was written first, then the smallest fix, then the whole suite went green.
- **DECISION**: the behaviour is a gameplay rule, or fixing it would change gameplay. It is left as it is, with a recommendation for Tommy.
- **NOTE**: low risk; recorded so it isn't lost.

## How it was tested

- **`tests/audit-invariants.test.ts`: the action fuzzer.** It runs 24 seeded companies (fresh, rich mid-game, and late-game with cleared and supervised dungeons) through 260 random actions each. The actions cover the whole engine API:
  - raid steps, Leave, staffing (station, unstation, autoStation) and hiring;
  - drops, equip, merge, auto-merge, sell, salvage, bulk sell/salvage, upgrade, reforge, locks, loadout pins and auto-equip;
  - chests, supervisors (hire, level, collect), building, attributes, promotion, souls and rename;
  - the v0.7 actions above.

  A coverage test requires that merges, auto-merge, chests, supervisor hire, level and collect, monster promotion, audit steps, talents and careers each succeed at least once, so the fuzzer can't pass on rejections alone.

  After **every** step it checks:
  - no NaN, infinite or negative gold, souls, bones, gems, gem dust, counters, levels or monster stats;
  - unique monster and item uids, all below `nextUid`;
  - every equipped uid is in the inventory, in the right slot, and worn by only one monster;
  - each monster is posted at most once, posts are within capacity, and room keys are minion rooms;
  - the raid stage is consistent (a battle has its result and post, a pick has offers, and so on), heroes are within HP bounds, and the party is alive while the raid is open;
  - **transition invariants:**
    - worn and locked items never vanish (except sell/salvage of worn items, which the engine refuses);
    - pinned loadouts change only by the player's own equip/unequip;
    - nobody leaves the company or loses levels;
    - dungeons stay cleared, and tile and supervisor levels never drop;
    - bones, gems and souls are spent only where they should be;
  - `decodeSave(encodeSave(c))` equals `c`.

  A separate test runs the same seeds twice and requires byte-identical saves (determinism). Any exception that isn't a plain engine rejection (`Error` with a player message) fails the test with the seed, step and last 12 actions.
- **Save fuzzer (same file):**
  - it collects 20 real saves from fuzzed play (several mid-raid);
  - it applies 1,000 random mutations (40,000 in the soak): null, negative, 1e308, wrong types, empty containers, deleted keys;
  - it adds 250 mutations of a v0.4 (version 1) save and truncates a save at about 100 points.

  `decodeSave` must either refuse the save with an `Error` or return a company that passes the invariants. That company must also survive gearBadge, pendingIncome, autoEquip, starting a raid, and 30 raid steps if a raid was in progress.
- **Deep soak:**
  - on v0.6.1, `AUDIT_SEEDS=200 AUDIT_STEPS=500 AUDIT_MUTATIONS=40000 npx vitest run tests/audit-invariants.test.ts` gave 206/206 passing in 225 s (100,000 checked actions, 40,000 + 10,000 mutated saves);
  - after the rebase, with the v0.7 actions, `AUDIT_SEEDS=150 AUDIT_STEPS=400` and `AUDIT_MUTATIONS=40000` both pass.
- **`tests/audit-regressions.test.ts`:**
  - one regression test per fix;
  - guards for seams that were checked and found sound:
    - first-clear replay;
    - theft bounds;
    - reload at every raid stage pays once;
    - a knocked-out monster stays knocked out when moved mid-raid.

The engine held up well. Across all the random action sequences the fuzzer found **no** structural invariant break. The real bugs came from damaged saves, from the inventory cap, and from rounding in supervisor income. The serious exploits are *rules* that combine badly, and those need Tommy's call.

## Findings by severity

### Critical

**A-05 · Leave on turn 0 farms identical gear for free (DECISION)**
- *Repro:*
  ```ts
  let c = newCompany('probe');
  for (let i = 0; i < 6; i++) c = abandonRaid(startRaid(dismissOutcome(c), 1));
  // 6 × Bonus Blade (rare, +6.6 MAG affix) in storage; gold 0, no fight, no risk; tavern refreshed 6 times
  ```
  In the UI this is OPEN FOR RAIDS, then Leave, then OK, repeated. Merging opens at rank 3, so every three identical rares become an epic, and so on up the rarities.
- *Root cause:* three rules combine:
  1. survivors who leave "surrender one item at the door" on any loss, including a Leave before anything happened (`finishRaid`, `surrendered`);
  2. a non-replay party is seeded by dungeon and raid number (`${seed}:d${n}`), so every retry brings the **same** heroes with the **same** gear and affixes;
  3. every finished raid refreshes the tavern, so Leave is also a free tavern re-roll.
- *Recommendation (pick one):*
  - (a) the door toll only applies once the party has fought at least one battle or reached the first boss alarm;
  - (b) Leave pays nothing: no toll, no consolation;
  - (c) the toll comes only from heroes your dungeon damaged.

  In every case, refresh the tavern only after a raid that got somewhere. (a) keeps Tommy's "every adventurer pays when they leave" rule for real raids.

### Important

**A-01 · Damaged saves loaded into NaN stats or crashed the first raid (FIXED)**
- *Repro (any of these):*
  - set a monster's `level` to null, a core attribute to `"x"` or `1e308`, or `rank` to 999999;
  - duplicate an item uid, or set `nextUid` behind the uids in use (new loot then collides);
  - save mid-fight with `raid.context` null (`resolveRaidBattle` crashed on `context.kind`);
  - set `dungeons[i].chords: 1.5` (the walk returned an undefined tile) or `dungeons[i].n: 1e308` (income became NaN);
  - set an affix value to 1e308 (Infinity stats).
- *Root cause:* `repair` fixed references (stations, gear, offers) but trusted every field's type and range.
- *Fix:* the new `src/v04/engine/saveGuard.ts` runs before `repair` (and before the v1 migration).
  - It makes every field the engine reads well-formed: clamps to the rank and level caps, sets safe defaults, de-duplicates uids, keeps `nextUid` past every uid in use, and recomputes impossible affix values.
  - It voids an in-progress raid or outcome card it can't resume safely. A fight without its result or post resumes from the roll.

  Well-formed saves pass through unchanged (the round trip is identical).
- *Tests:*
  - `audit-invariants`: "random field mutations either refuse the save or repair it into a playable company", "mutated v0.4 (version 1) saves…" and "truncated saves are refused cleanly";
  - `audit-regressions` › A-01 (7 cases).

**A-02 · Raid loot ignored the 200-item inventory cap (FIXED)**
- *Repro:* fill storage to 200 commons, then win a raid. Before the fix it held 206 items after four raids. The v0.4 design (§ Inventory) says the cap auto-sells excess commons and uncommons.
- *Root cause:* `finishRaid` pushed loot straight into the inventory instead of calling `grantItem`, which is how chests and supervisors add items.
- *Fix:* raid loot now goes through `grantItem`.
- *Test:* `audit-regressions` › A-02 "a won raid at the cap auto-sells old junk…".

**A-04 · Collecting often forfeited supervisor souls, gold and XP (FIXED)**
- *Repro:* a level-1 supervisor on dungeon 1, collected every 15 minutes for 8 hours, paid **0 souls**; one collect after 8 hours paid 24. Each collect rounded down and threw the fraction away. The supervisor promote button also collects first, so it lost the fraction too. Gems and supervisor gear already carried their fractions.
- *Fix:*
  - `DungeonState.incomeDust?: { gold, souls, xp }` carries the fractions between collects;
  - `pendingIncome` includes the carried fraction and returns the new remainder in `Income.dust`;
  - `claimIncome` stores it;
  - the save guard accepts only fractions in [0, 1).
- *Tests:* `audit-regressions` › A-04 (frequent and rare collects pay the same; the carried fraction survives a reload).

**A-06 · Leave is always at least as good as losing (DECISION)**
- *Repro:* when the party is about to win (for example the Heart crew is weakened before the final alarm), Leave instead. You keep the consolation gold, the souls and the downed heroes' gear, and nothing is stolen.
- *Root cause:* `abandonRaid` = `finishRaid(c, false, true)`, which is a loss minus theft.
- *Engine side note:* the engine also accepts `abandonRaid` in the `battle` stage and discards the pre-simulated result. Today the full-screen fight overlay covers the Leave button, so players can't reach this. Any future UI that keeps Leave visible during a fight would let a player watch the result first.
- *Recommendation:*
  - Leave forfeits the consolation pay (or applies the theft) once the final alarm has rung;
  - make the engine refuse `abandonRaid` while a fight is pending.

  This pairs with A-05.

**A-07 · Staffing a supervised dungeon just before Collect inflates income and funnels XP (DECISION)**
- *Repro:* supervised dungeon 1 earns 2,240 gold in 8 h with nobody posted. Move the 3 starters in just before Collect and it pays **2,912** for the whole 8 h (+10% per monster: 30 monsters would pay ×4). Its XP also goes to whoever is posted at Collect time, so frontier staff can be parked there to train.
- *Root cause:* `pendingIncome` multiplies the whole period by the staff count at claim time.
- *Recommendation:*
  - bank the pending income automatically whenever a station change touches a supervised dungeon (the way supervisor promote already collects first), so every period is paid at the staffing it really had;
  - or use the staff count from the last collect.

**A-08 · Changing the device clock forward and back repeats a full offline cap, including identical supervisor gear (DECISION, previously decided)**
- *Repro:*
  ```ts
  for (k < 5) { claim(now + 100 h); claim(now) }
  ```
  At rank 1 this pays five full 8-hour offline caps (the cap is 12 h from rank 4) in zero real hours: 14,560 gold and 20 items. The items are the **same four** each cycle, because the gear roll is salted by `lastClaim`, and every rewind restores the same `lastClaim`.
- *Root cause:* collecting with `now < lastClaim` re-stamps `lastClaim` backwards. This is deliberate (ledger 20261222-claude-v061-ui-001: the `max()` version broke the fast-clock fix).
- *Recommendation:*
  - keep the re-stamp, but salt supervisor gear with a per-dungeon claim counter so a rewind can't re-roll the same items;
  - consider allowing at most one offline cap per stretch of real playing time, as many idle games do.

**A-18 · An item can be sold, salvaged, bulk-sold, merged away, auto-sold or stolen while it's out for audit (DECISION, v0.7)**
- *Repro:*
  ```ts
  startAudit(c, uid, crew); sellItem(c, uid)
  ```
  The audit stays open ("The audited item is gone"), and the bones entry fee and any banked mastery are lost. After a reload the audit **disappears** (`repairAudit` drops it), so the session and the reload disagree.
- *Other paths:*
  - Clear-out (bulk sell/salvage) is the likeliest way in;
  - a raid can start while an audit is paused, so a loss can also steal the audited item;
  - crew consumed by a merge promotion stay listed on the run until a reload.
- *Recommendation:* treat the item of an open audit like a locked item. Bulk sell/salvage, the cap auto-sale, auto-merge, merge candidates and theft would skip it; sell and salvage would refuse it with "Close the audit first". Also exclude audit crew from promotion donors. The AuditView "item is gone" message suggests the v0.7 author allowed this on purpose, so it's left for Tommy. The fuzzer normalises exactly this divergence and nothing else.

### Minor

**A-19 · Merge promotion left donors posted in a parked division (FIXED, v0.7b)**
- *Repro:*
  1. post a monster in Headquarters;
  2. switch to another division (Headquarters is parked);
  3. promote a same-type coworker using that monster as a donor.

  The donor is gone but still holds its post in the parked track: a ghost that fills a slot. It only cleared on reload.
- *Root cause:* `promoteMonster` freed posts only in the active track. `station()` already clears parked tracks.
- *Fix:* the same clean-up in `roster.ts`.
- *Test:* `audit-regressions` › A-19.

**A-20 · Each Investor Buyout re-earns first-clear gems, promotion gems, Case Files and Director tenure (NOTE, v0.7)**
- *Problem:* the buyout resets dungeons and rank but keeps gems. Every cycle therefore pays first-clear gems (25 + 5n per dungeon), 20 gems per promotion and champion gems again.
- *Recommendation:* Tommy should confirm this is the intended prestige reward. Gems buy chests and Hiring Contracts, so buyout loops are a gem farm by design or by accident.

**A-03 · The inventory cap sold the oldest junk, even a levelled or affixed uncommon (FIXED)**
- *Root cause:* `grantItem` sold the first common/uncommon in storage order.
- *Fix:* it sells the least valuable one, the oldest on a tie.
- *Test:* `audit-regressions` › A-03 "keeps a levelled uncommon and sells a level-1 common instead".

**A-17 · The outcome reported XP nobody received (FIXED)**
- *Root cause:* a Leave before any fight showed "Staff training +15 XP" while no monster trained.
- *Fix:* `RaidOutcome.xp` is 0 when no fighter received it.
- *Tests:* `audit-regressions` › A-17.

**A-09 · Unstationing gets round the "defending a raid" guard (NOTE)**
- *Problem:* `station()` refuses to move a monster from the dungeon being raided to another dungeon. Unstationing it to the break room first, then posting it elsewhere, works.
- *Impact:* small. Its raid HP stays with it, and it still earns the raid's XP.
- *Recommendation:* either drop the guard (simplest, consistent with §14 restaffing) or also refuse monsters in `raid.fought` / `raid.monsterHp`.

**A-10 · An emptied or knocked-out Dungeon Heart mid-raid loses at once, with misleading text (NOTE, UI/copy)**
- *Problem:*
  - the staffing drawer's "Move from Heart" can empty the final boss room between rolls;
  - at the final alarm the raid is lost, with theft;
  - when the Heart's staff are knocked out rather than absent, the log still says "…is empty. The heroes walk right in."
- *Recommendation:*
  - warn before moving the last Heart defender during a raid;
  - word the log "everyone in the Heart is down" when the post is staffed but knocked out.

**A-11 · A chest opened at the cap can auto-sell its own items (NOTE)**
- *Problem:* at 200 items with no older junk, a later draw from the chest can sell an earlier common from the **same** chest. The reveal then shows fewer items than the chest holds (this was already noted in a `treasury.ts` comment).
- *Recommendation:* exempt the current chest's items from the auto-sale, or refuse the purchase when storage is full of non-junk items.

**A-16 · The 200-item cap is soft (NOTE)**
- *Problem:* when storage holds no unlocked, unworn commons or uncommons, items past 200 are kept.
- *Recommendation:* decide whether 200 is a hard cap (refuse loot, or send it to a mailbox) or a junk threshold (today's behaviour). Today's behaviour is safe.

**A-12 · Hero power overflows to Infinity from dungeon 98 (NOTE)**
- *Problem:* `heroScale` compounds `2^(n−1) × 1.15^((n−1)(n−2)/2)`, which reaches Infinity at n ≈ 98. Raid pots and supervisor costs stay finite to well past 100.
- *Impact:* unreachable on today's curve. Dungeon 20 heroes are already about 1e16× dungeon 1.
- *Recommendation:* if prestige or depth targets move past that point, cap the exponent or switch to log-space numbers.

**A-13 · Two copies of `abbreviate` (NOTE)**
- *Problem:*
  - `economy.ts` and `format.ts` each define `abbreviate`;
  - NaN and −Infinity render as "0", which hides bugs;
  - −0.5 renders as "-0".
- *Recommendation:* keep one copy; render NaN as "—".

**A-14 · `BlacksmithScreen.tsx` is dead code with v0.5 pricing (NOTE, UI)**
- *Problem:* only a v0.4 test still mounts it.
  - Its "+10" checks the full v0.5 gold price and ignores bones;
  - one missing bone throws away all ten upgrades, because the act wrapper reverts the whole batch.
- *Recommendation:* delete it, or update the test to the Gear tab.

**A-15 · `levelUpManager` pays uncollected income at the new rate (NOTE, API)**
- *Problem:* the UI collects first, so players can't reach this; the engine API and the pacing simulator still can.
- *Recommendation:* make `levelUpManager` collect first itself.

## Checked and sound

These are covered by the fuzzer and/or the guard tests in `audit-regressions` › "audit guards".
- **Rewards and reloads:**
  - a reload at every raid stage (roll, battle, pick, build, memo, fork) pays exactly once;
  - bones are banked the moment they're earned, and the save is the whole state;
  - first-clear gems and the next dungeon are awarded once; replays are never champion raids, so no gem farming.
- **Theft:** never takes gold below zero; takes 15% of what's banked (capped at one pot); never takes worn, locked or fresh loot.
- **Merging and pins:**
  - merge and auto-merge never consume worn or locked copies (the kept base may be worn);
  - auto-equip after a raid never touches pinned loadouts or the gear they wear.
- **Mid-raid restaffing:**
  - knocked-out monsters stay knocked out when moved;
  - stations are locked while a fight is on;
  - new hires are posted into the raided dungeon only between rolls.
- **Rank gates:** gates read the saved rank (now clamped to 1–12); the Forge, Absurd merges and soul tuning stay locked below their ranks after a reload.
- **Determinism:** the same seed and actions give byte-identical saves. RNG streams are distinct per system (party, landing, battle, offers, build, chest counter, merge, reforge counter, supervisor claim). The only collision found is A-08's rewound claim.

## Out of scope here

Hiring cost against post count, and the gold curve generally, belong to the concurrent economy audit. Temps, desks and buyout are pending Tommy.

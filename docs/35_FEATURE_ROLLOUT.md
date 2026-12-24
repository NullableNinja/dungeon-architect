# 35 · Tiered feature rollout

Status: built on `v08-int` (change `20261223-claude-v08-unlocks-001`); v0.9 timings (Forge, Careers) from docs/38 in change `20261223-claude-v09-decisions-impl-001`.
Source: Tommy, 2026-12-23: "I also think we need to tier the rollout of features. For example, we probably don't need to explain too much about leveling dungeon rooms in the first couple of dungeons, but maybe around 4-5 we might want to explain that as it could be beneficial, and things like merging the monsters..."

## What it is

Before this change, every department was on screen and explained from the first minute: rooms, room levels, traps, Forge, Treasury, Mergers, Contracts, Directors, Strategy Board, careers, divisions, buyout, Temp Agency, Item Audits, Case Files and the Daily Briefing. Now the first dungeon shows the core loop only, and each department opens when the company reaches the point where it pays off.

The rollout controls presentation only. **No price, rate, drop or rule changes.** The engine still allows every action it allowed before; the rollout decides what is shown, when a department is announced, and when its first-time explainer fires. Rank gates the engine already had stay as they were: soul fine-tuning at rank 2, the full Blacksmith at rank 3 and Absurd merges at rank 9.

Code: `src/v04/engine/unlocks.ts` holds the one ordered schedule (`FEATURE_UNLOCKS`) and the pure functions `isUnlocked(c, id)`, `newlyUnlocked(prev, next)`, `pendingAnnouncements(c)` and `announceUnlocks(c, ids)`. `src/v04/ui/Unlocks.tsx` contains the memo card and the chip. Tests are in `tests/v08-unlocks.test.tsx`.

## The schedule

"After Dungeon N" means once Headquarters dungeon N is cleared. That is when the player arrives at dungeon N + 1.

| # | Department | Opens | Where "Show me" goes | What the memo says |
|---|---|---|---|---|
| — | Hiring, staffing, raids, gear auto-equip, supervisors | From the start | — | (core loop, never announced) |
| 1 | Trap building | After Dungeon 1 | Home | Empty corridors can hold traps now. Every hit softens a party before it reaches your bosses. |
| 2 | Treasury | After Dungeon 1 | Gear › Treasury | Spare gold buys chests of gear. Handy when a dungeon starts hitting harder. |
| 3 | The Forge | After Dungeon 1 (with the Treasury), or at rank 3 | Gear › Forge | Bones from every raid now upgrade the gear your crew is wearing. |
| 3a | Workplace Incidents (v0.10, docs/40) | After Dungeon 1 | Home | Fights get eventful: every 5 turns a Workplace Incident helps one side or the other, with a turn of warning. |
| 3b | Red Tape (v0.9 WP-02) | After Dungeon 2 | Home | Paperwork bends the dice: spend a Red Tape token to move a roll one tile less or more. |
| 3c | Case Files (v0.10 R-011, Decision 12; was after the first buyout) | After Dungeon 2 | Company | Every hero you down is on file. Finish a page for a reward. |
| 4 | Daily Briefing | After 10 raids | Home | Three small jobs a day, each with a reward. A nice reason to drop in. |
| 5 | Temp Agency | After Dungeon 3 | Home | More desks than monsters? Temps keep a dungeon running while you hire. |
| 6 | Strategy Board | After Dungeon 3 | Company | Souls buy permanent upgrades for traps, hiring, gold and skills. |
| 7 | Hiring Contracts (v0.10 R-011) | After 4 wins in Dungeon 3 (was the Dungeon 3 clear) | Hire | Gems sign a Legendary monster, with a new type guaranteed before long. |
| 7b | Battle stances (v0.10, docs/40) | After Dungeon 3 | Home | Every post gets a stance: hold the line, go all-out, protect the boss or focus the healer. Set it in Manage. |
| 7c | Board Meetings (v1.0 R-061, Decision 10, [docs/50](50_RIVALS_AND_BOARD_MEETINGS.md)) | After Dungeon 3 | Company (HQ › Company › Board Meeting) | Twice a day a sealed envelope from the Board waits on the HQ desk: one directive for your next 3 raids. |
| 8 | Board of Directors (v0.10 R-011: the D4 bundle split) | After 5 wins in Dungeon 4 (was the Dungeon 4 clear; three Lords have joined by then) | Company | The Lords you beat have joined your board. Seat one in a dungeon and it fights the final battle. |
| 9 | Room levels | After Dungeon 4 | Home | Remodelling rooms pays off now: every room level makes the monsters posted there stronger. |
| 9b | Remodel (Franchise Builder, v0.9 WP-12, docs/38; v0.10 R-011) | After 4 wins in Dungeon 5 (was the Dungeon 4 clear) | Home (Remodel chip) | Redraw any dungeon between raids: move rooms and traps, spend permits, line tiles up for synergies. |
| 10 | Mergers | The first time 3 monsters of one type share a rank (below Epic) | Crew | Three of a kind at the same rank merge into one stronger, rarer employee. *Plus the nudge: "You have three Common Goblin Grunts. Open one in Crew and merge the other two into it."* |
| 11 | Investor Buyout | After Dungeon 5 | Company | Sell the company for shares: start over faster, for good. No rush. |
| 12 | Careers | After Dungeon 5 | Crew | Monsters from level 10 pick a career path. Your veterans have been waiting: open one in Crew. |
| 13 | Divisions (v0.10 R-011, Decision 12) | After Dungeon 10 (was the first buyout) | Home | New divisions with their own boards open beside Headquarters. |
| 14 | Item Audits (v0.10 R-011, Decision 12) | With the first level-100 item (the Forge cap; was the first buyout) | Gear | Your first item has hit the Forge cap. Fight floors inside it for mastery that goes past level 100. |

**v0.10 balance pass (docs/44, change `20261224-claude-v10-balance-001`, Decision 12).** Case Files moved to the Dungeon 2 clear, Item Audits to the first level-100 item and Divisions to the Dungeon 10 clear, so the three post-buyout departments reach every player. The long D2–D5 stretches get mid-dungeon beats: Hiring Contracts at the 4th win in Dungeon 3, and the Dungeon 4 bundle is split (the Board at the 5th win in Dungeon 4, room levels at the Dungeon 4 clear, Remodel at the 4th win in Dungeon 5). Two new rule kinds carry this: `wins` (raids won in one Headquarters dungeon, or that dungeon cleared) and `item_level`. **Grandfathering:** a save that already had a department open keeps it (its memo mark, the usage signals below, or a buyout: after a buyout `wins` and `item_level` count as met, and Divisions stay open through the buyout signal). The memo UI is unchanged.

A buyout resets the dungeon track to dungeon 1. A buyout also requires a Dungeon 5 clear. After the first buyout, every pre-buyout rule therefore counts as met, so the company keeps everything it had.

## Changes to the proposed schedule

- **Forge: after Dungeon 1 (with the Treasury), or at rank 3.** v0.9 decision (docs/38): it was after Dungeon 2. Opening it with the Treasury keeps WP-14's rank 1 Forge Upgrade (the early bones sink) in reach from the first clear without crowding Dungeon 1 itself. The rank 3 promotion ceremony already says "Unlocked: the full Blacksmith", so rank 3 still opens it too.
- **Daily Briefing: after 10 raids (new row).** The proposal did not place it. Opening it on day one adds a third goals cell and a gem source before the player knows what gems do. Ten raids lands during dungeon 2, before the Briefing's 5-gem rewards have anything to buy (Treasury gem chests, contracts).
- **Hiring Contracts: after Dungeon 3.** These are paid in gems. By Dungeon 3, supervisors and first clears have banked enough gems for contracts to be a real choice. They join Tommy's "recruiting more monsters" thread. The economy team owns any price change.
- **"D4–5" for room levels and Directors: after Dungeon 4.** The remodel advice lands while the player builds toward Dungeon 5, the first buyout point. In the engine, a theme Lord still joins after every first clear from Dungeon 1. Until the Board opens, their "Joined the Board of Directors" lines on the raid statement are muted. At the Dungeon 4 clear, the memo then reveals four Lords at once.
- **Careers: after Dungeon 5.** v0.9 decision (docs/38): it was after the first buyout, but monsters reach level 10 long before that. Career Renewal (C-3) stays hidden until the first Investor Buyout, unless a monster has already renewed.

## What stays visible from the start

- Room and trap **upgrade buttons**. They are the core gold sink and the "Now" goal points at them. Before Dungeon 4, a minion room's drawer just says "Upgrades make this room a little tougher". The full pitch ("+N% monster stats here · a 2nd desk at Lv 15") and the Remodelling memo arrive after Dungeon 4. The room level explanation moved there.
- Mid-raid Build Permit tiles, which are part of the raid itself.
- Selling, locking and auto-equipping gear.

## What the player sees

- **Locked departments are hidden.** Each screen shows at most one quiet dashed chip for its next closed department, for example "Strategy Board · Opens after Dungeon 3" on Company or "Treasury · Opens after Dungeon 1" on Gear. Home shows one chip for the very next department overall. A fresh Home shows the dungeon header, Next party and Supervisor, the Now and Long goals, one chip ("Trap building · Opens after Dungeon 1"), the floor plan and OPEN FOR RAIDS. It shows no Temp Agency, no Today cell and no Director's Chair.
- An empty corridor's drawer says "A quiet stretch of hallway" with the trap chip until Dungeon 1 is cleared.
- Wallet sheets show "Opens after Dungeon N" in place of a link for rows that lead to a closed department.
- Red dots never point at a closed department (the Briefing and Case Files).
- **"New department opened" memo.** This is a paper memo in a drawer, from Facilities, stamped Approved. It lists each department that opened since the last memo with its one-line reason and a 44 px "Show me". When two open at once, one memo lists both ("2 new departments opened") instead of showing two cards. The memo waits for a calm moment: no raid on screen, no unread statement, no guided tour, no promotion ceremony, no Settings or wallet sheet and no other drawer. "Show me" or "Got it" files the memo, and it never shows again.
- **Explainers.** A department's first-time explainer fires only after the department is open and its memo has been read, and it fires once. The usual path is memo, then "Show me", then the screen and its explainer.

## Saves and grandfathering

- No new required fields. The rollout uses `CompanyState.seen` for `unlock:<id>` (memo read) and `unlocks:baseline`, plus one optional `prefs.showAllFeatures`. Save repair keeps that pref only when it is `true`, so older saves round-trip unchanged.
- **Baseline.** The first time the app sees a save, it silently marks whatever is already open. An existing company at Dungeon 4 therefore does not get a stack of memos.
- **Grandfathering.** A save that already used a department keeps it open, whatever the schedule says:

| Department | Signals that count as use |
|---|---|
| Trap building | any upgrade or build counted (`stats.upgrades`), a trap above Lv 1 |
| Treasury | a chest opened, or its explainer read |
| Forge | an item above Lv 1 or reforged, or the Blacksmith explainer read |
| Red Tape (v0.9) | a raid running with Red Tape, or a nudge ever spent (`seen` mark `red_tape:used`) |
| Workplace Incidents (v0.10) | a raid running with incidents (`raid.incidents`) |
| Battle stances (v0.10) | any post with a stance other than Balanced (`dungeon.stances`) |
| Board Meetings (v1.0) | a Board Meeting record on the company (`boardMeeting`) |
| Daily Briefing | an objective claimed, a streak, or its explainer read |
| Temp Agency | temps on any desk |
| Strategy Board | any node owned, or its explainer read |
| Hiring Contracts | contract pity above 0, or a Legendary or Mythic on staff |
| Room levels | a minion room above Lv 1 |
| Remodel | any dungeon's floor plan edited (a franchise record), parked division boards included |
| Directors | a Director seated or levelled, or its explainer read |
| Mergers | a merge made, or the ranked-monsters explainer read |
| Investor Buyout | shares, a buyout, or its explainer read |
| Divisions | a buyout, or a non-HQ division active |
| Careers | any career or renewal star, or its explainer read |
| Item Audits | an audit run or open, mastery on any item, or its explainer read |
| Case Files | a page reward claimed, or its explainer read |

- Once its memo has been read, a department never closes again, even if its trigger goes away. For example, the merge trio may have since been merged away.

## Settings: "Show all features"

This setting is for veterans and testers. It is saved with the company in `prefs.showAllFeatures`. It opens every department and suppresses the memos. Turning it off returns to the schedule. Anything earned in the meantime gets its memo then.

## Styling

The memo and chip read their colours from one block of CSS custom properties at the top of `src/v04/ui/unlocks.css` (`--unlock-*`): paper ink, a terracotta "Show me" and dashed parchment chips. The next mobile UI direction can restyle both by editing that block only.

## Open questions for Tommy

1. (Decided in docs/38: careers open after Dungeon 5.)
2. (Decided in docs/38: the Forge opens after Dungeon 1, with the Treasury.)
3. Should the memo have a sound or a stamp-slam animation (the Away sheet has one), or stay quiet?

# Item 29 narrative pass

The direct changes replace drafts in the Handbook, six raid memos, the second-pass dialogue pools, and the staff cameo copy introduced with those pools. The table below records the reviewed fields. The exact replacement copy for the affected code-held strings follows for Claude.

| Content file | Revised | Retained |
| --- | --- | --- |
| `handbook.json` | 12 draft page bodies, 12 examples and one editorial note | Existing page titles, 15 earlier pages, seven coach lines, seven explainers and 13 glossary entries |
| `memos.json` | Six bodies | 20 bodies, all 26 titles and all 52 choice labels |
| `lines.json` | 21 core lines and 16 Incident captions. Added 36 retry lines to bring all 24 retry pools to four. | 359 core lines, 44 Incident captions including the ten engine defaults, and all 60 prior retry lines |
| `staff.json` | 36 lines across the five second-pass cameo pools | All IDs, roles, pool sizes and other text |

The cited source locations are from `1d7e3766`. Preserve existing interpolation, selectors, button names and accessibility labels when applying the replacements. Site Visit draft markers belong to item 28 and the unrelated Nemesis and Special Project story drafts are covered by their own handoffs.

## Tour and Spotlight proposals

Source: `src/v04/ui/guide/tours.ts`. The first-home conditional has three texts at the same source location.

| Source line | Current text | Proposed text |
|---|---|---|
| `tours.ts:15` | Tap an empty corridor to build a trap. Land a hit before the party reaches your bosses. | Tap an empty corridor to install a trap. Put it on a route the party is likely to take. |
| `tours.ts:18` | Open a Supply Crate with gold. Rare Chests cost gems. | Open a Supply Crate with gold. The Rare Chest is on the gem account. |
| `tours.ts:21` | Spend bones to upgrade gear. Start with the crew taking the hits. | Spend bones to upgrade gear. Start with the guard who takes the first hit. |
| `tours.ts:24` | Watch for an Incident card. It gives you a turn to plan your response. | When an Incident card opens, choose how the crew should respond. |
| `tours.ts:27` | Tap a staffed room to set its battle stance. Hold the line, go all-out, or protect the boss. | Tap a staffed room to set its stance. You can hold, attack or protect the boss. |
| `tours.ts:30` | Check the raid header for Red Tape. Each token nudges a roll by one tile. | Each Red Tape shifts a roll by 1 tile. Check your balance in the raid header. |
| `tours.ts:33` | Open the Daily Briefing. Three jobs come with gems. | Open the Daily Briefing. Complete its 3 jobs to claim gems. |
| `tours.ts:36` | Temps fill empty desks at 70% strength for a salary each raid. Post idle crew first. | Temps fill empty desks at 70% strength and draw pay each raid. Post idle crew first. |
| `tours.ts:39` | Spend souls on permanent upgrades. Each purchase raises the price of the rest. | Spend souls on permanent upgrades. Buying one raises the price of the rest. |
| `tours.ts:42` | Spend gems to sign a Legendary. You get a type new to your crew within 3 contracts. | Gem contracts hire Legendaries. A new type is guaranteed within 3 if any are missing. |
| `tours.ts:45` | Tap a staffed room to upgrade it. Each level makes the crew posted there stronger. | Tap a staffed room to upgrade it. The crew stationed there gets stronger. |
| `tours.ts:48` | Open Remodel between raids to change the layout. Spending starts when you confirm. | Open Remodel between raids. Review the changes and confirm before you spend. |
| `tours.ts:49` | Try a designed plan to rearrange your tiles for free. Review the draft before signing. | Try a designed plan to rearrange tiles for free. The review shows what will move. |
| `tours.ts:51` | Plans holds Renovate: rebuild this dungeon on any floor plan shape you have unlocked. | Open Plans and choose Renovate to rebuild on an unlocked floor plan shape. |
| `tours.ts:54` | Seat a Lord in a dungeon’s Chair. They defend its final gate. | Seat a Lord in the dungeon's Chair to defend its final gate. |
| `tours.ts:57` | Three of a kind merge into one rarer employee. Crew actions › Review mergers does every trio. | Merge 3 of a kind into a rarer employee. Open Review mergers to handle all eligible trios. |
| `tours.ts:60` | A buyout pays shares that give lasting bonuses. Clearing deeper improves the terms. | Accept a buyout to earn shares and lasting bonuses. Deeper clears improve the offer. |
| `tours.ts:62` | Silent Partners shows the shares you hold, today’s offer and when waiting pays more. | Open Silent Partners to compare your shares, today's offer and the terms for waiting. |
| `tours.ts:65` | Open the file of a level 10 or higher employee to choose a free career path. | Open the file of an employee at level 10 or above. Choosing a career path is free. |
| `tours.ts:68` | Switch divisions between raids. Each division has its own boards. | Switch divisions between raids. Each division keeps its own floor plans. |
| `tours.ts:71` | Choose Internal audit on an item. Clear floors inside it for permanent mastery. | Choose Internal audit on a piece of gear. Clear floors inside it for permanent mastery. |
| `tours.ts:74` | Heroes you down go on file. Complete a page to earn gems and a Rare Chest. | Case Files records defeated heroes. Complete a page to claim gems and a Rare Chest. |
| `tours.ts:78` | Open the Board’s envelope and pick a directive for your next 3 raids. | Open the Board's envelope and choose a directive for your next 3 raids. |
| `tours.ts:79` | Envelopes arrive twice a day. The desk holds 2, and neither expires. | The Board sends 2 envelopes a day. The desk holds 2 and keeps them until you open them. |
| `tours.ts:83` | Competitor Analysis: send a hero from your Case Files on a 30-day Site Visit and watch their rolls. | Send a hero from Case Files on a Site Visit. The CEO is due on day 30. |
| `tours.ts:84` | Visits are free and unlimited. A Travel Voucher (one every 8 h) adds chests and intel to the report. | Visits are free. Vouchers add rewards and refill every 8 hours while there's space. |
| `tours.ts:88` | This floor plan has its own shape. On a road the Heart waits at the end; on a loop the alarm calls it. | Check the floor plan. Roads end at the Heart. On a loop, the alarm calls the party there. |
| `tours.ts:91` | Branch Offices: every supervisor on one desk. Level all buys the best value first. | Branch Offices lists your supervisors. Level all buys upgrades by shortest payback. |
| `tours.ts:94` | Your Staffing plan: every idle monster and every empty desk. | Open the Staffing plan to see every open desk and everyone available to fill it. |
| `tours.ts:95` | Arrange posts: drag a monster onto a post, swap guards or bench them. Undo puts it back. | In Arrange posts, drag crew onto desks to post, swap or bench them. Undo reverses a move. |
| `tours.ts:98` | Every building is a department. Tap one to go in; the Elevator goes down to the dungeons. | Tap a building to open its department. Take the Elevator down to the dungeons. |
| `tours.ts:99` | The directory lists every building by district. Red tags are free; ink tags are waiting. | Open the directory to find a building by district and see which departments are open. |
| `tours.ts:108` | Every party can earn up to 3 stars. Enough stars file a performance review for this dungeon. | Earn up to 3 stars per party. Reach the next threshold to unlock a performance review. |
| `tours.ts:109` | Special Projects: a Hostile Takeover banks every HP you knock off. You cannot lose it. | Damage to the Takeover target carries into the next attempt. Each hit counts. |
| `tours.ts:110` | Overtime: floor after floor, a little harder each time. Clock out whenever you like and keep it all. | Overtime floors get harder. Clock out whenever you like and file what you've earned. |
| `tours.ts:119` | Tap a boss room to post a guard. Parties walk past unstaffed rooms. | Tap a boss room to post a guard. An empty room lets the party through. |
| `tours.ts:120` | Parties pass an empty boss room. Tap this one to post a guard. | Parties pass an empty boss room. Tap this one and post a guard. |
| `tours.ts:120` | Parties pass an empty boss room. Tap it and move a guard in with one tap. | Parties pass an empty boss room. Tap it to transfer a guard from another post. |
| `tours.ts:127` | Open the Staffing plan to see idle monsters and open desks. | Open the Staffing plan for the list of idle monsters and vacant posts. |
| `tours.ts:128` | Tap Fill all to post your strongest idle monsters at the most important desks. | Fill every empty desk sends idle crew to priority posts first. |
| `tours.ts:130` | Staff this boss room. You can move a posted guard here if nobody is idle. | Staff this boss room. If everyone is posted, transfer a guard from another room. |
| `tours.ts:131` | Seat a Lord in the Chair. Their aura covers every battle in this dungeon. | Seat a Lord in the Chair. Their aura covers every fight in this dungeon. |
| `tours.ts:132` | Your training and review are complete. File the promotion. | Training and review are complete. File the promotion when ready. |
| `tours.ts:133` | Train an attribute. Its first level is free at each rank. | Train an attribute. Its first level is free at each rank. |
| `tours.ts:134` | Pick a candidate at the Tavern. Your first 5 hires are free. | Choose a candidate at the Tavern. Your first 5 hires are free. |

## Premise and play-by-hand proposals

| Source | Current text | Proposed text |
|---|---|---|
| `Cues.tsx:43`, first-raid premise | Welcome aboard. You run this dungeon for the Infernal Board, and heroes are here for your gold. Defend it by sending them through traps and staffed rooms until every hero is down. | Welcome aboard. The Infernal Board put you in charge. The heroes want the gold. Defend it by steering them through traps and staffed rooms until the party is down. |
| `Cues.tsx:62`, first loss | The party passed your empty {GATE_NAME[gate]}. Post a guard so the next party has to fight. | The party walked through your empty {GATE_NAME[gate]}. Post a guard to make them fight there. |
| `Cues.tsx:63`, first-loss Spotlight | Tap the ${GATE_NAME[gate]} to post a guard. If nobody is idle, move a monster from another room. | Tap the ${GATE_NAME[gate]} to post a guard. If nobody is idle, transfer a guard from another room. |
| `RaidView.tsx:382`, first raid in a new dungeon | A new floor plan to learn. Play this first raid by hand: herd them over traps, away from campfires. | Try the new floor plan by hand. Steer the party over traps and away from campfires. |
| `Statement.tsx:143`, next dungeon invite | Next up: a brand-new floor plan. Play its first raid by hand to learn where the traps and forks are. | The next dungeon has a new floor plan. Play its first raid by hand to learn the route. |
| `LossPause.tsx:38`, repeated losses | Autopilot paused: {streak} raids lost in a row. You can herd better than autopilot. | Autopilot paused after {streak} losses. Try a different route by playing the next raid by hand. |
| `LossPause.tsx:31`, fallback tip | Herd them over your traps and into staffed rooms by hand. | Play by hand to steer the party over traps and into staffed rooms. |

Keep the existing `Defend it` emphasis, mode controls, button names and dynamic substitutions. The Spotlight host's Skip, Next and Done labels already describe their actions.

## Unlock memo proposals

These are the body strings shown in the unlock memo. `UnlockCard` reads them from `FEATURE_UNLOCKS` in `src/v04/engine/unlocks.ts`. Each updated line is within 90 characters. All numerical facts from the existing strings are still present.

| Entry | Current body | Proposed body | Runtime basis |
| --- | --- | --- | --- |
| `auto_equip` · line 70 | Loot goes straight onto your crew. | Auto-equip can put raid loot on your crew. Review their kit in Gear. | Auto-equip depends on the player’s preference. `raid.ts` checks it before equipping. |
| `forge` · line 78 | Bones from every raid now upgrade the gear your crew is wearing. | Spend bones from raids at the Forge to improve your gear, including equipped pieces. | Bones are spent on an explicit Forge upgrade. |
| `incidents` · line 81 | Fights get eventful: every 5 turns a Workplace Incident helps one side or the other, with a turn of warning. | A Workplace Incident can land every 5 battle turns, with a warning one turn ahead. | The ten live incidents can help either side or affect both sides. `battleControls.ts` sets the cadence and warning. |
| `daily_briefing` · line 89 | Three small jobs a day, each with a reward. A nice reason to drop in. | Daily Briefing files three jobs. Each completed job earns a reward. | `daily.ts` deals three daily objectives and pays them individually. |
| `board_meetings` · line 102 | Twice a day a sealed envelope from the Board waits on the HQ desk: one directive for your next 3 raids. | An envelope arrives at HQ twice a day until the tray fills. Its directive covers 3 raids. | `boardMeeting.ts` pauses its twelve-hour clock while the tray holds two envelopes. A chosen directive covers three completed raids. |
| `site_visits` · line 107 | Head Office wants to know how the competition does it. Send a Case Files hero on a 30-day Site Visit. | Send a Case Files hero on a 30-day Site Visit. Head Office wants the findings. | The main visit runs to day thirty before Overtime, and only eligible heroes can be assigned. |
| `room_levels` · line 111 | Remodelling rooms pays off now: every room level makes the monsters posted there stronger. | Upgrade rooms to strengthen the monsters posted there. | The room-level memo announces room bonuses before the separate Remodel unlock. |
| `careers` · line 121 | Monsters from level 10 pick a career path. Your veterans have been waiting: open one in Crew. | Open Crew to choose career paths for monsters at level 10 or higher. | Career paths are a level-ten choice once the Careers department opens. |
| `item_audits` · line 127 | Your first item has hit the Forge cap. Fight floors inside it for mastery that goes past level 100. | A level 100 item has reached the Forge cap. Clear floors inside it to earn mastery. | Mastery increases the item’s effective level. The base Forge level remains capped. |
| `board_shapes` · line 131 | Dungeons come in shapes now. On a road the Heart waits at the end; on a loop the alarm calls the bosses. | On a road, the Heart waits at the end. On a loop, the alarm calls the bosses. | `board.ts` and `raid.ts` distinguish road progression from the loop alarm. |
| `branch_offices` · line 134 | Two branches to run: level every supervisor from one desk, best value first. | Two branches share one desk. Upgrade supervisors there, best value first. | Branch Offices centralises existing upgrades and the best-value action. |
| `town` · line 139 | Every building is a department. Red tags are free, ink tags are waiting, fenced lots open later. | Red tags show free actions. Ink tags show work waiting. Fenced lots open later. | `ui/town/buildings.ts` already distinguishes free badges, waiting work and lock reasons. |

`Show me` is the control label in `src/v04/ui/Unlocks.tsx`. Its destination is `FEATURE_UNLOCKS.where`, and its guidance is in `src/v04/ui/guide/tours.ts`. The raid-decision memos in `src/v04/content/memos.json` instead use `chooseMemo` in `src/v04/engine/raid.ts`.

The other unlock descriptions already state their action or payoff in readable copy. In particular, the Red Tape, Temp Agency, Strategy Board, Mergers and Buyout lines are concise and explain what the player gains.

## Handbook proposals

The 12 B7 pages in `src/v04/content/handbook.json` now use the revised copy. Each keeps its original title and all original numbers. The existing ID list remains the inventory of B7 drafts. It covers Town, Branch Offices, Silent Partners, floor plan shapes, Arrange posts, the Intelligence Division, Market Research, Contract Terms, the Hall of Records, Performance Stars, Hostile Takeover and Overtime shifts. Item 30 can cite this revision for the overlapping pages.

| Where | Rewritten | Left in place |
| --- | --- | --- |
| `src/v04/content/handbook.json` | 12 page bodies, 12 examples and 1 editorial note | 12 B7 titles used in Contents, all 45 fields on the 15 Doc 55 pages, 7 coach entries, 7 explainer entries and 13 glossary definitions |
| `src/v04/ui/help/handbook.ts` | 21 proposed page bodies and examples below | The source file stays with Claude. The two retired Package A duplicates stay, and already delivered pages can reuse the data copy for their fallbacks. |
| `src/v04/ui/help/handbookCore.ts` | 22 proposed definitions and 8 first-use explainer bodies below | Existing labels and 13 delivered glossary terms. The currently delivered coach lines and legacy fallback cleanup are outside this pass. |

The source-only proposals below preserve template substitutions. Keep their interpolation and existing labels when applying the prose. The current source line numbers are from `1d7e3766`.

## Runtime-only pages

| Page ID and current source | Proposed body | Proposed example |
| --- | --- | --- |
| `strategy_board`, `handbook.ts:104` | Open the Strategy Board in HQ › Company. Spend souls in four branches of ${NODES_PER_BRANCH} permanent upgrades for traps, staffing, income or skills. Buy each branch in order. Every purchase raises the price of the others. From rank 2, the Fine-Tuning row improves one stat at a time. | Pick an Operations upgrade for your traps. Finance will have to wait for its requisition. |
| `case_files`, `handbook.ts:107` | Every hero you down leaves a card in Case Files under HQ › Company. Complete a class page for ${PAGE_REWARD.gems} gems and a free Rare Chest. Special Cases files defeated champions and story parties and pays a free Legendary Chest when complete. Shred ${SHRED_COPIES} spare copies per gem. | The ${firstClassName} page has ${albumPage(firstClass).cards.length} cards. File them for ${PAGE_REWARD.gems} gems and a Rare Chest. Shred ${SHRED_COPIES * 2} spares for 2 gems. |
| `daily_briefing`, `handbook.ts:110` | Dungeons posts three daily jobs at local midnight. Claim ${DAILY_REWARD.perObjective} gems per finished job. Claim all three for a free Supply Crate and a day on your streak. Every ${DAILY_REWARD.streakDays}th complete day pays another ${DAILY_REWARD.streakGems} gems. Missed days leave your streak intact. Finished jobs still pay at midnight. | Complete all three for a crate and ${3 * DAILY_REWARD.perObjective} gems. On streak day ${DAILY_REWARD.streakDays}, the same work pays ${3 * DAILY_REWARD.perObjective + DAILY_REWARD.streakGems} gems plus the crate. |
| `directors`, `handbook.ts:113` | A theme’s first cleared dungeon files its Lord with the Board. When the Board opens, seat a Lord in a dungeon’s Director’s Chair. Their aura serves the whole dungeon, and they fight at its Dungeon Heart. Spend souls on up to ${DIRECTOR_TUNING.levelsPerRank} Director levels per company rank. Each later first clear of that theme adds +${DIRECTOR_TUNING.tenurePct}% tenure stats. | Dungeon 1 files its Lord. Its aura is ${DIRECTORS[themeFor(1)].auraText}. Level 2 costs ${directorLevelCost(1)} souls. A first clear of Dungeon ${repeatTheme} adds +${DIRECTOR_TUNING.tenurePct}% tenure stats. |
| `item_audits`, `handbook.ts:116` | In HQ › Gear, open an item and tap Internal audit. Pay bones to send up to ${AUDIT.crewMax} monsters against Internal Auditors. Each floor adds +${AUDIT.floorMastery} mastery. Every ${AUDIT.seniorEvery}th floor’s Senior Auditor grants +${AUDIT.seniorMastery} and bones. Wounds carry over and heal ${AUDIT.healPct}% each floor. Mastery counts past level ${GEAR_MAX_LEVEL}. Cash out to keep it. | A Common item costs ${auditEntryFee({ rarity: 'common', mastery: 0 })} bones to audit, a Rare one ${auditEntryFee({ rarity: 'rare', mastery: 0 })}. Clear ${AUDIT.seniorEvery} floors for +${(AUDIT.seniorEvery - 1) * AUDIT.floorMastery + AUDIT.seniorMastery} mastery. |
| `ranked_monsters`, `handbook.ts:119` | Monster ranks run from Common to Mythic. Higher ranks raise HP, attack, defence, magic and resistance. The Tavern adds Uncommon types at company rank ${TIER_UNLOCK_RANK.uncommon}, Rare at ${TIER_UNLOCK_RANK.rare} and Epic at ${TIER_UNLOCK_RANK.epic}. Spend gold on a Merger of three matching monsters to raise the keeper one rank, up to ${PROMOTE.maxRarity}. It keeps the highest level. | Three Common goblins become one Uncommon goblin with ${pct(RARITY_STAT_MULT.uncommon)}% higher main stats. At rank 1 the merger costs ${promoteFee({ rank: 1 }, 'common')} gold. |
| `contracts`, `handbook.ts:122` | Find Contracts in Hire or the Treasury. A Hiring Contract costs ${CONTRACT.gems} gems for a Legendary recruit. A Mythic Contract costs ${MYTHIC_CONTRACT.gems} gems and is the only way to hire Mythic. Both recruits match your top five’s average level. After ${CONTRACT.pity - 1} contracts of the same kind roll types you employ, the next finds a new type while any remain. Reloading keeps the result. | There are ${LEGENDARY_IDS.length} Legendary types. If two Hiring Contracts find types already on payroll, the third finds a new one for ${CONTRACT.gems} gems. |
| `careers`, `handbook.ts:125` | Levels grant titles including ${grades}. Each above Intern adds +${GRADE_BONUS_PCT}% stats. At ${CAREER_GRADES[1].name} (level ${CAREER_UNLOCK_LEVEL}), pick one of three career paths in Crew. It’s free. Switching costs ${RESPEC_GEMS} gems. The cap is ${MONSTER_LEVEL_CAP(1)} × company rank. After your first Investor Buyout, Career Renewal at the cap resets the monster to level 1 for souls and a star worth +${RENEWAL_STAR_PCT}% stats and +${MONSTER_LEVEL_CAP(0, 1)} cap. | At rank 2 the cap is ${MONSTER_LEVEL_CAP(2)}. Spend ${renewalCost(0)} souls to renew. Return to level 1 with one star, +${RENEWAL_STAR_PCT}% stats and a cap of ${MONSTER_LEVEL_CAP(2, 1)}. The next renewal costs ${renewalCost(1)}. |
| `buyout`, `handbook.ts:128` | After clearing Dungeon ${BUYOUT.unlockDungeon}, sell the company for shares. Each adds +${BUYOUT.sharePct}% gold, XP, bones and monster stats. A deeper clear raises the offer. Gold, rank, training, dungeons and monster levels reset. Monsters keep their rank, career, stars and gear. Keep inventory, gems, bones, souls, Case Files, the Strategy Board and Directors. | Sell after Dungeon ${FIRST_BUYOUT} to collect ${sharesAt(FIRST_BUYOUT)} shares and +${sharesAt(FIRST_BUYOUT) * BUYOUT.sharePct}%. After Dungeon ${LATER_BUYOUT}, the offer is ${sharesAt(LATER_BUYOUT)} shares and +${sharesAt(LATER_BUYOUT) * BUYOUT.sharePct}%. |
| `red_tape`, `handbook.ts:136` | Red Tape opens after Dungeon 2. Each raid starts with ${RED_TAPE.start} token and holds ${RED_TAPE.max} at most. The raid header tracks them. After the roll, spend one to move the party one tile less or more. Memo tiles and File paperwork at a build site add tokens. Unspent tokens go through the shredder at the end of the raid. | You roll a 4 and Spikes are 5 tiles away. Spend one token to send the party to Spikes. |
| `remodel`, `handbook.ts:139` | Remodel opens after 4 wins in Dungeon 5. Between raids, swap tiles, add rooms or traps, or choose a layout that rearranges your tiles for free. New parts spend permits first (${FRANCHISE.permitsBase} in Dungeon 1, more deeper down), then gold. Some neighbours form synergies. Check the review before you confirm. | Move a campfire away from the Mini-boss room and put two traps next to each other. Check the plan before approving the invoice. |
| `temp_agency`, `handbook.ts:142` | The Temp Agency opens after Dungeon 3. Temps cover empty desks at ${Math.round(TEMPS.strength * 100)}% of a regular monster’s strength. They use no gear, gain no levels and take wages from each raid’s winnings. A regular monster takes priority for the desk. Post your idle hires before signing temporary cover. | Two temps at Dungeon 1’s Mini-boss room cost ${2 * tempSalary(1)} gold a raid. The Mini-boss room is staffed. |
| `room_levels`, `handbook.ts:145` | Tap a minion room or trap on the floor plan to level it with gold. Each room level above 1 adds ${RAID.roomLevelBonusPct}% to the strength of crew posted there. A room gains a second desk at level 15. Trap levels add damage. Level occupied rooms first and use Remodel when you need to move a room. | A level 6 minion room gives its crew ${5 * RAID.roomLevelBonusPct}% more strength than it did at level 1. |
| `build_sites`, `handbook.ts:148` | At a build site, sign off on one free job. Add a trap to an empty corridor, level a room or trap, or pick Fortify for +${RAID.fortifyPct}% strength in the next boss room. If Red Tape is open, File paperwork adds ${RED_TAPE.paperwork} tokens. Traps and levels stay after the raid. Work ahead of the party can help this lap. | Sign off on Spikes 3 tiles ahead. The work can draw blood before you have filed the invoice. |
| `memos`, `handbook.ts:151` | A Memo tile sends a decision to your desk. The options can move gold, heal your crew, upgrade a trap, add souls or Red Tape, or change hero HP and strength. Read the figure next to each choice. A tick helps your side and a cross helps the heroes. Auto-continue signs the first option. | Compare “Heroes −141 HP each (~12% of their HP)” with “+54 gold.” Damage now can make the boss fight easier. |
| `vouchers`, `handbook.ts:154` | Win a raid in a dungeon you haven’t cleared and the party may leave an Exit Interview voucher. Each voucher covers one Tavern hire. Keep ${EXIT_INTERVIEW.cap} at most. Any new one beyond that goes to the shredder. Your first 5 hires are already free. | With ${EXIT_INTERVIEW.cap} vouchers in the tray, use one on an expensive hire to make room for the next application. |
| `divisions`, `handbook.ts:157` | Clear Dungeon 10 to open Purgatory Postal Service and Hell’s Kitchen beside Headquarters. Each has its own dungeons and operating rule. Postal parcels pay gems, and heat rises every turn in the Kitchen. Switch divisions between raids. Each monster holds one post across the whole company. | At full heat every fight in Hell’s Kitchen starts in Overtime. A well-staffed kitchen is cheaper than a replacement crew. |
| `board_meetings`, `handbook.ts:165` | After Dungeon 3, a free sealed envelope arrives in HQ every ${BOARD_MEETING.everyMs / 3_600_000} hours, with ${BOARD_MEETING.hold} at most. Open one to read ${BOARD_MEETING.offer} directives. Choose a directive for your next ${BOARD_MEETING.raids} raids. Each has a benefit and a cost. Leaving a raid early saves the directive. Envelopes stay until opened, and a new one arrives ${BOARD_MEETING.everyMs / 3_600_000} hours after opening one. | Hostile Audit raises raid gold by 60% and hero HP by 15%. Take it when your crew has room in the casualty budget. |
| `nemesis`, `handbook.ts:168` | From Dungeon ${NEMESIS.fromDungeon}, your Nemesis returns for raid ${NEMESIS.raidNo} of each new dungeon. They remember what beat them, such as a trap or your crew’s stance, and arrive with a counter. Each win makes the next visit tougher. Win to file them in Case Files and stamp the statement. | Spikes beat them in Dungeon 4. In Dungeon 5 their steel-toed boots halve Spike damage. Try a fire jet. |
| `site_visits`, `handbook.ts:175` | After 3 wins in Dungeon 4, send a Case Files hero to one of 8 rivals for a free ${VISIT.days}-day Site Visit. A d20 picks the day’s business. Elites wait on days 10 and 20, the CEO on day 30. Pick 1 of 3 skills at a level-up. Travel Vouchers add crates and Intel when earned. Refill 1 voucher every ${VOUCHERS.everyMs / 3_600_000} h, up to ${VOUCHERS.hold}. | Roll an 8 for a fight. Spend Red Tape for +1 to make it 9 and visit Lost Property. You might find a skill pick. |
| `petty_cash`, `handbook.ts:187` | From Dungeon ${PETTY_CASH.fromDungeon}, about 1 in ${Math.round(1 / PETTY_CASH.chance)} wins at a new dungeon puts three free envelopes on your statement. Open one. The others show what you missed. ${PETTY_CASH.table.map(r => `${Math.round(r.p * 100)}% ${r.id === 'blank' ? 'nothing' : `${r.id} (${Math.round(r.value * 100)}% of the raid pot)`}`).join(', ')}. Two blanks can’t follow each other. An unopened pick opens by itself. | The left envelope holds a medium prize of 12% of the raid pot. The right one held the large prize. |

The code-only Remodel and Divisions prose above reflects the active unlock schedule. Remodel needs 4 wins in Dungeon 5. Divisions require the Dungeon 10 clear. The existing layout, unlocking logic and rules remain in place.

## First-use explainers

These are the eight current code-only `PH_EXPLAINERS` bodies in `src/v04/ui/help/handbookCore.ts:157–171`. Keep their titles and real control labels.

| ID | Proposed body |
| --- | --- |
| `strategy_board` | You can afford a Strategy Board node. In HQ › Company, spend souls on four branches of ${NODES_PER_BRANCH} permanent upgrades. Each purchase raises the prices of the other nodes. |
| `case_files` | Find downed heroes on file in HQ › Company. Finish a class page for ${PAGE_REWARD.gems} gems and a Rare Chest. Shred ${SHRED_COPIES} spare copies per gem. |
| `daily_briefing` | Dungeons posts three jobs at local midnight. Each pays ${DAILY_REWARD.perObjective} gems. Claim all three for a Supply Crate and a streak day. Every ${DAILY_REWARD.streakDays}th complete day pays ${DAILY_REWARD.streakGems} more gems. |
| `directors` | A Lord has joined the Board. Seat them in a dungeon’s Director’s Chair to add their aura and have them fight at the Dungeon Heart. Spend souls to level them. |
| `item_audits` | In HQ › Gear, open an item and choose Internal audit. Each cleared floor grants +${AUDIT.floorMastery} mastery for stats past level ${GEAR_MAX_LEVEL}. Cash out to keep your gains. |
| `ranked_monsters` | Three monsters of one type and rank qualify for a Merger in Crew. Pay gold and the keeper rises a rank, up to ${PROMOTE.maxRarity}, with the highest level of the three. |
| `careers` | A monster reached ${CAREER_GRADES[1].name} at level ${CAREER_UNLOCK_LEVEL}. Choose a free career path in Crew. Each title above Intern adds +${GRADE_BONUS_PCT}% stats. |
| `buyout` | Dungeon ${BUYOUT.unlockDungeon} is cleared. Sell for shares that each add +${BUYOUT.sharePct}% gold, XP, bones and monster stats. Gold, rank, training, dungeons and monster levels reset. Your crew and collection stay. |

## Glossary

These are the 22 definitions supplied only by `PH_GLOSSARY` in `src/v04/ui/help/handbookCore.ts:193–216`. The 13 definitions already delivered in JSON stay in place.

| Term | Proposed definition |
| --- | --- |
| Shares | A Buyout payout. Each share adds +${BUYOUT.sharePct}% gold, XP, bones and monster stats for good. |
| Mastery | Item Audit gains add to an item’s effective level for stats, beyond the Forge cap. |
| Tenure | Each later first clear of a Lord’s theme adds +${DIRECTOR_TUNING.tenurePct}% to that Director’s stats. |
| Director | A Lord with a board seat. One in a Director’s Chair brings an aura and fights at the Dungeon Heart. |
| Title | A monster’s career rank. Each title above ${CAREER_GRADES[0].name} adds +${GRADE_BONUS_PCT}% stats. |
| Renewal star | Renew at the cap to reset to level 1 and gain +${RENEWAL_STAR_PCT}% stats and +${MONSTER_LEVEL_CAP(0, 1)} level cap. |
| Merger | Pay gold to raise one of three matching monsters a rank, up to ${PROMOTE.maxRarity}. |
| Contract | Hire a guaranteed Legendary for ${CONTRACT.gems} gems or a Mythic for ${MYTHIC_CONTRACT.gems} gems. |
| Pity | After ${CONTRACT.pity - 1} duplicate contract rolls, the next brings a new type while any remain. |
| Briefing streak | Claim all three daily jobs to advance it. Every ${DAILY_REWARD.streakDays}th complete day pays +${DAILY_REWARD.streakGems} gems. |
| Talent | A permanent Strategy Board upgrade bought with souls. Each purchase raises the other prices. |
| Red Tape | Spend one token to move a roll one tile less or more. Start with ${RED_TAPE.start} each raid. Hold ${RED_TAPE.max} at most. |
| Permit | Remodel allowance for new rooms and traps. Gold covers parts after the permits run out. |
| Synergy | A bonus from two compatible tiles next to each other on a route. Check the pair in Remodel. |
| Temp | A paid stand-in who fights at ${Math.round(TEMPS.strength * 100)}% strength and gains no levels. |
| Voucher | An Exit Interview voucher covers one Tavern hire. Hold ${EXIT_INTERVIEW.cap} at most. |
| Division | A branch with its own dungeons and operating rule. Clear Dungeon 10 to open Divisions. |
| Room level | Each level above 1 gives crew posted in that minion room +${RAID.roomLevelBonusPct}% strength. |
| PWR | Power summarizes combat stats. Use it to compare monsters and the total strength at a post. |
| Resisted | The party takes less damage from that element. Try another element if one is available. |
| Directive | A Board Meeting order with a benefit and a cost for your next ${BOARD_MEETING.raids} raids. Envelopes never expire. |
| Nemesis | From Dungeon ${NEMESIS.fromDungeon}, this party returns at raid ${NEMESIS.raidNo} of new dungeons with a counter to its last defeat. |

## References

[Handbook pages](/workspace/dungeon-narrative-pass/src/v04/ui/help/handbook.ts) · [Handbook schema and fallback terms](/workspace/dungeon-narrative-pass/src/v04/ui/help/handbookCore.ts) · [Current unlocks](/workspace/dungeon-narrative-pass/src/v04/engine/unlocks.ts) · [Rules for the narrative pass](/workspace/dungeon-narrative-pass/docs/67_CHATGPT_SATURDAY.md)

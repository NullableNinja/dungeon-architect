# Item 30 remaining draft copy

The seven Doc 57 themes now have finished Lord and supervisor copy in the live content data. This packet gives Claude the remaining replacements for Town, Branch Offices, Silent Partners, Packages A and D, and the Competitor Analysis screens between visits. Each mapping is pinned to the current integration branch.

## Handbook coverage

The 35-page count in Doc 65 describes an earlier build. PR #81 already revised all twelve B7 pages in the data and delivered code-held replacements for the 21 visible runtime-only Handbook pages, plus glossary and explainer prose. Apply those in the [narrative handoff](narrative-pass.md#handbook-proposals). This follow-up fixes that handoff’s links and the Takeover Spotlight line, so the Handbook work remains a single source for Claude.

Takeover awards persist when earned. Every new run starts its own damage count. The corrected tour and project help reflect both facts.

## Lords and dungeon copy

The seven Doc 57 themes were checked against the current mechanics, including the version implemented in Doc 57 §7. The six earlier themes retain their previously delivered text.

| File | Changed | Preserved in the seven reviewed entries |
| --- | --- | --- |
| `src/v04/content/directors.json` | 7 biographies, 7 aura descriptions, 7 ability descriptions and 69 bank lines | 21 names and job titles, 29 bank lines that already fit the character, 49 bank keys with two lines each, and all seven IDs |
| `src/v04/content/dungeons.json` | 6 dungeon descriptions and 5 supervisor quotes | All seven dungeon names, Lord names, supervisor names and job titles. Level B13’s description and the Level B13 and Hall of Litigation supervisor quotes were retained. |

The runtime reads Director ability flavor on the Director card and picks join or tenure quotes for the Quarterly Statement. The other named banks and aura flavor remain available in the existing data for integration. Active aura rule text comes from `DIRECTORS` in the engine.

## Code-held rule copy for Claude

These replacements describe current values at base aura power. The card shows the effective aura multiplier alongside them. Source is `src/v04/engine/directors.ts:29–35`, with mechanics in `src/v04/engine/battle.ts:99–107,184–216,262–306`.

| Theme and field | Current | Proposed |
| --- | --- | --- |
| `parking.auraText` | Trap statuses a hero carries in hit 50% harder | Carried trap statuses deal 50% more damage or extend Freeze and Shock by 50% |
| `callcentre.auraText` | Heroes start each fight 30% of a turn behind | Heroes start each fight 30% of a turn behind, up to one turn |
| `servers.auraText` | IT gremlins and kobolds +20% attack | IT gremlins and trap technician kobolds gain +20% attack and magic |
| `hr.auraText` | Spiders and cultists +30% defence | HR spiders and Compliance Officers gain +30% defence and resistance |
| `marketing.auraText` | Imps and succubi +20% attack | Marketing imps and sales succubi gain +20% attack and magic |
| `marketing.abilityText` | Every hero’s shield becomes Shock; a hero without one is Weakened | Shields become Shock. Heroes without shields are Weakened for 3 actions |
| `legal.auraText` | Heroes heal 30% less | Heroes receive 30% less healing, capped at 60% less |
| `executive.auraText` | Archdemons, dragons and hydras each add 15% of the others’ attack | With 2+ archdemons, dragons or hydras, each gains 15% of the others’ ATK and MAG (max 50%) |
| `executive.abilityText` | Repeats the last special a crew member used | Repeats the crew’s last special. Uses a normal attack until the crew uses one |

Eligible Synergy types are `archdemon_vp`, `dragon_cfo`, and `hydra_board_member`. The count is living eligible crew at the start of combat. Callcentre's delay is capped at one turn of gauge. The move into the back of the line resets progress they already earned. Legal caps the total reduction at 60%. Exact tuple fields and numeric tuning belong to the engine.

On the Director card the shared phrase “every 3rd action, in the Dungeon Heart” appears next to every ability. Keep the cadence, but qualify the shared phrase for `hr` so readers see that Disciplinary Hearing is attempted on the Director's third action and only lands once per fight, as its specific text explains.

## Town, Branch Offices and Silent Partners

Source-only copy proposals for Claude, verified at `65f52dcc`. Scope includes 9 Town, 11 Branch Offices and 16 Silent Partners changes.

Text in braces is the original runtime interpolation. The proposed strings preserve the existing expressions, numbers, button labels and tested headings.

## Town

| Current file and line | Existing text | Proposed text | Runtime context |
| --- | --- | --- | --- |
| `src/v04/ui/town/buildings.ts:115` | `Collect ${abbreviate(away.gold)}` | `Collect ${abbreviate(away.gold)} gold` | The badge shows bankable gold. The amount and Collect action stay in view. |
| `src/v04/ui/town/buildings.ts:122` | `No candidates today` | `No candidates on the list` | The condition is an empty candidate list. Recruits can change before a new day. |
| `src/v04/ui/town/buildings.ts:135` | `${tray} in the in-tray` | `In-tray · ${tray} ready` | The badge counts actionable Head Office tray entries. |
| `src/v04/ui/town/buildings.ts:151` | `Every desk is filled` | `No desks available` | The count also becomes zero while this dungeon is in a raid. |
| `src/v04/ui/town/buildings.ts:157` | `${env} sealed` | `${env} to open` | The accompanying status identifies these as sealed Board envelopes. |
| `src/v04/ui/town/buildings.ts:162` | `No careers to choose` | `No career choices ready` | This state means no eligible monster is awaiting a career choice. |
| `src/v04/ui/town/buildings.ts:164` | `Every page filed` | `No page rewards to claim` | A zero claimable count can include pages the player has yet to complete. |
| `src/v04/ui/town/buildings.ts:167` | `Offer: ${plural(s, 'share')}` | `${plural(s, 'share')} on offer` | The number is the current buyout offer, separate from shares already held. |
| `src/v04/ui/town/buildings.ts:169` | `${plural(c.dungeons.length, 'dungeon')} in the portfolio` | `${plural(c.dungeons.length, 'dungeon')} on this track` | The counter reads the active division’s dungeon list, including its frontier. |

## Branch Offices

| Current file and line | Existing text | Proposed text | Runtime context |
| --- | --- | --- | --- |
| `src/v04/ui/empire/BranchOffices.tsx:38` | `No supervisor: hire one to run shifts` | `Hire a supervisor to start earning` | An unsupervised branch has no passive takings. |
| `src/v04/ui/empire/BranchOffices.tsx:38` | `Starts with your next win` | `Waiting to clock in` | This state already has an interim supervisor. `stampInterim` starts accrual when clocked in. |
| `src/v04/ui/empire/BranchOffices.tsx:59` | `+${abbreviate(row.gainPerHour ?? 0)} an hour` | `+${abbreviate(row.gainPerHour ?? 0)} gold per hour` | The hint reports added hourly gold for the selected bulk purchase. |
| `src/v04/ui/empire/BranchOffices.tsx:92` | `Investor shares: on all gold` | `Share bonus on branch gold` | This tooltip describes the multiplier applied to the branch rate. |
| `src/v04/ui/empire/BranchOffices.tsx:92` | `×{shareMult(company).toFixed(2)} shares` | `×{shareMult(company).toFixed(2)} gold` | The chip shows an income multiplier. Silent Partners displays the share count. |
| `src/v04/ui/empire/BranchOffices.tsx:95` | `Clear a dungeon to open your first Branch Office. Its supervisor keeps earning while you raid.` | `Clear a dungeon to open a branch. Its supervisor earns gold while you raid.` | The row includes cleared dungeons and those already managed. An earlier interim row can appear. |
| `src/v04/ui/empire/BranchOffices.tsx:102` | `Unsupervised: earns nothing yet` | `No supervisor on payroll` | The adjacent bar already explains how to start earning. |
| `src/v04/ui/empire/BranchOffices.tsx:132` | `Not needed to earn; each monster posted here adds 10%` | `Staff are optional. Each counted monster on a post adds 10% gold.` | Live Lite + R6 counts up to six and uses the lower staffing count since the last claim. |
| `src/v04/ui/empire/BranchOffices.tsx:139` | `While you are away: full pay for {Math.round(OFFLINE.fullHours * 60)} min, then less and less, stopping at {offlineCapHours(company.rank)} h.` | `Full pay for {Math.round(OFFLINE.fullHours * 60)} min away. Then it tapers until the {offlineCapHours(company.rank)} h cap.` | Legacy rules are live. The full-rate period and rank-dependent cap both remain dynamic. |
| `src/v04/engine/branches.ts:128` | `Nothing pays back within ${windowLabel(window as PaybackWindow)}` | `No purchase pays back within ${windowLabel(window as PaybackWindow)}` | The calculation considers hires and levels, plus promotions if their rules switch is enabled. |
| `src/v04/engine/branches.ts:138` | `Every level adds ${levelPctAt(n)}% income; every 10th level doubles it.` | `Each level adds ${levelPctAt(n)}% of starting income. Every 10th level doubles the rate.` | `managerMult` adds the level-one percentage term linearly, then applies the ×2 milestone multiplier. |

## Silent Partners

| Current file and line | Existing text | Proposed text | Runtime context |
| --- | --- | --- | --- |
| `src/v04/ui/Buyout.tsx:50` | `${pct(v.multNow)} gold, XP, bones and monster stats, for good` | `${pct(v.multNow)} to gold, XP, bones and monster stats for good` | These are the permanent benefits of shares already held. |
| `src/v04/ui/Buyout.tsx:50` | `None yet: a sale issues your first shares` | `Your first shares are issued when you sell the company.` | This is the empty holdings state. |
| `src/v04/ui/Buyout.tsx:55` | `Sell now: {v.held + v.offer} shares · <b>{pct(v.multAfter)}</b> on everything ({v.gainPct >= 0 ? '+' : ''}{v.gainPct}% over today)` | `After the sale, {v.held + v.offer} shares total · <b>{pct(v.multAfter)}</b> bonus ({v.gainPct >= 0 ? '+' : ''}{v.gainPct}% vs now)` | Retains both the total after-sale bonus and its relative increase over the current multiplier. |
| `src/v04/ui/Buyout.tsx:55` | `Opens after dungeon ${BUYOUT.unlockDungeon} is cleared` | `Opens after Dungeon ${BUYOUT.unlockDungeon} is cleared in Headquarters` | The sale gate reads Headquarters even while another division is active. |
| `src/v04/ui/Buyout.tsx:59` | `{pct(f.multAfter)} total` | `{pct(f.multAfter)} total bonus` | This card shows the projected total bonus after sale, using existing plus signs and values. |
| `src/v04/ui/Buyout.tsx:65` | `Your next run reaches D{v.back.best} in about {v.back.hours} h: every dungeon you have cleared re-clears in one raid.` | `About {v.back.hours} h of play to reach D{v.back.best}. Each previous clear takes one win.` | Measured playtime is an estimate. The re-clear rule needs a winning raid. |
| `src/v04/ui/Buyout.tsx:68` | `+{v.offer} shares · {pct(v.multAfter)} on everything` | `+{v.offer} shares · {pct(v.multAfter)} total bonus` | The subtitle shows new shares and the absolute bonus. Sell the company is the existing button label. |
| `src/v04/ui/Buyout.tsx:74` | `Final answer? Gold ({abbreviate(company.gold)}), rank, training, dungeons and monster levels start over now; the shares are yours for good.` | `Selling resets gold ({abbreviate(company.gold)}), rank, training, dungeons and monster levels. The shares are permanent.` | Names all five reset categories and carries the current gold amount into confirmation. |
| `src/v04/ui/Buyout.tsx:75` | `Company sold. ${v.offer} shares issued: ${pct(v.multAfter)} on everything.` | `Company sold. ${v.offer} shares issued. Total bonus ${pct(v.multAfter)}.` | Reports shares issued and the resulting total bonus. |
| `src/v04/ui/Buyout.tsx:89` | `Offer on the table: ${v.offer} shares (${pct(v.multAfter)} on everything)` | `${v.offer} shares on offer · ${pct(v.multAfter)} total bonus` | The adjacent holdings suffix keeps the pre-sale share count visible. |
| `src/v04/ui/Buyout.tsx:89` | `Opens after dungeon ${BUYOUT.unlockDungeon} is cleared` | `Opens after Dungeon ${BUYOUT.unlockDungeon} is cleared in Headquarters` | Matches the Headquarters-only check in this drawer’s offer panel. |
| `src/v04/engine/partners.ts:44` | `Investors make an offer once Dungeon ${BUYOUT.unlockDungeon} is cleared.` | `Investors make an offer once you clear Dungeon ${BUYOUT.unlockDungeon} in Headquarters.` | The progression condition stays tied to the live unlock constant. |
| `src/v04/engine/partners.ts:45` | `Worth waiting: selling now adds +${gainPct}% and resets your rank, training and dungeons. At D${doubleAt} (${doubleAt - deepest} more dungeon${doubleAt - deepest === 1 ? '' : 's'}) the offer is ${offerAt(doubleAt)} shares, +${forecasts[1]!.gainPct}%.` | `Selling now adds +${gainPct}% and resets rank, training and dungeons. At D${doubleAt} (${doubleAt - deepest} more dungeon${doubleAt - deepest === 1 ? '' : 's'}) the offer is ${offerAt(doubleAt)} shares, +${forecasts[1]!.gainPct}% vs now.` | Keeps the current reset warning and the full test-pinned at-depth comparison. |
| `src/v04/engine/partners.ts:46` | `Good time to sell: +${gainPct}% on gold, XP, bones and monster stats for good.` | `+${gainPct}% over your current share multiplier for gold, XP, bones and monster stats.` | Removes the duplicate recommendation above the body and makes this uplift relative to the current rate. |
| `src/v04/engine/partners.ts:62` | `reopen; each re-clears in one raid` | `reopen in order. Previously cleared dungeons need one win each` | The rule reduces required wins in previously cleared dungeons. |
| `src/v04/engine/buyout.ts:49` | `Investors are interested once dungeon ${BUYOUT.unlockDungeon} is cleared.` | `Offers open after Dungeon ${BUYOUT.unlockDungeon} is cleared in Headquarters.` | Matches the read-only Headquarters track used in `buyoutBlock`. |

## Integration notes

- The Town’s Branch Offices facade is the Divisions building. Its live gate is `divisions` and its target is Dungeons. The HQ Branch Offices drawer is a separate entry point with its own conditions. The directory, walk controls, facade names and lock hints already identify their actions.
- `EMPIRE_RULES.branches` is false on this revision. Legacy staff bonuses, every-tenth-level doubling, payback windows and the offline taper describe current play. The gated grade/promotion and hard 30-minute in-tray wording stays with the rules that activate it. The existing no-plan messages for insufficient gold and unavailable supervisor purchases are pinned by the Package C tests.
- Package D owns the HQ desk empty state. In `src/v04/ui/hq/HqDesk.tsx:157`, the paragraph says the in-tray fills for `{trayMin}` and branches then wait even when the live offline taper applies. A copy-only fix that fits both rules is “While you are away, branches earn at full rate for {trayMin} min. A good place to stop.”
- Silent Partners uses `BUYOUT.sharePct = 2`, the live offer function and the Headquarters-only unlock. Existing investor speeches, certificate terms and action labels already carry the house voice. The advice still uses the same wait/sell threshold. The displayed relative increase compares share multipliers, and the total bonus uses the post-sale share balance.

## Package A and D copy proposals

Source anchors are pinned to `65f52dcc`. Each row quotes one exact replacement span. Preserve surrounding conditionals, accessibility behavior, data bindings, and button captions. The project button rows cover supporting cost and payout lines.

### Package A

| Source | Current text | Proposed text |
|---|---|---|
| `src/v04/ui/results/Statement.tsx:124` | `Auto-continue: next raid in ${AUTO_NEXT_SECONDS} seconds.` | `Auto-continue starts the next raid in ${AUTO_NEXT_SECONDS} seconds.` |
| `src/v04/ui/results/Statement.tsx:131` | `you left the raid. Start the next one when you’re ready and Auto-continue picks up from there.` | `you ended the raid by hand. Auto-continue resumes when you start another.` |
| `src/v04/ui/results/Statement.tsx:133` | `staff the new dungeon first${relocateFrom !== null ? ' (one tap: Relocate team)' : ''}.` | `staff the new dungeon to resume${relocateFrom !== null ? ' (use Relocate team)' : ''}.` |
| `src/v04/ui/results/Statement.tsx:149` | `The heroes got away with it.` | `The party got through.` |
| `src/v04/ui/results/Statement.tsx:155` | `` Dungeon cleared. {o.newDungeon ? `${nameOf(dungeonOf(company, o.newDungeon))} is now open, and ` : ''}you can hire a supervisor to run {nameOf(d)} for passive income. `` | `` Dungeon cleared. {o.newDungeon ? `${nameOf(dungeonOf(company, o.newDungeon))} is now open. ` : ''}Hire a supervisor to collect takings from {nameOf(d)}. `` |
| `src/v04/ui/results/Statement.tsx:188` | `Left by hand` | `Ended early` |
| `src/v04/ui/results/Statement.tsx:194` | `You closed the doors early. Nothing is filed against the crew.` | `You ended the raid early. Any loot taken is listed in Details.` |
| `src/v04/ui/results/Statement.tsx:195` | `They took nothing.` | `The party left the gold and gear behind.` |
| `src/v04/ui/results/Statement.tsx:232` | `clear opens D${d.n + 1}` | `clear to open D${d.n + 1}` |
| `src/v04/ui/results/Statement.tsx:270` | `A brand-new floor plan` | `A new floor plan` |
| `src/v04/ui/results/Statement.tsx:293` | `Desk streak bonus (in the gold above)` | `Desk streak bonus (included above)` |
| `src/v04/ui/results/Statement.tsx:319` | `In my defence, they had a very convincing clipboard.` | `Security has filed the incident. The party left without signing out.` |
| `src/v04/ui/results/Stars.tsx:61` | `Vault untouched` | `The vault kept its gold` |
| `src/v04/ui/results/Stars.tsx:137` | `Stars count here; performance reviews and star chests start at Dungeon {STARS.rewardsFrom}.` | `Stars count here. Reviews and star chests start at Dungeon {STARS.rewardsFrom}.` |
| `src/v04/ui/results/Stars.tsx:152` | `${Math.max(0, t - total)} to go` | `${Math.max(0, t - total)} more stars to open` |
| `src/v04/ui/results/Stars.tsx:180` | `Repel the parties before it` | `Repel the earlier parties` |
| `src/v04/ui/results/Stars.tsx:183` | `Not yet` | `Party still unseen` |
| `src/v04/ui/results/Stars.tsx:218` | `A ${crate} crate from the Infernal Board` | `The Infernal Board enclosed a ${crate} crate.` |
| `src/v04/ui/results/Stars.tsx:228` | `{dname(company, n)} made its numbers. The Board grants one perk for this dungeon, for good, and a {crate} crate.` | `{dname(company, n)} met its review target. Choose one permanent perk for this dungeon and collect a {crate} crate.` |
| `src/v04/ui/results/Stars.tsx:231` | `At its limit` | `Perk limit reached` |
| `src/v04/ui/results/Projects.tsx:69` | `Two projects wait there: a damage race against a corporate raider, and an endless Overtime shift.` | `Hostile Takeover pits your dungeon against one raider. Overtime sends parties through your boss rooms.` |
| `src/v04/ui/results/Projects.tsx:77` | `A corporate raider walks {n ? dname(company, n) : 'your best dungeon'} for {PROJECTS.takeover.laps} laps. Every HP you knock off is banked toward the crates. It cannot be lost.` | `A corporate raider walks {n ? dname(company, n) : 'your best dungeon'} for up to {PROJECTS.takeover.laps} laps. Damage earns crates at this run's milestones.` |
| `src/v04/ui/results/Projects.tsx:81` | `uses 1 approval · cannot be lost` | `Uses 1 approval · earned crates are yours` |
| `src/v04/ui/results/Projects.tsx:84` | `Special Project · endless` | `Special Project · boss-room shifts` |
| `src/v04/ui/results/Projects.tsx:85` | `Party after party at your boss rooms, each floor {PROJECTS.overtime.floorStepPct}% tougher. They have walked your traps, so they arrive at {PROJECTS.overtime.arrivePct}% HP. The crew's stamina carries over. Clock out any time and bank the pay.` | `Each floor after the first adds {PROJECTS.overtime.floorStepPct}% of floor-one strength, and parties reach your boss rooms at {PROJECTS.overtime.arrivePct}% HP. Crew stamina carries over for up to {PROJECTS.overtime.maxFloors} floors, and Clock out pays the bank.` |
| `src/v04/ui/results/Projects.tsx:88` | `uses 1 shift · souls, bones and crates per floor` | `Uses 1 shift · souls and bones per clear, crate every ${PROJECTS.overtime.crateEvery} clears` |
| `src/v04/ui/results/Projects.tsx:90` | `Tickets wait and never expire (3 at most). Nothing here is bought; banked rewards are yours.` | `Tickets stay on file until used. Keep up to 3 of each type and all earned rewards.` |
| `src/v04/ui/results/Projects.tsx:155` | `${t.raider.name}, Acquisitions Team of one, enters the lobby.` | `${t.raider.name} reports to reception for the takeover.` |
| `src/v04/ui/results/Projects.tsx:163` | `'Takeover repelled'` | `'Report ready to file'` |
| `src/v04/ui/results/Projects.tsx:164` | `He comes back with a new approval; your best carries over.` | `The next run starts fresh with a new approval. Your best stays on file.` |
| `src/v04/ui/results/Projects.tsx:192` | `Crew stamina {stamina}% · it carries from floor to floor` | `{stamina}% crew stamina · carries into the next floor` |
| `src/v04/ui/results/Projects.tsx:193` | `Floor ${o.last.floor}: they got through. The shift is over; everything banked is paid.` | `The party got through on floor ${o.last.floor}. Your bank paid out.` |
| `src/v04/ui/results/Projects.tsx:194` | `Floor ${reached} banked: a good place to clock out.` | `Floor ${reached} cleared. Clock out when you're ready.` |
| `src/v04/ui/results/PettyCash.tsx:50` | `Petty Cash: this envelope was empty.` | `The Petty Cash envelope was empty.` |
| `src/v04/ui/results/PettyCash.tsx:50` | `Petty Cash: ${PETTY_NAME[got!.tier].toLowerCase()} prize, plus ${abbreviate(got!.gold)} gold.` | `+${abbreviate(got!.gold)} gold from Petty Cash, a ${PETTY_NAME[got!.tier].toLowerCase()} prize.` |
| `src/v04/ui/results/PettyCash.tsx:64` | `Pick one envelope. Free.` | `Choose 1 free envelope.` |

### Package D

| Source | Current text | Proposed text |
|---|---|---|
| `src/v04/ui/hq/HqDesk.tsx:120` | `In-tray cleared` | `In-tray claims filed` |
| `src/v04/ui/hq/HqDesk.tsx:145` | `Nothing by that name. Try A to Z.` | `Try a different department name or browse A to Z.` |
| `src/v04/ui/hq/HqDesk.tsx:157` | `While you are away your branches fill the in-tray for {trayMin} min, then wait. A good place to stop.` | `Your branches build up to {trayMin} min of takings while you're away. A good place to stop.` |
| `src/v04/ui/hq/inTray.ts:51` | `Post them at the frontier, strongest first` | `Fill frontier posts with the strongest available crew.` |
| `src/v04/ui/hq/inTray.ts:53` | `Choose a directive for your next 3 raids, or decline them all.` | `Choose a directive for your next 3 raids. You can decline them all.` |
| `src/v04/ui/hq/inTray.ts:55` | `A directive for your next 3 raids. It never expires.` | `The envelope waits until opened. Its directive covers your next 3 raids.` |
| `src/v04/ui/hq/inTray.ts:65` | `Pick one of today’s candidates` | `Choose from the current candidates.` |
| `src/v04/ui/hq/inTray.ts:68` | `Company training: the first level of each attribute is on the house` | `The first training level of each attribute is free at your rank.` |
| `src/v04/ui/hq/inTray.ts:69` | `Promotion waits in Company` | `File the promotion in Company.` |
| `src/v04/ui/hq/FirstPaycheck.tsx:54` | `{who} ran the branch while you raided. Payroll noticed.` | `{who} has left the branch's first takings in your in-tray.` |
| `src/v04/ui/reward/RewardReveal.tsx:173` | `Executive search` | `Hiring desk` |
| `src/v04/ui/RaidView.tsx:493` | `Card shrine — teach your monsters a trick` | `Card shrine. Choose a card for this raid.` |
| `src/v04/ui/events/eventCards.ts:46` | `They passed the ticket booth again and paid for another lap.` | `The ticket booth charged the party for another lap.` |
| `src/v04/ui/events/eventCards.ts:74` | `This campfire already burnt out this raid, so nothing happens.` | `The fire burned out after its first use this raid.` |
| `src/v04/ui/events/eventCards.ts:79` | `They rested by the fire (+${abs(ev.hp)} HP across ${s(ev.heroes, 'hero')}). Herd them away from campfires at forks.` | `+${abs(ev.hp)} HP across ${s(ev.heroes, 'hero')}. Steer them away from campfires at forks.` |
| `src/v04/ui/events/eventCards.ts:87` | `` They stuff it in their loot sack${ev.sack ? ` (${ev.sack} gold)` : ''}${heal}. Win and you take it back with 50% interest. `` | `` The raiders pack their loot sack${ev.sack ? ` (${ev.sack} gold)` : ''}${heal}. Repel them to recover it with 50% interest. `` |
| `src/v04/ui/events/eventCards.ts:95` | `Nobody was on shift. Post staff here from the floor plan.` | `The party passed through. Post crew here from the floor plan.` |
| `src/v04/ui/events/eventCards.ts:97` | `They landed on a staffed minion room, so your crew springs out to fight.` | `The party landed on a staffed minion room. Your crew engaged it.` |
| `src/v04/ui/events/eventCards.ts:102` | `The alarm reached turn ${e.turn}, so the party is dragged into your ${GATE_NAME[gate]} room.` | `On turn ${e.turn} the alarm moved the party to your ${GATE_NAME[gate]} room.` |
| `src/v04/ui/events/eventCards.ts:104` | `On a long road the Heart waits at the end: the party walked up to its door, and your final boss is there.` | `The party reached the Heart at the end of the road.` |
| `src/v04/ui/events/eventCards.ts:105` | `The boss room is unstaffed, so they stroll past. Post a boss there.` | `The party passed an empty boss room. Post a guard there for the next raid.` |
| `src/v04/ui/events/eventCards.ts:106` | `They beat your boss crew. Their next boss alarm is further on.` | `The party defeated the guards posted in this boss room.` |
| `src/v04/ui/events/eventCards.ts:115` | `Your monsters learn a new trick for this raid.` | `Choose a card to give your crew a boon for this raid.` |
| `src/v04/ui/events/eventCards.ts:156` | `Your crew collected their souls, and everything they carried drops for you.` | `Their souls and dropped gear go on the raid statement.` |

### Integration notes

- `src/v04/engine/projects.ts` starts each Hostile Takeover at zero damage. It pays milestone crates in the current run and records the best damage result on filing. The linked narrative handoff now gives the corrected wording for `tours.ts:109`.
- Overtime adds 8% of floor-one strength each floor after the first. Parties reach boss rooms at 50% HP. The shift closes by floor 200, banks a Supply Crate on every eighth cleared floor, and pays the bank when the shift ends. The new `PROJECTS.overtime.maxFloors` and `PROJECTS.overtime.crateEvery` references bind the copy to the rules. Keep the functional Overtime **Clock out** button.
- Ending a raid after the party has moved can retain theft under `leaveSteals`. The Quarterly Statement Details drawer lists the actual lost gold or gear.
- Keep **A good place to stop** and the current Petty Cash rewards. The raid's Petty Cash uses a separate prize table from Competitor Analysis.
- The prior Handbook/tour proposals and the Town, Branch Offices, Silent Partners and Lords passes are separate. The dice, odometer and loot-animation components have no narrative prose in this set.

## Competitor Analysis between visits

### Intelligence Division and Contract Terms

Names, prices, modifier values and control labels stay in place. For node descriptions, the renderer already inserts terminal punctuation.

| Current source | Current text | Proposed text |
| --- | --- | --- |
| `engine/siteVisitMeta.ts:27`, Field Operations | Power: at most +15% to any stat | Field Operations can raise any stat by up to 15% |
| `engine/siteVisitMeta.ts:28`, Analysis | Information: see more, guess less | Shows more of the route and the fights ahead |
| `engine/siteVisitMeta.ts:29`, Logistics | Build control: more rerolls, Shreds and pins | Adds ways to revise a hand, Shred cards and pin favourites |
| `engine/siteVisitMeta.ts:30`, Liaison | Acts in the main game. Never gold | Adds reports, trophies and floor plans for your dungeon company |
| `engine/siteVisitMeta.ts:44`, Field Rations | Break Rooms heal 10% more | Recover 10% more HP in the scheduled Break Room |
| `engine/siteVisitMeta.ts:49`, Floor Plans | The day track reads two more rolled days ahead | See two more rolled days ahead on the day track |
| `engine/siteVisitMeta.ts:51`, Foe Dossier | The next fight you can see coming names its foes | See the type of the next known fight and the name of a scheduled elite or CEO |
| `engine/siteVisitMeta.ts:52`, Pattern Recognition | Start every visit with one more Red Tape | Start each visit with one extra Red Tape |
| `engine/siteVisitMeta.ts:53`, Leaked Org Chart | Every dossier shows the CEO’s second phase from day 1 | Read the second CEO phase in every dossier from day 1 |
| `engine/siteVisitMeta.ts:54`, Second Opinion | Once a visit, roll the d20 again and keep either | Once each visit, roll the d20 again and choose which roll to keep |
| `engine/siteVisitMeta.ts:57`, Extra Draft | One more reroll a visit | Use Revise and resubmit one extra time per visit |
| `engine/siteVisitMeta.ts:58`, Shredder Access | One more Shred a visit | Shred one extra card per visit |
| `engine/siteVisitMeta.ts:59`, Supply Contract | The first Procurement of a visit gives one item on the house | Your first purchase at the visit’s first Procurement counter is free |
| `engine/siteVisitMeta.ts:60`, Preferred Supplier | Field Kit finds come one grade better, 1 in 5 | Each Field Kit find below the top grade has a 1 in 5 chance to gain one grade |
| `engine/siteVisitMeta.ts:61`, Second Pin | One more pinned card (from Seniority 0) | Gain one extra pin from Seniority 0, up to two pins in all |
| `engine/siteVisitMeta.ts:62`, Merger Clearance | Merger proposals from Lv 4 | Merger proposals can start at skill level 4 |
| `engine/siteVisitMeta.ts:65`, Benchmark Report | Each rival beaten adds its floor plan to Renovate | Beat a rival’s CEO to add that rival’s floor plan shape to Renovate |
| `engine/siteVisitMeta.ts:66`, Trophy Wall | Rival logos as trophies on HQ › Company | Display defeated rivals’ logos in HQ › Company |
| `engine/siteVisitMeta.ts:67`, Market Intelligence | Home shows the party after next | See the party after next on an uncleared dungeon’s Home screen |
| `engine/siteVisitMeta.ts:68`, Industrial Espionage | Once a rival, file the Nemesis intel without a voucher | File Nemesis intel once per rival after an eligible visit without a Travel Voucher |
| `engine/siteVisitMeta.ts:69`, Headhunting | Rival defectors’ looks on file at HQ › Company | File a portrait from each beaten rival in HQ › Company |
| `engine/siteVisitMeta.ts:70`, Annual Review | A framed certificate of your best day per rival | Display the furthest day you reached at each rival on a framed certificate |
| `engine/siteVisitMeta.ts:156`, no_rest | Day 29’s Break Room is closed for refurbishment: no heal. | The scheduled Break Room on day 29 of each cycle restores no HP. |
| `engine/siteVisitMeta.ts:157`, foes | Every foe hits and soaks 10% more. | Foes gain 10% HP, attack, magic, defence and resistance. |
| `engine/siteVisitMeta.ts:158`, reroll | Start with one Revise and resubmit fewer. | Start the visit with one fewer use of Revise and resubmit. |
| `engine/siteVisitMeta.ts:159`, aides | Day 10 and 20 elites arrive with a second aide. | Scheduled elites on days 10 and 20 bring a second aide. |
| `engine/siteVisitMeta.ts:160`, toll | A Mystery takes 5% of max HP before you see it. | Opening a Mystery costs 5% of max HP. The charge leaves at least 1 HP. |
| `ui/siteVisit/MetaTabs.tsx:60`, Intelligence footer | Intel makes agents go further, never makes the mode pay more gold than a raid. The whole tree is {TREE_COST} Intel; nothing here is sold. | The full Division costs {TREE_COST} Intel. Its upgrades leave the visit’s gold cap in place. |
| `ui/siteVisit/CompetitorMap.tsx:94`, dossier phase lock | Phase 2: classified until you reach the CEO, or find the file. | Phase 2 is on file once you reach the CEO or uncover their records. |
| `ui/siteVisit/CompetitorMap.tsx:97`, Contract Terms legend | optional: each clause +{TERM_INTEL_PCT}% Intel, never gold | Each optional clause adds +{TERM_INTEL_PCT}% Intel. The gold cap stays the same. |
| `ui/siteVisit/CompetitorMap.tsx:102`, no prior visit | No visit filed yet. | Your first report is still to be filed. |

Keep the five already explicit +3% stat lines. **Odds Sheet** needs integration review. `EventChoiceSheet` supports an optional `odds` prop, but its production caller at `SiteVisitScreen.tsx:329` omits it. Preserve the approved node name and defer any new promise until Claude confirms the per-outcome breakdown reaches this screen. Keep the concise, functional Dossier star objectives. Item 28 supplies the individual rivals’ new star copy.

### Market Research, Hall of Records and Liaison

| Current source | Current text | Proposed text |
| --- | --- | --- |
| `ui/siteVisit/MetaTabs.tsx:87`, Industry task | Industry Report, week ${b.week}: a ${classText(s.cls).name} at ${rivalOf(s.chapter).short}, reach day ${b.n} | Industry Report, week ${b.week}: reach day ${b.n} at ${rivalOf(s.chapter).short} as a ${classText(s.cls).name}. |
| `ui/siteVisit/MetaTabs.tsx:103`, Briefs summary | Small targets for any visit. Briefs never expire: a full tray simply waits, so nothing is missed. | Pick up Intel for objectives met on a visit. Briefs stay in the tray until you claim them. |
| `ui/siteVisit/MetaTabs.tsx:108`, Full tray | The tray is full. New briefs wait until you file one. | The tray is full. Claim a finished brief to restart new arrivals. |
| `ui/siteVisit/MetaTabs.tsx:112`, Industry rules | The Industry Report is the same agent, rival and days for everyone, with no meta. There is no leaderboard: compare share cards with a friend if you like. | Everyone gets the same agent, rival and days. Division upgrades stay at HQ for this assignment. Share your report if you like. |
| `ui/siteVisit/MetaTabs.tsx:129`, Records summary | Local only: your own bests, nobody else’s. No ranking, no upload. | The Hall keeps your own best days in this save. |
| `ui/siteVisit/MetaTabs.tsx:138`, No clauses filed | No Contract Terms filed yet | No CEO win filed with Contract Terms |
| `ui/siteVisit/FieldAgents.tsx:113`, Travel Voucher | Visits are free and unlimited. A voucher adds a Supply Crate and Nemesis intel from day 20, and a crate and an Exit Interview referral for the CEO. It is spent only when a visit earns them, and never expires. | Visits are free. From day 20, a voucher can add a Supply Crate and Nemesis intel. Beat the CEO for an extra crate and an Exit Interview referral. You spend the voucher only when you earn its rewards. It stays valid until then. |
| `ui/siteVisit/LiaisonWall.tsx:35`, No defectors | Each rival beaten sends you a defector’s file. Looks only. | Beat a rival’s CEO to file a defector’s portrait here. |
| `ui/siteVisit/LiaisonWall.tsx:39`, Review card | Certified: your best day at each rival. | Filed and certified. Your furthest day at each rival. |

Market Research objectives that already say exactly how to finish them, visible counters, no-expiry behaviour and the local records model stay as shipped. The existing activation logic for a weekly Industry assignment saves its own seed and disables tree benefits. Current rules references include [visit outcomes](../../src/v04/engine/siteVisit.ts), [between-visit progression](../../src/v04/engine/siteVisitMeta.ts) and [battle card details](../../src/v04/engine/siteVisitData.ts).

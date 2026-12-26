# Playtest journal — new-auto

```
{
 "scenario": "new-auto",
 "build": {
  "url": "https://nullableninja.github.io/dungeon-architect/preview/",
  "preview": {
   "merged": "v1-build + v1-build",
   "base": "962de0eb",
   "at": "2026-12-26T19:46:06Z"
  },
  "checkout": {
   "version": "0.32.0",
   "head": "44b33382",
   "branch": "claude/v1-q1",
   "dirty": false
  }
 },
 "seed": "q1-baseline",
 "minutes": 20,
 "auto": true,
 "started": "2026-12-26T19:54:04.970Z",
 "turns": 241,
 "end": "gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid",
 "raidsSeen": 5,
 "finished": "2026-12-26T19:59:54.165Z"
}
```

| # | play min | game min | flag | step | state | shot |
|---|---:|---:|---|---|---|---|
| 0 | 0 | 0 |  | First screen of a brand-new company (seed company-fb99d054f640260~1) — 1 0 0 Town Main Street 2 of 3 · 2 to do Directory 1 Tavern 3 candidates · next hire free Go in Town Dungeons Defend Mini-boss room empty Crew HQ PREVIEW HEAD OFFICE WELCOME TO MIDDLE MANAGEMENT Heroes want your gold. Your monsters disagree. Defend the Basement I've played before · skip the tour | gold 0 · souls 0 · rank 1 · raids 0 (won 0) · crew 3 · dungeons 1 · no raid | `000-first-screen-of-a-brand-new-company-seed.jpg` |
| 1 | 0 | 0 |  | Dialog “WELCOME TO MIDDLE MANAGEMENT”: HEAD OFFICE WELCOME TO MIDDLE MANAGEMENT Heroes want your gold. Your monsters disagree. Defend the Basement I've played before · skip the tour — buttons: Defend the Basement · I've played before · skip the tour | gold 0 · souls 0 · rank 1 · raids 0 (won 0) · crew 3 · dungeons 1 · no raid | `001-dialog-welcome-to-middle-management-head.jpg` |
| 2 | 0 | 0 |  | Tapped “Defend the Basement” | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 |  |
| 3 | 0 | 0 |  | Dialog “Incident report: a raiding party arrives”: Incident report: a raiding party arrives — buttons: Open the doors | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 | `003-dialog-incident-report-a-raiding-party-a.jpg` |
| 4 | 0 | 0 |  | Tapped “Open the doors” | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 |  |
| 5 | 0 | 0 |  | Raid 1 in Dungeon 1 begins (1 heroes) | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 | `005-raid-1-in-dungeon-1-begins-1-heroes.jpg` |
| 6 | 0 | 0 |  | First “roll” stage: Tap Roll to move the heroes. | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 | `006-first-roll-stage-tap-roll-to-move-the-he.jpg` |
| 7 | 0 | 0 | note | No Autopilot control on this raid; playing it by hand | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 | `007-no-autopilot-control-on-this-raid-playin.jpg` |
| 8 | 0 | 0 |  | First “battle” stage: Tap 2× to speed fights up. | gold 4 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 battle t1 | `008-first-battle-stage-tap-2-to-speed-fights.jpg` |
| 9 | 0.3 | 0.3 |  | Raid over (won) after 0.3 game min; statement shows — 1 304 2 Quarterly Statement ACCOUNT Basement RE The One-Man Committee RAID 1 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 2 · before any boss room +280 gold +2 souls 1 gear, equipped 1 of 5 parties repelled · clear opens D2 1/5 Reviews start at D | gold 304 · souls 2 · rank 1 · raids 1 (won 1) · crew 3 · dungeons 1 · outcome waiting | `009-raid-over-won-after-0-3-game-min-stateme.jpg` |
| 10 | 0.3 | 0.3 |  | Raid 2 in Dungeon 1 begins (3 heroes) | gold 304 · souls 2 · rank 1 · raids 2 (won 1) · crew 3 · dungeons 1 · raid d1 #2 roll t0 | `010-raid-2-in-dungeon-1-begins-3-heroes.jpg` |
| 11 | 1.4 | 1.4 |  | Raid over (lost) after 1.1 game min; statement shows — 1 476 2 The party passed your empty Mini-boss room. Post a guard so the next party has to fight. Staff the Mini-boss room Quarterly Statement ACCOUNT Basement RE The Unpaid Investigators RAID 2 · PARTY ESCAPED The heroes got away with it. Repelled Escaped at 93% HP Nothing stolen Vault untouched Dam | gold 476 · souls 2 · rank 1 · raids 2 (won 1) · crew 3 · dungeons 1 · outcome waiting | `011-raid-over-lost-after-1-1-game-min-statem.jpg` |
| 12 | 2 | 2 |  | Heartbeat at 2.0 player min: Raid 2 · D1Raid 2 · Dungeon 1 | gold 576 · souls 2 · rank 1 · raids 3 (won 1) · crew 3 · dungeons 1 · raid d1 #2 battle t12 | `012-heartbeat-at-2-0-player-min-raid-2-d1rai.jpg` |
| 13 | 3.1 | 3.1 |  | Raid over (won) after 2.7 game min; statement shows — 1 912 7 Quarterly Statement ACCOUNT Basement RE The Unpaid Investigators RAID 2 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 +300 gold +5 souls 3 gear, equipped 2 of 5 parties repelled · clear opens D2 2/5 Reviews start at Dungeon 4 6 | gold 912 · souls 7 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · outcome waiting | `013-raid-over-won-after-2-7-game-min-stateme.jpg` |
| 14 | 3.1 | 3.1 |  | Raid 3 in Dungeon 1 begins (2 heroes) | gold 912 · souls 7 · rank 1 · raids 4 (won 2) · crew 3 · dungeons 1 · raid d1 #3 roll t0 | `014-raid-3-in-dungeon-1-begins-2-heroes.jpg` |
| 15 | 3.1 | 3.1 |  | Opened the raid mode chip to find Auto | gold 912 · souls 7 · rank 1 · raids 4 (won 2) · crew 3 · dungeons 1 · raid d1 #3 roll t0 | `015-opened-the-raid-mode-chip-to-find-auto.jpg` |
| 16 | 3.1 | 3.1 |  | Picked Auto in the pop-over (choices:  · ? · Off · Auto-roll · Auto-path · Auto-continue · 1× · 2× · 4× · Done) | gold 912 · souls 7 · rank 1 · raids 4 (won 2) · crew 3 · dungeons 1 · raid d1 #3 roll t0 | `016-picked-auto-in-the-pop-over-choices-off-.jpg` |
| 17 | 3.3 | 3.3 |  | First “pick” stage: Card shrine!. Your monsters learn a new trick for this raid. Tap for the next. · New · Auto Auto-continue · Speed 4× · Skip tour | gold 940 · souls 7 · rank 1 · raids 4 (won 2) · crew 3 · dungeons 1 · raid d1 #3 pick t3 | `017-first-pick-stage-card-shrine-your-monste.jpg` |
| 18 | 3.7 | 3.7 |  | Raid over (won) after 0.6 game min; statement shows — 1 1,408 10 Quarterly Statement ACCOUNT Basement RE The Pocket Patrol RAID 3 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 +350 gold +3 souls 2 gear 3 of 5 parties repelled · clear opens D2 3/5 Reviews start at Dungeon 4 9/15 Next: A ba | gold 1408 · souls 10 · rank 1 · raids 4 (won 3) · crew 3 · dungeons 1 · outcome waiting | `018-raid-over-won-after-0-6-game-min-stateme.jpg` |
| 19 | 3.7 | 3.7 |  | Raid 4 in Dungeon 1 begins (1 heroes) | gold 1408 · souls 10 · rank 1 · raids 5 (won 3) · crew 3 · dungeons 1 · raid d1 #4 roll t0 | `019-raid-4-in-dungeon-1-begins-1-heroes.jpg` |
| 20 | 3.7 | 3.7 |  | Dialog “This fork decides the raid”: THE BIG CALL This fork decides the raid One call per raid that really matters. Autopilot waits for you, then takes its pick. OUTER CORRIDOR Build Permit a free  — buttons: OUTER CORRIDOR Build Permit a free upgrade Good for you AUTOPILOT’S PICK · SHORTCUT Campfire heroes +20% HP Helps them | gold 1412 · souls 10 · rank 1 · raids 5 (won 3) · crew 3 · dungeons 1 · raid d1 #4 fork t1 | `020-dialog-this-fork-decides-the-raid-the-bi.jpg` |
| 21 | 3.7 | 3.7 |  | Tapped “OUTER CORRIDOR Build Permit a free upgrade Good for you AUTOPILOT’S PICK” | gold 1416 · souls 10 · rank 1 · raids 5 (won 3) · crew 3 · dungeons 1 · raid d1 #4 roll t1 |  |
| 22 | 4 | 4 |  | First “fork” stage: The corridor forks. Which way do you herd them? · Autopilot Auto-continue · Speed 4× · Skip tour | gold 1466 · souls 10 · rank 1 · raids 5 (won 3) · crew 3 · dungeons 1 · raid d1 #4 fork t7 | `022-first-fork-stage-the-corridor-forks-whic.jpg` |
| 23 | 4.1 | 4.1 |  | Heartbeat at 4.1 player min: Raid 4 · D1Raid 4 · Dungeon 1 | gold 1494 · souls 10 · rank 1 · raids 5 (won 3) · crew 3 · dungeons 1 · raid d1 #4 roll t10 | `023-heartbeat-at-4-1-player-min-raid-4-d1rai.jpg` |
| 24 | 4.2 | 4.2 |  | Raid over (won) after 0.5 game min; statement shows — 1 1,980 12 Quarterly Statement ACCOUNT Basement RE A barbarian who declined group work RAID 4 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 +450 gold +2 souls 1 gear, equipped 4 of 5 parties repelled · clear opens D2 4/5 Reviews start  | gold 1980 · souls 12 · rank 1 · raids 5 (won 4) · crew 3 · dungeons 1 · outcome waiting | `024-raid-over-won-after-0-5-game-min-stateme.jpg` |
| 25 | 4.2 | 4.2 |  | Dialog “Champion raid: The Platinum Inspectors”: Champion raid: The Platinum Inspectors — buttons: Herd this one by hand · Keep autopilot | gold 1980 · souls 12 · rank 1 · raids 6 (won 4) · crew 3 · dungeons 1 · raid d1 #5 roll t0 | `025-dialog-champion-raid-the-platinum-inspec.jpg` |
| 26 | 4.2 | 4.2 |  | Tapped “Keep autopilot” | gold 1980 · souls 12 · rank 1 · raids 6 (won 4) · crew 3 · dungeons 1 · raid d1 #5 roll t0 |  |
| 27 | 4.2 | 4.2 |  | Raid 5 in Dungeon 1 begins (4 heroes) | gold 1980 · souls 12 · rank 1 · raids 6 (won 4) · crew 3 · dungeons 1 · raid d1 #5 roll t0 | `027-raid-5-in-dungeon-1-begins-4-heroes.jpg` |
| 28 | 4.9 | 4.9 |  | Raid over (lost) after 0.7 game min; statement shows — 1 2,161 12 Quarterly Statement ACCOUNT Basement RE The Platinum Inspectors RAID 5 · PARTY ESCAPED The heroes got away with it. Repelled Escaped at 21% HP Nothing stolen Vault untouched Damage report Down to 21% HP +50 gold 0 souls 4 gear, equipped 4 of 5 parties repelled · clear opens D2 4/5 Reviews | gold 2161 · souls 12 · rank 1 · raids 6 (won 4) · crew 3 · dungeons 1 · outcome waiting | `028-raid-over-lost-after-0-7-game-min-statem.jpg` |
| 29 | 5.6 | 5.6 |  | Dialog “Grand Opening: Basement cleared”: Grand Opening: Basement cleared — buttons: Continue | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · outcome waiting | `029-dialog-grand-opening-basement-cleared-gr.jpg` |
| 30 | 5.6 | 5.6 |  | Tapped “Continue” | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · outcome waiting |  |
| 31 | 5.6 | 5.6 |  | Raid over (won) after 1.4 game min; statement shows — 1 3,927 30 Good place to stop. Basement is cleared. The result is filed. Next up: a brand-new floor plan. Play its first raid by hand to learn where the traps and forks are. Play the next raid by hand Quarterly Statement ACCOUNT Basement RE The Platinum Inspectors RAID 5 · REPELLED Raid repelled. Re | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · outcome waiting | `031-raid-over-won-after-1-4-game-min-stateme.jpg` |
| 32 | 5.6 | 5.6 |  | Raid over (won) after 1.4 game min; statement shows — 1 3,927 30 A good place to stop. Basement is cleared. The result is filed. Supervisors earn some gold while you’re away. Your progress stays filed. Keep playing Quarterly Statement ACCOUNT Basement RE The Platinum Inspectors RAID 5 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen  | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · outcome waiting | `032-raid-over-won-after-1-4-game-min-stateme.jpg` |
| 33 | 5.7 | 5.7 |  | Dialog “MEMO · OFFICE OF THE CHAIRMAN This message was scheduled in advance. The Basemen”: MEMO · OFFICE OF THE CHAIRMAN This message was scheduled in advance. The Basement is yours. Baron Grundel sends his regards, loudly. I am back in five minutes.  — buttons: Continue | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `033-dialog-memo-office-of-the-chairman-this-.jpg` |
| 34 | 5.7 | 5.7 |  | Tapped “Continue” | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid |  |
| 35 | 5.7 | 5.7 | confused | Defend is greyed out:  | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `035-defend-is-greyed-out.jpg` |
| 36 | 5.7 | 6.7 | confused | Defend is greyed out:  | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `036-defend-is-greyed-out.jpg` |
| 37 | 5.7 | 7.7 | confused | Defend is greyed out:  | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `037-defend-is-greyed-out.jpg` |
| 38 | 5.7 | 8.7 | confused | Defend is greyed out:  | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `038-defend-is-greyed-out.jpg` |
| 39 | 5.7 | 9.7 | dead-end | Stuck: four taps in a row changed nothing (Dungeons) — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 3,927 · Souls 30 · Menu · Previous dungeon · Crypt Annex. Dungeon 2, raid 1 of 6. All dungeons · Dungeon rank: Branch Office 0/18 stars. Open the rank and case files · Supervisor on Duty Mini-boss · unstaffed . Staff the Mini-b | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `039-stuck-four-taps-in-a-row-changed-nothing.jpg` |
| 40 | 5.7 | 9.7 | confused | Defend is greyed out:  | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `040-defend-is-greyed-out.jpg` |
| 41 | 5.7 | 10.7 |  | Dialog “Skip the tour? Everything it would show opens now. Skip tour Keep going”: Skip the tour? Everything it would show opens now. Skip tour Keep going — buttons:  | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `041-dialog-skip-the-tour-everything-it-would.jpg` |
| 42 | 5.7 | 10.7 | dead-end | Dialog “Skip the tour? Everything it would show opens now. Skip tour Keep going” has no button I can see; pressed Escape | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `042-dialog-skip-the-tour-everything-it-would.jpg` |
| 43 | 5.7 | 10.7 | dead-end | Dialog “Skip the tour? Everything it would show opens now. Skip tour Keep going” has no button I can see; pressed Escape | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `043-dialog-skip-the-tour-everything-it-would.jpg` |
| 44 | 5.7 | 10.7 | dead-end | Dialog “Skip the tour? Everything it would show opens now. Skip tour Keep going” has no button I can see; pressed Escape | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `044-dialog-skip-the-tour-everything-it-would.jpg` |
| 45 | 5.7 | 10.7 | dead-end | Dialog “Skip the tour? Everything it would show opens now. Skip tour Keep going” has no button I can see; pressed Escape | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `045-dialog-skip-the-tour-everything-it-would.jpg` |
| 46 | 5.7 | 10.7 | dead-end | Stuck: four taps in a row changed nothing (Town / Skip the tour? Everything it would show opens now. Skip tour Keep going) — Skip tour · Keep going | gold 3927 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `046-stuck-four-taps-in-a-row-changed-nothing.jpg` |
| 47 | 5.7 | 10.7 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `047-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 48 | 5.7 | 11.7 |  | Dialog “5 new departments opened”: 5 new departments opened Now open FROM Facilities RE Your new departments Trap building Empty corridors can hold traps now. Every hit softens a party before it  — buttons: Show me · Show me · Show me · Show me · Show me · Got it | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `048-dialog-5-new-departments-opened-5-new-de.jpg` |
| 49 | 5.7 | 11.7 |  | Tapped “Got it” | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid |  |
| 50 | 5.7 | 11.7 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `050-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 51 | 5.7 | 12.7 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `051-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 52 | 5.8 | 13.7 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `052-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 53 | 5.8 | 14.8 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `053-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 54 | 5.8 | 15.8 | dead-end | Stuck: four taps in a row changed nothing (Town) — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 7,238 · Souls 30 · Menu · Tavern. 3 candidates · next hire free. Free hire · Previous place · Next place, 1 to do · Go in · FIX Relocate the D1 team · Town, a free hire · Dungeons · Crew | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `054-stuck-four-taps-in-a-row-changed-nothing.jpg` |
| 55 | 5.8 | 15.8 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `055-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 56 | 5.8 | 16.8 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `056-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 57 | 5.8 | 17.8 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `057-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 58 | 5.8 | 18.8 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `058-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 59 | 5.8 | 19.8 | confused | Defend is greyed out: Tavern 3 candidates · next hire free Go in | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `059-defend-is-greyed-out-tavern-3-candidates.jpg` |
| 60 | 5.8 | 20.8 | dead-end | Nothing left I can do — stopping | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `060-nothing-left-i-can-do-stopping.jpg` |
| 61 | 5.8 | 20.8 |  | End of session after 241 decisions — gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | gold 7238 · souls 30 · rank 1 · raids 7 (won 5) · crew 3 · dungeons 2 · no raid | `061-end-of-session-after-241-decisions.jpg` |

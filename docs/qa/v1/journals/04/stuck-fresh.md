# Playtest journal — stuck

```
{
 "scenario": "stuck",
 "build": {
  "url": "https://nullableninja.github.io/dungeon-architect/preview/",
  "preview": {
   "merged": "v1-build",
   "base": "d9bb42ef",
   "at": "2026-12-26T21:26:54Z"
  },
  "checkout": {
   "version": "0.32.0",
   "head": "eac2d6dd",
   "branch": "claude/v1-q1",
   "dirty": false
  }
 },
 "seed": "q1-baseline",
 "save": null,
 "clearAt": 2,
 "losses": 5,
 "minutes": 75,
 "started": "2026-12-26T21:38:28.279Z",
 "stuck": null,
 "cleared": {
  "dungeon": 2,
  "lossesBefore": 1,
  "min": 12.1
 },
 "trainAdvised": true,
 "verdict": {
  "pass": true,
  "cleared": {
   "dungeon": 2,
   "lossesBefore": 1,
   "min": 12.1
  },
  "trainAdvised": true,
  "adviceTested": true
 },
 "lossLog": [
  {
   "raids": 3,
   "dungeon": 1,
   "streak": 1,
   "advice": [
    "Why: the Mini-boss room was unstaffed, so they strolled past it",
    "Get stronger · 3",
    "2 level-ups · Esmond, Jocelyn"
   ],
   "state": "gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · outcome waiting",
   "min": 3.2,
   "fix": "Do it: Free hire waiting Free · before raid 3"
  },
  {
   "raids": 7,
   "dungeon": 2,
   "streak": 1,
   "advice": [
    "Why: they're about 20× your crew's strength",
    "Get stronger · 5",
    "Do it: Train to the cap and file for promotion: Rank 2 2.5K gold · before raid 1",
    "Do it: Train to the cap and file for promotion: Rank 2",
    "2 level-ups · Esmond, Jocelyn"
   ],
   "state": "gold 9492 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · outcome waiting",
   "min": 9.2,
   "fix": "Do it: Train to the cap and file for promotion: Rank 2 2.5K gold · before raid 1",
   "next": {
    "kind": "step",
    "step": "advice:hire",
    "text": "WHAT SHOULD I DO NEXT? Your last raid was lost. Fix this first. Hire a monster The fix that moves the odds most for the next raid. A new hire takes the first open desk. 98 gold Do it See why the raid was lost Free Post all 11 idle monsters "
   },
   "wentTo": "Dungeons"
  }
 ],
 "end": "gold 5.24e+4 · souls 40 · rank 2 · raids 9 (won 6) · crew 16 · dungeons 2 · raid d2 #2 roll t0",
 "finished": "2026-12-26T21:50:35.252Z"
}
```

| # | play min | game min | flag | step | state | shot |
|---|---:|---:|---|---|---|---|
| 0 | 0 | 0 |  | Fresh company on the preview | gold 0 · souls 0 · rank 1 · raids 0 (won 0) · crew 3 · dungeons 1 · no raid | `000-fresh-company-on-the-preview.jpg` |
| 1 | 0 | 0 |  | Dialog “WELCOME TO MIDDLE MANAGEMENT”: HEAD OFFICE WELCOME TO MIDDLE MANAGEMENT Heroes want your gold. Your monsters disagree. Defend the Basement I've played before · skip the tour — buttons: Defend the Basement · I've played before · skip the tour | gold 0 · souls 0 · rank 1 · raids 0 (won 0) · crew 3 · dungeons 1 · no raid | `001-dialog-welcome-to-middle-management-head.jpg` |
| 2 | 0 | 0 |  | Tapped “Defend the Basement” | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 |  |
| 3 | 0 | 0 |  | Dialog “Incident report: a raiding party arrives”: Incident report: a raiding party arrives — buttons: Open the doors | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 | `003-dialog-incident-report-a-raiding-party-a.jpg` |
| 4 | 0 | 0 |  | Tapped “Open the doors” | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 |  |
| 5 | 0 | 0 |  | Raid 1 in Dungeon 1 begins (1 heroes) | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 | `005-raid-1-in-dungeon-1-begins-1-heroes.jpg` |
| 6 | 0 | 0 |  | First “roll” stage: Tap Roll to move the heroes. | gold 0 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 roll t0 | `006-first-roll-stage-tap-roll-to-move-the-he.jpg` |
| 7 | 0 | 0 |  | First “battle” stage: Tap 2× to speed fights up. | gold 4 · souls 0 · rank 1 · raids 1 (won 0) · crew 3 · dungeons 1 · raid d1 #1 battle t1 | `007-first-battle-stage-tap-2-to-speed-fights.jpg` |
| 8 | 0.3 | 0.3 |  | Raid over (won) after 0.3 game min; statement shows — 1 304 2 QUARTERLY STATEMENT RAID 1 · BASEMENT · THE ONE-MAN COMMITTEE Repelled +280 gold +2 souls 1 gear, equipped Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 2 · before any boss room 1 of 5 parties repelled · clear opens D2 1/5 Reviews start at Dungeon 4 3/15 Next: The  | gold 304 · souls 2 · rank 1 · raids 1 (won 1) · crew 3 · dungeons 1 · outcome waiting | `008-raid-over-won-after-0-3-game-min-stateme.jpg` |
| 9 | 0.3 | 0.3 |  | Raid 2 in Dungeon 1 begins (3 heroes) | gold 304 · souls 2 · rank 1 · raids 2 (won 1) · crew 3 · dungeons 1 · raid d1 #2 roll t0 | `009-raid-2-in-dungeon-1-begins-3-heroes.jpg` |
| 10 | 2 | 2 |  | Raid over (won) after 1.7 game min; statement shows — 1 756 7 QUARTERLY STATEMENT RAID 2 · BASEMENT · THE UNPAID INVESTIGATORS Repelled +300 gold +5 souls 3 gear, equipped Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 2 of 5 parties repelled · clear opens D2 2/5 Reviews start at Dungeon 4 6/15 Next: The Pocket Pat | gold 756 · souls 7 · rank 1 · raids 2 (won 2) · crew 3 · dungeons 1 · outcome waiting | `010-raid-over-won-after-1-7-game-min-stateme.jpg` |
| 11 | 2 | 2 |  | Raid 3 in Dungeon 1 begins (2 heroes) | gold 756 · souls 7 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · raid d1 #3 roll t0 | `011-raid-3-in-dungeon-1-begins-2-heroes.jpg` |
| 12 | 3 | 3 |  | Heartbeat 3 min: Raid 3 · D1Raid 3 · Dungeon 1 | gold 856 · souls 7 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · raid d1 #3 battle t12 | `012-heartbeat-3-min-raid-3-d1raid-3-dungeon-.jpg` |
| 13 | 3.2 | 3.2 | note | Loss 1 in a row at D1: the statement says — Why: the Mini-boss room was unstaffed, so they strolled past it / Get stronger · 3 / 2 level-ups · Esmond, Jocelyn | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · outcome waiting | `013-loss-1-in-a-row-at-d1-the-statement-says.jpg` |
| 14 | 3.2 | 3.2 |  | Took the statement's fix: Do it: Free hire waiting Free · before raid 3 — Dungeons | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 4 · dungeons 1 · outcome waiting | `014-took-the-statement-s-fix-do-it-free-hire.jpg` |
| 15 | 3.2 | 3.2 | confused | The Menu opened without a "What should I do next?" card | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 4 · dungeons 1 · outcome waiting | `015-the-menu-opened-without-a-what-should-i-.jpg` |
| 16 | 3.2 | 3.2 |  | Raid over (lost) after 1.2 game min; statement shows — 1 922 9 The party passed your empty Mid-boss room. Post a guard so the next party has to fight. Staff the Mid-boss room QUARTERLY STATEMENT RAID 3 · BASEMENT · THE POCKET PATROL Escaped +50 gold +2 souls 2 gear, equipped Why: the Mid-boss room was unstaffed, so they strolled past it Free hire waitin | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 4 · dungeons 1 · outcome waiting | `016-raid-over-lost-after-1-2-game-min-statem.jpg` |
| 17 | 3.6 | 3.6 |  | First “pick” stage: New: Auto rolls for you. Tap to try. | gold 950 · souls 9 · rank 1 · raids 4 (won 2) · crew 4 · dungeons 1 · raid d1 #3 pick t3 | `017-first-pick-stage-new-auto-rolls-for-you-.jpg` |
| 18 | 3.6 | 3.6 |  | Dialog “CARD SHRINE — TEACH YOUR MONSTERS A TRICK”: CARD SHRINE — TEACH YOUR MONSTERS A TRICK Train the crew for this raid. Choose one card or skill. A card helps the crew. A skill adds an attack the crew can cas — buttons: NEW SKILL ICE SHARD An icy projectile that may freeze a hero in place. Every 3rd action · 1 hit × 80% ATK/MAG · freeze 25% (skips a turn) · NEW SKILL METEOR A heavy impact hits every hero. Something is falling from management. Every 6th action · hits every hero × 120% ATK/MAG · RARE DOUBLE  | gold 950 · souls 9 · rank 1 · raids 4 (won 2) · crew 4 · dungeons 1 · raid d1 #3 pick t3 | `018-dialog-card-shrine-teach-your-monsters-a.jpg` |
| 19 | 3.6 | 3.6 |  | Tapped “NEW SKILL ICE SHARD An icy projectile that may freeze a hero in place. Every 3rd action · 1 hit × 80% ATK/MAG · freeze 25% (skips a turn)” | gold 950 · souls 9 · rank 1 · raids 4 (won 2) · crew 4 · dungeons 1 · raid d1 #3 roll t3 |  |
| 20 | 4.3 | 4.3 |  | Raid over (won) after 2.3 game min; statement shows — 1 1,418 12 QUARTERLY STATEMENT RAID 3 · BASEMENT · THE POCKET PATROL Repelled +350 gold +3 souls 2 gear, equipped Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 3 of 5 parties repelled · clear opens D2 3/5 Reviews start at Dungeon 4 9/15 Next: A barbarian who de | gold 1418 · souls 12 · rank 1 · raids 4 (won 3) · crew 4 · dungeons 1 · outcome waiting | `020-raid-over-won-after-2-3-game-min-stateme.jpg` |
| 21 | 4.4 | 4.4 |  | Raid 4 in Dungeon 1 begins (1 heroes) | gold 1418 · souls 12 · rank 1 · raids 5 (won 3) · crew 4 · dungeons 1 · raid d1 #4 roll t0 | `021-raid-4-in-dungeon-1-begins-1-heroes.jpg` |
| 22 | 4.4 | 4.4 |  | Dialog “This fork decides the raid”: THE BIG CALL This fork decides the raid One call per raid that really matters. Herd them your way. OUTER CORRIDOR Build Permit a free upgrade Good for you AUTOP — buttons: OUTER CORRIDOR Build Permit a free upgrade Good for you AUTOPILOT’S PICK · SHORTCUT Campfire heroes +20% HP Helps them | gold 1422 · souls 12 · rank 1 · raids 5 (won 3) · crew 4 · dungeons 1 · raid d1 #4 fork t1 | `022-dialog-this-fork-decides-the-raid-the-bi.jpg` |
| 23 | 4.4 | 4.4 |  | Tapped “OUTER CORRIDOR Build Permit a free upgrade Good for you AUTOPILOT’S PICK” | gold 1426 · souls 12 · rank 1 · raids 5 (won 3) · crew 4 · dungeons 1 · raid d1 #4 roll t1 |  |
| 24 | 4.4 | 4.4 |  | First “fork” stage: The corridor forks. Which way do you herd them? · Autopilot Off · Speed 1× · Skip tour | gold 1426 · souls 12 · rank 1 · raids 5 (won 3) · crew 4 · dungeons 1 · raid d1 #4 fork t2 | `024-first-fork-stage-the-corridor-forks-whic.jpg` |
| 25 | 5.4 | 5.4 |  | Raid over (won) after 1.0 game min; statement shows — 1 1,990 14 QUARTERLY STATEMENT RAID 4 · BASEMENT · A BARBARIAN WHO DECLINED GROUP WORK Repelled +450 gold +2 souls 1 gear, equipped Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 4 of 5 parties repelled · clear opens D2 4/5 Reviews start at Dungeon 4 12/15 Next: | gold 1990 · souls 14 · rank 1 · raids 5 (won 4) · crew 4 · dungeons 1 · outcome waiting | `025-raid-over-won-after-1-0-game-min-stateme.jpg` |
| 26 | 5.4 | 5.4 |  | Dialog “Champion raid: The Platinum Inspectors”: Champion raid: The Platinum Inspectors — buttons: Bring it on | gold 1990 · souls 14 · rank 1 · raids 6 (won 4) · crew 4 · dungeons 1 · raid d1 #5 roll t0 | `026-dialog-champion-raid-the-platinum-inspec.jpg` |
| 27 | 5.4 | 5.4 |  | Tapped “Bring it on” | gold 1990 · souls 14 · rank 1 · raids 6 (won 4) · crew 4 · dungeons 1 · raid d1 #5 roll t0 |  |
| 28 | 5.4 | 5.4 |  | Raid 5 in Dungeon 1 begins (4 heroes) | gold 1990 · souls 14 · rank 1 · raids 6 (won 4) · crew 4 · dungeons 1 · raid d1 #5 roll t0 | `028-raid-5-in-dungeon-1-begins-4-heroes.jpg` |
| 29 | 6 | 6 |  | Heartbeat 6 min: Champion raid · D1Champion raid · Dungeon 1 | gold 2043 · souls 14 · rank 1 · raids 6 (won 4) · crew 4 · dungeons 1 · raid d1 #5 battle t6 | `029-heartbeat-6-min-champion-raid-d1champion.jpg` |
| 30 | 7.2 | 7.2 |  | Dialog “Grand Opening: Basement cleared”: Grand Opening: Basement cleared — buttons: Continue | gold 3750 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · outcome waiting | `030-dialog-grand-opening-basement-cleared-gr.jpg` |
| 31 | 7.2 | 7.2 |  | Tapped “Continue” | gold 3750 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · outcome waiting |  |
| 32 | 7.2 | 7.2 |  | Raid over (won) after 1.7 game min; statement shows — 1 3,750 32 A good place to stop. Basement is cleared. The result is filed. Supervisors earn some gold while you’re away. Your progress stays filed. Keep playing QUARTERLY STATEMENT RAID 5 · BASEMENT · THE PLATINUM INSPECTORS Repelled +1.6K gold +18 souls 8 gear, equipped Dungeon cleared. Crypt Annex | gold 3750 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · outcome waiting | `032-raid-over-won-after-1-7-game-min-stateme.jpg` |
| 33 | 7.2 | 7.2 |  | Dialog “MEMO · OFFICE OF THE CHAIRMAN This message was scheduled in advance. The Basemen”: MEMO · OFFICE OF THE CHAIRMAN This message was scheduled in advance. The Basement is yours. Baron Grundel sends his regards, loudly. I am back in five minutes.  — buttons: Continue | gold 3750 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid | `033-dialog-memo-office-of-the-chairman-this-.jpg` |
| 34 | 7.2 | 7.2 |  | Tapped “Continue” | gold 3750 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 35 | 7.2 | 7.2 |  | Following the hint “NOW : Relocate the team from Basement Free” | gold 3750 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid | `035-following-the-hint-now-relocate-the-team.jpg` |
| 36 | 7.2 | 7.2 |  | In Dungeons: tapped “Relocate team from Basement Strongest to the Heart first” | gold 3750 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 37 | 7.2 | 7.2 |  | In Dungeons: tapped “NOW : Make your supervisor permanent Free” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 38 | 7.2 | 7.2 |  | In Dungeons: tapped “NOW : Make your supervisor permanent Free” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 39 | 7.2 | 7.2 |  | In Dungeons: tapped “NOW : Make your supervisor permanent Free” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 40 | 7.2 | 7.2 |  | In Dungeons: tapped “FIX Train Grit Lv 0 → 10 · 490 gold” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 41 | 7.2 | 7.2 |  | In Dungeons: tapped “FIX Train Grit Lv 0 → 10 · 490 gold” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 42 | 7.2 | 7.2 |  | Following the hint “NOW : Make your supervisor permanent Free” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid | `042-following-the-hint-now-make-your-supervi.jpg` |
| 43 | 7.2 | 7.2 |  | In Dungeons: tapped “FIX Train Grit Lv 0 → 10 · 490 gold” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 44 | 7.2 | 7.2 |  | In Dungeons: tapped “Town, a free hire” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 45 | 7.2 | 7.2 |  | In Town: tapped “Tavern. 3 candidates · next hire free. Free hire” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 46 | 7.2 | 7.2 |  | In Tavern: tapped “Hire · Free Your last free hire · next from 50” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 4 · dungeons 2 · no raid |  |
| 47 | 7.2 | 7.2 |  | Dialog “Welcome aboard, Inez”: Welcome aboard, Inez — buttons: Tap to file | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 5 · dungeons 2 · no raid | `047-dialog-welcome-aboard-inez-welcome-aboar.jpg` |
| 48 | 7.2 | 7.2 |  | Tapped “Tap to file” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 5 · dungeons 2 · no raid |  |
| 49 | 7.2 | 7.2 |  | In Tavern: tapped “Hire · 50” | gold 3785 · souls 32 · rank 1 · raids 6 (won 5) · crew 5 · dungeons 2 · no raid |  |
| 50 | 7.2 | 7.2 |  | Dialog “Welcome aboard, Beryl”: Welcome aboard, Beryl — buttons: Tap to file | gold 3735 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `050-dialog-welcome-aboard-beryl-welcome-aboa.jpg` |
| 51 | 7.3 | 7.3 |  | Tapped “Tap to file” | gold 3735 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid |  |
| 52 | 7.3 | 7.3 |  | Following the hint “FIX Post 2 idle monsters · Free” | gold 3735 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `052-following-the-hint-fix-post-2-idle-monst.jpg` |
| 53 | 7.3 | 7.3 |  | In Tavern: tapped “Hire · 54” | gold 3735 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid |  |
| 54 | 7.3 | 7.3 |  | Dialog “Welcome aboard, Benedict”: Welcome aboard, Benedict — buttons: Tap to file | gold 3681 · souls 32 · rank 1 · raids 6 (won 5) · crew 7 · dungeons 2 · no raid | `054-dialog-welcome-aboard-benedict-welcome-a.jpg` |
| 55 | 7.3 | 7.3 |  | Tapped “Tap to file” | gold 3681 · souls 32 · rank 1 · raids 6 (won 5) · crew 7 · dungeons 2 · no raid |  |
| 56 | 7.3 | 7.3 |  | In Tavern: tapped “Hire · 57” | gold 3681 · souls 32 · rank 1 · raids 6 (won 5) · crew 7 · dungeons 2 · no raid |  |
| 57 | 7.3 | 7.3 |  | Dialog “Welcome aboard, Parch”: Welcome aboard, Parch — buttons: Tap to file | gold 3624 · souls 32 · rank 1 · raids 6 (won 5) · crew 8 · dungeons 2 · no raid | `057-dialog-welcome-aboard-parch-welcome-aboa.jpg` |
| 58 | 7.3 | 7.3 |  | Tapped “Tap to file” | gold 3624 · souls 32 · rank 1 · raids 6 (won 5) · crew 8 · dungeons 2 · no raid |  |
| 59 | 7.3 | 7.3 |  | In Tavern: tapped “Hire · 61” | gold 3624 · souls 32 · rank 1 · raids 6 (won 5) · crew 8 · dungeons 2 · no raid |  |
| 60 | 7.3 | 7.3 |  | Dialog “Welcome aboard, Giles”: Welcome aboard, Giles — buttons: Tap to file | gold 3563 · souls 32 · rank 1 · raids 6 (won 5) · crew 9 · dungeons 2 · no raid | `060-dialog-welcome-aboard-giles-welcome-aboa.jpg` |
| 61 | 7.3 | 7.3 |  | Tapped “Tap to file” | gold 3563 · souls 32 · rank 1 · raids 6 (won 5) · crew 9 · dungeons 2 · no raid |  |
| 62 | 7.3 | 7.3 |  | Following the hint “FIX Best team: swap in stronger monsters · Free” | gold 3563 · souls 32 · rank 1 · raids 6 (won 5) · crew 9 · dungeons 2 · no raid | `062-following-the-hint-fix-best-team-swap-in.jpg` |
| 63 | 7.3 | 7.3 |  | In Tavern: tapped “Hire · 66” | gold 3563 · souls 32 · rank 1 · raids 6 (won 5) · crew 9 · dungeons 2 · no raid |  |
| 64 | 7.3 | 7.3 |  | Dialog “Welcome aboard, Docket”: Welcome aboard, Docket — buttons: Tap to file | gold 3497 · souls 32 · rank 1 · raids 6 (won 5) · crew 10 · dungeons 2 · no raid | `064-dialog-welcome-aboard-docket-welcome-abo.jpg` |
| 65 | 7.3 | 7.3 |  | Tapped “Tap to file” | gold 3497 · souls 32 · rank 1 · raids 6 (won 5) · crew 10 · dungeons 2 · no raid |  |
| 66 | 7.3 | 7.3 |  | In Tavern: tapped “Hire · 70” | gold 3497 · souls 32 · rank 1 · raids 6 (won 5) · crew 10 · dungeons 2 · no raid |  |
| 67 | 7.3 | 7.3 |  | Dialog “Welcome aboard, Phineas”: Welcome aboard, Phineas — buttons: Tap to file | gold 3427 · souls 32 · rank 1 · raids 6 (won 5) · crew 11 · dungeons 2 · no raid | `067-dialog-welcome-aboard-phineas-welcome-ab.jpg` |
| 68 | 7.4 | 7.4 |  | Tapped “Tap to file” | gold 3427 · souls 32 · rank 1 · raids 6 (won 5) · crew 11 · dungeons 2 · no raid |  |
| 69 | 7.4 | 7.4 |  | In Tavern: tapped “Hire · 75” | gold 3427 · souls 32 · rank 1 · raids 6 (won 5) · crew 11 · dungeons 2 · no raid |  |
| 70 | 7.4 | 7.4 |  | Dialog “Welcome aboard, Tilda”: Welcome aboard, Tilda — buttons: Tap to file | gold 3352 · souls 32 · rank 1 · raids 6 (won 5) · crew 12 · dungeons 2 · no raid | `070-dialog-welcome-aboard-tilda-welcome-aboa.jpg` |
| 71 | 7.4 | 7.4 |  | Tapped “Tap to file” | gold 3352 · souls 32 · rank 1 · raids 6 (won 5) · crew 12 · dungeons 2 · no raid |  |
| 72 | 7.4 | 7.4 |  | Following the hint “FIX Best team: swap in stronger monsters · Free” | gold 3352 · souls 32 · rank 1 · raids 6 (won 5) · crew 12 · dungeons 2 · no raid | `072-following-the-hint-fix-best-team-swap-in.jpg` |
| 73 | 7.4 | 7.4 |  | In Tavern: tapped “Hire · 80” | gold 3352 · souls 32 · rank 1 · raids 6 (won 5) · crew 12 · dungeons 2 · no raid |  |
| 74 | 7.4 | 7.4 |  | Dialog “Welcome aboard, Todd”: Welcome aboard, Todd — buttons: Tap to file | gold 3272 · souls 32 · rank 1 · raids 6 (won 5) · crew 13 · dungeons 2 · no raid | `074-dialog-welcome-aboard-todd-welcome-aboar.jpg` |
| 75 | 7.4 | 7.4 |  | Tapped “Tap to file” | gold 3272 · souls 32 · rank 1 · raids 6 (won 5) · crew 13 · dungeons 2 · no raid |  |
| 76 | 7.4 | 7.4 |  | In Tavern: tapped “Hire · 86” | gold 3272 · souls 32 · rank 1 · raids 6 (won 5) · crew 13 · dungeons 2 · no raid |  |
| 77 | 7.4 | 7.4 |  | Dialog “Welcome aboard, Bronwen”: Welcome aboard, Bronwen — buttons: Tap to file | gold 3186 · souls 32 · rank 1 · raids 6 (won 5) · crew 14 · dungeons 2 · no raid | `077-dialog-welcome-aboard-bronwen-welcome-ab.jpg` |
| 78 | 7.4 | 7.4 |  | Tapped “Tap to file” | gold 3186 · souls 32 · rank 1 · raids 6 (won 5) · crew 14 · dungeons 2 · no raid |  |
| 79 | 7.4 | 7.4 |  | In Tavern: tapped “Hire · 92” | gold 3186 · souls 32 · rank 1 · raids 6 (won 5) · crew 14 · dungeons 2 · no raid |  |
| 80 | 7.4 | 7.4 |  | Dialog “Welcome aboard, Tumble”: Welcome aboard, Tumble — buttons: Tap to file | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid | `080-dialog-welcome-aboard-tumble-welcome-abo.jpg` |
| 81 | 7.4 | 7.4 |  | Tapped “Tap to file” | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid |  |
| 82 | 7.4 | 7.4 |  | Following the hint “HQ, something to claim” | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid | `082-following-the-hint-hq-something-to-claim.jpg` |
| 83 | 7.4 | 7.4 |  | In Company HQ: tapped “FIX Best team: swap in stronger monsters · Free” | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid |  |
| 84 | 7.4 | 7.4 |  | In Company HQ: tapped “FIX Best team: swap in stronger monsters · Free” | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid |  |
| 85 | 7.4 | 7.4 |  | In Company HQ: tapped “FIX Best team: swap in stronger monsters · Free” | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid |  |
| 86 | 7.4 | 7.4 |  | In Company HQ: no obvious action left — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 3,094 · Souls 32 · Menu · Dungeon Intern Rank 1 of 12 Rank cap 2 · rises at Dungeon 3 Upgrades this rank 0 of 50 Review: raids repelled 1 of 1 ✓ R · FIX Best team: swap in stronger monsters · Free · Town · Dungeons · Defend Ris | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid | `086-in-company-hq-no-obvious-action-left.jpg` |
| 87 | 7.4 | 7.4 |  | Following the hint “HQ, something to claim” | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid | `087-following-the-hint-hq-something-to-claim.jpg` |
| 88 | 7.5 | 7.5 |  | In Company HQ: no obvious action left — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 3,094 · Souls 32 · Menu · Dungeon Intern Rank 1 of 12 Rank cap 2 · rises at Dungeon 3 Upgrades this rank 0 of 50 Review: raids repelled 1 of 1 ✓ R · FIX Best team: swap in stronger monsters · Free · Town · Dungeons · Defend Ris | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid | `088-in-company-hq-no-obvious-action-left.jpg` |
| 89 | 7.5 | 7.5 | dead-end | The hint “HQ, something to claim” led nowhere I could act on | gold 3094 · souls 32 · rank 1 · raids 6 (won 5) · crew 15 · dungeons 2 · no raid | `089-the-hint-hq-something-to-claim-led-nowhe.jpg` |
| 90 | 7.5 | 7.5 |  | Raid 1 in Dungeon 2 begins (4 heroes) | gold 3094 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 roll t0 | `090-raid-1-in-dungeon-2-begins-4-heroes.jpg` |
| 91 | 8 | 8 |  | First “memo” stage: Shred Week 80 · Multiplier ×1 20 Red Tape · Autopilot Off · Speed 1× | gold 5614 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 memo t11 | `091-first-memo-stage-shred-week-80-multiplie.jpg` |
| 92 | 8 | 8 |  | Dialog “UNION BREAK”: PARCEL COURIER Return to sender is not an option down here. UNION BREAK The union has put an allowance on the table. Bank it or give the crew a snack break. Ban — buttons: Bank the allowance +3000 gold (12% of the 25000 gold pot) Good for you AUTOPILOT’S PICK | gold 5614 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 memo t11 | `092-dialog-union-break-parcel-courier-return.jpg` |
| 93 | 8 | 8 |  | Tapped “Bank the allowance +3000 gold (12% of the 25000 gold pot) Good for you AUTOPILOT’S PICK” | gold 8614 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 roll t11 |  |
| 94 | 8.1 | 8.1 |  | First “build” stage: Shred Week 80 · Multiplier ×1 20 Red Tape · Autopilot Off · Speed 1× | gold 8617 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 build t12 | `094-first-build-stage-shred-week-80-multipli.jpg` |
| 95 | 8.1 | 8.1 |  | Dialog “Build site: one free job”: Build site: one free job — buttons: Sign off on this job | gold 8617 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 build t12 | `095-dialog-build-site-one-free-job-build-sit.jpg` |
| 96 | 8.1 | 8.1 |  | Tapped “Sign off on this job” | gold 8617 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 roll t12 |  |
| 97 | 8.2 | 8.2 |  | Dialog “MANDATORY FUN”: PARCEL COURIER Please sign here, not on the package. MANDATORY FUN Personnel has booked one break. Use it for a card pick or let your staff recover. Open a trai — buttons: Open a training pick Pick 1 of 3 shrine cards now Good for you AUTOPILOT’S PICK | gold 9862 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 memo t15 | `097-dialog-mandatory-fun-parcel-courier-plea.jpg` |
| 98 | 8.3 | 8.3 |  | Tapped “Open a training pick Pick 1 of 3 shrine cards now Good for you AUTOPILOT’S PICK” | gold 9862 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 pick t15 |  |
| 99 | 9 | 9 |  | Heartbeat 9 min: Raid 1 · D2Raid 1 · Dungeon 2 | gold 1.12e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · raid d2 #1 battle t24 | `099-heartbeat-9-min-raid-1-d2raid-1-dungeon-.jpg` |
| 100 | 9.2 | 9.2 | note | Loss 1 in a row at D2: the statement says — Why: they're about 20× your crew's strength / Get stronger · 5 / Do it: Train to the cap and file for promotion: Rank 2 2.5K gold · before raid 1 / Do it: Train to the cap and file for promotion: Rank 2 / 2 level-ups · Esmond, Jocelyn | gold 9492 · souls 32 · rank 1 · raids 7 (won 5) · crew 15 · dungeons 2 · outcome waiting | `100-loss-1-in-a-row-at-d2-the-statement-says.jpg` |
| 101 | 9.2 | 9.2 |  | Took the statement's fix: Do it: Train to the cap and file for promotion: Rank 2 2.5K gold · before raid 1 — Dungeons | gold 7042 · souls 32 · rank 2 · raids 7 (won 5) · crew 15 · dungeons 2 · outcome waiting | `101-took-the-statement-s-fix-do-it-train-to-.jpg` |
| 102 | 9.2 | 9.2 |  | Dialog “Promotion”: Promotion — buttons: Back to work | gold 7042 · souls 32 · rank 2 · raids 7 (won 5) · crew 15 · dungeons 2 · outcome waiting | `102-dialog-promotion-promotion.jpg` |
| 103 | 9.2 | 9.2 |  | Tapped “Back to work” | gold 7042 · souls 32 · rank 2 · raids 7 (won 5) · crew 15 · dungeons 2 · outcome waiting |  |
| 104 | 9.2 | 9.2 |  | Menu “What should I do next?”: WHAT SHOULD I DO NEXT? Your last raid was lost. Fix this first. Hire a monster The fix that moves the odds most for the next raid. A new hir — step advice:hire | gold 7042 · souls 32 · rank 2 · raids 7 (won 5) · crew 15 · dungeons 2 · outcome waiting | `104-menu-what-should-i-do-next-what-should-i.jpg` |
| 105 | 9.3 | 9.3 |  | After the Menu's Go: Dungeons | gold 6944 · souls 32 · rank 2 · raids 7 (won 5) · crew 16 · dungeons 2 · outcome waiting | `105-after-the-menu-s-go-dungeons.jpg` |
| 106 | 9.3 | 9.3 |  | Raid over (lost) after 1.8 game min; statement shows — 2 6,944 32 QUARTERLY STATEMENT RAID 1 · CRYPT ANNEX · THE BARDIC COLLECTIVE Escaped 0 gold 0 souls 4 gear, equipped Why: they're about 2.1× your crew's strength Post 7 idle monsters Do it Free · for raid 1 Repelled Escaped at 76% HP Nothing stolen 1.7K gold taken Damage report Left with 76% HP 0 of  | gold 6944 · souls 32 · rank 2 · raids 7 (won 5) · crew 16 · dungeons 2 · outcome waiting | `106-raid-over-lost-after-1-8-game-min-statem.jpg` |
| 107 | 10.5 | 10.5 |  | Dialog “MISPLACED KEYS”: MAILROOM COURIER Please don’t shoot the messenger. Again. MISPLACED KEYS The finder wants a fee. Pay it in gold or let the visitors recover on the way through.  — buttons: Pay the finder −1689 gold (11% of the pot) Helps them AUTOPILOT’S PICK · Heal the heroes Heroes heal 519 HP in total Helps them | gold 1.18e+4 · souls 32 · rank 2 · raids 8 (won 5) · crew 16 · dungeons 2 · raid d2 #1 memo t21 | `107-dialog-misplaced-keys-mailroom-courier-p.jpg` |
| 108 | 10.5 | 10.5 |  | Tapped “Pay the finder −1689 gold (11% of the pot) Helps them AUTOPILOT’S PICK” | gold 1.01e+4 · souls 32 · rank 2 · raids 8 (won 5) · crew 16 · dungeons 2 · raid d2 #1 roll t21 |  |
| 109 | 12.1 | 12.1 |  | Heartbeat 12 min: Raid 1 · D2Raid 1 · Dungeon 2 | gold 1.02e+4 · souls 32 · rank 2 · raids 8 (won 5) · crew 16 · dungeons 2 · raid d2 #1 battle t24 | `109-heartbeat-12-min-raid-1-d2raid-1-dungeon.jpg` |
| 110 | 12.1 | 12.1 | note | WIN at D2 after 1 losses in a row | gold 5.24e+4 · souls 40 · rank 2 · raids 8 (won 6) · crew 16 · dungeons 2 · outcome waiting | `110-win-at-d2-after-1-losses-in-a-row.jpg` |
| 111 | 12.1 | 12.1 |  | Raid over (won) after 4.6 game min; statement shows — 2 52.4K 40 QUARTERLY STATEMENT RAID 1 · CRYPT ANNEX · THE BARDIC COLLECTIVE Repelled +42.2K gold +8 souls 4 gear, equipped Repelled Left empty-handed Nothing stolen 9.6K gold in the sack Under par Turn 24 · at the Heart 1 of 6 parties repelled · clear opens D3 1/6 Reviews start at Dungeon 4 1/18 Nex | gold 5.24e+4 · souls 40 · rank 2 · raids 8 (won 6) · crew 16 · dungeons 2 · outcome waiting | `111-raid-over-won-after-4-6-game-min-stateme.jpg` |
| 112 | 12.1 | 12.1 |  | End: not stuck within the time limit — gold 5.24e+4 · souls 40 · rank 2 · raids 9 (won 6) · crew 16 · dungeons 2 · raid d2 #2 roll t0 | gold 5.24e+4 · souls 40 · rank 2 · raids 9 (won 6) · crew 16 · dungeons 2 · raid d2 #2 roll t0 | `112-end-not-stuck-within-the-time-limit.jpg` |
| 113 | 12.1 | 12.1 | note | VERDICT: PASS — D2 cleared after 1 losses; advice did point at training | gold 5.24e+4 · souls 40 · rank 2 · raids 9 (won 6) · crew 16 · dungeons 2 · raid d2 #2 roll t0 | `113-verdict-pass-d2-cleared-after-1-losses-a.jpg` |

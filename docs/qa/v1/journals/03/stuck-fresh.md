# Playtest journal — stuck

```
{
 "scenario": "stuck",
 "build": {
  "url": "https://nullableninja.github.io/dungeon-architect/preview/",
  "preview": {
   "merged": "v1-build",
   "base": "817f7252",
   "at": "2026-12-26T20:51:33Z"
  },
  "checkout": {
   "version": "0.32.0",
   "head": "a47388b2",
   "branch": "claude/v1-q1",
   "dirty": false
  }
 },
 "seed": "q1-baseline",
 "save": null,
 "clearAt": 2,
 "losses": 5,
 "minutes": 75,
 "started": "2026-12-26T21:02:47.033Z",
 "stuck": null,
 "cleared": {
  "dungeon": 2,
  "lossesBefore": 4,
  "min": 19.2
 },
 "trainAdvised": true,
 "verdict": {
  "pass": false,
  "cleared": {
   "dungeon": 2,
   "lossesBefore": 4,
   "min": 19.2
  },
  "trainAdvised": true
 },
 "lossLog": [
  {
   "raids": 7,
   "dungeon": 2,
   "streak": 1,
   "advice": [
    "Why: the Heart crew was outmatched",
    "Get stronger · 4",
    "2 level-ups · Esmond, Jocelyn"
   ],
   "state": "gold 1.00e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · outcome waiting",
   "min": 8.8,
   "fix": "Do it: Best team: swap in stronger monsters Free · before raid 1",
   "next": {
    "kind": "step",
    "step": "risky:train",
    "text": "WHAT SHOULD I DO NEXT? Your last raid was lost. Fix this first. Train Grit Lv 0 → 1 The next raid reads Risky. +1.5% crew power here. Free Go See why the raid was lost Free Make your supervisor permanent Free Promotion · Might 0 of 10"
   },
   "wentTo": "Dungeons"
  },
  {
   "raids": 8,
   "dungeon": 2,
   "streak": 2,
   "advice": [
    "Why: the Heart crew was outmatched",
    "Get stronger · 3",
    "Do it: Train Might Lv 0 → 1 Free · before raid 1",
    "Do it: Train Might Lv 0 → 1",
    "Hubert reached level 7"
   ],
   "state": "gold 1.03e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · outcome waiting",
   "min": 11.2,
   "fix": "Do it: Train Might Lv 0 → 1 Free · before raid 1",
   "next": {
    "kind": "step",
    "step": "risky:train",
    "text": "WHAT SHOULD I DO NEXT? Your last 2 raids were lost. Fix this first. Train Grit Lv 1 → 2 The next raid reads Risky. +1.5% crew power here. 36 gold Do it See why the raid was lost Free Make your supervisor permanent Free Promotion · Might 1 o"
   },
   "wentTo": "Dungeons"
  },
  {
   "raids": 9,
   "dungeon": 2,
   "streak": 3,
   "advice": [
    "Why: the Heart crew was outmatched",
    "Get stronger · 3",
    "Do it: Train Grit Lv 2 → 10 454 gold · before raid 1",
    "Do it: Train Grit Lv 2 → 10",
    "3 level-ups · Esmond, Jocelyn, Marvin"
   ],
   "state": "gold 1.36e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · outcome waiting",
   "min": 13.6,
   "fix": "Do it: Train Grit Lv 2 → 10 454 gold · before raid 1",
   "next": {
    "kind": "step",
    "step": "risky:train",
    "text": "WHAT SHOULD I DO NEXT? Your last 3 raids were lost. Fix this first. Train Might Lv 1 → 10 The next raid reads Risky. +4.8% crew power here. 490 gold Do it See why the raid was lost Free Make your supervisor permanent Free Promotion · Might "
   },
   "wentTo": "Dungeons"
  },
  {
   "raids": 10,
   "dungeon": 2,
   "streak": 4,
   "advice": [
    "Why: the Heart crew was outmatched",
    "Get stronger · 3",
    "Do it: Train Hustle Lv 0 → 10 490 gold · before raid 1",
    "Do it: Train Hustle Lv 0 → 10",
    "3 level-ups · Hubert, Marvin, Rivet"
   ],
   "state": "gold 1.75e+4 · souls 34 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · outcome waiting",
   "min": 16.3,
   "fix": "Do it: Train Hustle Lv 0 → 10 490 gold · before raid 1",
   "next": {
    "kind": "step",
    "step": "risky:train",
    "text": "WHAT SHOULD I DO NEXT? Your last 4 raids were lost. Fix this first. Train Sorcery Lv 0 → 10 The next raid reads Risky. +2.7% crew power here. 490 gold Do it See why the raid was lost Free Make your supervisor permanent Free Promotion · Luck"
   },
   "wentTo": "Dungeons"
  }
 ],
 "end": "gold 5.55e+4 · souls 42 · rank 1 · raids 12 (won 6) · crew 6 · dungeons 2 · raid d2 #2 roll t0",
 "finished": "2026-12-26T21:22:02.403Z"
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
| 8 | 0.3 | 0.3 |  | Raid over (won) after 0.3 game min; statement shows — 1 304 2 Quarterly Statement ACCOUNT Basement RE The One-Man Committee RAID 1 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 2 · before any boss room +280 gold +2 souls 1 gear, equipped 1 of 5 parties repelled · clear opens D2 1/5 Reviews start at D | gold 304 · souls 2 · rank 1 · raids 1 (won 1) · crew 3 · dungeons 1 · outcome waiting | `008-raid-over-won-after-0-3-game-min-stateme.jpg` |
| 9 | 0.3 | 0.3 |  | Raid 2 in Dungeon 1 begins (3 heroes) | gold 304 · souls 2 · rank 1 · raids 2 (won 1) · crew 3 · dungeons 1 · raid d1 #2 roll t0 | `009-raid-2-in-dungeon-1-begins-3-heroes.jpg` |
| 10 | 2 | 2 |  | Raid over (won) after 1.7 game min; statement shows — 1 756 7 Quarterly Statement ACCOUNT Basement RE The Unpaid Investigators RAID 2 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 +300 gold +5 souls 3 gear, equipped 2 of 5 parties repelled · clear opens D2 2/5 Reviews start at Dungeon 4 6 | gold 756 · souls 7 · rank 1 · raids 2 (won 2) · crew 3 · dungeons 1 · outcome waiting | `010-raid-over-won-after-1-7-game-min-stateme.jpg` |
| 11 | 2 | 2 |  | Raid 3 in Dungeon 1 begins (2 heroes) | gold 756 · souls 7 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · raid d1 #3 roll t0 | `011-raid-3-in-dungeon-1-begins-2-heroes.jpg` |
| 12 | 3 | 3 |  | Heartbeat 3 min: Raid 3 · D1Raid 3 · Dungeon 1 | gold 856 · souls 7 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · raid d1 #3 battle t12 | `012-heartbeat-3-min-raid-3-d1raid-3-dungeon-.jpg` |
| 13 | 3.2 | 3.2 |  | Following the hint “Town, a free hire” | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · outcome waiting | `013-following-the-hint-town-a-free-hire.jpg` |
| 14 | 3.2 | 3.2 |  | In Town: tapped “Tavern. 3 candidates · next hire free. Free hire” | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · outcome waiting |  |
| 15 | 3.2 | 3.2 |  | In Tavern: tapped “Hire · Free 2 free hires left · next from 50” | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 3 · dungeons 1 · outcome waiting |  |
| 16 | 3.2 | 3.2 |  | Dialog “Welcome aboard, Marvin”: Welcome aboard, Marvin — buttons: Tap to file | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 4 · dungeons 1 · outcome waiting | `016-dialog-welcome-aboard-marvin-welcome-abo.jpg` |
| 17 | 3.2 | 3.2 |  | Tapped “Tap to file” | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 4 · dungeons 1 · outcome waiting |  |
| 18 | 3.2 | 3.2 |  | In Tavern: tapped “Hire · Free Your last free hire · next from 50” | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 4 · dungeons 1 · outcome waiting |  |
| 19 | 3.2 | 3.2 |  | Dialog “Welcome aboard, Rivet”: Welcome aboard, Rivet — buttons: Tap to file | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 5 · dungeons 1 · outcome waiting | `019-dialog-welcome-aboard-rivet-welcome-aboa.jpg` |
| 20 | 3.2 | 3.2 |  | Tapped “Tap to file” | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 5 · dungeons 1 · outcome waiting |  |
| 21 | 3.2 | 3.2 |  | In Tavern: tapped “Hire · 50” | gold 922 · souls 9 · rank 1 · raids 3 (won 2) · crew 5 · dungeons 1 · outcome waiting |  |
| 22 | 3.2 | 3.2 |  | Dialog “Welcome aboard, Snaps”: Welcome aboard, Snaps — buttons: Tap to file | gold 872 · souls 9 · rank 1 · raids 3 (won 2) · crew 6 · dungeons 1 · outcome waiting | `022-dialog-welcome-aboard-snaps-welcome-aboa.jpg` |
| 23 | 3.2 | 3.2 |  | Tapped “Tap to file” | gold 872 · souls 9 · rank 1 · raids 3 (won 2) · crew 6 · dungeons 1 · outcome waiting |  |
| 24 | 3.2 | 3.2 |  | Following the hint “HQ, something to claim” | gold 872 · souls 9 · rank 1 · raids 3 (won 2) · crew 6 · dungeons 1 · outcome waiting | `024-following-the-hint-hq-something-to-claim.jpg` |
| 25 | 3.3 | 3.3 |  | In Company HQ: no obvious action left — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 872 · Souls 9 · Menu · Dungeon Intern Rank 1 of 12 Rank cap 2 · rises at Dungeon 3 Upgrades this rank 0 of 50 Review: raids repelled 1 of 1 ✓ R · Town · Dungeons · Defend Mini-boss room empty · HQ, something to claim · Skip tou | gold 872 · souls 9 · rank 1 · raids 3 (won 2) · crew 6 · dungeons 1 · outcome waiting | `025-in-company-hq-no-obvious-action-left.jpg` |
| 26 | 3.3 | 3.3 |  | Following the hint “HQ, something to claim” | gold 872 · souls 9 · rank 1 · raids 3 (won 2) · crew 6 · dungeons 1 · outcome waiting | `026-following-the-hint-hq-something-to-claim.jpg` |
| 27 | 3.3 | 3.3 |  | In Company HQ: no obvious action left — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 872 · Souls 9 · Menu · Dungeon Intern Rank 1 of 12 Rank cap 2 · rises at Dungeon 3 Upgrades this rank 0 of 50 Review: raids repelled 1 of 1 ✓ R · Town · Dungeons · Defend Mini-boss room empty · HQ, something to claim · Skip tou | gold 872 · souls 9 · rank 1 · raids 3 (won 2) · crew 6 · dungeons 1 · outcome waiting | `027-in-company-hq-no-obvious-action-left.jpg` |
| 28 | 3.3 | 3.3 | dead-end | The hint “HQ, something to claim” led nowhere I could act on | gold 872 · souls 9 · rank 1 · raids 3 (won 2) · crew 6 · dungeons 1 · outcome waiting | `028-the-hint-hq-something-to-claim-led-nowhe.jpg` |
| 29 | 3.6 | 3.6 |  | First “pick” stage: New: Auto rolls for you. Tap to try. | gold 900 · souls 9 · rank 1 · raids 4 (won 2) · crew 6 · dungeons 1 · raid d1 #3 pick t3 | `029-first-pick-stage-new-auto-rolls-for-you-.jpg` |
| 30 | 3.7 | 3.7 |  | Dialog “CARD SHRINE — TEACH YOUR MONSTERS A TRICK”: CARD SHRINE — TEACH YOUR MONSTERS A TRICK Train the crew for this raid. Choose one card or skill. A card helps the crew. A skill adds an attack the crew can cas — buttons: NEW SKILL ICE SHARD An icy projectile that may freeze a hero in place. Every 3rd action · 1 hit × 80% ATK/MAG · freeze 25% (skips a turn) · NEW SKILL METEOR A heavy impact hits every hero. Something is falling from management. Every 6th action · hits every hero × 120% ATK/MAG · RARE DOUBLE  | gold 900 · souls 9 · rank 1 · raids 4 (won 2) · crew 6 · dungeons 1 · raid d1 #3 pick t3 | `030-dialog-card-shrine-teach-your-monsters-a.jpg` |
| 31 | 3.7 | 3.7 |  | Tapped “NEW SKILL ICE SHARD An icy projectile that may freeze a hero in place. Every 3rd action · 1 hit × 80% ATK/MAG · freeze 25% (skips a turn)” | gold 900 · souls 9 · rank 1 · raids 4 (won 2) · crew 6 · dungeons 1 · raid d1 #3 roll t3 |  |
| 32 | 4.4 | 4.4 |  | Raid over (won) after 2.4 game min; statement shows — 1 1,368 12 Quarterly Statement ACCOUNT Basement RE The Pocket Patrol RAID 3 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 +350 gold +3 souls 2 gear, equipped 3 of 5 parties repelled · clear opens D2 3/5 Reviews start at Dungeon 4 9/15  | gold 1368 · souls 12 · rank 1 · raids 4 (won 3) · crew 6 · dungeons 1 · outcome waiting | `032-raid-over-won-after-2-4-game-min-stateme.jpg` |
| 33 | 4.4 | 4.4 |  | Raid 4 in Dungeon 1 begins (1 heroes) | gold 1368 · souls 12 · rank 1 · raids 5 (won 3) · crew 6 · dungeons 1 · raid d1 #4 roll t0 | `033-raid-4-in-dungeon-1-begins-1-heroes.jpg` |
| 34 | 4.4 | 4.4 |  | Dialog “This fork decides the raid”: THE BIG CALL This fork decides the raid One call per raid that really matters. Herd them your way. OUTER CORRIDOR Build Permit a free upgrade Good for you AUTOP — buttons: OUTER CORRIDOR Build Permit a free upgrade Good for you AUTOPILOT’S PICK · SHORTCUT Campfire heroes +20% HP Helps them | gold 1372 · souls 12 · rank 1 · raids 5 (won 3) · crew 6 · dungeons 1 · raid d1 #4 fork t1 | `034-dialog-this-fork-decides-the-raid-the-bi.jpg` |
| 35 | 4.4 | 4.4 |  | Tapped “OUTER CORRIDOR Build Permit a free upgrade Good for you AUTOPILOT’S PICK” | gold 1376 · souls 12 · rank 1 · raids 5 (won 3) · crew 6 · dungeons 1 · raid d1 #4 roll t1 |  |
| 36 | 4.5 | 4.5 |  | First “fork” stage: The corridor forks. Which way do you herd them? · Autopilot Off · Speed 1× · Skip tour | gold 1376 · souls 12 · rank 1 · raids 5 (won 3) · crew 6 · dungeons 1 · raid d1 #4 fork t2 | `036-first-fork-stage-the-corridor-forks-whic.jpg` |
| 37 | 5.5 | 5.5 |  | Raid over (won) after 1.0 game min; statement shows — 1 1,940 14 Quarterly Statement ACCOUNT Basement RE A barbarian who declined group work RAID 4 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen Vault untouched Under par Turn 12 · par 23 +450 gold +2 souls 1 gear, equipped 4 of 5 parties repelled · clear opens D2 4/5 Reviews start  | gold 1940 · souls 14 · rank 1 · raids 5 (won 4) · crew 6 · dungeons 1 · outcome waiting | `037-raid-over-won-after-1-0-game-min-stateme.jpg` |
| 38 | 5.5 | 5.5 |  | Dialog “Champion raid: The Platinum Inspectors”: Champion raid: The Platinum Inspectors — buttons: Bring it on | gold 1940 · souls 14 · rank 1 · raids 6 (won 4) · crew 6 · dungeons 1 · raid d1 #5 roll t0 | `038-dialog-champion-raid-the-platinum-inspec.jpg` |
| 39 | 5.5 | 5.5 |  | Tapped “Bring it on” | gold 1940 · souls 14 · rank 1 · raids 6 (won 4) · crew 6 · dungeons 1 · raid d1 #5 roll t0 |  |
| 40 | 5.5 | 5.5 |  | Raid 5 in Dungeon 1 begins (4 heroes) | gold 1940 · souls 14 · rank 1 · raids 6 (won 4) · crew 6 · dungeons 1 · raid d1 #5 roll t0 | `040-raid-5-in-dungeon-1-begins-4-heroes.jpg` |
| 41 | 6 | 6 |  | Heartbeat 6 min: Champion raid · D1Champion raid · Dungeon 1 | gold 1993 · souls 14 · rank 1 · raids 6 (won 4) · crew 6 · dungeons 1 · raid d1 #5 battle t6 | `041-heartbeat-6-min-champion-raid-d1champion.jpg` |
| 42 | 7.2 | 7.2 |  | Dialog “Grand Opening: Basement cleared”: Grand Opening: Basement cleared — buttons: Continue | gold 3700 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · outcome waiting | `042-dialog-grand-opening-basement-cleared-gr.jpg` |
| 43 | 7.2 | 7.2 |  | Tapped “Continue” | gold 3700 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · outcome waiting |  |
| 44 | 7.2 | 7.2 |  | Raid over (won) after 1.7 game min; statement shows — 1 3,700 32 A good place to stop. Basement is cleared. The result is filed. Supervisors earn some gold while you’re away. Your progress stays filed. Keep playing Quarterly Statement ACCOUNT Basement RE The Platinum Inspectors RAID 5 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen  | gold 3700 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · outcome waiting | `044-raid-over-won-after-1-7-game-min-stateme.jpg` |
| 45 | 7.2 | 7.2 |  | Dialog “MEMO · OFFICE OF THE CHAIRMAN This message was scheduled in advance. The Basemen”: MEMO · OFFICE OF THE CHAIRMAN This message was scheduled in advance. The Basement is yours. Baron Grundel sends his regards, loudly. I am back in five minutes.  — buttons: Continue | gold 3700 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `045-dialog-memo-office-of-the-chairman-this-.jpg` |
| 46 | 7.2 | 7.2 |  | Tapped “Continue” | gold 3700 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid |  |
| 47 | 7.2 | 7.2 |  | Following the hint “NOW : Relocate the team from Basement Free” | gold 3700 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `047-following-the-hint-now-relocate-the-team.jpg` |
| 48 | 7.2 | 7.2 |  | In Dungeons: tapped “Relocate team from Basement Strongest to the Heart first” | gold 3700 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid |  |
| 49 | 7.3 | 7.3 |  | In Dungeons: tapped “NOW : Post all 3 idle monsters Free · 20 open desks” | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid |  |
| 50 | 7.3 | 7.3 |  | In Dungeons: tapped “NOW : Post all 3 idle monsters Free · 20 open desks” | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid |  |
| 51 | 7.3 | 7.3 |  | In Dungeons: tapped “NOW : Post all 3 idle monsters Free · 20 open desks” | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid |  |
| 52 | 7.3 | 7.3 |  | In Dungeons: no obvious action left — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 3,734 · Souls 32 · Menu · Previous dungeon · Crypt Annex. Dungeon 2, raid 1 of 6. All dungeons · Dungeon rank: Branch Office 0/18 stars. Open the rank and case files · Supervisor on Duty Mini-boss · 1 on duty . Staff the Mini-b | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `052-in-dungeons-no-obvious-action-left.jpg` |
| 53 | 7.3 | 7.3 |  | Following the hint “NOW : Post all 3 idle monsters Free · 20 open desks” | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `053-following-the-hint-now-post-all-3-idle-m.jpg` |
| 54 | 7.3 | 7.3 |  | In Dungeons: no obvious action left — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 3,734 · Souls 32 · Menu · Previous dungeon · Crypt Annex. Dungeon 2, raid 1 of 6. All dungeons · Dungeon rank: Branch Office 0/18 stars. Open the rank and case files · Supervisor on Duty Mini-boss · 1 on duty . Staff the Mini-b | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `054-in-dungeons-no-obvious-action-left.jpg` |
| 55 | 7.3 | 7.3 | dead-end | The hint “NOW : Post all 3 idle monsters Free · 20 open desks” led nowhere I could act on | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `055-the-hint-now-post-all-3-idle-monsters-fr.jpg` |
| 56 | 7.3 | 7.3 |  | Following the hint “NOW : Post all 3 idle monsters Free · 20 open desks” | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `056-following-the-hint-now-post-all-3-idle-m.jpg` |
| 57 | 7.3 | 7.3 |  | In Dungeons: no obvious action left — Career: Dungeon Intern, rank 1, review 1 of 1 raids. Open Company · Gold 3,734 · Souls 32 · Menu · Previous dungeon · Crypt Annex. Dungeon 2, raid 1 of 6. All dungeons · Dungeon rank: Branch Office 0/18 stars. Open the rank and case files · Supervisor on Duty Mini-boss · 1 on duty . Staff the Mini-b | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `057-in-dungeons-no-obvious-action-left.jpg` |
| 58 | 7.3 | 7.3 | dead-end | The hint “NOW : Post all 3 idle monsters Free · 20 open desks” led nowhere I could act on | gold 3734 · souls 32 · rank 1 · raids 6 (won 5) · crew 6 · dungeons 2 · no raid | `058-the-hint-now-post-all-3-idle-monsters-fr.jpg` |
| 59 | 7.3 | 7.3 |  | Raid 1 in Dungeon 2 begins (4 heroes) | gold 3734 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t0 | `059-raid-1-in-dungeon-2-begins-4-heroes.jpg` |
| 60 | 7.8 | 7.8 |  | First “memo” stage: Shred Week 80 · Multiplier ×1 20 Red Tape · Autopilot Off · Speed 1× | gold 6254 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 memo t11 | `060-first-memo-stage-shred-week-80-multiplie.jpg` |
| 61 | 7.8 | 7.8 |  | Dialog “UNION BREAK”: PARCEL COURIER Delivery window was “during the raid”. Here I am. UNION BREAK The union has put an allowance on the table. Bank it or give the crew a snack break — buttons: Bank the allowance +3000 gold (12% of the 25000 gold pot) Good for you AUTOPILOT’S PICK | gold 6254 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 memo t11 | `061-dialog-union-break-parcel-courier-delive.jpg` |
| 62 | 7.8 | 7.8 |  | Tapped “Bank the allowance +3000 gold (12% of the 25000 gold pot) Good for you AUTOPILOT’S PICK” | gold 9254 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t11 |  |
| 63 | 7.9 | 7.9 |  | First “build” stage: Shred Week 80 · Multiplier ×1 20 Red Tape · Autopilot Off · Speed 1× | gold 9257 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 build t12 | `063-first-build-stage-shred-week-80-multipli.jpg` |
| 64 | 7.9 | 7.9 |  | Dialog “Build site: one free job”: Build site: one free job — buttons: Sign off on this job | gold 9257 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 build t12 | `064-dialog-build-site-one-free-job-build-sit.jpg` |
| 65 | 7.9 | 7.9 |  | Tapped “Sign off on this job” | gold 9257 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t12 |  |
| 66 | 8.1 | 8.1 |  | Dialog “MANDATORY FUN”: PARCEL COURIER Delivering to the other basement again. MANDATORY FUN Personnel has booked one break. Use it for a card pick or let your staff recover. Open a tr — buttons: Open a training pick Pick 1 of 3 shrine cards now Good for you AUTOPILOT’S PICK | gold 1.05e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 memo t15 | `066-dialog-mandatory-fun-parcel-courier-deli.jpg` |
| 67 | 8.1 | 8.1 |  | Tapped “Open a training pick Pick 1 of 3 shrine cards now Good for you AUTOPILOT’S PICK” | gold 1.05e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · raid d2 #1 pick t15 |  |
| 68 | 8.8 | 8.8 | note | Loss 1 in a row at D2: the statement says — Why: the Heart crew was outmatched / Get stronger · 4 / 2 level-ups · Esmond, Jocelyn | gold 1.00e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · outcome waiting | `068-loss-1-in-a-row-at-d2-the-statement-says.jpg` |
| 69 | 8.8 | 8.8 |  | Took the statement's fix: Do it: Best team: swap in stronger monsters Free · before raid 1 — Dungeons | gold 1.00e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · outcome waiting | `069-took-the-statement-s-fix-do-it-best-team.jpg` |
| 70 | 8.8 | 8.8 |  | Menu “What should I do next?”: WHAT SHOULD I DO NEXT? Your last raid was lost. Fix this first. Train Grit Lv 0 → 1 The next raid reads Risky. +1.5% crew power here. Free G — step risky:train | gold 1.00e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · outcome waiting | `070-menu-what-should-i-do-next-what-should-i.jpg` |
| 71 | 8.8 | 8.8 |  | After the Menu's Go: Dungeons | gold 1.00e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · outcome waiting | `071-after-the-menu-s-go-dungeons.jpg` |
| 72 | 8.8 | 8.8 |  | Raid over (lost) after 1.5 game min; statement shows — 1 10K 32 Quarterly Statement ACCOUNT Crypt Annex RE The Bardic Collective RAID 1 · PARTY ESCAPED The heroes got away with it. Repelled Escaped at 80% HP Nothing stolen 1.8K gold taken Damage report Left with 80% HP 0 gold 0 souls 4 gear, equipped 0 of 6 parties repelled · clear opens D3 0/6 Reviews  | gold 1.00e+4 · souls 32 · rank 1 · raids 7 (won 5) · crew 6 · dungeons 2 · outcome waiting | `072-raid-over-lost-after-1-5-game-min-statem.jpg` |
| 73 | 9 | 9 |  | Heartbeat 9 min: Raid 1 · D2Raid 1 · Dungeon 2 | gold 1.13e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · raid d2 #1 battle t8 | `073-heartbeat-9-min-raid-1-d2raid-1-dungeon-.jpg` |
| 74 | 10.1 | 10.1 |  | Dialog “MISPLACED KEYS”: MAILROOM COURIER Fresh from head office, still smelling of brimstone. MISPLACED KEYS The finder wants a fee. Pay it in gold or let the visitors recover on the w — buttons: Pay the finder −1689 gold (11% of the pot) Helps them AUTOPILOT’S PICK · Heal the heroes Heroes heal 519 HP in total Helps them | gold 1.38e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · raid d2 #1 memo t21 | `074-dialog-misplaced-keys-mailroom-courier-f.jpg` |
| 75 | 10.1 | 10.1 |  | Tapped “Pay the finder −1689 gold (11% of the pot) Helps them AUTOPILOT’S PICK” | gold 1.21e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t21 |  |
| 76 | 11.2 | 11.2 | note | Loss 2 in a row at D2: the statement says — Why: the Heart crew was outmatched / Get stronger · 3 / Do it: Train Might Lv 0 → 1 Free · before raid 1 / Do it: Train Might Lv 0 → 1 / Hubert reached level 7 | gold 1.03e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · outcome waiting | `076-loss-2-in-a-row-at-d2-the-statement-says.jpg` |
| 77 | 11.3 | 11.3 |  | Took the statement's fix: Do it: Train Might Lv 0 → 1 Free · before raid 1 — Dungeons | gold 1.03e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · outcome waiting | `077-took-the-statement-s-fix-do-it-train-mig.jpg` |
| 78 | 11.3 | 11.3 |  | Menu “What should I do next?”: WHAT SHOULD I DO NEXT? Your last 2 raids were lost. Fix this first. Train Grit Lv 1 → 2 The next raid reads Risky. +1.5% crew power here. 36 — step risky:train | gold 1.03e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · outcome waiting | `078-menu-what-should-i-do-next-what-should-i.jpg` |
| 79 | 11.3 | 11.3 |  | After the Menu's Go: Dungeons | gold 1.03e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · outcome waiting | `079-after-the-menu-s-go-dungeons.jpg` |
| 80 | 11.3 | 11.3 |  | Raid over (lost) after 4.0 game min; statement shows — 1 10.3K 32 Quarterly Statement ACCOUNT Crypt Annex RE The Bardic Collective RAID 1 · PARTY ESCAPED The heroes got away with it. Repelled Escaped at 68% HP Nothing stolen 1.8K gold taken Damage report Left with 68% HP 0 gold 0 souls 4 gear, equipped 0 of 6 parties repelled · clear opens D3 0/6 Review | gold 1.03e+4 · souls 32 · rank 1 · raids 8 (won 5) · crew 6 · dungeons 2 · outcome waiting | `080-raid-over-lost-after-4-0-game-min-statem.jpg` |
| 81 | 11.4 | 11.4 |  | Dialog “FLOORING DISPUTE”: MAILROOM COURIER This one is marked urgent. They all are. FLOORING DISPUTE The floor is slick. Take the maintenance rebate or send the visitors over it. Bank th — buttons: Bank the rebate +3500 gold (14% of the 25000 gold pot) Good for you AUTOPILOT’S PICK · Hurt the heroes Heroes −93 HP each (never lethal) Good for you ~10% of their HP | gold 1.03e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · raid d2 #1 memo t1 | `081-dialog-flooring-dispute-mailroom-courier.jpg` |
| 82 | 11.4 | 11.4 |  | Tapped “Bank the rebate +3500 gold (14% of the 25000 gold pot) Good for you AUTOPILOT’S PICK” | gold 1.38e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t1 |  |
| 83 | 11.6 | 11.6 |  | Dialog “CANTEEN INVENTORY”: MAILROOM COURIER Routing slip says “you”. Good luck. CANTEEN INVENTORY The canteen needs replacement rations. Pay for them or let the heroes recover over a snac — buttons: Pay for rations −3250 gold (13% of the pot) Helps them AUTOPILOT’S PICK · Heal the heroes Heroes heal 112 HP in total Helps them | gold 1.52e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · raid d2 #1 memo t5 | `083-dialog-canteen-inventory-mailroom-courie.jpg` |
| 84 | 11.6 | 11.6 |  | Tapped “Pay for rations −3250 gold (13% of the pot) Helps them AUTOPILOT’S PICK” | gold 1.19e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t5 |  |
| 85 | 11.9 | 11.9 |  | Dialog “WARRANTY CLAIM”: PARCEL COURIER One memo, slightly dented by a mid-boss. WARRANTY CLAIM The warranty office found your file. Pick a trap upgrade or settle the claim in gold. Upg — buttons: Upgrade a trap +1 level on 1 trap (for good) Good for you AUTOPILOT’S PICK · Take the settlement +5950 gold (28% of the 21250 gold pot) Good for you | gold 1.32e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · raid d2 #1 memo t11 | `085-dialog-warranty-claim-parcel-courier-one.jpg` |
| 86 | 11.9 | 11.9 |  | Tapped “Upgrade a trap +1 level on 1 trap (for good) Good for you AUTOPILOT’S PICK” | gold 1.32e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t11 |  |
| 87 | 12.1 | 12.1 |  | Heartbeat 12 min: Raid 1 · D2Raid 1 · Dungeon 2 | gold 1.46e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t14 | `087-heartbeat-12-min-raid-1-d2raid-1-dungeon.jpg` |
| 88 | 13.6 | 13.6 | confused | Loss 3 in a row at D2: the statement says — Why: the Heart crew was outmatched / Get stronger · 3 / Do it: Train Grit Lv 2 → 10 454 gold · before raid 1 / Do it: Train Grit Lv 2 → 10 / 3 level-ups · Esmond, Jocelyn, Marvin | gold 1.36e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · outcome waiting | `088-loss-3-in-a-row-at-d2-the-statement-says.jpg` |
| 89 | 13.6 | 13.6 |  | Took the statement's fix: Do it: Train Grit Lv 2 → 10 454 gold · before raid 1 — Dungeons | gold 1.31e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · outcome waiting | `089-took-the-statement-s-fix-do-it-train-gri.jpg` |
| 90 | 13.6 | 13.6 |  | Menu “What should I do next?”: WHAT SHOULD I DO NEXT? Your last 3 raids were lost. Fix this first. Train Might Lv 1 → 10 The next raid reads Risky. +4.8% crew power here.  — step risky:train | gold 1.31e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · outcome waiting | `090-menu-what-should-i-do-next-what-should-i.jpg` |
| 91 | 13.6 | 13.6 |  | After the Menu's Go: Dungeons | gold 1.26e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · outcome waiting | `091-after-the-menu-s-go-dungeons.jpg` |
| 92 | 13.6 | 13.6 |  | Raid over (lost) after 6.3 game min; statement shows — 1 12.6K 32 Quarterly Statement ACCOUNT Crypt Annex RE The Bardic Collective RAID 1 · PARTY ESCAPED The heroes got away with it. Repelled Escaped at 64% HP Nothing stolen 2.4K gold taken Damage report Left with 64% HP 0 gold 0 souls 4 gear, equipped 0 of 6 parties repelled · clear opens D3 0/6 Review | gold 1.26e+4 · souls 32 · rank 1 · raids 9 (won 5) · crew 6 · dungeons 2 · outcome waiting | `092-raid-over-lost-after-6-3-game-min-statem.jpg` |
| 93 | 13.9 | 13.9 |  | Dialog “SOUL OVERAGE”: MAILROOM COURIER Careful, this envelope bites. SOUL OVERAGE The clerk found spare souls and a claim for a trap upgrade. Only one slip can go upstairs. Bank the  — buttons: Bank the souls +8 souls Good for you AUTOPILOT’S PICK · Upgrade a trap +1 level on 1 trap (for good) Good for you | gold 1.40e+4 · souls 32 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · raid d2 #1 memo t7 | `093-dialog-soul-overage-mailroom-courier-car.jpg` |
| 94 | 13.9 | 13.9 |  | Tapped “Upgrade a trap +1 level on 1 trap (for good) Good for you” | gold 1.40e+4 · souls 32 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t7 |  |
| 95 | 15.1 | 15.1 |  | Heartbeat 15 min: Raid 1 · D2Raid 1 · Dungeon 2 | gold 1.67e+4 · souls 32 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · raid d2 #1 roll t19 | `095-heartbeat-15-min-raid-1-d2raid-1-dungeon.jpg` |
| 96 | 16.3 | 16.3 | confused | Loss 4 in a row at D2: the statement says — Why: the Heart crew was outmatched / Get stronger · 3 / Do it: Train Hustle Lv 0 → 10 490 gold · before raid 1 / Do it: Train Hustle Lv 0 → 10 / 3 level-ups · Hubert, Marvin, Rivet | gold 1.75e+4 · souls 34 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · outcome waiting | `096-loss-4-in-a-row-at-d2-the-statement-says.jpg` |
| 97 | 16.3 | 16.3 |  | Took the statement's fix: Do it: Train Hustle Lv 0 → 10 490 gold · before raid 1 — Dungeons | gold 1.70e+4 · souls 34 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · outcome waiting | `097-took-the-statement-s-fix-do-it-train-hus.jpg` |
| 98 | 16.3 | 16.3 |  | Menu “What should I do next?”: WHAT SHOULD I DO NEXT? Your last 4 raids were lost. Fix this first. Train Sorcery Lv 0 → 10 The next raid reads Risky. +2.7% crew power here — step risky:train | gold 1.70e+4 · souls 34 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · outcome waiting | `098-menu-what-should-i-do-next-what-should-i.jpg` |
| 99 | 16.3 | 16.3 |  | After the Menu's Go: Dungeons | gold 1.66e+4 · souls 34 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · outcome waiting | `099-after-the-menu-s-go-dungeons.jpg` |
| 100 | 16.3 | 16.3 |  | Raid over (lost) after 9.0 game min; statement shows — 1 16.6K 34 Quarterly Statement ACCOUNT Crypt Annex RE The Bardic Collective RAID 1 · PARTY ESCAPED The heroes got away with it. Repelled Escaped at 51% HP Nothing stolen 3.1K gold taken Damage report Left with 51% HP +2.6K gold +2 souls 4 gear, equipped 0 of 6 parties repelled · clear opens D3 0/6 R | gold 1.66e+4 · souls 34 · rank 1 · raids 10 (won 5) · crew 6 · dungeons 2 · outcome waiting | `100-raid-over-lost-after-9-0-game-min-statem.jpg` |
| 101 | 18.1 | 18.1 |  | Heartbeat 18 min: Raid 1 · D2Raid 1 · Dungeon 2 | gold 2.19e+4 · souls 34 · rank 1 · raids 11 (won 5) · crew 6 · dungeons 2 · raid d2 #1 battle t23 | `101-heartbeat-18-min-raid-1-d2raid-1-dungeon.jpg` |
| 102 | 19.2 | 19.2 | note | WIN at D2 after 4 losses in a row | gold 5.55e+4 · souls 42 · rank 1 · raids 11 (won 6) · crew 6 · dungeons 2 · outcome waiting | `102-win-at-d2-after-4-losses-in-a-row.jpg` |
| 103 | 19.2 | 19.2 |  | Raid over (won) after 11.9 game min; statement shows — 1 55.5K 42 Quarterly Statement ACCOUNT Crypt Annex RE The Bardic Collective RAID 1 · REPELLED Raid repelled. Repelled Left empty-handed Nothing stolen 6.9K gold in the sack Under par Turn 23 · par 23 +33.5K gold +8 souls 4 gear, equipped 1 of 6 parties repelled · clear opens D3 1/6 Reviews start at  | gold 5.55e+4 · souls 42 · rank 1 · raids 11 (won 6) · crew 6 · dungeons 2 · outcome waiting | `103-raid-over-won-after-11-9-game-min-statem.jpg` |
| 104 | 19.2 | 19.2 |  | End: not stuck within the time limit — gold 5.55e+4 · souls 42 · rank 1 · raids 12 (won 6) · crew 6 · dungeons 2 · raid d2 #2 roll t0 | gold 5.55e+4 · souls 42 · rank 1 · raids 12 (won 6) · crew 6 · dungeons 2 · raid d2 #2 roll t0 | `104-end-not-stuck-within-the-time-limit.jpg` |
| 105 | 19.2 | 19.2 | dead-end | VERDICT: FAIL — D2 cleared after 4 losses; advice did point at training | gold 5.55e+4 · souls 42 · rank 1 · raids 12 (won 6) · crew 6 · dungeons 2 · raid d2 #2 roll t0 | `105-verdict-fail-d2-cleared-after-4-losses-a.jpg` |

# 95 — Intro script: Pip Ledgerworth walks you through Dungeon 1

**Author: Claude** (Tommy, 2026-12-27: "Claude writes it", in answer to who writes the intro script). Tommy keeps final canon approval. This replaces the functional prototype copy in `src/v04/engine/intro/beats.ts`. Ids are the existing beat and mark ids, so progress and saves are unaffected.

## The narrator

**Pip Ledgerworth, Floor Manager of the Basement** (existing canon: `content05.ts`, "I'll keep the lights on. Mostly."). Earnest, underfunded, quietly panicking, loyal to you. Pip talks to the player as "you", the new middle manager. The joke is the office voice applied to a dungeon under attack. Every line still says plainly what to do.

## Presentation rules

- **Speaker pop-up** (S2's dialogue card: portrait, "Pip Ledgerworth · Floor Manager", line, one button), centred and queued, for: arrival, open the doors, after the first battle, raid won, the hire, the clear and the supervisor hand-off.
- **Pointer marks** (the ring plus a one-line bubble, Pip's portrait chip) for: every in-raid tip that points at a control.
- **Never over a battle.** Battle tips show on the battle panel as a pointer, not a pop-up.
- At most one pop-up per step; at most two sentences per line; `{name}` is filled in by the caller.
- "Skip the tour" still works at every point. The Act 1 card ("Defensive Operations") stays first; the Chairman memo (b9c) keeps its own voice.

## Script

| Id | Kind | Line | Button / target |
|---|---|---|---|
| `b0.pip` *(new)* | pop-up, after the Act 1 card | Pip Ledgerworth, Floor Manager. Uh oh: adventurers found the Basement, with one map, three torches and no appointment. | **Defend the Basement** |
| `raid.open-doors` | pop-up, centred | They're at the front door. Our three monsters are at their desks. Open up and let the dungeon do its job. | **Open the doors** |
| `b1.roll` | pointer → roll | Heroes move by dice. Tap Roll and watch where they land. | roll |
| `b1a.trap` | pointer → trap tile | That was a trap. It bills every hero who walks past. | any tap |
| `b1b.crew` | pointer → battle (on the panel) | Room fight. Your crew handles it; you handle the paperwork. | any tap |
| `b1b.speed` | pointer → battle speed | Fights too slow? Tap Speed. The board keeps its own pace. | speed |
| `b1b.after` *(new)* | pop-up, after the first battle | One room held. They won't leave on their own: roll again. | **Roll again** (closes; rings Roll) |
| `b1c.alarm` | pointer → Heart | They tripped the alarm. Now they're heading for the Heart, which is where it gets expensive. | any tap |
| `b2.results` | ceremony | Party repelled. Their gold is now our gold, and Finance is weeping with joy. | **Collect** |
| `b2.go` *(new)* | pointer → GO | Spend it before Finance finds it. Tap GO. | go-bar |
| `b4.tavern` | pointer → Town Mixer | More parties are coming and we're understaffed. The Monster Mixer is where monsters apply. | town-mixer |
| `b4.hire` *(new)* | pop-up, on the Mixer | Pick a candidate. References are optional; teeth are not. | **Got it** (rings a candidate) |
| `b4.post` | pointer → empty room | Tap the empty room to post {name}. First day on the job: be gentle. | empty-room |
| `b5.career` | pointer → Career | Might makes every monster hit harder. HR calls it "professional development". | hq-career |
| `b5.might` | pointer → Might | Upgrade Might. The first level is free, which Finance has asked me never to say again. | hq-might |
| `b3.next` *(new)* | pointer → doors / roll | Here comes the next party. Same drill: open up, roll, hold the rooms. | doors |
| `b6.auto` | pointer → Auto (**board only, never in a battle**) | Auto rolls for you. Tap it and take a coffee break. | auto |
| `b6.card` | pointer → cards | Pick one card. It lasts this raid, like most of our policies. | card-offer |
| `b7.fork` | pointer → fork | A fork in the corridor. You choose their path; choose the painful one. | fork |
| `b8.boss` | pointer → boss post | Your strongest monster belongs in the boss room. Seniority has its perks. | boss-post |
| `b9.clear` | ceremony | The Basement is clear. Every party bounced, and the Board noticed. | **Continue** |
| `b9.supervisor` | pop-up → Collect | I'll run the Basement while you're out. Collect what I earn when you're back. | **Collect** |
| `b10.softwall` | pointer | That's as far as the Basement takes us. Bigger dungeons need a bigger budget. | as now |
| `b11.heroes` | pointer → Tavern | The Tavern hires heroes, the other half of the business. Yes, we profit from both sides. | town-heroes |
| `b11.forge` | pointer → GO (`buildingLevels` P) | The Forge is open. Tap GO to expand the Blacksmith. | go-bar |

New ids are additions; existing ids keep their meaning. E6 owns wiring; S5 owns the speaker pop-up component (`system/speakerQueue` `showSpeaker`, which E6 extended with an optional `button` label and an `onDone` callback).

## Additions (the lead, 2026-12-27/28; wired in E6 e6-041)

| Id | Kind | Line | Button / target |
|---|---|---|---|
| `b1.levers` | pop-up, after the first roll's move, before the first battle | Here's the job: you don't control the heroes' dice. You build the dungeon they roll through: crew in the rooms, traps on the path, and later the route itself. | **Got it** |
| `b3.between` | pop-up, at raid 1's statement (before b2.go) | Between raids is where you win: hire, post, upgrade. During raids, you watch it pay off, or find out why it didn't. | **Let's staff up** |
| `b6.banner` | pointer → S5's quiet-win banner (the first later win) | From now on, wins don't wait for you. Tap the banner if you want the receipt. | any tap |
| `b4.recruit` | pointer → the Mixer's Hire button (after `b4.hire`) | This one. The first hire is free. | mixer-recruit |
| `b4.fill` / `b4.save` | pointers → the room's staff picker | Fill with best available puts {name} on shift. / Save assignments to make it official. | room-fill / room-save |
| `b4.go` / `b4.gopost` / `b5.go` | pointers → GO (its walkthrough task) | Spend it before Finance finds it. Tap GO. / {name} needs a desk. Tap GO. / Head Office has a free Might course. Tap GO. | go-hire / go-post / go-might |
| `b3.go` · `b6.go` · `b7.go` · `b8.go` | pointer → GO (Defend), after each raid | Another party is booked in. Tap GO to defend. | go-defend |
| `b11.go` | pointer → GO (Dungeon 2), after the post-clear sequence | Dungeon 2 is open for business. Tap GO. | go-defend |

### The post-clear sequence (one calm script; nothing else talks, nothing forces a raid)

| Step | Id | Kind | Line | Button / target |
|---|---|---|---|---|
| 1 | `b9.clear` | ceremony | (as above) | **Continue** |
| 2 | `b9.pipsup` | pop-up | The Basement's in good hands. Mine. I'll keep it staffed; take your stars to the new site. | **Make Pip supervisor** (free; Pip keeps the Basement fully staffed) |
| 3 | `b11.stars` | pointer → **Bring your stars** (S3's action) | Bring your stars: your best monsters open Dungeon 2, and the Basement refills for free. | bring-stars |
| 3 | `b11.gostaff` | pointer → GO ("Staff Dungeon 2", H1) | The Mixer has applicants for Dungeon 2. Tap GO. | go-staff |
| 4 | `b11.crew` | pop-up | Basic staff are on the house now. The Board finally read my memo. | **Let's hire** |
| 4 | `b11.refill` | pointer → **Refill desks** on Dungeon 2 (S3's action) | Refill desks fills Dungeon 2's empty posts with free staff. | refill-d2 |
| 4 | `b11.recruit` | pointer → the Mixer's Hire | Hire for Dungeon 2, then post them on its board. | mixer-recruit |
| 5 | `b9.supervisor` | pointer → Collect | I'll run the Basement while you're out. Collect what I earn when you're back. | supervisor |
| 6 | `b11.go` | GO offers Dungeon 2's raid | (GO's own line) | — |

With `flatHires` off (live today; H1 h1-051) there is no Bring your stars, Refill desks or free-commons pop-up: after Pip, GO's "Staff Dungeon 2" and the Mixer's Hire carry the step (`b11.gostaff`, `b11.recruit`). The five-free-hire grant (`b11.grant`) is dropped (lead, 2026-12-28): commons are free under S3's `freeHires`/`flatHires`. The step is read from the save (`postClearStep`): no permanent D1 supervisor → `supervisor`; nothing posted in D2 → `stars`; until a Refill or a hire for D2 → `crew`. The selectors are `[data-bring-stars]` and `[data-refill-desks="2"]`; until S3's buttons land, those pointers wait and GO's "Staff Dungeon 2" carries the step.
| 6 | `b11.go` | pointer → GO | Dungeon 2 is open for business. Tap GO. | go-defend (only on the player's tap) |

While steps 2–4 run, K1's `setGuideQuiet('e6:post-clear')` holds memos, explainers, tours and the away sheet; the Forge and Tavern lines wait. Each step reads the save (Pip still Interim → step 2; Dungeon 2 nobody posted → step 4), so leaving to Town and coming back resumes at the same step.

`b0.pip` is two sentences, the lead's trim (2026-12-28).


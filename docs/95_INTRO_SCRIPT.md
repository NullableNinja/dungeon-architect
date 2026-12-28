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
| `b0.pip` *(new)* | pop-up, after the Act 1 card | Pip Ledgerworth, Floor Manager. Uh oh: a party of adventurers just found the Basement. One map, three torches, no appointment. | **Defend the Basement** |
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

New ids are additions; existing ids keep their meaning. E6 owns wiring, S2 owns the speaker pop-up component.

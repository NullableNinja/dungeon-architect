# Audit: fresh-player first impressions (Dana), v0.9.1

**Persona.** Dana is a mobile gamer and part-time critic in her thirties. She plays Monopoly GO, Capybara Go, Balatro, Pocket City and Stardew on her commute and writes honest first-impression reviews. She had never seen Dungeon Architect. She played first and read nothing. She skimmed the earlier audits only after writing the diary, so that she would not repeat them.

**Build.** `claude/focused-ptolemy-0g8hln` at `5a0151d` (package version 0.9.1). It was served with `npm run build && npx vite preview --port 4224`. Playwright Chromium (`/opt/pw-browsers/chromium`) ran at 390×844 with isMobile, hasTouch and DPR 2. A small HTTP driver sent each tap, so every action was a deliberate "player" decision. Forks, cards and memos were chosen by hand at first, then by a simple preference script (herd towards traps and staffed rooms, away from campfires). Autopilot and speed were used when a real player would reach for them. The run produced 104 screenshots in the session scratchpad (`/tmp/claude-0/s/497567161513/scratchpad/dana/`), and each one cited here was looked at.

**Caveat (AGENTS.md).** This is a persona read made through automation. It is evidence for Tommy's judgement, not a declaration of fun. Fun ratings are Dana's subjective scores.

**Scope.**
- A fresh company from zero, about 63 minutes of real play: Dungeon 1 cleared, then stuck at Dungeon 2 raid 3–4.
- The golden saves 3h, 8h, 20h and state-buyout (localStorage key `dungeon-architect:v04:company`).
- Afterwards, a skim of the Rex, Vera, Marcus and Priya audits. Overlaps are cross-referenced below, not re-argued.

---

## 1. Play diary (timestamps are minutes from first load)

**0:00 · First load.** No title card, no "you are the dungeon" premise, no orientation. The game opens on a dense HQ: rank, four currencies, "Dungeon 1 · Raid 1 of 5", Next Party, Supervisor, NOW and LONG chips, Staffing Plan, a dashed "Trap building · Opens after Dungeon 1" row, and a floor plan half hidden under a yellow tooltip and a huge pulsing **OPEN FOR RAIDS** button (`00-first.png`). The papercraft art is gorgeous, but I don't know what the game *is* yet. I can only see that it has a lot of panels. I'd give it a 5. I tapped the red-dotted chip, "NOW · Hire a monster · Free".

**0:01 · Tavern.** This was my first smile: *"Our benefits include a chair. Sometimes."* and *"Mind the floorboards. They are still technically employees."* Todd the Skeleton Clerk ("I can start immediately. Or next century.") and Glenn the Goblin Grunt ("Is the helmet deductible?") made me want to hire everyone. All three cards say **Hire · Free**. I hired one, and the other two silently turned into **Hire · 50** (later I saw the second hire also free, then 50/54). The label lied to me. The hire itself is just a button greying out to "Hired ✓". No welcome moment.

**0:03 · Incident Report.** OPEN FOR RAIDS opens a case file (`04-raid-start.png`): "CASE DA-1-1 · FILED BY Front Desk · THREAT Unusual". It also has a big sticker of Garran Bonkfirst, Lv 1 Barbarian, *"I am a committee of one. I voted unanimously to kick your door in."*, and the purpose of visit: *recover a lunchbox he insists the dungeon swallowed*. **This is the hook.** If the game had opened here, I'd have got it in five seconds: heroes are walk-in customers and I'm the office they're raiding. 7/10.

**0:04 · The board.** A coach tip ("1/4 Tap Roll. The die moves the visiting party; your crew fights automatically.") sits on top of the autopilot buttons. The yellow narration strip under the board overflows: "Surprise Floor Spikes (lv 1)! Deal damage from below. Not covered by standard footwear." The second line, the actual joke, is cut off behind the Autopilot row (`06-roll1.png`). This happened on almost every turn of the session.

**0:05 · First fork, first card shrine.** "The corridor forks. Which way do you herd them?" Herding the party is a lovely verb and I immediately felt clever. The Card Shrine is a clean Capybara-style three-card pick (`09-shrine2.png`): Award-Winning Care, Fast Lane, and Constructive Feedback ("The feedback lands particularly hard."). I picked Constructive Feedback. 7.

**0:07 · Build site.** "The contractors offer one free job". It's three options, each a paragraph, and mid-transition the sheet renders translucent over the board, so two layers of text are on screen at once (`10-r1.png`). I picked a new spike trap. Too much reading for a free gift. 6.

**0:08 · Vault and first fight.** "Quick, before the chest remembers it belongs to somebody!" made me laugh. My first room battle has a big lovely stage and an empty lower 40% of the screen (`13.png`), and Rustwick lost. "1 monster knocked out", "Ambush! 1 monster jump the pa…" (the grammar is off). Toasts stack over the top-right of the board.

**0:10 · Boss alarm → Dungeon Heart.** The Dungeon Heart arena art is the best screen in the game (`18-boss2.png`): a glowing papercraft heart in a boiler room. At 1× the fight runs about 30 s with nothing for me to do. Then the statement arrives: **"Quarterly Statement · APPROVED · Raid repelled."** The hero's parting line: *"The committee regrets to announce a very short recess."* That's the best joke so far, and the rubber-stamp framing is perfect. 8.

**0:12 · First shopping trip.** I had 317 gold, a red dot on Hire, two "new departments opened" memos and a "Three of a Kind · NEW POLICY" sheet. I tried Auto-merge (150 gold). It took three goblins worth 93 + 89 + 94 power and gave me **one** 108-power uncommon. I lost two desk-fillers and was told "Nothing to merge" (`22-merge2.png`). There was no flash, no reveal, and a toast clipped off the right edge. It felt like I'd paid to downsize. Staffing Plan opens a paragraph about frontier dungeons and Temp Agency salaries. 4. This was the first "what am I doing?" moment.

**0:15 · Raid 2, the Unpaid Investigators.** Three clerics "request dialogue, tea and a receipt. Preferably all three." That's great party writing. I turned on Auto-roll and 2×. The narration is genuinely fun to skim: *"I rescued the marshmallows. The mission has changed."* / *"We are learning something. It is mostly the layout of the basement."* The card shrine came up five or six times in one raid, and most cards are "+20% something". By the fourth I wasn't reading them. The boss fight against three healers dragged for about 50 s at 2×. 5.

**0:19 · "Raid repelled. The dungeon has rejected our application for mercy."** A laugh again. Then I tapped the NOW chip "Train Might → Lv 1 · 0 g" and discovered that **company training had been free since minute one**. Five free levels, and Max +9 for 490. Nothing on the Company tab told me so. I felt silly rather than smart.

**0:21 · Full autopilot at 4×.** Auto-continue plays raids by itself in about 60–75 s each. It's satisfying to watch the gold tick up, but I'm a spectator. The trap line "Deal damage from below. Not covered by standard footwear." repeats verbatim every time a spike fires (around 10 times a raid).

**0:24 · Champion raid, "The Platinum Inspectors".** Autopilot rolled straight into it. There was no build-up, no "CHAMPION INCOMING", nothing. The win statement says *"I shall file a report. It will be extremely detailed."* with 8 gear icons and +40 gems. **Dungeon cleared** is a single orange sentence below the fold, under the gear grid (`35-cleared.png`). I had cleared my first dungeon and nearly missed it. 5 for the moment it should have been a 9. (PRIYA-01 covers this; it's even worse from a cold start.)

**0:27 · Supervisor, chest.** Mosswick Dampwell, Interim Supervisor: *"I'm only covering until you make this official."* I made it permanent for free. The **Rare Chest** reveal was the first proper slot-machine moment: three face-down cards flipped to Common Executive Cufflinks, Rare Steel-Toed Slippers and Epic Cloak of Executive Escape (`43-chest2.png`). The names render cream-on-cream and are almost unreadable, though. 8 anyway.

**0:30 · Forge.** About 30 separate "Upgrade" buttons and no "upgrade all". I mashed 80 times. It turns out the Forge costs **gold** too (1.7K → 1.3K, and later down to 0), even though the Bones sheet calls bones "Gear money". 4.

**0:33–0:46 · Dungeon 2: the wall.** It's 24-tile raids at 4× on Auto-continue. Raid 1 was won. Raid 2 was lost, then won. Then came *"The heroes got away with it."* · **WRITTEN OFF** · *"Thanks for the loot! Five stars, would raid again."* · Theft −354 gold · FACILITIES SECURITY *"Your badge appears to be a cracker."* (`st-45.png`). Those are funny the first time. The second and third losses repeated **the same quote and the same Security line**. Autopilot kept going after each loss until it paused itself after three. I'd spent everything on the Forge, so I had 0 gold. The Get Stronger card offered "Train Sorcery +0.6% · 53 gold". **This is where I'd have quit on a commute** (3/10). Not angry, just "oh, it's a grind now."

**0:46 · Daily Briefing.** It's a lovely clipboard with three jobs, a FILED stamp and +5 gems (`51-brief.png`, `52-claim.png`). Two were already complete. It's a nice "come back tomorrow" hook, but it arrived at the exact moment I was about to leave anyway. 6.

**0:50 · The best moment of the hour.** I switched autopilot down to Auto-roll and herded forks by hand: towards the Lightning Rod and Fire Jet, away from the campfire. I cashed out the Union Break memo ("Special delivery! It is surprisingly warm.") and picked Arcane Memo over a "+20%" card. **Repelled.** *"We demand a refund…"* plus an Exit Interview voucher: a beaten hero wants a job. I beat the wall by *playing*, which is the opposite of what the game had been teaching me. 8. I wanted one more.

**0:56 · The Rival Interns (Lv 8).** *"Our manager asked us to see how successful companies operate."* Hero lines: "I was promised professional development." / "We can expense the loot, right?" They're good. I herded by hand and still lost: *"We have benchmarks, samples and a conflict of interest."* Same Security line again. 4. I stopped at 1:03.

### Golden saves (mid and late game)

**3h (Rank 2, Vault Division).** The return sheet *"While you were away · PENDING"* is very Monopoly GO: +64.1K gold, +216 souls, Collect all (`g3-home.png`). It shows "AWAY 499446 h 35 min" (REX-15). Two NEW POLICY sheets and an "Orientation available: two-minute guided raid" banner stack on top of each other (`g3-home2.png`). **The orientation exists, but a fresh company never offered it to me.** I maxed training, and **Promote to Manager** has confetti, the Executive Assistant ("I booked a room with fewer teeth.") and the PR Executive ("We prefer the term strategic haunting.") (`g3-promo.png`). That's a great beat: 8. The Strategy Board is a long vertical list of text cards, not a board (`g3-board.png`). With 11 idle monsters and 22 open desks, I had to go find "Fill every empty desk (11)". Then autopilot won three raids in a row in about 2 min. There was nothing to do but watch. 5.

**8h (Dungeon 3).** It opens mid-raid on autopilot. It's the same board look, the same trap lines and the same courier quip. Red Tape is mentioned but I had 0. Nothing felt new. 4.

**20h (Rank 7 Vice President, Dungeon 13 "Basement III").** Collect all pays +4.2M gold. There are **276 open desks**. The champion "Dame Terribly Professional's Elite" has the best line in the late game: *"I have inspected your dungeon and found several opportunities for improvement. The first is you."* The threat read said RISKY for all three boss rooms ("party ~100% HP after"), but the raid ended on turn 3 with +1.9M gold. The champion was a speed bump, and the threat read was wrong. The dungeon name is a reused theme with a numeral. 4.

**state-buyout.** Back to Rank 1 Dungeon Intern, with Purgatory Postal Service and Hell's Kitchen tabs (great names), 27 idle monsters and 8 open desks. **Case Files** finally appeared: an album of 231 adventurer cards with a "CASE CLOSED" stamp and a free Legendary Chest (`gb-cases.png`). It is the most "collect them all" thing in the game, and I only met it after a prestige I'd never have reached. 8 for the album, 4 for the restart.

---

## 2. Fun curve

| Time | Moment | Fun (1–10) | Why |
|---|---|---:|---|
| 0:00–0:01 | Cold open on the HQ dashboard | 5 | Beautiful but unexplained, with no premise |
| 0:01–0:03 | Tavern hires | 6 | Funny hires; the "Free" label lies |
| 0:03–0:04 | Incident Report, Garran | **7** ▲ | The real hook: heroes as walk-in customers |
| 0:04–0:07 | First rolls, fork, card shrine | 7 | Herding and the card picks click at once |
| 0:07–0:08 | Build site | 6 | Free gift, but a wall of text |
| 0:08–0:10 | First room fight (lost), toasts | 5 | Pretty, passive, cluttered |
| 0:10–0:12 | Dungeon Heart fight + APPROVED statement | **8** ▲ | Best art, best joke, a satisfying stamp |
| 0:12–0:15 | Merge, staffing plan, popups | **4** ▼ | Paid to downsize; reading, not playing |
| 0:15–0:19 | Raid 2 on Auto-roll; healer boss slog | 5 | Great quips; card fatigue; long boss |
| 0:19–0:21 | Win + discovered free training | 6 | Laugh, then "why didn't you tell me?" |
| 0:21–0:24 | Auto-continue at 4× | 6 | Pleasant numbers-go-up, spectator mode |
| 0:24–0:27 | Champion + "Dungeon cleared" sentence | 5 ▼ | Biggest milestone, smallest celebration |
| 0:27–0:30 | Supervisor + Rare Chest reveal | **8** ▲ | First slot-machine flip |
| 0:30–0:33 | Forge button-mashing | 4 | 30 buttons, surprise gold cost |
| 0:33–0:40 | D2 raids on autopilot, first losses | 4 | Losing without noticing |
| 0:40–0:46 | Three losses, theft, 0 gold | **3** ▼▼ | The quit point; repeated loss lines |
| 0:46–0:50 | Get Stronger, Daily Briefing, FILED stamp | 6 | A reason to come back |
| 0:50–0:56 | Manual herding beats the wall | **8** ▲▲ | Skill expression! I wanted one more |
| 0:56–1:03 | Lv 8 rivals win anyway | 4 | Back on the wall |
| 3h sample | Away haul, promotion confetti, Strategy list, auto wins | 7 → 5 | Strong return, then spectating |
| 8h sample | Same board, nothing new | 4 | Novelty plateau |
| 20h sample | Millions, 276 desks, 3-turn champion | 4 | Spreadsheet late game |
| Buyout sample | Case Files album; restart at Intern | 8 / 4 | Best collection, worst placement |

**Peaks:** the Incident Report, the Dungeon Heart statement, the chest flip, beating the wall by hand, and the Case Files album. **Valleys:** the merge, the Forge, and the D2 loss streak. The structural valley is autopilot: the game rewards me for not playing and then hits a wall that only playing can break.

---

## 3. Humour and tone

The writing is the strongest asset. The office-satire voice is consistent, gentle and very quotable, and the papercraft "infernal scrapbook" look holds together everywhere I looked: stickers, rubber stamps, sticky notes and clipboards. That cohesion is rare for a prototype.

**Lines that landed (keep and feature):**
- *"I am a committee of one. I voted unanimously to kick your door in."* (Garran)
- *"Our benefits include a chair. Sometimes."* (HR Recruiter)
- *"Mind the floorboards. They are still technically employees."*
- *"The committee regrets to announce a very short recess."*
- *"The dungeon has rejected our application for mercy."*
- *"Thanks for the loot! Five stars, would raid again."* (first time)
- *"I rescued the marshmallows. The mission has changed."*
- *"We heard the acoustics were to die for. We brought the entire band."* (Bardic Collective)
- *"I have inspected your dungeon and found several opportunities for improvement. The first is you."*
- *"I booked a room with fewer teeth."* / *"We prefer the term strategic haunting."*
- Party names: "A knight, a rogue and their life coach", "A knight and a rogue arguing over parking", "The Unpaid Investigators", "The Rival Interns".

**Lines that fall flat or wear out:**
- **Verbatim repeats on every trigger:** "Deal damage from below. Not covered by standard footwear." (every spike hit, around 10 a raid); "Shocks the party. Electrifying workplace culture."; "Special delivery! It is surprisingly warm." (every memo); FACILITIES SECURITY "Your badge appears to be a cracker." (every loss, four times in 20 min); "We demand a refund…" (the default win quote at 3h, cut off with an ellipsis).
- **Generic mid-game hero lines:** "I have done this for years.", "No, I will not reconsider.", and "We can skip the briefing." (said by **two** heroes in the same party). The handcrafted early parties set a bar the procedural ones don't meet.
- **Mismatched flavour:** "Purpose of visit: A rogue who claims to be an auditor…", attached to a party led by a Paladin. "Ambush! 1 monster jump the party" (grammar).
- **Density:** the jokes aren't too frequent, but the *reading load around them* is. Build-site paragraphs, the staffing plan, NEW POLICY sheets and resource sheets bury the punchlines. The narration strip, where the best jokes live, is clipped at two lines (see DANA-04).

---

## 4. Delight and missed delight

**Delight (made me smile):**
1. The Incident Report case file, with its sticker portrait, threat level and purpose of visit.
2. The Quarterly Statement rubber stamps, APPROVED and WRITTEN OFF.
3. The Dungeon Heart arena art.
4. The Rare Chest three-card flip.
5. The promotion confetti and the two-advisor quips.
6. The Daily Briefing clipboard and its FILED stamp.
7. Herding a party into a trap by hand and winning.
8. "While you were away · PENDING", and Collect all.
9. Case Files, CASE CLOSED.

**Missed delight (expected a payoff, got none):**
1. **First dungeon clear:** one sentence below the fold (PRIYA-01).
2. **Champion raid:** no intro card, and autopilot rolls into it like any other raid.
3. **Merge:** three monsters in, a smaller number out, with no fusion animation or "promoted!" polaroid.
4. **Hiring:** the button just greys out (PRIYA-12).
5. **The hero who joins via Exit Interview:** text only, though "a beaten hero wants a job" is the funniest premise in the game.
6. **The win I earned by herding:** the statement doesn't credit my choices ("the Lightning Rod got them 3 times because you sent them left").
7. **Free training:** sat unclaimed for 20 minutes with no badge.
8. **Battle lower third:** empty (PRIYA-11).
9. **Case Files:** hidden until after a buyout (PRIYA-04, MARCUS-06).

---

## 5. Friction

1. **No premise in the first 10 seconds.** The first screen is a management dashboard; the funny premise appears two taps later.
2. **Labels that lie:** "Hire · Free" on all three cards when only the first one or two are free.
3. **Discoverability:** free training on Company with no badge; Case Files absent; the Strategy Board is a list.
4. **Popup stacking:** NEW POLICY sheets over department memos over the return haul, over a coach tip, over an orientation banner (REX-11 covers the haul case).
5. **Text walls:** build site, staffing plan, Temp Agency, Auto-merge and the Strategy Board all explain themselves in paragraphs.
6. **Button farms:** about 30 single Forge upgrades, five Max buttons, and three Hire buttons per refresh with 16 open desks.
7. **Currency confusion:** the Forge charges gold as well as bones. Bones pile up (2.4K at 45 min, 9.7K at 3h) while gold is the bottleneck.
8. **Waiting:** a 1× boss fight is about 30 s, and a healer-party boss at 2× about 50 s, with no interaction.
9. **Unclear goal after the first clear:** D2 raid 3 ends in three losses with no explanation of *why* I lost. Get Stronger lists +0.6% options, not "you lost because they healed at the campfire twice".
10. **The tab title** still reads "Dungeon Architect — v0.5 Raid Board".

---

## 6. Verdict

**Would I keep playing?** For a second session, yes. The writing and art earned it, and the hand-herded win at 50 minutes was a genuine "one more" moment. For a week, not yet. The mid-game is a spectator sport, and the late game is a spreadsheet of numerals.

**Would I recommend it?** I'd tell a friend who likes Kairosoft or Stardew, "the jokes are great, the art is gorgeous, skip the menus." I wouldn't tell a Monopoly GO friend yet: the moments that should pop (the clear, the champion, the merge, the album) are paragraphs.

**Would I come back tomorrow?** Probably, because of the Daily Briefing and "While you were away". Those two systems already work.

**What would make me tell a friend:** a first minute that opens on the Incident Report and the premise; one big celebration per dungeon; and a game that rewards me for herding instead of for turning myself off.

**Review score as written:** ★★★½. "A gorgeous papercraft office satire hiding under a management dashboard. Funnier than it has any right to be; it needs to trust its own jokes and let you play."

---

## 7. The pitch

**App-store blurb**

> **Your dungeon is a workplace. The heroes are walk-ins.**
>
> Run the Infernal Board's least glamorous subsidiary. Hire goblins, slimes and skeleton clerks ("I can start immediately. Or next century."), post them at desks, and lay traps in the corridors. Then open the doors.
>
> Every party arrives with a case file and a grievance. There's a barbarian hunting his lunchbox, three clerics who want tea and a receipt, and an auditor who has found several opportunities for improvement, starting with you. Roll the die, **herd them down the corridor of your choice**, spring the spikes and file the paperwork.
>
> Win and the statement says APPROVED. Lose and the heroes leave a five-star review. Either way, someone in HR has a quip.
>
> - Board-game raids in bite-sized runs, with autopilot for the commute
> - Hand-painted papercraft monsters and heroes
> - Hire, merge, promote, and climb from Dungeon Intern to Vice President
> - Collect every adventurer you defeat in your Case Files

**Three-screenshot storyboard**

1. **"Meet today's complaint."** The Incident Report for The One-Man Committee: Garran's sticker, CASE DA-1-1, THREAT Unusual, "I am a committee of one. I voted unanimously to kick your door in." Caption: *Heroes raid. You file the paperwork.*
2. **"Herd them into the spikes."** The board at a fork, with the two corridor cards visible, one leading to a lit Fire Jet and the other to a campfire, and the die mid-tumble. Caption: *You don't fight them. You route them.*
3. **"APPROVED."** The Quarterly Statement with the stamp slammed on, gold and souls tallies, and the parting line "The dungeon has rejected our application for mercy." Caption: *Raid repelled. Five stars from the Infernal Board.*

(A fourth for a longer listing: the Rare Chest flip with Cloak of Executive Escape.)

---

## 8. Findings

Category: Fun / Tone / Delight / Friction / Clarity / Pitch. Overlaps with earlier audits are noted; they are not re-argued.

| ID | Category | Impact | Finding | Concrete suggestion |
|---|---|---|---|---|
| DANA-01 | Pitch / Clarity | **High** | A fresh company opens on the HQ dashboard with no premise. The 2-minute orientation is offered to old saves (3h, 20h) but never to a new player. | First launch: open straight into the Incident Report for The One-Man Committee, with one line on top ("You run a dungeon. Heroes are walk-in customers. Don't let them leave happy."), then the coach tips. Offer the orientation to every new company, or make it the first raid. |
| DANA-02 | Fun | **High** | Autopilot teaches me not to play, then the D2 wall (three losses at about 40 min) can only be broken by playing (my hand-herded win at 50 min). | When Auto-continue pauses on losses, offer "Try this one by hand" with a single coach tip about herding. Turn off Auto-continue for the first raid of each new dungeon, and for champions until the first clear. |
| DANA-03 | Delight | **High** | Hand-herded wins aren't credited. The statement never says what my forks did. | Add a "Your calls" row on the statement: "You herded them into the Lightning Rod 3× (−41% HP)" and "Skipped the campfire twice". Show it only when the player chose. It turns manual play into a brag. |
| DANA-04 | Tone | **High** | The narration strip clips at two lines behind the Autopilot row, so the punchline (the second sentence) is usually invisible. | Let the strip grow to 3 lines, or put the flavour line first and the mechanic in a smaller second line. Never compose two events into one strip. Related to PRIYA-23, but this is about the jokes, not legibility. |
| DANA-05 | Tone | **High** | Verbatim repeats: trap flavour on every hit; "Your badge appears to be a cracker" on every loss; the courier's "surprisingly warm" on every memo; "We demand a refund…" as the default win quote; two heroes in one party saying "We can skip the briefing." | Show a trap's flavour only on its first hit per raid (then "Spikes! −9%"). Give Security, the courier and the statement quotes pools of 6–10 lines with no-repeat-within-N. Dedupe hero lines within a party. |
| DANA-06 | Delight | **High** | The champion raid has no build-up, and autopilot rolls into it. At 20h the champion dies on turn 3 while the threat read says RISKY at every boss. | Add a champion intro card ("CHAMPION · Dame Terribly Professional · 'Several opportunities for improvement'") that autopilot pauses on once. Fix the late threat-read estimate, or mark it "estimate" (with MARCUS-01). |
| DANA-07 | Fun / Delight | Medium | Merge feels like downsizing: three monsters (≈276 power) become one at 108, desks empty out, 150 gold, no animation. | Add a fusion moment (three cards slide together, stamp "PROMOTED"). Show "+X power per desk" honestly before Confirm. Leave freed desks to Fill-every-desk, with a one-tap prompt. |
| DANA-08 | Clarity | Medium | "Hire · Free" appears on all three candidates when only the first (or first two) are free. | Show "Free" on one card only, and the real price on the others. After the free hire, pulse the next price once. |
| DANA-09 | Clarity | Medium | Company training was free for 20 minutes with no badge. The NOW chip said "Train Might → Lv 1 · 0 g" without saying where. | Badge the Company tab whenever a Free level or a Promotion is available. Make the NOW chip deep-link to the exact button and flash it. |
| DANA-10 | Friction | Medium | The Forge has about 30 single Upgrade buttons and a surprise gold cost. The Bones sheet says "Gear money". | Add "Upgrade worn gear (bones X · gold Y)" as one button, like Auto-equip. Correct the Bones sheet copy to say upgrades also cost gold, or drop the gold cost early. |
| DANA-11 | Fun | Medium | Card shrines come too often (5–6 a raid). Most are "+20% stat", and by the fourth pick I'd stopped reading. | Halve the shrine frequency but guarantee one "NEW SKILL" or rare per raid. Or use "pick 1 of 3, every third pick is a skill". Fewer, chunkier choices, Capybara style. |
| DANA-12 | Friction | Medium | Popups stack: NEW POLICY, department memos, the return haul, coach tips and the orientation banner, two or three deep. | Queue explainers and show at most one per screen visit, after any modal closes. Fold same-moment unlocks into one memo (extends REX-11). |
| DANA-13 | Clarity | Medium | Losses don't say *why*. Get Stronger offers +0.6% tweaks at the wall. | Add a one-line loss cause on WRITTEN OFF: "They healed at 2 campfires and your Mid-boss desk was empty." Link to the fix (herd away from campfires / staff the desk). Extends PRIYA-19 and -26. |
| DANA-14 | Delight | Medium | Chest-reveal item names render cream-on-cream (unreadable). The promotion "Unlocked:" chips are dark gold on dark grey. | Use rarity-coloured name text or a dark name plate on reveal cards. Raise the contrast on the promotion unlock chips. |
| DANA-15 | Delight | Medium | The Exit Interview hire ("a beaten hero wants a job") is the funniest premise and gets only text. | Show the hero's sticker in a "Welcome aboard" polaroid with their raid quote rewritten as an interview answer. Pair with PRIYA-12. |
| DANA-16 | Fun | Medium | Boss fights are long and passive: about 30 s at 1×, and a healer party about 50 s at 2×. The lower 40% of the screen is empty. | Default boss fights to 2× after the first one. Add a "speed up" pulse on long fights. Use the empty space for a live hero HP tally and the party's quips (PRIYA-11). |
| DANA-17 | Tone | Low | Mid-game procedural hero lines are generic, and "Purpose of visit" can mismatch the party ("a rogue who claims to be an auditor" for a Paladin-led party). | Tie purpose-of-visit templates to the lead class. Add a class-specific quip pool so procedural parties keep the early parties' voice. |
| DANA-18 | Friction | Low | Hiring shows three candidates per raid against 16 open desks at Dungeon 2. Temps are explained in prose. | Show the open-desk count on the Hire tab and offer "Hire 3 · Xg". Make the Temp Agency a visible one-tap row with its salary. |
| DANA-19 | Clarity | Low | Small copy errors: "Ambush! 1 monster jump the party", and the tab title says "v0.5 Raid Board". | Pluralise the ambush line. Update `<title>` to the current version. |
| DANA-20 | Fun | Low | The late game reads as a spreadsheet: "Basement III", 276 open desks, millions of gold, a 3-turn champion. | Defer to MARCUS-01/-03 and PRIYA-15. From the player's side, the minimum is a fresh theme name per cycle and a returning rival party. |

### Top 10 (ranked by player impact, Dana's view)

1. **DANA-01**: open on the premise and the Incident Report, and give new players the orientation.
2. **DANA-02**: break the autopilot habit at the wall and at new dungeons, and invite hand play.
3. **DANA-05**: kill the verbatim repeats; the jokes are the product.
4. **DANA-04**: stop clipping the punchline in the narration strip.
5. **DANA-03**: credit the player's herding on the statement.
6. **DANA-06**: give champions an intro card and an honest threat read.
7. **DANA-13**: say why a raid was lost, in one line.
8. **DANA-07**: make the merge feel like a promotion, not a layoff.
9. **DANA-09 + DANA-08**: badge free training and stop the "Free" price lie (cheap trust fixes).
10. **DANA-11**: fewer, chunkier card-shrine picks.

(PRIYA-01 Grand Opening and PRIYA-04 Case Files early would sit at #2 and #4 on this list if they weren't already filed. Dana endorses both from a cold start.)

---

## Appendix: evidence index (session scratchpad)

- `00-first.png`: cold open. `01-hire.png`, `02-hired.png`: tavern and the Free label.
- `04-raid-start.png`: Incident Report. `06-roll1.png`: clipped narration. `09-shrine2.png`: card shrine. `10-r1.png` / `10-build-b.png`: build site mid-transition, then settled.
- `13.png`: room battle, empty lower third. `18-boss2.png`: Dungeon Heart. `19-result.png`: first APPROVED statement.
- `22-merge2.png`: merge result. `30-might.png`: free training. `34-champ.png` / `35-cleared.png`: champion win and the buried clear.
- `43-chest.png` / `43-chest2.png`: chest flip and unreadable names. `st-45.png`: WRITTEN OFF. `49-getstronger.png`. `51-brief.png` / `52-claim.png`: Daily Briefing.
- `g3-home.png` / `g3-home2.png`: away sheet and stacked popups plus the orientation banner. `g3-promo.png`: promotion. `g3-board.png`: Strategy Board list.
- `g8-raid2.png`; `g20-home3.png`: late HQ; `gb-home.png`, `gb-cases.png`: buyout and Case Files.

# Audit: retention, juice and the "X factor" (Priya), v0.9.1, with v0.10 notes

**Change:** `20261224-claude-audit-priya-001` · **Base:** `00f1bfb` (`claude/focused-ptolemy-0g8hln`: live v0.9.1 plus the Vera and Marcus audits) · **v0.10 scope:** local `v10-int` at `a0487f7` (docs/40), built and played in a separate preview · **Auditor persona:** Priya, a live-ops and retention designer from top-grossing casual games (Monopoly GO, Capybara Go, Royal Match, Coin Master, Archero, AFK Arena, Survivor.io, Cookie Clicker). She asks what makes a player open the app, what makes them stay one more minute, and what brings them back tomorrow. She also refuses dark patterns: this is a free prototype with no monetisation, and it should stay kind to its players.

This is a design review. It changed no gameplay code. Every finding that changes rules, pacing or rewards is a material gameplay change and needs Tommy's approval (AGENTS.md). Presentation-only findings are marked "presentation only". Nothing here claims the game is fun or not fun: automation and a persona can find flat moments and missing hooks, and Tommy and real players decide fun.

It builds on [the Marcus systems review](2026-12-24-marcus-systems.md) and does not repeat it. Marcus measured the economy: the late game gets easier, gold overflows, the buyout is dominated, and nothing opens after 7.2 h. This review looks at the same game from the player's chair: anticipation, payoff, the reasons to come back, and collection. Where a retention fix depends on a Marcus balance fix, the finding says so. The earlier reference-game desk research is [docs/17](../17_MOBILE_ROGUELITE_CASE_STUDIES.md). This review goes past it with hands-on play of this build and a mechanic-by-mechanic gap table.

## How it was played

- **Build:** `npm run build && npx vite preview --port 4222` at `00f1bfb`. v0.10: a detached worktree of `v10-int` (`a0487f7`), built and served on port 4223.
- **Device:** Playwright Chromium, 390×844, `isMobile`, `hasTouch`, device scale 2.
- **Sessions:**
  1. **Fresh company by hand:** first hire, the guided 12-turn first raid and raids 2–3, Autopilot Off. Every tap went through the real buttons.
  2. **Fresh company, Auto-continue at 4×:** the same company, about 10 minutes, with screenshots every ~37 s and a state watcher that read the saved raid stage every 2 s.
  3. **Golden saves** (`tests/fixtures/saves`, loaded before the app starts): `8h.json` (rank 4, Dungeon 6), `20h.json` (rank 7, Dungeon 13), `state-buyout.json` (Case Files and Divisions open).
  4. **v0.10:** `3h.json` and `8h.json` by hand with Skip disabled, to see stances, the Red Tape complaint and Workplace Incidents.
- **Code read** for what the eye can't see: `sound.ts` (which sounds exist and which are ever played), `RaidView.tsx` (dice timing), `DungeonsScreen.tsx` (the dungeon-clear moment), `daily.ts` (streak rules), `album.ts` and `goals.ts`, `away.ts` and `data05.ts` (offline cap, theme names), and `monsterLooks.json` (looks per type).
- **Screenshots:** `/tmp/claude-0/s/497567161513/scratchpad/priya/` (148 PNGs). The ones cited below are named in the findings.
- **Limits:**
  - A scripted player isn't a person. It doesn't feel boredom, it doesn't put the phone down, and it can't tell whether a joke lands.
  - The golden saves have no `seen` marks, so every tab opened with a first-time explainer. Real players see those once; this review ignores them.
  - Sound and haptics were read from code, not heard.
  - The time-to-milestone numbers are Marcus's simulator medians, not new measurements.

## Summary

**Counts:** 26 findings: **High 8, Medium 13, Low 5.** By category: Juice 9, Loop 5, Collection 4, Hook 3, Event 2, Social 2, Ethics 1. Fourteen are presentation only, so they ship without balance work. Six are light rule changes and six are new rules or features.

**The one-paragraph version for Tommy.** Dungeon Architect already has more of the right bones than most prototypes I've reviewed.
- A dice board where you can see where each number lands, a skill-card draft every few tiles, a build site and a memo choice, auto-battles, idle supervisors, an away sheet with a stamp and flying coins, a daily briefing and a sticker album (Case Files).
- The papercraft art and the corporate jokes are genuinely distinctive. "Our benefits include a chair. Sometimes." is the kind of line people screenshot.

The X factor is missing for four reasons:
1. **The biggest payoffs are the quietest moments.** Clearing a dungeon, a Lord joining the board and a new board opening appear as one paragraph at the bottom of the raid statement. Hiring a monster turns its button into "Hired ✓". Filing a new hero card makes no sound and shows nothing. The dice roll has no dice sound, and the win and lose stingers exist in `sound.ts` but are never played.
2. **The first big payoff comes too late, and then the payoffs stop.** The first dungeon clear lands at about 40 minutes of play. The last new department opens at 7.2 h, and the theme names stop changing at "Basement III".
3. **The collection pull is hidden.** Case Files is the game's sticker album, and it sits behind an Investor Buyout that Marcus showed nobody should take. The game has 336 monster looks across 32 types, and nowhere to see which ones you've met.
4. **The game has no rhythm across a day.** There are no appointments with a choice attached, no events and no natural stopping point. Auto-continue can run forever, and the only "come back" signal is a supervisor cap that stops earning, which is a mild loss-aversion pull.

The fixes are mostly cheap. Half of the X factor plan at the end is presentation only and can ship in a v0.10.x point release.

| ID | Category | Impact | Effort | Headline | Presentation only? |
|---|---|---|---|---|---|
| PRIYA-01 | Juice | **High** | M | The dungeon clear is a paragraph: make it a Grand Opening ceremony | yes |
| PRIYA-02 | Juice | **High** | S | The roll has no anticipation: "hope pips", Bullseye and So-close | yes |
| PRIYA-03 | Juice | Medium | S | The sound pass: win/lose stingers never play, the roll and the reveals are silent | yes |
| PRIYA-04 | Collection | **High** | S | Case Files from Dungeon 2, with a "NEW FILE" sticker pop on every first down | rollout change (with MARCUS-06) |
| PRIYA-05 | Collection | **High** | M | A Staff Yearbook for 32 types and 336 looks: a second album that hiring fills | light rule (set rewards) |
| PRIYA-06 | Loop | **High** | S | No natural stopping point: a "Clock out" shift report | yes |
| PRIYA-07 | Ethics | **High** | S | The offline cap and streak are loss-aversion pulls: a 12 h cap from the start, a punch card instead of a breakable streak | light rule |
| PRIYA-08 | Hook | **High** | M | Board Meeting envelopes: an appointment with a choice, twice a day, that waits for you | new rule |
| PRIYA-09 | Event | Medium | L | Rotating "Fiscal Season" events with a milestone track and no FOMO | new feature |
| PRIYA-10 | Loop | **High** | S | The first big payoff lands at ~40 min: shorten Dungeon 1 for new companies and stamp each win | rule (Tommy) |
| PRIYA-11 | Juice | Medium | S–M | Battles: a boss intro card, final-blow freeze and a momentum bar in the empty lower third | yes |
| PRIYA-12 | Juice | Medium | S | The hire moment: a "Welcome aboard" polaroid instead of a greyed-out button | yes |
| PRIYA-13 | Juice | Low | S | The unlock memo: stamp slam and sound (doc 35 open question 3) | yes |
| PRIYA-14 | Collection | Medium | S–M | Long goals are one chip: a Company Roadmap page with silhouettes of what's next | yes |
| PRIYA-15 | Hook | Medium | M–L | Late-game novelty: themes cycle, and names freeze at "III"; give each cycle a remix and a returning rival | rule |
| PRIYA-16 | Juice | Medium | S | A trap streak counter on the board ("Combo ×3"), display only | yes |
| PRIYA-17 | Social | Medium | M | Share cards: the statement, a layout, a Case Files page or a promotion as a paper image | yes |
| PRIYA-18 | Social | Low | M | Inspection Tours: run a seeded raid against a friend's layout code and brag about the score | new mode (offline) |
| PRIYA-19 | Juice | Medium | S | Losses read as "Written off −128 gold": a "So close" card that says what would have won | yes |
| PRIYA-20 | Loop | Medium | S | Watching Auto-continue is slow (~75 s a raid at 4×): an earned "Fast-forward" or instant mode | light rule (mastery gate) |
| PRIYA-21 | Hook | Low | S | A "golden cookie": a lost intern wanders across Home now and then; tap for a small tip | new rule (tiny) |
| PRIYA-22 | Loop | Medium | S | The return sheet counts gold but not news: "Since you left" headlines | yes |
| PRIYA-23 | Juice | Medium | S | Board legibility under load: toasts over the board, an overflowing ticker, 4-hero name collisions | yes |
| PRIYA-24 | Event | Medium | S | v0.10 Workplace Incidents: let Red Tape "lose the paperwork" on a bad one, and tally them | light rule |
| PRIYA-25 | Collection | Low | M | Gear sets ("the Stapler Set"), only after MARCUS-01 makes crew power matter again | rule |
| PRIYA-26 | Loop | Low | S | The three-losses-in-a-row trap at Dungeon 1 raid 3: point the first loss at the empty Mini-boss desk | yes |

---

## 1. Core loop anatomy against the reference games

For each reference: what makes it compelling, what we already have, what's missing, and what to borrow, ethically. "Borrow" means the feeling, never the asset, the name or the monetisation.

| Reference game | Mechanic | Why it hooks | Our equivalent today | Gap | What to borrow (healthy version) |
|---|---|---|---|---|---|
| **Monopoly GO** | The dice roll | Big tactile dice, a short rattle, the token hops tile by tile; you *see* the railroad or landmark ahead and hope for the number | Die tumble (650–1150 ms), token hop, numbered reachable tiles 1–6, Red Tape nudge ±1 | No dice sound (the roll plays the generic `card` blip), the result shows at once, and reachable tiles show numbers but not *what you hope for* | Hope pips on reachable tiles; a rattle and land sound; "Bullseye!" and "So close" (PRIYA-02) |
| Monopoly GO | Board events and landings | Every landing pays or teases: tax, chance, railroad heist | Traps, vault, memo, build site, card shrine, ticket-booth laps: each with an event card and stamp | Landings are silent and the toasts stack over the board (PRIYA-23) | A landing sound per tile kind; one toast at a time (PRIYA-03, -23) |
| Monopoly GO | "One more roll" | Dice run out, so each roll is precious; a near-complete landmark pulls you on | Unlimited raids; the alarm bar to the next boss gate; the Long goal "3/5 raids" | Nothing is scarce, so nothing feels precious, and nothing tells you to stop | Keep raids free. Give *pace* instead: the shift report (PRIYA-06) and a near-goal tease ("1 raid to the Grand Opening") |
| Monopoly GO | Sticker albums | Sets of 9 stickers, gold stickers, trading, a big album prize | Case Files: 231 cards on 9 pages, shredding duplicates for gems, a chest per page | Locked until the first buyout (MARCUS-06); filing a card is silent; no "new sticker" moment | Open it at D2; a NEW FILE pop in the raid (PRIYA-04) |
| Monopoly GO | Timed events and tournaments | A 2–3-day event with a milestone track gives every roll a second purpose | Daily Briefing (three jobs, 5 gems each) | No event of any kind | Rotating seasons with a milestone track; progress converts at the end, nothing is lost (PRIYA-09) |
| Monopoly GO | Short sessions, frequent big payoffs | 3–5-minute sessions; landmark builds every few minutes; a board clear every ~20–30 min | A raid is 1.5–5 min; the first dungeon clear lands at ~40 min of play (Marcus: 0.66 h) | The biggest payoff is late and barely celebrated | A Grand Opening ceremony (PRIYA-01); a shorter first dungeon (PRIYA-10) |
| **Capybara Go** | Auto-adventure with meaningful choices | The run plays itself; you only make the fun choices (skill picks, risk-or-reward event picks) | Auto-continue plays rolls, forks, picks and the next raid; by hand you get card shrines, build sites, memos and forks | Very close. Under Auto-continue every choice is taken for you, and it never stops | Let Auto-continue *pause for the rare choice* (an epic card, an envelope) and nothing else (PRIYA-08) |
| Capybara Go | A constant drip of upgrades | Every few seconds something gets +1 | Level-ups ("Velvet reached level 17!"), card picks, gold for tiles, auto-equip | The drip is there; it's the *big* beats that are missing | — (already good) |
| Capybara Go | Gacha-lite feeling | Chest pulls with rarity colours and a flip | Treasury chests and Hiring Contracts use the shared paper reveal (flip, stamp, confetti from rare) | The reveal is silent; the free tavern hire has no reveal at all | Sound on the reveal (PRIYA-03); a hire polaroid (PRIYA-12) |
| Capybara Go | Run-based progression | Each chapter is a run; you fail, upgrade, retry | Each raid is a run (cards and skills reset); a dungeon is a chapter of 5–10 raids | The chapter end (the clear) isn't a moment | PRIYA-01 |
| **Royal Match** | Level-clear celebration and a win streak | Every level ends with a burst; a win streak gives starting boosters; the King's tower grows | Promotions have a confetti ceremony; raid wins get a statement with a vault door and coin shower | No win-streak reward; the dungeon-level "tower" (your company growing) isn't shown | A streak *counter* that pays a small cosmetic stamp, never removed by a loss (PRIYA-16); the Roadmap page as the "tower" (PRIYA-14) |
| Royal Match | "So close: 3 moves left" | A near-miss shows exactly how close you were | Loss statement: "The heroes got away with it", theft in red; a "Get Stronger" list | The near-miss information is there in the engine (hero HP), not on the card | "So close" card: "Dame Tessa escaped with 9% HP" (PRIYA-19). Never sell a retry. |
| **Coin Master** | Village building with visible progress | Each spin buys a piece of a village you can see | Tile levels, Remodel, the floor plan blueprint | The floor plan looks the same at Lv 1 and Lv 20 apart from a number badge | Out of scope for art now; the Roadmap and Grand Opening carry it (PRIYA-01, -14) |
| Coin Master | Raids on friends | Social revenge loop | Layout codes in Remodel (share section, checksummed) | Codes are text with nothing to do with them | Inspection Tours: run a seeded raid against a friend's code (PRIYA-18). No revenge, no stealing. |
| **Archero / Survivor.io** | Skill draft with evolutions | 3 picks, combos that evolve at max level, rarity frames | Card shrine: three cards, rarity text, "NEW SKILL" with art; skills evolve at max level | All three cards appear face up at once; rarity is a small word; no evolution tease | Deal the cards one by one with rarity frames, show "1 more Throwing Stars to EVOLVE" (PRIYA-02 includes it; presentation only) |
| Survivor.io | Chest open with a roulette | The pause before the prize | The paper reveal flips rarest last | Good already | — |
| **AFK Arena** | AFK chest and fast rewards | Open the app, tap the chest, see the hours turn into loot | "While you were away": PENDING → FILED stamp, coins fly to the wallet, a per-dungeon list | Very good. It reports amounts only, not *news*, and its cap line nudges ("Collect before then to keep them earning") | "Since you left" headlines (PRIYA-22); a kinder cap (PRIYA-07) |
| AFK Arena | Campaign walls and hero collection | You hit a wall, level heroes, break it; heroes are collectible | Dungeon walls at D3–D5 (Marcus); 32 monster types | No place to see the roster as a *collection* | Staff Yearbook (PRIYA-05) |
| **Cookie Clicker** | The golden cookie | A random clickable bonus rewards attention, not presence | — | Nothing on Home ever moves on its own | A lost intern wandering across Home (PRIYA-21) |
| Cookie Clicker | Achievements and prestige | Absurd milestones; prestige makes the next run faster | Investor Buyout | The buyout is dominated (MARCUS-05), so the prestige layer never runs | Follow MARCUS-05; then a buyout *ceremony* belongs in PRIYA-01's family |

**Verdict:** we already have the Monopoly GO board and the Capybara Go run. What we lack is Monopoly GO's *celebration and calendar*, Capybara Go's *chapter ending*, Royal Match's *near-miss honesty* and AFK Arena's *collection screen*.

---

## 2. The juice audit

Scores are Priya's judgement from the screenshots and the code: 1 = flat, 3 = fine, 5 = memorable.

| Moment | What happens now (observed) | Score | Where it feels flat | Juice idea |
|---|---|---|---|---|
| **Dice roll** | A big die tumbles over the board for 650–1150 ms (`v5-tumble`) and the result number shows with it (`f05-roll-250.png`); the sound is the generic `card` blip; the token then hops with a `tap` per tile | 3 | The value is visible from the first frame, so there's no reveal. There's no dice sound, and no hope set up before the roll. | A rattle on press, the die shows random faces for ~400 ms and *then* settles; a thunk on land. Hope pips (PRIYA-02). |
| **Hop and landing** | The token hops; an event card with an icon and a stamp (LOOTED, LEVEL 2) appears top right; the ticker line changes | 3 | Landings are silent (only a lap plays `coin`, a battle `crit`). Toasts stack over the board (`a1-t0050.png`), and at 4× three cards overlap. | One landing sound per tile kind: spikes *shink*, vault *clunk*, memo paper slide. One toast at a time, queued (PRIYA-23). |
| **Trap hit** | "Surprise Floor Spikes! −9% HP to 1 hero" card; the hero HP bar drops | 3 | This is *your* trap working. It should feel like a win, and it reads like a log line | A number pop over the hero portrait (−222), screen shake at a crit trap, the trap tile pulses; a trap streak counter (PRIYA-16) |
| **Boss alarm** | "Boss alarm!" plays `crit` and buzzes 30 ms; the "Roll dice" button reads "Boss!" | 4 | Good | — |
| **Card shrine** | A sheet with three face-up cards, rarity as a small coloured word, NEW SKILL with art (`h1-end.png`) | 3 | No deal, no rarity frame, no "this evolves next" tease | Deal one by one (120 ms each), foil frame from rare, "1 more to EVOLVE" ribbon |
| **Battle** | Papercraft arena, sprites lunge and shake, damage and heal numbers, crit shake and buzz, KO puff (`h2-10-Skip.png`) | 3 | No boss intro, no final-blow beat, and the lower 40% of the screen is empty (`v10b-12-complaint.png`) | A boss intro card, a final-blow freeze and a momentum bar (PRIYA-11) |
| **v0.10 incident** | NEXT TURN stamp card, then a green, crimson or neutral card (`v10c-21-Performancereview.png`) | 4 | Good telegraph; the player can't respond to it | PRIYA-24 |
| **Raid win** | Quarterly Statement, APPROVED stamp, vault door swings open, coin shower and gear pour (`h2-12-Statement.png`); no sound | 3 | The `win` stinger exists but is never played. The headline is "Raid repelled." | Play `win`; tally the gold up from 0 (the reveal already has a Tally) |
| **Raid loss** | WRITTEN OFF stamp, "The heroes got away with it.", Theft −128 gold in red (`a1-12-Statement.png`) | 2 | No near-miss information, and the `lose` stinger is never played | A "So close" card (PRIYA-19) |
| **Dungeon clear** | One `v4-unlock` paragraph at the bottom of the statement: "Dungeon cleared. … is now open, and you can hire a supervisor …" (`DungeonsScreen.tsx`) | **1** | The game's biggest regular payoff (a chapter, a Lord, a new board, a supervisor) is the quietest | Grand Opening (PRIYA-01) |
| **Level-up** | A toast top right: portrait, "Velvet reached level 17!" (`m8-collect-400.png`), plays `level` | 3 | Fine for a drip; milestone levels (10 = careers, 20, 50) aren't marked | A bigger card at career levels with "Career unlocked" |
| **Merge** | Shared reveal: donors, rarity stars before → after, stamp, confetti from rare | 4 | Silent | Sound (PRIYA-03) |
| **Chest and contract** | The paper reveal: cards flip rarest last, stamp, confetti from rare, tally | 4 | Silent | Sound (PRIYA-03) |
| **Free hire** | The button turns into a greyed "Hired ✓" (`f03-hire-250ms.png`) | **1** | Your first employee arrives with no ceremony | A "Welcome aboard" polaroid (PRIYA-12) |
| **Unlock memo** | A paper memo in a drawer, Approved stamp, "Show me" | 3 | Silent, and the stamp doesn't slam (doc 35 open question 3) | PRIYA-13 |
| **Promotion** | Full-screen ceremony: confetti, rank badge, two staff cameos, a speech, the unlock line, `rankup` | 4 | The best moment in the game. Use it as the template for PRIYA-01. | — |
| **Away collect** | PENDING → FILED stamp, coins fly to the wallet, `coin` and a 20 ms buzz (`m8-collect-400.png`) | 4 | Amounts only; no news | PRIYA-22 |
| **Daily claim** | Shared claim reveal; streak dots | 3 | The streak can break (PRIYA-07) | Punch-card stamp with a thunk |

**The sound inventory** (`src/v04/ui/sound.ts`):
- 12 procedural sounds: tap, hit, crit, ko, heal, miss, coin, level, rankup, win, lose and card.
- **`win` and `lose` are never played anywhere.**
- The roll uses `card`; every hop plays `tap`.
- The shared reward reveal, the unlock memo and every landing card are silent.
- There's no music and no ambient bed. That's fine for a prototype, but an optional low "office hum" loop would carry a lot of mood.
- Haptics exist (`buzz`, 6 call sites) and are good.

---

## 3. The session-loop map

| Layer | What the player does now | The hook today | Missing hook |
|---|---|---|---|
| **First 30 seconds** | The app opens straight onto Home: four currencies at 0, the Basement header, Next party, Supervisor, Now ("Hire a monster · Free", red dot) and Long, Staffing plan, a trap chip, the floor plan and OPEN FOR RAIDS (`f01-first.png`). Two taps hire a free monster. A third opens the Incident Report, with the party, its quip and a threat read. Then "Open the doors", and a paper finger points at Roll. | The Now goal and the coach are excellent: a real roll inside 30 s. | A first *hook image*. Home is busy and static for a player who doesn't know what a "Staffing plan" is. Hire's "Hired ✓" wastes the first moment of ownership (PRIYA-12). |
| **First 5 minutes** | The guided 12-turn first raid: a build site, a card shrine, a memo, Mini-boss, Mid-boss and the Heart. A win gives an Interim Supervisor ("Repelled! An Interim Supervisor now earns while you're away", `h2-12-Statement.png`). Raid 2 is a full 24-tile board. | Very good: four kinds of choice in five minutes, and an idle reward on the first win. | The next big goal is too far away. The Long chip says "Clear Basement 1/5", and raid 3 can lose three times in a row with the Mini-boss desk empty (PRIYA-26). |
| **One session (15–40 min)** | Raids 3–5, about 1.5–5 min each depending on speed; hires; gold into tiles. The first clear lands at ~0.66 h (Marcus). The first memo opens three departments. | The Now goal always has a next tap. Level-ups drip. | No stopping cue: Auto-continue runs until three losses (PRIYA-06). The first big payoff is at the edge of a normal session, and it's a paragraph when it lands (PRIYA-01, -10). |
| **Every few hours** | Supervisors bank for up to 8 h (12 h from rank 4); the away sheet needs at least 15 min away; a red dot on Home. | Collect all is a satisfying ritual. | Nothing *happens* while you're away except numbers growing. No decision is waiting for you (PRIYA-08). The cap copy is a mild nag (PRIYA-07). |
| **The next day** | A new Daily Briefing at local midnight: three jobs, 5 gems each, a Supply Crate for all three, and a 7-day streak for +20 gems that **resets to 0 if a day is missed** (`daily.ts` `ensureDaily`). | The briefing gives a reason to drop in. | No event, no new content teaser, nothing that changed in the world. The streak reset is a loss-aversion trap (PRIYA-07). |
| **A week** | Marcus: D10–D20 for an active player, every department open by 7.2 h, ranks to 27 h, then nothing new. | Next dungeon number. | Novelty and a season calendar (PRIYA-09, -15). |

**Appointment mechanics today:**
- The supervisor cap is an implicit appointment ("collect before 8 h"), but it works by threatening a stop.
- The Daily Briefing resets at midnight.
- There is no positive appointment, the kind where something nice is *ready at a time*, with a choice attached, and waits for you.

**Natural stopping points today:** none. Raids are unlimited, Auto-continue chains them with a 4-second countdown, and it stops only for three losses in a row, a new unstaffed dungeon, a Leave, or an open drawer.

A game that respects time tells you when it's a good moment to stop. Monopoly GO does that with empty dice; we can do it with a shift whistle and no scarcity (PRIYA-06).

---

## 4. Collection and goals

| System | Size | Visible "complete the set" pull? | Notes |
|---|---|---|---|
| **Case Files** | 231 cards: 8 class pages plus Special Cases (15); 30 gems and a Rare Chest a page; a Legendary Chest for Special Cases; shred 5 duplicates for 1 gem (`sb-casefiles.png`) | Inside the album, yes: page progress, CASE CLOSED stamp, Claim button | Opens only after the first buyout (docs/35 row 15), which no rational player takes (MARCUS-05/06). Filing is silent: no moment in the raid says "new card". |
| **Monster looks** | 336 looks: 8 launch types × 24, 24 newer types × 6; 24 staff looks | **None.** The look is picked from the monster's uid (`pickMonsterLook`) and shown on its card | A ready-made second album with no screen (PRIYA-05) |
| **Monster rarities** | 6 rarities (common → mythic), merges three of a kind up to epic | Merge prompts ("Three of a Kind"), Auto-merge | Fine; the Yearbook can show the best rarity reached per type |
| **Gear** | Rarities to absurd, Forge, mastery via Item Audits | No sets | Gear stops mattering at ~D8 (MARCUS-01), so sets would be decoration until then (PRIYA-25) |
| **Remodel layouts** | 8 synergies; a checksummed layout code with a share section | Synergy count on Home ("8 synergies") | A natural brag object; nothing to do with a code but paste it (PRIYA-17, -18) |
| **Directors** | 6 Lords, one per theme | "5 of 6 Lords on the board" on Company | A small set and a good one; give it a portrait wall in the Roadmap (PRIYA-14) |
| **Skills** | Card-shrine skills evolve at max level | Within a raid only | Fine for the run layer |

**Are long-term goals always visible?** One is: the Long chip picks the single highest-progress goal (the dungeon clear, a Case Files page or the buyout).
- **Upcoming departments:** shown as one dashed chip per screen.
- **Ranks:** on Company.
- **Missing:** a single page that shows the *shape* of the next few hours (the next Lord, the next theme, the next rank perk and the next album page) as silhouettes to fill (PRIYA-14).
- **Why it matters:** in Marcus's dead zone (D3–D5, 1.1–3.5 h with no clear, promotion or unlock), a visible roadmap is the cheapest way to keep a goal in view. It doesn't speed anything up.

---

## 5. Social and sharing (solo prototype)

- **Today:** Remodel layout codes (export and paste, `ShareSection` in `FranchiseEditor.tsx`). Nothing else leaves the device. No PWA manifest or service worker, so there are no notifications (fine for now) and no home-screen install.
- **Brag moments the game already produces but doesn't package:**
  - a promotion certificate;
  - a Quarterly Statement with a ridiculous hero quote;
  - a completed Case Files page with CASE CLOSED;
  - a layout with 8 synergies;
  - the Dungeon 97 overflow (please don't share that one; see MARCUS-04).
- **Healthy social for a solo game:**
  - share *images* the player chooses to send (PRIYA-17);
  - an asynchronous, offline challenge built from a code (PRIYA-18).
- **What to avoid:** no contact upload, no "invite 3 friends to unlock", no leaderboards (doc 08 already notes online integrity and privacy design).

---

## 6. Ethics check

What's already healthy:
- Offline income is generous.
- The away sheet is honest about the cap.
- Auto-continue stops after three losses, so an unattended company doesn't bleed.
- Leaving a raid by hand stops Auto-continue (the v0.9 fix).
- No currency can be bought.
- Losses never take monsters.
- The memo waits for a calm moment.
- Rollout explainers fire once.

| Pattern | Where | Risk | Healthy version |
|---|---|---|---|
| **Breakable streak** | Daily Briefing: missing one day resets the streak to 0 | Classic loss aversion; punishes a weekend away | A 7-stamp punch card that never resets, or one free "sick day" a week (PRIYA-07) |
| **Hard offline cap with "collect before then to keep them earning"** | Away sheet, 8 h below rank 4 | Turns a gift into a chore; the night's sleep is ~8 h, so new players lose the morning collect | 12 h from the start and a soft taper instead of a cliff; reword to a fact ("Supervisors hold up to 12 h of earnings") (PRIYA-07) |
| **Endless chaining** | Auto-continue never suggests stopping | Time sink without intent | A shift report after ~15 min or 5 raids: what you earned, what's banking, when to come back (PRIYA-06) |
| **Loss framing** | "WRITTEN OFF", red theft lines | Mild; it's satire | Keep the joke; add *information*, not pressure (PRIYA-19) |
| **Event FOMO** (future) | PRIYA-09 if done badly | Exclusive time-limited rewards | Rotating seasons, rewards re-earnable next rotation, progress converts at the end |
| **Variable rewards** | Chests, contracts, card shrine | Fine without money; keep pity visible (contracts already show it) | Never add a paid reroll |

Rules for everything in this report:
1. Nothing expires that you've earned.
2. Nothing is lost for being away.
3. Every timer waits for you.
4. No reward is gated on other people.
5. The game tells you when it's a good time to stop.

---

## 7. Findings

### PRIYA-01 · High · Juice · M: the dungeon clear is a paragraph. Make it a Grand Opening.

- **Observed:** a clear is the end of a 5–10-raid chapter. It brings a new board, a supervisor slot and, from D1, a Lord joining the board. It renders as one `<p className="v4-unlock">` at the bottom of the Quarterly Statement, below the ledger rows (`DungeonsScreen.tsx`). At D1–D3 the Lord line is muted by the rollout. Compare the promotion ceremony, which is full-screen with confetti, cameos and a speech.
- **Design (what the player sees and does):**
  1. After a clearing win, the statement plays as now, then a **ribbon-cutting** sheet rises. The cleared floor plan, shrunk to a blueprint, gets a CLEARED wax seal (the horned seal from the theme study) and a scissors cut through a red ribbon. Sound: `rankup`, then a stamp.
  2. **"Hire a supervisor"** sits as one big button, with the income per hour it will earn. The interim and permanent rules stay as they are. For the first clear, the Lord's polaroid is clipped on with "joined the Board" (muted text until Directors open, as today).
  3. **The next dungeon's blueprint unrolls** left to right: new theme name, new tile art, the first story party's silhouette ("Next: The Bardic Collective"). A button reads "Open the doors of Crypt Annex".
  4. A one-line company tally: "Your company now runs 3 dungeons · +412 gold/h while you're away".
- **Why it works:** this is Monopoly GO's board-complete moment and Capybara Go's chapter clear. A player needs a big, regular, *earned* peak every 20–40 minutes to feel momentum. We already pay one out; we just don't show it. It also answers MARCUS-10's dead zone with no rule change.
- **Presentation only.** Re-use the promotion overlay and the reward reveal.

### PRIYA-02 · High · Juice · S: the roll has no anticipation. Hope pips, Bullseye and So-close.

- **Observed:**
  - Reachable tiles show the numbers 1–6 before the roll (good).
  - The die shows its final value from the first frame of the tumble (`f05-roll-250.png`).
  - The sound is `card`.
  - You can't tell at a glance which numbers you *hope* for.
  - The Red Tape nudge bar (`v10-10-RedTape.png`) is the best near-miss device in the game, but only by hand with a token.
- **Design:**
  1. **Hope pips:** each reachable tile's number badge gets a tint and a tiny icon for what it means *for you*:
     - green: a trap, a minion room or a build site (good for you);
     - gold: a card shrine or a memo;
     - red: the vault (they loot), or nothing.
     The best tile in reach gets a soft pulse.
  2. **Roll:** a rattle sound on press. The die flicks through random faces for ~400 ms at 1× (scaled with speed), then lands with a thunk and settles. The value is the same seeded value, so this is cosmetic.
  3. **Bullseye!** When the party lands on the best tile in reach, a small stamp pops over the tile with a chime.
  4. **So close:** when it lands one off the best tile, show the line "One short of the Spikes" over the tile for 1 s. Playing by hand with a token, the existing nudge bar follows, so the near-miss *offers* the fix you already have. Under autopilot it's flavour only.
  5. **Card shrine:** deal the cards one at a time with rarity frames and an "1 more to EVOLVE" ribbon.
- **Why it works:** anticipation needs a *wanted outcome* before the reveal, and a reveal with a short delay. Monopoly GO's "please be a 4" comes from seeing the railroad ahead. Near-miss is honest here, because the player can see the board and Red Tape gives real agency. It never sells anything.
- **Presentation only** (Auto-path's `bestNudge` already ranks landings).

### PRIYA-03 · Medium · Juice · S: the sound pass

- **Observed:**
  - `win` and `lose` are defined and never played.
  - The roll plays `card`, and hops play `tap`.
  - Landings, the shared reward reveal and the unlock memo are silent.
- **Design:**
  - Play `win` on the APPROVED stamp and `lose` on WRITTEN OFF.
  - Add three procedural sounds in the same Web Audio style:
    - `dice` (a noise burst with a falling click train);
    - `stamp` (a low thump with a paper slap);
    - `whoosh` (card deal).
  - **One landing sound per tile family:** trap (metal shink), vault (heavy clunk), memo (paper slide), build site (hammer tap), shrine (bell).
  - **Reward reveal:** `card` per flip, `stamp` on the stamp, `coin` ticks during the tally (max 8 ticks).
  - **Optional:** a quiet ambient loop, off by default.
  - Keep everything behind the existing Sound toggle, and keep `prefers-reduced-motion` silent where motion is cut.
- **Why it works:** sound is half of "juice". The game's best visual beats currently land in silence.
- **Presentation only.**

### PRIYA-04 · High · Collection · S: Case Files from Dungeon 2, with a "NEW FILE" pop

- **Observed:**
  - Case Files is a 231-card sticker album with page rewards (`sb-casefiles.png`).
  - It opens after the first buyout (docs/35), which MARCUS-05 shows is never worth taking.
  - Downing a hero for the first time files a card silently, and no raid moment mentions it.
- **Design:**
  1. **Open earlier:** Case Files after the Dungeon 2 clear, with its memo ("Every hero you down is on file. Finish a page for a reward.").
     - Cards filed before that are already counted (the engine files from raid 1), so the memo can say "You already have 14 on file".
     - This is MARCUS-06's rollout change; do it together.
  2. **NEW FILE pop:** when a downed hero is a first copy, a small polaroid sticker flies from the hero's portrait to a folder icon on the raid header.
     - It carries a NEW stamp, the page name and progress ("Knights on Record 12/29").
     - Sound: `stamp`.
     - Duplicates show nothing (no noise).
  3. **Page completion** in a raid gets the CASE CLOSED stamp full-width, with a "Claim in Company" button that waits.
  4. **Statement row:** "New on file: 2 (Knights 12/29)".
- **Why it works:** Monopoly GO's albums work because each sticker *arrives as a moment* and the set is always visible. We have the album; we need the arrivals.
- **Rule touch:** the rollout timing only (no reward changes).

### PRIYA-05 · High · Collection · M: a Staff Yearbook for 32 types and 336 looks

- **Observed:** 32 monster types with 6–24 looks each (336 in total, `monsterLooks.json`) and 24 staff looks. A look is picked from the uid and appears only on that monster's card. There's no screen that says "you've met 41 of 336".
- **Design:**
  - A **Staff Yearbook** tab inside Crew: one page per type.
    - Each look is a yearbook photo slot: filled (with the employee's name and hire date), or a paper silhouette with "Not yet hired".
    - A type's page header shows its best rarity reached and its career paths taken.
  - **Hiring fills it:** a candidate with a look you've never had gets a small "NEW FACE" sticker on its Hire card. This gives the free tavern a reason to look at every refresh, without changing odds.
  - **Set rewards** (light rule, Tommy):
    - a full type page gives a cosmetic badge (a gold frame on that type's portraits);
    - first-of-type gives 5 gems;
    - 100 looks give a desk ornament on Home.
    - Keep payouts modest, so it never becomes a reason to hire you don't want.
  - **Office staff looks** (24) appear as "Staff photos" on the last page, filled when a staff member first speaks in a cameo. That's free content we already show.
- **Why it works:** AFK Arena's and Capybara Go's collection screens make the roster an object you own. A collection of *faces* matches this game's strongest asset, the papercraft characters. Every new look the art queue delivers lands straight into it.

### PRIYA-06 · High · Loop · S: no natural stopping point. A "Clock out" shift report.

- **Observed:** Auto-continue chains raids with a 4-second countdown and stops only for three losses, a Leave, a new unstaffed dungeon or an open drawer. Nothing in the game ever suggests that now is a good time to put the phone down.
- **Design:**
  - After ~15 minutes of play or 5 raids in a session, whichever comes first, the next statement carries a **Shift Report** clipboard instead of the countdown. It lists:
    - "This shift: +3,412 gold · 11 heroes filed · Patchwick reached Lv 12";
    - "While you're away: 3 supervisors bank up to 12 h (+410 gold/h)";
    - "Waiting for you: tomorrow's Briefing · Board Meeting envelope at 18:00" (PRIYA-08).
  - **Two equal buttons:** "Clock out" (closes to Home with a gentle stamp) and "Overtime" (continues, and asks again 15 minutes later).
  - **Under Auto-continue,** the report holds the countdown until a tap. That is the one stop this review adds to Auto-continue.
  - A Settings toggle "Shift reports" (on by default) for testers.
- **Why it works:** players who stop on a high come back. Players who drift until boredom don't. Monopoly GO ends sessions with empty dice; we can end them with a satisfying summary and an honest invitation to return, with no scarcity.
- **Presentation only** (the Auto-continue pause is UI).

### PRIYA-07 · High · Ethics · S: the offline cap and the streak are loss-aversion pulls

- **Observed:**
  - `offlineCapHours` is 8 h below rank 4 and 12 h from rank 4 (`data05.ts`).
  - The away sheet says "Supervisors bank up to 8 hours. Collect before then to keep them earning."
  - The Daily Briefing streak resets to 0 on any missed day (`ensureDaily`).
- **Design:**
  1. **Cap:** 12 h from the start.
     - Past the cap, earnings taper to 25% for the next 12 h instead of stopping, so a weekend away still pays something.
     - Reword: "Supervisors hold up to 12 hours of earnings."
     - The rank 4 perk becomes "+25% supervisor pay" or "taper to 50%".
     - Marcus's MARCUS-07 numbers must be re-run; the change is small in hours 0–8 and none after 12 h, where supervisors are ≤3% of income.
  2. **Streak → punch card:**
     - Every day with all three jobs filed punches one hole in a 7-hole card.
     - The 7th hole pays the 20 gems.
     - **Days don't need to be consecutive, and nothing resets.**
     - The UI keeps the seven dots it already draws.
- **Why it works:** generous offline income is the healthiest retention lever in idle games, because the player returns to a gift, not a penalty. Streak resets are the most common dark pattern in casual games, and a punch card keeps the habit hook without the guilt.
- **Rule change, Tommy.**

### PRIYA-08 · High · Hook · M: Board Meeting envelopes, an appointment with a choice

- **Observed:** nothing happens while you're away except numbers. No decision ever waits for you. Under Auto-continue every choice is taken.
- **Design:**
  - **Delivery:** twice a day (local 08:00 and 18:00, or every 8 h from the first open), the Infernal Board leaves a **sealed envelope** on Home. It is a wax-sealed paper object, and the seal is the horned seal. Hold at most 2, and they never expire.
  - **Opening:** tap to break the seal (stamp sound). Inside are three **directives** for the next 5 raids, in the style of Archero's angel-and-devil offers, each with an upside and a downside. Examples (numbers to tune):
    - *Hostile Audit:* vault pots ×2, but theft ×2.
    - *Team-Building Retreat:* monsters heal 10% between rooms, but card shrines offer two cards.
    - *Aggressive Expansion:* every build site offers a fourth option, but the next party is one level higher.
    - *Paperwork Amnesty:* +2 Red Tape tokens a raid, and no memos.
  - **After choosing:** the directive shows as a pinned sticky note on the raid header with "3 raids left".
  - **Auto-continue** pauses for an envelope only when one is opened mid-session. Otherwise it's never forced; an unopened envelope just waits.
  - **Shift report hook:** the report (PRIYA-06) says when the next one arrives.
- **Why it works:** an appointment with a *choice* is the strongest healthy return hook. You come back because something interesting is waiting, not because you'll lose something. It's also a direct answer to Tommy's "sway the tides of battle" request, at the raid level where decisions still matter after D8 (MARCUS-12 shows battle stances stop mattering there).
- **New rule, Tommy.** Simulate the directives against MARCUS-01/-15 first, so none of them feeds the trap-chain runaway.

### PRIYA-09 · Medium · Event · L: rotating "Fiscal Season" events

- **Observed:** there are no events. The Daily Briefing is the only calendar.
- **Design:**
  - **Format:** a 3-day **season** on a fixed rotation of six, one per theme. Examples:
    - *Audit Season:* more Paladins and Clerics.
    - *Tourist Season:* more Bards; ticket laps pay double.
    - *Hostile Takeover Week:* champions appear every 4th raid.
  - **The season track:** a 20-step milestone track that fills from ordinary play (heroes downed of the season's classes, traps hit). Rewards are gems, chests, a season stamp in the Yearbook and Red Tape. The track shows on the Home Long chip while active.
  - **No FOMO:**
    - the season returns every 18 days;
    - its cosmetic stamp can be earned on any rotation;
    - at the end, unfinished steps pay half their rewards ("Seasonal bonus paid out").
    - The UI never shows a countdown in red.
  - **Calendar:** a small calendar strip on the Roadmap shows the current and next season, so it's something to look forward to.
- **Why it works:** timed events give every raid a second purpose and the week a shape (Monopoly GO's real engine). Rotation and payout-at-end keep it from becoming a guilt machine.
- **Dependencies:**
  - after the Marcus balance pass, so season rewards don't feed the runaway;
  - pairs with the Case Files opening (PRIYA-04).

### PRIYA-10 · High · Loop · S: the first big payoff lands at ~40 minutes

- **Observed:**
  - Dungeon 1 needs 5 raid wins (`partiesToClear(1)`).
  - The active player clears it at 0.66 h (Marcus §3.1).
  - Raid 3 (The Pocket Patrol) beat my fresh company repeatedly under Auto-continue, with the Mini-boss desk still empty (`a1-12-Statement.png`, `a1-strip.png`).
  - A first session of 15–20 minutes therefore usually ends *before* the first clear.
- **Design (Tommy's call, small numbers):**
  - **Option A:** a new company's Dungeon 1 needs 3 wins, not 5. `firstSession` already marks the first dungeon, so this is a one-flag rule.
  - **Option B:** keep 5, but stamp a **clear card** on the dungeon header. Each win fills one of 5 boxes with a stamp. Box 3 gives a small chest ("Halfway bonus"); box 5 gives the Grand Opening.
  - **Either way,** point the first loss at the cause (PRIYA-26).
- **Why it works:** the first session must contain one peak, or the next day has nothing to remember. Capybara Go's first chapter takes about 5 minutes.
- **Rule change, Tommy.**

### PRIYA-11 · Medium · Juice · S–M: battles. A boss intro, a final-blow beat and a momentum bar.

- **Observed:**
  - The arena is lovely and the hits have weight: lunge, shake, crit buzz, KO puff.
  - A boss fight starts with "Garran Bonkfirst arrives with burn." and no intro.
  - The killing blow is one more beat.
  - The lower ~40% of the battle screen is empty (`h2-10-Skip.png`, `v10b-12-complaint.png`).
- **Design:**
  1. **Boss intro card** (0.8 s, skippable): "MANAGEMENT ESCALATION vs The Pocket Patrol". Your boss polaroid slides in from the left, the party's from the right, and a VS stamp lands.
  2. **Final-blow beat:** the last hit of a won fight freezes for 250 ms with a 1.1× zoom and a white flash on the target. Then a REPELLED stamp lands (`win` sound).
  3. **Momentum bar** in the empty lower third: a tug-of-war rope with crew total HP on the left and party total HP on the right. It moves with every beat, and the v0.10 incidents tag it ("Coffee break +10%").
  4. **v0.10 stances** fit as a chip row above the rope (already built on `v10-int`).
- **Why it works:** a readable "who's winning" line turns watching into rooting, which is what keeps people watching auto-battles in Archero and AFK Arena.
- **Presentation only.**

### PRIYA-12 · Medium · Juice · S: the hire moment

- **Observed:** "Hire · Free" becomes a disabled "Hired ✓" in place (`f03-hire-250ms.png`). The new monster appears in Crew; that's all.
- **Design:**
  - A **"Welcome aboard"** polaroid drops onto the Hire page, taped at a slight tilt (a sticker, so the tilt is allowed). It shows the monster in its action pose, its name, "Employee #4", its first-day quote ("Is the helmet deductible?") and a HIRED stamp.
  - A **new type** adds "NEW SPECIES" foil and fills its Yearbook page (PRIYA-05).
  - **Tap anywhere** to file it.
  - The **first hire of a new company** also shows "Posted to the Heart of Basement".
- **Why it works:** the first moment of ownership is the start of attachment to a character. Gacha games spend their biggest animation here.
- **Presentation only.**

### PRIYA-13 · Low · Juice · S: the unlock memo

- **Observed:** the memo opens quietly. Doc 35 open question 3 asks whether it should get the Away sheet's stamp slam.
- **Design:** yes. The Approved stamp slams (`v8-slam` exists) with the `stamp` sound. When two or more departments open at once, each line's "Show me" fades in 120 ms after the last.
- **Why it works:** a new department is a reward. Let it sound like one.
- **Presentation only.**

### PRIYA-14 · Medium · Collection · S–M: a Company Roadmap page

- **Observed:** long goals are one chip (`longGoal` picks the single best). Upcoming departments are one dashed chip per screen. Marcus's D3–D5 dead zone (1.1–3.5 h) has no visible next thing.
- **Design:** a **Roadmap** page in Company, a scrapbook spread:
  - **The next 5 milestones as silhouettes with a progress line each:**
    - next dungeon clear ("Crypt Annex · 2/6");
    - next Lord (a dark polaroid with a "?" seal);
    - next department ("Strategy Board · after Dungeon 3");
    - next rank perk ("Rank 4: supervisors hold 12 h");
    - the closest Case Files page.
  - **A Board of Directors portrait wall** with 6 frames.
  - **The current season** (PRIYA-09).
  - Tapping any item goes there. Home's Long chip gets a small "Roadmap ›" link.
- **Why it works:** a visible tower of goals (Royal Match's castle, Monopoly GO's landmark list) keeps the next peak in view through a long stretch. It's cheap because every number already exists in `goals.ts`, `unlocks.ts` and `album.ts`.
- **Presentation only.**

### PRIYA-15 · Medium · Hook · M–L: late-game novelty

- **Observed:**
  - Themes cycle every 6 dungeons.
  - `dungeonName` caps the numeral at three, so Dungeon 13, 19, 25 … are all "Basement III" (`m20-home.png`, `data05.ts`).
  - Champions return as "Elite".
  - After 7.2 h no department opens, and after 27.3 h no rank does (Marcus §4).
- **Design:**
  1. **Each cycle has a remix,** a named modifier on its theme:
     - Basement II "Flooded" (water tiles slow the party);
     - Basement III "Haunted" (memos can be cursed);
     - and so on.
     Add one new art accent per cycle (a sticker overlay on the header).
  2. **Real numerals** (Basement IV, V …), or fiscal years ("Basement · FY3").
  3. **Recurring rivals:** an escaped champion keeps its name and returns two dungeons later with a title earned from history ("Dame Tessa, the Unreasonably Persistent"). Doc 02's persistent-rivals expansion is the source. Beating a rival files a gold Special Case.
- **Why it works:** novelty is the scarcest resource in a long idle game, and names and rivals give stories to tell.
- **Rule changes;** they depend on MARCUS-01/-03 giving the late game a wall to put rivals on.

### PRIYA-16 · Medium · Juice · S: a trap streak counter

- **Observed:** consecutive trap landings look the same as a single one.
- **Design:**
  - When the party lands on your traps on consecutive rolls, a small **"Combo ×2 / ×3 / ×4"** badge grows on the raid header with a rising pitch.
  - It breaks on a non-trap landing with a soft fizzle, no penalty.
  - The statement records the best combo ("Best combo: ×4").
  - A Daily Briefing objective kind "Hit a ×3 combo" can use it.
  - **Display only:** no damage bonus, so it can't feed MARCUS-15's chain runaway.
- **Why it works:** combo counters turn luck into a story ("I got a ×5!") at zero balance risk.
- **Presentation only** (plus an optional objective kind).

### PRIYA-17 · Medium · Social · M: share cards

- **Observed:** nothing leaves the device but a layout code.
- **Design:**
  - **What to share:** a "Share" stamp button on four paper objects:
    - the Quarterly Statement (with the hero quote);
    - a promotion certificate;
    - a Case Files page with CASE CLOSED;
    - a Remodel layout (blueprint, synergy count and the layout code printed on the card).
  - **How:** each renders locally to a 1080×1350 PNG in the scrapbook style, with the game's name and the live URL in the footer. It uses `navigator.share` where available, else a download.
  - **Privacy:** no player data beyond the company name they chose, no tracking parameters.
- **Why it works:** people share jokes and achievements, and this game *makes* jokes. Each card is free word of mouth that the player chose to send.
- **Presentation only.**

### PRIYA-18 · Low · Social · M: Inspection Tours

- **Observed:** layout codes can be pasted into your own Remodel, and that's all.
- **Design:**
  - In Remodel, a **"Run an Inspection Tour"** box: paste a friend's code, and the game runs 10 seeded raids (the same 10 parties for everyone, from a weekly seed) against that layout with a standard crew.
  - It prints a scorecard: "Held 7/10 · best combo ×4 · Inspector's note: 'Alarmingly efficient.'"
  - Your own layout gets the same tour, so two friends can compare cards (shared with PRIYA-17).
  - No server, no leaderboard, no rewards beyond a sticker.
- **Why it works:** Coin Master's social pull without the revenge loop. It's an asynchronous brag that respects a solo game.
- **New mode,** offline. It uses the existing deterministic simulation.

### PRIYA-19 · Medium · Juice · S: "So close" on a loss

- **Observed:** a loss shows WRITTEN OFF, "The heroes got away with it.", Theft −128 gold and a Get Stronger list (`a1-12-Statement.png`). The engine knows how close it was; the card doesn't say.
- **Design:**
  - When the last standing hero ended under 25% HP, the headline becomes **"So close: Dame Tessa escaped with 9% HP."**
  - A one-line cause picked from data that already exists: "The Mini-boss room was unstaffed" or "One Spikes level more would have done it" (Get Stronger's first row).
  - Play `lose`, then a softer "noted" tick.
  - **Never** offer a paid or ad retry, and never auto-start the next raid faster after a loss.
- **Why it works:** honest near-miss information turns a loss into a plan (Royal Match's "so close"), and the player leaves with a goal instead of a grudge.
- **Presentation only.**

### PRIYA-20 · Medium · Loop · S: watching Auto-continue is slow

- **Observed:**
  - A 24-tile raid at 4× under Auto-continue took about 75 s (state watcher: turn 5 to the statement in ~66 s, the final battle ~20 s).
  - At 1× a raid is several minutes.
  - Doc 02 already lists 8×, 16× and instant resolution as possible mastery options.
- **Design:**
  - Once a dungeon is cleared, its replay raids and supervised re-runs get an **"8×"** chip.
  - After rank 5, a **"File it" (instant)** button resolves a replay raid straight to the statement.
  - Frontier raids keep 1–4× so the first time through is watched.
- **Why it works:** automation as a reward for mastered content (doc 02 pillar). It respects the player's time where watching no longer teaches anything.
- **Light rule** (a mastery gate on a speed option).

### PRIYA-21 · Low · Hook · S: a golden cookie

- **Observed:** Home never moves on its own.
- **Design:**
  - Once every ~10–20 minutes of Home time, a lost intern sticker wanders across the floor plan for ~20 s ("Is this the way to Accounts?").
  - Tap it for a small tip: a Red Tape token, a few bones or 2% of an hour's supervisor gold.
  - It never appears during a raid. Missing it costs nothing, and the next one comes later.
- **Why it works:** Cookie Clicker's golden cookie rewards attention without punishing absence, and it gives Home life.
- **New rule** (tiny).

### PRIYA-22 · Medium · Loop · S: "Since you left" headlines

- **Observed:** the away sheet (`m8-open.png`) lists gold, souls, gems, gear and per-dungeon gold. It's satisfying, but it's numbers.
- **Design:**
  - Above the amounts, up to three paper clippings from what the supervisors did:
    - "Basement's supervisor repelled 14 parties";
    - "Velvet reached level 17";
    - "3 new Case Files" (supervised raids can file cards);
    - "A Board Meeting envelope arrived" (PRIYA-08).
  - **Gear found +56** becomes "56 pieces of gear: 2 rare" with the two rare icons. A wall of commons is noise.
- **Why it works:** returning players want to know *what happened*, not only *how much*. It's AFK Arena's chest with a newspaper.
- **Presentation only** where the data exists; supervised filing would be a rule.

### PRIYA-23 · Medium · Juice · S: board legibility under load

- **Observed:**
  - At 4×, up to three event toasts stack over the top-right of the board, covering boss-room labels (`a1-t0050.png`).
  - The ticker overflows into the Autopilot row (`a1-t0100.png`: "…(+12 ticket gold) Surprise Floor Spikes (Lv 2)! Deal damage…" runs behind the buttons).
  - A 4-hero party's names collide on the raid header ("JustiMisteShadMagis", `v10-10-RedTape.png`).
  - The board is taller than the space, so boss-room sticky notes overlap tiles ("The Dungeon Heart" over a vault toast, `h1-06-LEVEL.png`).
- **Design:**
  - One toast at a time, queued, at most 1.2 s each at 4×.
  - Clamp the ticker to two lines.
  - Show 4+ party members as overlapping portraits with initials, and the full names in Party file.
- **Why it works:** juice only works when the eye can follow it.
- **Presentation only.** Overlaps the v0.8 board-readability work.

### PRIYA-24 · Medium · Event · S: v0.10 Workplace Incidents. Let the player answer one.

- **Observed** (on `v10-int`): an incident is telegraphed a turn ahead with a NEXT TURN stamp (`v10c-21-Performancereview.png`). It is green, crimson or neutral, with at most 3 per battle. The player can watch but not respond. MARCUS-12 shows battles stop deciding raids at ~D8.
- **Design:**
  - When a **crimson** incident is telegraphed while playing by hand with a Red Tape token, a 44 px chip appears: **"Lose the paperwork (1 Red Tape)"**. It cancels that incident, and a shredder animation plays.
  - Once per battle, sharing the token budget with the complaint. Autopilot never spends it.
  - The statement tallies "Incidents: 2 helped you, 1 helped them".
- **Why it works:** a telegraph without a response is a spectator moment; a telegraph *with* a response is a decision (Tommy's "sway the tides").
- **Light rule.** Simulate with the doc 40 harness; keep it after the MARCUS-01 balance pass, so it matters at depth.

### PRIYA-25 · Low · Collection · M: gear sets, later

- **Observed:** gear has rarities, Forge levels and mastery, and no sets. MARCUS-01 shows crew power stops deciding raids at ~D8.
- **Design:**
  - Office-supply sets of 3 slots:
    - *the Stapler Set*: 2 pieces give +5% crit, 3 give "every third hit staples (stun)";
    - *the Ergonomic Set*: 2 give +8% HP, 3 heal 2% a turn.
  - Set pieces get a ribbon on their icon. The Gear tab shows set progress per monster.
- **Why it works:** sets give drops a target. But only do this after MARCUS-01; otherwise it's a collection of things that don't matter.
- **Rule change.**

### PRIYA-26 · Low · Loop · S: the early loss streak

- **Observed:** my fresh company reached raid 3 of Dungeon 1 with 4 monsters and the Mini-boss desk empty ("nobody posted: they walk through"). Under Auto-continue it lost The Pocket Patrol more than once before winning, with theft on each loss (`a1-12-Statement.png`, `a1-strip.png`). The Now goal pointed at a trap upgrade, not the empty desk.
- **Design:**
  - After the first loss on any dungeon where a boss desk is empty, the statement's Get Stronger list leads with "Staff the Mini-boss room (free: you have 0 idle monsters, hire one for 54 gold)".
  - The Now goal does the same until it's staffed.
  - Auto-continue's `autoContinuePrep` already hires and posts; check it also fills boss desks before raid 3.
- **Why it works:** losing in the first 10 minutes to a cause you can't see is the most common early churn.
- **Presentation and goal-ordering only.**

---

## 8. The X factor plan

These are the 5–8 changes most likely to make Dungeon Architect compulsive in the healthy sense: you come back because something good is waiting, you stop on a high, and every session contains a peak. They're ranked by expected effect per unit of effort.

1. **Make the peaks loud (PRIYA-01, -03, -12, -13).** The Grand Opening ceremony on every dungeon clear, plus the sound pass (win and lose stingers, dice, stamps, reveals) and the hire polaroid. This is the biggest gap between what the game *pays* and what it *feels like*, and it's all presentation.
2. **Give the roll anticipation (PRIYA-02, -16, -19, -23).** Hope pips, a delayed reveal, Bullseye and So-close, the combo counter, an honest near-miss on losses, and a board the eye can follow. This is the minute-to-minute "one more roll", with no new rules.
3. **Open the albums (PRIYA-04, -05).** Case Files from Dungeon 2 with a NEW FILE pop in every raid (with MARCUS-06), and the Staff Yearbook for the 336 looks. Two visible sets the player fills just by playing, built on art that already exists.
4. **Put one peak in the first session (PRIYA-10, -26).** A shorter or stamped Dungeon 1 and a pointer at the empty boss desk. Tommy's call on the numbers.
5. **Respect the player's time (PRIYA-06, -07, -22).** The Clock-out shift report, a 12 h cap with a taper, a punch card instead of a breakable streak, and "Since you left" headlines. This is the ethical core, and it's also what makes tomorrow's visit feel good.
6. **An appointment with a choice (PRIYA-08).** Board Meeting envelopes twice a day: the reason to open the app every few hours, and Tommy's "sway the tides" at the raid level, where it still matters.
7. **A calendar (PRIYA-09, -14).** Rotating Fiscal Seasons with a milestone track and no FOMO, shown on a Company Roadmap that keeps the next five goals in view.
8. **Brag objects (PRIYA-17).** Share cards for the statement, the promotion, a closed case and a layout.

**Rough build order:**

| Step | Contents | Gate |
|---|---|---|
| **A: v0.10.x, presentation only (S each)** | PRIYA-03 sound, -02 roll anticipation, -23 board legibility, -12 hire polaroid, -13 memo stamp, -19 So close, -26 boss-desk pointer, -16 combo counter (display only) | Lead review; no balance work |
| **B: v0.11, the peaks and the albums (M)** | PRIYA-01 Grand Opening, -04 NEW FILE pop + the Case Files rollout move (with MARCUS-06), -05 Yearbook (set rewards behind Tommy's yes), -14 Roadmap, -06 shift report, -22 headlines | Tommy approves -04's rollout move and -05's rewards |
| **C: rules that need Tommy and the Marcus balance pass** | PRIYA-07 cap and punch card, -10 Dungeon 1 length, -08 envelopes, -24 incident response, -20 fast-forward mastery | Simulate after MARCUS-01/-02/-15, so new rewards and directives don't feed the runaway |
| **D: features (L)** | PRIYA-09 seasons, -15 remixes and rivals, -17 share cards, -18 Inspection Tours, -21 golden cookie, -25 gear sets | After B and C prove the peaks land with Tommy's playtest |

Measure each step with Tommy's playtest first, not this review. Then add a few cheap local counters behind a debug flag, never sent anywhere: session length, sessions per day, raids before stopping, and where players quit in the first 15 minutes. Those tell us whether a step worked. A persona and a scripted browser can't.

---

## Appendix: screenshots cited

All are in `/tmp/claude-0/s/497567161513/scratchpad/priya/` (not committed):
- **First session:**
  - `f01-first.png` (first Home), `f02-now.png` (Hire), `f03-hire-250ms.png` (Hired ✓), `f04-raid-open.png` (Incident Report);
  - `f05-roll-250.png`, `f05-roll-1650.png` and `f05-roll-3s.png` (the roll);
  - `h1-04-supervisor.png` (build site), `h1-05-Memo.png`, `h1-06-LEVEL.png` and `h1-end.png` (card shrine).
- **Early raids:**
  - `h2-10-Skip.png` (battle), `h2-12-Statement.png` (win), `h2-13-IncidentReport.png`, `h2-16-Reward.png` (memo choice);
  - `a1-t0050.png` and `a1-t0100.png` (Auto-continue board), `a1-12-Statement.png` (loss), `a1-strip.png` (retries of raid 3).
- **Mid and late game:**
  - `m8-open.png` and `m8-collect-400.png` (away sheet), `m8-home.png`, `m8-crew.png`;
  - `m20-home.png` (Basement III);
  - `sb-casefiles.png` (Case Files).
- **v0.10:** `v10-10-RedTape.png` (nudge bar, name collision), `v10b-12-complaint.png`, `v10c-13-Allout.png` (stances), `v10c-21-Performancereview.png` (incident telegraph).
- **Scripts:**
  - `/tmp/claude-0/s/497567161513/scratchpad/pw/drive.cjs` (step runner), `play.cjs` (scripted play loop) and `watch.cjs` (save-state watcher);
  - each takes `PORT` and `FIXTURE` (a golden save loaded before the app starts).

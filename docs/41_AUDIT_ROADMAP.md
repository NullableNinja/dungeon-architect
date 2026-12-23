# 41 · Audit roadmap: six reviews merged into one ranked plan

**Change:** `20261224-claude-audit-roadmap-001` · **Base:** `claude/focused-ptolemy-0g8hln` at `5110bae` (v0.9.1 live plus the six audits) · **Author:** Claude in the role of senior producer, compiling the overnight panel for Tommy.

**Inputs, each read in full:**
- [Rex, QA and stress](audits/2026-12-24-rex-qa.md) (REX-01 to REX-16);
- [Vera, exploits and security](audits/2026-12-24-vera-exploits-security.md) (VERA-01 to VERA-11);
- [Marcus, systems, balance and pacing](audits/2026-12-24-marcus-systems.md) (MARCUS-01 to MARCUS-18);
- [Priya, retention and the "X factor"](audits/2026-12-24-priya-retention.md) (PRIYA-01 to PRIYA-26);
- [Jun, guidance, IA and accessibility](audits/2026-12-24-jun-ux-a11y.md) (JUN-01 to JUN-30);
- [Dana, a fresh player's fun and tone](audits/2026-12-24-dana-fresh-player.md) (DANA-01 to DANA-20).

**Context:** [docs/38](38_V09_DECISIONS.md) (decisions already made), [docs/35](35_FEATURE_ROLLOUT.md) (the rollout), and docs/40 (v0.10 battle controls, on the local branch `v10-int` at `a0487f7` only).

**What this document is:** a decision aid. It changes no code and approves nothing.
- Every row marked "Rule: yes" is a material gameplay change and needs Tommy's approval (AGENTS.md).
- Fun claims come from personas and automation. They are evidence for Tommy and real players to judge, not a verdict.

**One new measurement made for this roadmap:** a scratch merge of `v10-int` (`a0487f7`) onto `5110bae` ran the full suite.
- Only `PROJECT_LEDGER.md` conflicted.
- **1 test failed:** `tests/v05-economy.test.ts` › "keeps the first hours on the designed curve". The guard expects monster #20 by 3.05 h and got **3.41 h**.
- The same test passes on `5110bae` alone (2/2). The v0.10 branch was green on its own base (`v09-int`), because this 3.05 h guard came in with the v0.9 Remodel ruling.
- `tests/v091-polish.test.tsx` was excluded because the scratch environment lacked `jsdom`. 1,295 other tests passed.
- This is the "failing pacing test" that v0.10 integration must resolve (T-1 in §4).

---

## 1. Executive summary

**The state of the game:**
- **The first 7–9 hours are a real management game.** Up to about Dungeon 6, crew strength, traps, gold allocation and supervisors all matter. Dungeon 1 lands on its 30–45 min target (0.66 h), and the D3–D5 walls bite at about 2 h each (Marcus §3).
- **The engine is robust.** Rex ran 1,926 raids with every player action randomly interleaved (66 k steps), 6,498 mutated saves and 10 buyout loops: 0 crashes, 0 invariant breaks and one hang. Vera found no XSS sink, no secrets and 0 dependency vulnerabilities. Long sessions show no memory or timer growth.
- **The writing and the papercraft art are the product's strongest assets.** Dana's review: ★★★½, "funnier than it has any right to be". Her peaks were the Incident Report, the APPROVED statement, the chest flip and herding a party by hand.
- **The biggest payoffs are the quietest moments.** A dungeon clear is one paragraph below the fold (Priya's juice score 1/5; Dana nearly missed hers). The win and lose stingers exist but are never played. A hire is a greyed button. Case Files, the best collection, sits behind a buyout no rational player takes.
- **From about Dungeon 8 (11 h), the board decides everything, and progression stops arriving.**
  - Doubling crew stats changes the win rate by 0 points.
  - Gold income runs from 11 k/h to 3 × 10¹³/h.
  - A player who remodels every board into trap rows reaches D196 in 40 h.
  - Hero HP overflows to Infinity at D97, which that player reaches at about 27 h.
  - The late game gets *easier* the longer you play (win rate 54% → 93%).
  - Progression stops arriving: no department opens after 7.2 h and no rank after 27 h. The Investor Buyout is strictly dominated at every depth tested, so four departments stay locked.
- **Guidance exists, but the joins between its parts are broken.**
  - "Show me" switches tabs and points at nothing.
  - Eight v0.8–v0.9 systems have no explanation at all, and two explainers contradict the rollout.
  - The Now goal can point at a 268-gold upgrade while 9 monsters sit idle.
  - Shared dialogs don't manage focus, and the wallet reads "410" to a screen reader.
- **There are two data-loss paths and a few stalls.**
  - A second tab silently overwrites the save, and it doubles as a save-scum tool.
  - A full storage quota stops saving with only a 2.6 s toast.
  - Auto-continue stalls after Relocate team.
- **v0.10 battle controls** are built and tested, but they fail one pacing guard once merged onto the current branch. They also tune a layer that stops mattering at D8.

**The 3 biggest risks:**
1. **Data loss and trust.** Two tabs, or a restored old phone tab, revert hours of play without a message, and they let players scum every raid (REX-01, VERA-04). A full quota loses progress silently (VERA-09).
2. **A runaway balance that makes later work cosmetic.** Every late hook the panel proposes (Directors, gear sets, envelopes, stances, incident responses) only matters if battles decide raids again. Without MARCUS-01/-02/-15, v0.10 and any new rewards are decoration, and the D97 overflow is reachable.
3. **First-session churn.** The first clear lands at the edge of a normal session and is barely shown. The Dungeon 2 wall at about 40 min is where Dana "would have quit on a commute" (fun 3/10). It is broken only by playing by hand, which autopilot has just taught her not to do.

**The 3 biggest opportunities:**
1. **Make the existing peaks loud.** The Grand Opening, the sound pass, roll anticipation, the hire polaroid and "So close" are almost all presentation only and S–M in effort. They close the largest gap between what the game *pays* and what it *feels like*.
2. **The albums are already built.** There are 231 Case Files cards and 336 monster looks. Opening Case Files early with a NEW FILE moment, and adding a Staff Yearbook, gives two visible "complete the set" pulls with no new art.
3. **Reward playing by hand.** Herding a party into the spikes is the game's skill expression and Dana's best moment of the hour. Crediting it, cueing it and giving it a raid-level choice (Board Meeting envelopes) is the healthy answer to Tommy's "sway the tides of battle".

**The recommended path.**
- **v0.9.2 (this week):** ship small, safe fixes:
  - the two-tab lock, the overflow guards, the hang and quota fixes, the Auto-continue stalls;
  - the reduced-motion toasts and the stray vibration;
  - the wrong explainers;
  - the Remodel exploit caps, with Tommy's yes.
- **v0.10:** merge the battle controls and fix the failing guard, but release them **only together with one simulated balance pass**:
  - board fatigue;
  - a fire code for trap rows;
  - gold find that doesn't sum;
  - stance safety under Auto-continue;
  - all measured with a simulator that plays the real rollout.
- **v0.10.1 and v0.10.2:** juice, then clarity and accessibility. Both are presentation only and can be built in parallel with the balance pass. The Grand Opening, roll anticipation and first-session fixes come first.
- **v0.11:** the guidance engine (Spotlight, next-step helper, one queue) and the albums.
- **v0.12+:** the new rules: envelopes, seasons, remixes and rivals, share cards. Each is measured against Tommy's playtest, not against these personas.

---

## 2. Master list (deduplicated, ranked)

### How to read it

| Column | Meaning |
|---|---|
| **ID** | Master ID, in rank order. R-001 is the top item. |
| **Cat** | Bug = Bug fix · Exploit = Exploit fix · Sec = Security · Bal = Balance & mechanics · UI = UI tweak · UX = UX & guidance · A11y = Accessibility · Juice = Juice & feel · Feat = New feature · Tone = Content & tone. |
| **I** | Player impact, 1–5. |
| **R** | Reach (how many players hit it), 1–5. |
| **E** | Effort: S = 1 (about a day or less), M = 3 (a few days), L = 8 (one to three weeks). |
| **Score** | (I × R) ÷ E. |
| **Rule** | Whether it changes gameplay rules. "yes" needs Tommy. "rollout" means it changes when a department opens, which is Tommy's schedule (docs/35). |
| **⬆ / ⬇** | A judgment override of the score order. The reason is in the Deps / notes column. |

**Merges made** (the same issue raised by more than one reviewer):
- Two-tab overwrite: REX-01 + VERA-04 → R-001.
- Save storage and backups: REX-09 + VERA-09 → R-004.
- The first-session peak: PRIYA-10 + PRIYA-26 + JUN-04 + DANA-01 + DANA-02 → R-007.
- Quiet payoffs: PRIYA-01 + PRIYA-03 + PRIYA-13 + Dana's missed clear → R-008.
- Case Files behind the buyout, and the rollout table: MARCUS-06 + MARCUS-10 + PRIYA-04 + Dana → R-011.
- Board legibility and the clipped punchline: PRIYA-23 + DANA-04 → R-013.
- Popup stacking: REX-11 + JUN-05 + DANA-12 → R-023.
- Build-site and memo walls: VERA-01 + VERA-07 → R-024.
- "So close" and the loss cause: PRIYA-19 + DANA-13 → R-015.
- Hire and Exit Interview polaroids: PRIYA-12 + DANA-15 → R-014.
- Theft: VERA-06 + MARCUS-14 → R-054.
- Battle presentation: PRIYA-11 + DANA-16 → R-062.
- Late novelty: PRIYA-15 + MARCUS-03 (proposal 2) + DANA-20 → R-096, with the numerals split out as R-068.
- Name collisions: JUN-13 + JUN-17 → R-045.
- Contrast: JUN-26 + DANA-14 → R-048.
- Copy errors: JUN-20 + DANA-19 → R-066.
- Simulator crash: REX-16 + MARCUS-17 (crash part) → R-097.
- "Show all features" changes rules: VERA-03 → R-051. Jun's tips proposal adds only that the toggle should switch Tips off.

### The ranked list

| ID | Title | Sources | Cat | I | R | E | Risk | Score | Rule | Deps / notes |
|---|---|---|---|---|---|---|---|---|---|---|
| R-001 ⬆ | Two tabs: the stale tab overwrites the save (also a save-scum and stance-peek tool) | REX-01, VERA-04 | Bug | 5 | 2 | S | Med | 10.0 | no | Data loss: top regardless of score. A Web Lock with a read-only "open in another tab" banner, plus a `rev` counter in the envelope and a `storage` listener as backstop. It also closes the v0.10 stance peek (2/20 → 6/20). |
| R-002 ⬆ | Hero HP overflows to Infinity at D97; gold past 2⁵³ | MARCUS-04 | Bug | 5 | 2 | S | Med | 10.0 | yes (clamp only) | Overflow: top. Finite guards and a no-NaN invariant to D200 need no approval. Clamping the hero step past D60 changes the curve beyond D60. |
| R-003 ⬆ | A huge `itemDust` hangs every Collect forever | REX-10 | Bug | 5 | 1 | S | Low | 5.0 | no | Hang: top. Clamp to [0, 1) in repair, and cap the per-claim count in `grantManagerGear`. |
| R-004 ⬆ | One bad currency refuses the whole save; crash backups pile up until the quota is full; silent save loss | REX-09, VERA-09 | Bug | 4 | 1 | S | Low | 4.0 | no | Data loss: top. Let `sanitizeCompany` repair gold, souls and rank; keep 2–3 backups and prune the rest; "Restore previous save"; a persistent banner on a failed write; `navigator.storage.persist()`. |
| R-005 ⬆ | Late-game Gear and Crew tabs freeze the main thread (4.4 s; 18.7 s at 4× throttle) | REX-04 | Bug | 4 | 2 | S | Low | 8.0 | no | Android not-responding range: v0.9.2. Render the first 60 cells with "Show more" (doc 32 §4.2); full windowing is M later. The hard inventory cap is Decision 4. |
| R-006 ⬆ | Board fatigue: traps deal % of max HP, so from about D8 the crew doesn't matter and gold has one answer (tiles) | MARCUS-01, MARCUS-11 | Bal | 5 | 4 | M | High | 6.7 | yes | Keystone: almost every late-game and v0.10 item depends on it. Simulate together with R-010 and R-025, after R-078. A 30% floor is the starting knob. |
| R-007 ⬆ | The first session has no peak and teaches passivity: empty boss desk, raid 3 losses, no premise, autopilot into the D2 wall | PRIYA-10, PRIYA-26, JUN-04, DANA-01, DANA-02 | UX | 5 | 5 | M | Med | 8.3 | partly | Every new player: ranked up. Parts: (a) the Now goal leads with the empty boss desk, "Staff it" on the threat row, a Spotlight on the first Home; (b) open on the Incident Report with a one-line premise, and offer the orientation to new companies; (c) "Try this one by hand" at the three-loss pause; (d) Dungeon 1 length (Decision 7, rule). |
| R-008 ⬆ | Quiet payoffs: the dungeon clear is a paragraph, win and lose stingers never play, landings, reveals and memos are silent | PRIYA-01, PRIYA-03, PRIYA-13, Dana diary 0:24 | Juice | 5 | 5 | M | Low | 8.3 | no | X-factor #1: ranked up. A Grand Opening ceremony that reuses the promotion overlay, plus the sound and stamp pass. |
| R-009 | Roll anticipation: hope pips, a delayed reveal, Bullseye and So-close, a card deal | PRIYA-02 | Juice | 4 | 5 | S | Low | 20.0 | no | Cosmetic: the seeded value is unchanged. |
| R-010 | Gold find sums every posted monster's gear with no cap (+2,120% at 20 h) | MARCUS-02 | Bal | 4 | 4 | S | Med | 16.0 | yes | Ships inside the R-006 pass. Company bonus plus the best two monsters, soft cap about +300%. |
| R-011 | Rollout re-table: Case Files early with NEW FILE arrivals; Item Audits at the first L100 item; Divisions at D10; split the D4 bundle | MARCUS-06, MARCUS-10, PRIYA-04, Dana | Bal | 4 | 4 | S | Med | 16.0 | rollout | Marcus says D3, Priya says D2: Decision 12. The D4 split (Remodel to D5) changes pacing, so it goes in the v0.10 pass. The rest ships in v0.11. |
| R-012 | Labels that lie and free actions nobody finds: "Hire · Free" on every card; free training with no badge | DANA-08, DANA-09 | UI | 3 | 5 | S | Low | 15.0 | no | Badge Company on a free level or promotion; the Now chip deep-links to the control. |
| R-013 | Board legibility: stacked toasts, the narration strip clipping the punchline, 4-hero name collisions | PRIYA-23, DANA-04 | UI | 3 | 5 | S | Low | 15.0 | no | One toast at a time; the flavour line first, 3 lines; overlapping portraits. |
| R-014 | Hire moment: a "Welcome aboard" polaroid, including the Exit Interview hero | PRIYA-12, DANA-15 | Juice | 3 | 5 | S | Low | 15.0 | no | Pairs with R-060 (NEW SPECIES foil). |
| R-015 | Losses don't say why: "So close" plus a one-line cause | PRIYA-19, DANA-13 | Juice | 3 | 5 | S | Low | 15.0 | no | Never offer a retry for sale, and never speed up the next raid after a loss. |
| R-016 | Two explainers contradict the rollout (Forge "at rank 3"; Fine-Tuning before the Strategy Board) | JUN-03 | UX | 3 | 5 | S | Low | 15.0 | no | Copy and explainer mapping; Jun flags it as a note for Tommy. v0.9.2. |
| R-017 | Coach chips cover the controls; the fork line is generic; Skip has no confirmation | JUN-06 | UX | 3 | 5 | S | Low | 15.0 | no | Optional shrine, build and memo chips follow. |
| R-018 | Disabled buttons give no reason (Promotion, Fill, Roll during a fork, Next dungeon …) | JUN-09 | UX | 3 | 5 | S | Low | 15.0 | no | The Treasury's "Need 11 more gems" pattern everywhere. |
| R-019 | Fork and memo choices have no good/bad cue and no share of HP | JUN-16, MARCUS-13 (Auto-path sticker) | UI | 3 | 5 | S | Low | 15.0 | no | ✓/✗ glyphs, "~8% of their HP", an "Auto-path pick" sticker. |
| R-020 | Verbatim repeats: trap flavour on every hit, Security's line on every loss, the courier, default win quotes | DANA-05 | Tone | 3 | 5 | S | Low | 15.0 | no | Flavour on the first hit per raid; pools of 6–10 lines with no repeat within N; dedupe within a party. |
| R-021 | Auto-continue stalls silently after Relocate team | REX-02 | Bug | 3 | 4 | S | Low | 12.0 | no | Re-arm the countdown when `nextStaffed` flips. v0.9.2. |
| R-022 | The Auto-continue pause reason sits below the fold | REX-07, DANA-02 (offer) | UI | 3 | 4 | S | Low | 12.0 | no | A sticky banner. R-007(c) adds "Try this one by hand" there. |
| R-023 | Popups stack: an explainer over the away sheet, the Orientation offer, NEW POLICY sheets | REX-11, JUN-05, DANA-12 | UX | 3 | 4 | S | Low | 12.0 | no | v0.9.2: feed the away sheet and open drawers into `CalmContext` (the REX-11 bug). v0.11: one guidance queue. |
| R-024 | Remodel build-site and memo walls: free permanent levels (Dungeon 6 supervisor gold ×3.24) | VERA-01, VERA-07 | Exploit | 4 | 3 | S | Low | 12.0 | yes | `FRANCHISE.maximum` build 3, memo 2. Decision 1. |
| R-025 | Chain Reaction trap rows dominate (D5 50% → 95.8% for 0 gold; D196 at 40 h); every remodelled board hits the synergy income cap | MARCUS-15 | Bal | 4 | 3 | S | Med | 12.0 | yes | A fire code (at most 2 traps in a row), chains at 25% with one neighbour, income per *distinct* synergy. Simulate with R-006 and R-010. |
| R-026 | No natural stopping point: a "Clock out" shift report | PRIYA-06 | Feat | 3 | 4 | S | Low | 12.0 | no | Holds Auto-continue for one tap (a UI pause). A Settings toggle. |
| R-027 | Champions arrive with no build-up; the late threat read says RISKY and the champion dies on turn 3 | DANA-06, MARCUS-10 (champion preview) | Juice | 3 | 4 | S | Low | 12.0 | no | An intro card that autopilot pauses on once. The threat-read accuracy depends on R-006. |
| R-028 | A merge feels like downsizing (three in, one smaller number out, no moment) | DANA-07 | Juice | 3 | 4 | S | Low | 12.0 | no | A fusion reveal; honest "+X power per desk" before Confirm; a Fill prompt for the freed desks. |
| R-029 | Forge: about 30 single Upgrade buttons and a surprise gold cost | DANA-10 | UI | 3 | 4 | S | Low | 12.0 | no | "Upgrade worn gear" in one button; fix the Bones sheet copy. Dropping the gold cost would be a rule (not recommended before R-006). |
| R-030 | A monster can't be posted from its own Personnel file | JUN-11 | UI | 3 | 4 | S | Low | 12.0 | no | "Post to…" with the top 3 empty desks. |
| R-031 | Text under 12 px everywhere (tab labels 10.6 px, board notes 9 px) | JUN-23 | A11y | 3 | 4 | S | Med | 12.0 | no | Token edits; check 360 px for overflow. |
| R-032 | Offline cap: 8 h below rank 4, and nagging "collect before then" copy | PRIYA-07 (cap part) | Bal | 3 | 4 | S | Med | 12.0 | yes | Reviewers disagree (MARCUS-07: keep the caps). Decision 9: the copy now, the cap in the v0.10 pass, no taper. |
| R-033 ⬆ | Dialogs don't take, trap or return focus | JUN-21 | A11y | 4 | 1 | M | Med | 1.3 | no | Locks keyboard, switch and screen-reader users out of every drawer, and it is one shared component: ranked up into the v0.10.2 pass. |
| R-034 ⬆ | Accessible names and roles (wallet "410", silent dots, 8 name mismatches, 200 buttons with `role="listitem"`) | JUN-22 | A11y | 4 | 1 | M | Low | 1.3 | no | Same reason as R-033. Mostly moving attributes. |
| R-035 | Trap combo counter ("Combo ×3"), display only | PRIYA-16 | Juice | 2 | 5 | S | Low | 10.0 | no | No damage bonus, so it can't feed R-025. |
| R-036 | The rollout leaks: Temp Agency in the Staffing plan from minute one; the voucher box before any raid | JUN-14 | UX | 2 | 5 | S | Low | 10.0 | no (gate) | Gating matches docs/35. Opening temps early instead is Decision 5. |
| R-037 | Opaque numbers (PWR, "1/3" vouchers, "62 changes", "holding 52", "GOLD 256.9%") | JUN-18 | UI | 2 | 5 | S | Low | 10.0 | no | The copy in Jun's §5 table. The away hours are R-070. |
| R-038 | The Interim Supervisor chip breaks into a column at 390 px | JUN-19 | UI | 2 | 5 | S | Low | 10.0 | no | — |
| R-039 | v0.10: stances persist under Auto-continue while their sign flips by tier; no recommended stance; Skip during the intro picker is untested | MARCUS-12, REX (v0.10 note), docs/40 §6 | Bal | 3 | 3 | S | Low | 9.0 | yes | A recommended stance from a scratch-seed re-simulation; "use recommended" under Auto-continue; stances shown on its confirmation. R-001 closes the two-tab peek. |
| R-040 | The Remodel tray sells traps 13–19× below the Manage drawer's escalating price | VERA-02 | Exploit | 3 | 3 | S | Low | 9.0 | yes | `max(flat, addTrapPrice)`. Decision 1. |
| R-041 | Hand-herded wins aren't credited: a "Your calls" row on the statement | DANA-03 | Juice | 3 | 3 | S | Low | 9.0 | no | Shown only when the player chose. Feeds X factor #2. |
| R-042 | Hand-lettered fonts for body copy and buttons; no readable-text setting | JUN-24 | A11y | 3 | 3 | S | Low | 9.0 | no | Nunito for buttons and bodies; a "Readable text" switch. |
| R-043 | Watching Auto-continue is slow: 8× and instant "File it" for cleared replays | PRIYA-20 | Feat | 3 | 3 | S | Med | 9.0 | yes | ⬇ Scheduled late (v0.12): it raises replay-farm gold per minute (the X-11 replay gap Tommy left open), so measure it after R-006. |
| R-044 | The Daily Briefing streak resets on one missed day | PRIYA-07 (streak part) | Bal | 2 | 4 | S | Low | 8.0 | yes | A punch card that never resets. Decision 8. |
| R-045 | Name collisions: Auto-merge (two meanings), voucher, Remodel, Managers/Supervisors, Blacksmith/Forge, Board | JUN-13, JUN-17 | UI | 2 | 4 | S | Low | 8.0 | no | "Merge staff" and "Merge gear", and so on. |
| R-046 | The glossary (24 terms and a working `Term` component) is mounted nowhere | JUN-08 | UX | 2 | 4 | S | Low | 8.0 | no | Add the R-075 terms. |
| R-047 | The return sheet counts gold but not news: "Since you left" headlines | PRIYA-22 | Juice | 2 | 4 | S | Low | 8.0 | no | Presentation where the data exists. Supervised filing of cards would be a rule. |
| R-048 | Contrast edge cases: tomato small text 4.46:1, focus ring 2.94:1, cream-on-cream chest names, promotion chips | JUN-26, DANA-14 | A11y | 2 | 4 | S | Low | 8.0 | no | Also the 36–38 px targets and the ✕ over the stamp. |
| R-049 | The Now goal points at small wins; no "what next" list (plus Jun's tip registry) | JUN-10, MARCUS-11 (weaker-half line) | UX | 4 | 5 | M | Med | 6.7 | no | A pure ranking function: free blockers, then untouched departments, then Get Stronger. v0.11, with R-050. |
| R-050 | "Show me" lands with no pointer, and one tap files the whole memo | JUN-01 | UX | 4 | 5 | M | Med | 6.7 | no | Spotlight micro-tours (Jun §3.2) plus a "New departments" tray. |
| R-051 | "Show all features" changes engine rules (Red Tape, Remodel and temps from raid 1; D5 about 8% faster) | VERA-03 | Exploit | 3 | 2 | S | Low | 6.0 | no | Restores doc 35's "presentation only" promise: the engine reads `isEarned`. v0.9.2. |
| R-052 | Reduced motion: level-up toasts never leave | REX-05 | Bug | 3 | 2 | S | Low | 6.0 | no | A timeout fallback. v0.9.2. |
| R-053 | Every automatic action vibrates the phone (about 2,000 buzzes an hour); a console error on every cold start | REX-06 | Bug | 2 | 3 | S | Low | 6.0 | no | Buzz only on user gestures. v0.9.2. |
| R-054 | Theft is opt-out (lock everything) and inert late (capped at one pot against 10¹³ banked) | VERA-06, MARCUS-14 | Bal | 2 | 3 | S | Med | 6.0 | yes | Decision 13. Scaling theft from the pot only makes sense after R-006. |
| R-055 | The Daily Briefing "merge" objective counts Forge item merges only | MARCUS-16 | Bug | 2 | 3 | S | Low | 6.0 | no | Count monster Mergers too (the rollout nudge already names them). |
| R-056 | Colour-only meaning: tile sides (tritan ΔE 17), the legend pill, gear rarity, empty desks | JUN-25 | A11y | 3 | 2 | S | Low | 6.0 | no | A ring pattern per side; a rarity letter on gear cells. |
| R-057 | Memos and explainers can't be found again | JUN-15 | UX | 2 | 3 | S | Low | 6.0 | no | A "Tips & memos" Handbook section. v0.11. |
| R-058 | v0.10 incidents can't be answered: "Lose the paperwork" (1 Red Tape) on a crimson one | PRIYA-24 | Feat | 2 | 3 | S | Med | 6.0 | yes | After R-006 and v0.10 data. |
| R-059 | Hire tab: 3 candidates against 16 open desks; temps explained in prose | DANA-18 | UI | 2 | 3 | S | Low | 6.0 | no | Desk count and "Hire 3". Dana's "visible temp row" conflicts with R-036 (Decision 5). |
| R-060 | No collection screen for the 336 monster looks: a Staff Yearbook | PRIYA-05 | Feat | 4 | 4 | M | Med | 5.3 | partly | Set rewards are a rule, kept modest, after R-006. |
| R-061 | No appointment with a choice: Board Meeting envelopes twice a day | PRIYA-08 | Feat | 4 | 4 | M | High | 5.3 | yes | Directives must be simulated against R-006 and R-025. Decision 10. |
| R-062 | Battles: no boss intro, no final-blow beat, an empty lower third; long passive boss fights | PRIYA-11, DANA-16 | Juice | 3 | 5 | M | Low | 5.0 | no | A momentum bar; 2× default for boss fights after the first. |
| R-063 | Home is a stack of cards above a small, covered 300 px board | JUN-12 | UX | 3 | 5 | M | Med | 5.0 | no | Give the board at least 55% of the viewport; dock OPEN FOR RAIDS. |
| R-064 | Card shrines come 5–6 times a raid; mostly "+20% stat" | DANA-11 | Bal | 3 | 5 | M | Med | 5.0 | yes | Fewer, chunkier picks with a skill guaranteed. Pairs with R-009's card deal. Simulate. |
| R-065 | No Content-Security-Policy, no referrer policy, frameable | VERA-10 | Sec | 1 | 5 | S | Low | 5.0 | no | The verified `<meta>` CSP (0 violations) and `no-referrer`. |
| R-066 | Copy errors and stale strings ("1 raids won", "monster jump", title "v0.5 Raid Board", truncated cells) | JUN-20, DANA-19 | Tone | 1 | 5 | S | Low | 5.0 | no | v0.9.2. |
| R-067 | No way to tell whether a release worked: local, debug-only counters | PRIYA §8 (measurement note) | Feat | 1 | 5 | S | Low | 5.0 | no | Session length, sessions a day, raids before stopping, first-15-min quit point. Never sent anywhere. Needed for the success metrics in §4. |
| R-068 | Dungeon names freeze at "III" (D13, D19 … are all "Basement III") | PRIYA-15 (numerals), DANA-20 | Tone | 2 | 2 | S | Low | 4.0 | no | Real numerals or fiscal years. The quick, presentation-only part of R-096. |
| R-069 | Collect-all chits fly off the top of the screen instead of into the wallet | REX-12 | Bug | 1 | 4 | S | Low | 4.0 | no | A stale selector since the v0.8 wallet chips. |
| R-070 | Away time shown raw and uncapped ("499,426 h") | REX-15, JUN-18 (part), JUN-20 (part) | UI | 2 | 2 | S | Low | 4.0 | no | Days past 48 h; "12 h+ (supervisors stopped at the cap)". |
| R-071 | The three-loss Auto-continue pause resets on reload | REX-08 | Bug | 2 | 2 | S | Low | 4.0 | no | Save `lossStreak` on the company. |
| R-072 | Career choice is blind; no measured preview | MARCUS-18 | UX | 2 | 2 | S | Low | 4.0 | partly | The preview is presentation; a free respec per buyout is a rule. |
| R-073 | The Investor Buyout is strictly dominated (never selling reaches D57; the best plan, D30) | MARCUS-05 | Bal | 4 | 3 | M | High | 4.0 | yes | Needs R-006 first (a run that walls). Decision 6. |
| R-074 | Session play is 2.3× faster per active hour; supervisors vanish after 12 h | MARCUS-07 | Bal | 3 | 4 | M | Med | 4.0 | yes | Supervisor hire growth 2.4 → 1.5; an active streak bonus. Decide with R-032. |
| R-075 | Eight v0.8–v0.9 systems have no Handbook page, explainer or glossary entry | JUN-02 | Tone | 3 | 4 | M | Low | 4.0 | no | Copy goes to the narrative owner. |
| R-076 | Long goals are one chip: a Company Roadmap page | PRIYA-14 | Feat | 3 | 4 | M | Low | 4.0 | no | Every number already exists in `goals.ts`, `unlocks.ts` and `album.ts`. |
| R-077 | Landscape phone: the raid board is a 30 px strip | JUN-29 | UI | 2 | 2 | S | Low | 4.0 | no | The S option: a "Best in portrait" card and a compact header. |
| R-078 | The pacing suite measures a different game (no rollout gating, no Directors, no Remodel player, no long-horizon guard) | MARCUS-17, MARCUS-03 (bands) | Bal | 3 | 4 | M | Low | 4.0 | no | ⬆ in sequence: the first task of v0.10, because every balance number depends on it. |
| R-079 | No late wall; ranks 8–12 unlock nothing that changes play | MARCUS-03 | Bal | 4 | 3 | M | Med | 4.0 | yes | Mostly emerges from R-006 and R-010. Rank rules (a 4th gate, a 2nd Director seat) come after. |
| R-080 | After a clock correction, supervisors and the Briefing stay frozen until real time catches up | REX-03 | Bug | 3 | 1 | S | Low | 3.0 | partly | Silent re-stamp on load (no rule). The Briefing re-roll extends the X-12 ruling (Decision 14). |
| R-081 | Directors: a free seat, two dominant % auras, dead levels | MARCUS-08 | Bal | 3 | 3 | M | Med | 3.0 | yes | Auras scale with level, a counter per party, "best Director" on the threat read. Cap Sewer's poison at the fatigue floor. |
| R-082 | Supervisor income is paid at the board of the Collect, and removing tiles raises the average milestone | VERA-05 | Exploit | 3 | 3 | M | Med | 3.0 | yes | "Board banking" and the `standardOf(d)` denominator. |
| R-083 | Home never moves on its own: a lost-intern "golden cookie" | PRIYA-21 | Feat | 1 | 3 | S | Low | 3.0 | yes (tiny) | — |
| R-084 | Forks and nudges have a computable best answer that Auto-path plays | MARCUS-13 | Bal | 2 | 3 | M | Med | 2.0 | yes | Corridor costs; rival uses for Red Tape tokens. |
| R-085 | The Handbook is a flat 24-page list that spoils the rollout and can't be searched | JUN-07 | UX | 2 | 3 | M | Low | 2.0 | no | Basics / Your departments / Coming later / Tips / Glossary. |
| R-086 | Hoard's cap follows the active board: 6,000 gold after a buyout and in any division | VERA-08 | Exploit | 2 | 1 | S | Low | 2.0 | no* | *Implements docs/38's intent ("the frontier"), so no new rule. v0.9.2 with Decision 1. |
| R-087 | Reduced motion keeps JS waits; the raid board isn't announced to assistive tech | JUN-27 | A11y | 2 | 1 | S | Low | 2.0 | no | A polite live region for landings. |
| R-088 | 200% text breaks Home and the raid screen | JUN-28 | A11y | 3 | 2 | M | Med | 2.0 | no | With R-063's layout work. |
| R-089 | Generic mid-game hero lines; purpose of visit doesn't match the party | DANA-17 | Tone | 2 | 3 | M | Low | 2.0 | no | Narrative owner: class-specific pools. |
| R-090 | The Strategy Board reads as a long text list, not a board | Dana diary 3h / friction 3 | UI | 2 | 3 | M | Med | 2.0 | no | Pairs with Marcus's branch-milestone idea (§5), if Tommy wants it. |
| R-091 | No events: rotating "Fiscal Season" events with a milestone track and no FOMO | PRIYA-09 | Feat | 3 | 4 | L | High | 1.5 | yes | After R-006, R-060 and R-061. Decision 11. |
| R-092 | Late currencies overflow with nothing to buy (2.45 M souls, 1.6 B bones; gear drops above the L100 cap) | MARCUS-09 | Bal | 2 | 2 | M | Med | 1.3 | yes | After R-006 and R-010, and with R-081. |
| R-093 | Tablet and desktop: a fixed phone column, no two-pane layout, no shortcuts | JUN-30 | UI | 2 | 2 | M | Med | 1.3 | no | — |
| R-094 | Share cards (statement, promotion, closed case, layout) | PRIYA-17, VERA (share-card note) | Feat | 2 | 2 | M | Low | 1.3 | no | Render to canvas from engine values, never from save strings as HTML (Vera). |
| R-095 | Gear sets ("the Stapler Set") | PRIYA-25 | Feat | 2 | 2 | M | Med | 1.3 | yes | Only after R-006 makes crew power matter. |
| R-096 | Late-game novelty: a remix rule per theme cycle and returning rivals | PRIYA-15, MARCUS-03 (proposal 2), DANA-20 | Feat | 3 | 3 | L | High | 1.1 | yes | Needs R-006 and R-079 to give rivals a wall to stand on. |
| R-097 | The pacing simulator throws at the soul cap after about 40–50 h | REX-16, MARCUS-17 (crash) | Bug | 1 | 1 | S | Low | 1.0 | no | ⬆ in sequence: v0.9.2, because it unblocks R-078's 40 h runs. Tooling only. |
| R-098 | Double activation surfaces raw engine errors as toasts | REX-13 | Bug | 1 | 1 | S | Low | 1.0 | no | Guard the handlers. v0.9.2. |
| R-099 | Chunk "Tap to retry" needs two taps after the network returns | REX-14 | Bug | 1 | 1 | S | Low | 1.0 | no | — |
| R-100 | Exit Interview vouchers roll on division tracks too | VERA (verified-sound note) | Bal | 1 | 1 | S | Low | 1.0 | yes | Keep as is, unless Tommy wants HQ only. |
| R-101 | The save shares an origin with every `nullableninja.github.io` site | VERA-11 | Sec | 2 | 1 | M | High | 0.7 | no | Moving origin strands existing localStorage saves, so it needs an export/import step first. Decision 15. |
| R-102 | Inspection Tours: run seeded raids against a friend's layout code | PRIYA-18 | Feat | 2 | 1 | M | Low | 0.7 | no (offline mode) | After R-094. |

**Where the auditors disagree, and what this roadmap recommends:**

| Topic | Positions | Recommendation |
|---|---|---|
| Offline cap (R-032, R-074) | **Priya:** 12 h from the start, then taper to 25% instead of stopping. **Marcus:** keep 8 h / 12 h; session players already progress 2.3× faster per active hour. | Fix the copy now. Consider 12 h from the start in the v0.10 pass with the idle and commuter policies re-simulated. **No taper:** it pays absent players more and widens Marcus's gap. |
| When Case Files opens (R-011) | **Marcus:** the D3 clear, so the first claim fills the D3–D5 gap. **Priya:** the D2 clear, for the arrivals. | **D2.** D2 opens only Red Tape, while D1 and D3 each open three departments. The engine files cards from raid 1, so the first claim still lands in the D3–D5 gap. |
| Temp Agency (R-036, R-059) | **Jun:** gate the leak, or open temps from the start as the empty-desk fix. **Dana:** make temps a visible one-tap row. | Keep D3 and gate the leak. R-007(a) solves the empty boss desk without temps. |
| Dungeon 1 length (R-007d) | **Priya:** 3 wins for new companies (option A), or a stamped clear card (B). **Marcus and docs/38:** D1 is on target at 0.66 h. | **Option B.** Keep docs/38's 30–45 min, fix the raid-3 loss cause, and stamp each win. |
| Remodel timing (R-011) | **docs/38:** Remodel at the D4 clear. **Marcus:** move it to D5 to split the three-department D4 bundle. | Decide inside the v0.10 pass: with the R-025 fire code, Remodel at D4 may be fine. Re-measure the D4–D5 gap first. |
| Card shrines (R-064, R-009) | **Dana:** fewer, chunkier picks. **Priya:** juicier picks (deal, rarity frames). | Both: fewer shrines, each dealt with ceremony. |
| Autopilot at new content (R-007c, R-027, R-039) | **Dana:** turn Auto-continue off for the first raid of each new dungeon and for champions. **Priya:** pause only for rare choices. **Marcus:** stances are silently wrong under Auto-continue. | Never force hand play. Pause once with a "Play by hand / Keep autopilot" choice at new dungeons and champions, and use the recommended stance under Auto-continue. |
| When v0.10 ships (T-1) | **docs/40:** lead-approved for v0.10. **Marcus:** ship it with MARCUS-01, or it matters for about 8 h of play. | Integrate now on the branch; release together with the balance pass. |
| Two-tab fix (R-001) | **Rex:** a Web Lock and a read-only banner. **Vera:** a revision counter and a `storage` listener. | Both: the lock where supported, the revision check as the backstop (it also detects outside writes, VERA-11). |
| Gear-tab freeze (R-005) | **Rex:** M, windowing. **doc 32:** render the first 60 and add Show more. | Ship Show more (S) now; window later if the item counts keep growing. |

---

## 3. The same items by category (each group ranked by score)

Overrides keep their mark. Scores are in brackets.

- **Bug fix (15):**
  - R-001 ⬆ (10.0), R-002 ⬆ (10.0), R-003 ⬆ (5.0), R-004 ⬆ (4.0), R-005 ⬆ (8.0), R-097 ⬆ (1.0, tooling, v0.9.2);
  - R-021 (12.0);
  - R-052 (6.0), R-053 (6.0), R-055 (6.0);
  - R-069 (4.0), R-071 (4.0);
  - R-080 (3.0);
  - R-098 (1.0), R-099 (1.0).
- **Exploit fix (5):** R-024 (12.0), R-040 (9.0), R-051 (6.0), R-082 (3.0), R-086 (2.0). R-001 also closes the two-tab save-scum and the stance peek.
- **Security (2):** R-065 (5.0), R-101 (0.7). The data-loss rows R-001 and R-004 have a security side too.
- **Balance & mechanics (17):**
  - R-006 ⬆ (6.7, keystone);
  - R-010 (16.0), R-011 (16.0);
  - R-025 (12.0), R-032 (12.0);
  - R-039 (9.0);
  - R-044 (8.0);
  - R-054 (6.0);
  - R-064 (5.0);
  - R-073 (4.0), R-074 (4.0), R-078 ⬆ (4.0, in sequence), R-079 (4.0);
  - R-081 (3.0);
  - R-084 (2.0);
  - R-092 (1.3);
  - R-100 (1.0).
- **UI tweak (14):**
  - R-012 (15.0), R-013 (15.0), R-019 (15.0);
  - R-022 (12.0), R-029 (12.0), R-030 (12.0);
  - R-037 (10.0), R-038 (10.0);
  - R-045 (8.0);
  - R-059 (6.0);
  - R-070 (4.0), R-077 (4.0);
  - R-090 (2.0);
  - R-093 (1.3).
- **UX & guidance (13):**
  - R-007 ⬆ (8.3);
  - R-016 (15.0), R-017 (15.0), R-018 (15.0);
  - R-023 (12.0);
  - R-036 (10.0);
  - R-046 (8.0);
  - R-049 (6.7), R-050 (6.7);
  - R-057 (6.0);
  - R-063 (5.0);
  - R-072 (4.0);
  - R-085 (2.0).
- **Accessibility (8):**
  - R-033 ⬆ (1.3), R-034 ⬆ (1.3);
  - R-031 (12.0);
  - R-042 (9.0);
  - R-048 (8.0);
  - R-056 (6.0);
  - R-087 (2.0), R-088 (2.0).
- **Juice & feel (10):**
  - R-008 ⬆ (8.3);
  - R-009 (20.0);
  - R-014 (15.0), R-015 (15.0);
  - R-027 (12.0), R-028 (12.0);
  - R-035 (10.0);
  - R-041 (9.0);
  - R-047 (8.0);
  - R-062 (5.0).
- **New feature (13):**
  - R-026 (12.0);
  - R-043 ⬇ (9.0, scheduled late);
  - R-058 (6.0);
  - R-060 (5.3), R-061 (5.3);
  - R-067 (5.0);
  - R-076 (4.0);
  - R-083 (3.0);
  - R-091 (1.5);
  - R-094 (1.3), R-095 (1.3);
  - R-096 (1.1);
  - R-102 (0.7).
- **Content & tone (5):** R-020 (15.0), R-066 (5.0), R-068 (4.0), R-075 (4.0), R-089 (2.0).

Total: 102. Each row is counted once, under its main category; R-001's security and exploit sides are counted under Bug fix.

---

## 4. Release plan

**Sequencing rules** taken from the audits:
- **Overflow and data loss first, alone** (Marcus's order: #4 ships first).
- **R-006, R-010 and R-025 change each other's numbers.** Simulate them as one pass, on a simulator that plays the real game (R-078 first).
- **New rewards come after the balance pass** (Priya's step C, and her dependencies on PRIYA-08, -09, -24 and -25). Otherwise they feed the runaway.
- **v0.10's battle controls only matter at depth once R-006 lands** (MARCUS-12). The v0.10 merge also fails one pacing guard today (T-1).
- **Presentation-only work has no balance dependency.** It can run in parallel with the balance pass, and it should ship early, because it is where the first-session fun is lost.

Effort is in the §2 units (S = 1, M = 3, L = 8). Many S items in v0.9.2 are under an hour, so the calendar estimates are below the unit sums.

### v0.9.2: urgent bug and exploit fixes (small and safe)

**Must:**

| Item | What |
|---|---|
| R-001 | Two-tab lock and revision check |
| R-002 | Finite guards and the no-NaN invariant. The D60+ clamp needs Decision 2 yes; if not, ship the guards alone. |
| R-003 | Clamp `itemDust` |
| R-004 | Save repair, backup pruning and restore, the failed-write banner, `persist()` |
| R-005 | First 60 cells plus Show more on Gear and Crew |
| R-021 | Re-arm the countdown after Relocate team |
| R-022 | A sticky Auto-continue pause banner |
| R-023 (REX-11 part) | The away sheet and open drawers count in `CalmContext` |
| R-052 | Reduced-motion toast fallback |
| R-053 | Haptics on user gestures only |
| R-071 | Persist the loss streak |
| R-016 | Correct the Forge and Fine-Tuning explainers |
| R-051 | "Show all features" becomes view-only |
| R-097 | Skip capped soul stats in the simulator |
| R-024, R-040 | Remodel caps and the tray price, **with Decision 1 yes** |

**Should (if time; otherwise v0.9.3):**
- R-012 (the "Free" label, the training badge), R-055 (Briefing merge count), R-065 (CSP and referrer meta), R-066 (copy errors and the title), R-069 (chit target), R-070 (away-time text), R-080 (clock re-stamp; the Briefing part waits for Decision 14), R-086 (Hoard cap, Decision 1), R-098 (double-activation guards), R-099 (chunk retry), R-036 (gate the temp and voucher leaks).

**Why these are grouped:** each fixes a defect against the current rules or closes an exploit with a one-line cap. None needs a balance simulation, and two are data loss.

**Rough effort:** 16 units must, 11 should. About 6–8 developer days in total.

**Success metrics:**
- **Two tabs:** Rex `multitab2.cjs` and Vera's two-tab script: the stale tab refuses to write, and tab B's 1,668,864 gold survives.
- **Fuzzing:** `rex-fuzz` F1 and F2 give 0 hangs, and `rex-actions` still gives 0 invariant breaks.
- **Gear tab:** the long task is under 500 ms at 4× CPU throttle on the `rex-deep` D2 save (1,681 items; it was 18,660 ms).
- **Long sessions:** two 45-minute Auto-continue sessions (`auto.cjs`) need 0 interventions after Relocate.
- **Reduced motion:** 0 toasts after 3 s (`reduced2.cjs`).
- **Haptics:** 0 vibrations in 60 s untouched (`vibrate.cjs`).
- **Remodel:** VERA-01/02 probe: Dungeon 6 wall levels per hour about 38.8, and the next trap at Dungeon 8 costs 17,650 both ways.
- **Show all features:** the VERA-04 probe's Show-all row matches the normal-schedule row within noise.
- **Overflow:** Marcus M-09 gives no non-finite hero HP to D200.
- **Release checks:** `npm test` green, phone smoke 40/40.

### v0.10: battle controls plus the balance pass

| Step | Items |
|---|---|
| 0 | **T-1:** merge `v10-int`. Resolve `v05-economy` "monster #20 ≤ 3.05 h" (3.41 h on the merge). Find out why incidents slow early hiring (the 1 h and 3 h saves drift, per docs/40 §3), then tune it or re-rule the guard *with evidence*, never just loosen it. Add Rex's check that Skip during the intro picker never reopens it. |
| 1 | **R-078:** simulator realism (rollout gating, Director seating, a Remodel player, 40 h guards). R-097 has already shipped. |
| 2 | **One balance pass:** R-006 board fatigue, R-025 fire code and chains, R-010 gold-find cap; plus R-002's clamp if it isn't in yet. |
| 3 | **v0.10 controls made safe:** R-039 (recommended stance, Auto-continue behaviour) and docs/40's open questions (Decision 14). |
| 4 | **Rules that ride the new curve:** R-054 theft, R-082 board banking, R-032 and R-074 (decided together), R-064 card shrines, R-081 Directors, R-011 (the D4-bundle split only), R-007(d) Dungeon 1 length. |
| 5 | **Second wave; may slip to v0.12:** R-073 buyout rework, R-079 late targets and rank rules. |

**Why grouped:** Tommy's battle controls are only worth shipping when battles decide raids. Steps 1–3 are the minimum for that. Step 4 items change economy numbers, so they belong inside the same simulated pass rather than in point releases.

**Rough effort:**
- steps 0–3: about 10 units;
- step 4: about 13;
- step 5: about 6;
- with re-simulation, 2–3 weeks.

**Success metrics** (Marcus's harness and probes, 4 seeds × 40 h, plus docs/40's battle study):
- **The suite** is green on the merged branch with no guard loosened.
- **Crew matters again:** in M-03, the "crew ×2" column moves at least 15 points at D8 and D19 (it moves 0 today).
- **Frontier win rate:** 55–70% for the 12 h company (95.8% today); at or under 80% at 40 h.
- **Pacing bends the right way:** clears per hour at 30–40 h are at most 1.2× the rate at 8–12 h (2.5× today).
- **Remodel no longer dominates:** the designing player's 40 h depth is within about 1.2× the attentive player's (D196 against D63.5 today), and the D5 swap gain falls from +46 to about +10–15 points.
- **Gold find** is at most about +300% at 20 h (+2,120% today).
- **No overflow:** no non-finite value to D200.
- **Stances:** the docs/40 study shows a ±5-point spread still at D8 (±1.5 today).
- **Dungeon 1** stays at 30–45 min (10-seed median).
- **No early dead zone:** no gap over 75 min without a clear, unlock or reward in the first 10 h (Marcus's target).
- **Step 5:** a D15–20 buyout pays back within 3–5 h.

### v0.10.1: presentation and juice ("feel")

**Items:**
- the peaks: R-008 Grand Opening and the sound pass, R-007(a–c) the first-session package, R-009 roll anticipation;
- the board and the statement: R-013 board legibility, R-015 So close, R-041 "Your calls", R-035 combo counter, R-020 line pools;
- the moments: R-014 welcome polaroid, R-028 merge moment, R-027 champion intro, R-062 battle presentation;
- the session: R-026 shift report, R-047 "Since you left";
- small fixes: R-029 Forge button and copy, R-068 numerals;
- measurement: R-067 local counters, first, so the rest can be measured.

**Why grouped:** these are all presentation only and independent of balance (Priya's step A plus the start of B). They are where Dana's fun curve dips, and they can be built while v0.10's simulation runs. Ship them before or with v0.10.

**Rough effort:** about 25 units (2–3 weeks).

**Success metrics:**
- **Tommy's playtest plus 3–5 first-time players on real phones** (Jun and Priya):
  - time to the first deliberate staffing action;
  - the first trap build;
  - whether the first clear is noticed;
  - where players stop.
- **A Dana-style re-run of the first 60 minutes:**
  - no segment below 5 (the 3 at 0:40–0:46 and the 4s at the merge and the Forge are the targets);
  - the dungeon-clear moment rated at least 8 (it was 5).
- **No repeated flavour line** within one 20-minute session per pool.
- **The local counters** give a baseline for session length and raids before stopping.

### v0.10.2: clarity and accessibility

**Items:**
- coach and choices: R-017 coach chips, R-018 why-can't-I, R-019 choice cues;
- copy and layout: R-045 names, R-037 numbers, R-038 Interim chip, R-030 Post to…, R-059 Hire bulk;
- readability: R-031 text size, R-042 readable font, R-048 contrast, R-056 ring patterns;
- assistive tech: R-033 dialog focus, R-034 names and roles, R-087 live region;
- responsive: R-077 landscape card.

**Why grouped:** these are shared-component and token work (Jun's build steps A and C), with no rules.

**Rough effort:** about 20 units.

**Success metrics:**
- **axe:** 0 `label-content-name-mismatch` and 0 `aria-allowed-role` on every tab.
- **Keyboard:** Jun's `focus2.cjs` shows focus moved into, trapped in and returned from every drawer.
- **Text size:** 0 strings under 12 px on Home, Crew, Gear and Company (`measure.js`).
- **Colour vision:** under tritanopia the tile sides are distinguishable by pattern.
- **A VoiceOver and TalkBack pass** (Codex or a person; not possible in this environment).

### v0.11: the guidance system and the albums

**Items:**
- the guidance engine: R-050 Spotlight and micro-tours, R-049 next-step helper and tips, R-023 one guidance queue, R-057 Tips & memos archive, R-046 glossary mounted;
- Handbook copy: R-075 eight new pages and R-085 restructure (with the narrative owner), R-089 hero-line pools;
- the albums: R-011 Case Files early with NEW FILE arrivals (Decision 12), R-060 Staff Yearbook (set rewards need Tommy's yes), R-076 Company Roadmap;
- layout and choices: R-063 Home density, R-088 200% text, R-072 career preview, R-044 punch card (Decision 8).

**Why grouped:** Jun's guidance engine is one shared hook (Spotlight, helper, queue). The albums, the Roadmap and the helper read the same `goals.ts`, `unlocks.ts` and `album.ts` data. The Case Files gem timing is checked in the v0.10 harness first.

**Rough effort:** about 33 units (3–4 weeks).

**Success metrics:**
- **The helper:** a unit test on the 8 h save: the helper's first row is "Post 9 idle monsters", never a paid upgrade while a free blocker exists.
- **Show me:** every memo row lands on a highlighted control.
- **The rollout:** a simulator check that Case Files' first claim lands inside the D3–D5 gap, and still no gap over 75 min in the first 10 h.
- **Counters:** sessions per day and next-day return, from the local counters against the v0.10.1 baseline.
- **Tommy's playtest:** is the collection pull felt?

### v0.12 and later: bigger features

**Items, in suggested order:**
1. R-061 Board Meeting envelopes (Decision 10);
2. R-058 incident response;
3. R-043 fast-forward for cleared replays;
4. R-073 and R-079, if they slipped;
5. R-092 late sinks;
6. R-095 gear sets;
7. R-096 remixes and rivals;
8. R-091 Fiscal Seasons (Decision 11);
9. R-094 share cards, then R-102 Inspection Tours;
10. R-083 golden cookie;
11. R-084 fork costs and Red Tape rival uses;
12. R-090 Strategy Board layout;
13. R-093 tablet and desktop;
14. R-100 (only on Tommy's word);
15. R-101 custom domain (Decision 15, with a save export first).

**Why grouped:** each is a new rule or a new mode. Each needs the post-v0.10 curve to have meaning, and each should be judged on Tommy's playtest of the v0.10.1 peaks first (Priya's step D).

**Rough effort:** about 45 units (L items: seasons, remixes and rivals).

**Success metrics:**
- **Return without guilt:** the envelope open rate and sessions per day rise without session length per day climbing past the v0.11 baseline.
- **Seasons** pass Priya's five ethics rules (nothing earned expires, nothing is lost for being away, every timer waits, no reward is gated on other people, the game says when to stop).
- **Late-game novelty:** something new in every 1–2 h of play through 40 h (Marcus §4.3).

---

## 5. Decisions for Tommy

Only Tommy can make these calls. Each has options and a recommendation.

1. **The v0.9.2 exploit pack** (R-024 build and memo caps, R-040 tray price, R-086 Hoard cap).
   - (a) Approve all three for v0.9.2.
   - (b) Hold them for the v0.10 pass.
   - **Recommend (a).** They are one-line caps against a ×3.24 income exploit, and R-086 only implements docs/38's stated intent.
2. **The overflow clamp past D60** (R-002).
   - (a) Clamp the hero step to ×2 past D60.
   - (b) Guards only, and revisit with big numbers later.
   - **Recommend (a).** Nobody plays D60+ for the curve. It is a correctness fix, and the guards ship either way.
3. **The balance keystone** (R-006, R-010, R-025).
   - (a) A board-fatigue floor of 20%, 30% or 40%.
   - (b) Leave traps as they are and only cap gold find.
   - **Recommend (a) at 30% as the starting point,** simulated together with the fire code and the gold-find cap. Ship them together and with v0.10. This is the single largest gameplay change in the roadmap.
4. **A hard inventory cap** (R-005; Rex, A-16; docs/38 C-2).
   - (a) A rendering fix only, no cap.
   - (b) An opt-in "vault overflow" auto-salvage for rares past the cap.
   - (c) A hard cap.
   - **Recommend (a) now, (b) later as a setting.** Hold (c) until the C-2 Requisition migration is planned.
5. **Temp Agency timing** (R-036, R-059).
   - (a) Keep it at the D3 clear and gate the leak.
   - (b) Open temps from the start as the empty-boss-desk fix.
   - **Recommend (a).** R-007's staffing guidance fixes the desk for free.
6. **The buyout rework** (R-073).
   - (a) One-raid re-clears up to the lifetime best depth.
   - (b) A shares head start.
   - (c) Both.
   - **Recommend (a) plus the "Your next run reaches D[best] in about [x] h" line,** after R-006 gives the first run a wall.
7. **Dungeon 1 length** (R-007d).
   - (a) 3 wins for new companies.
   - (b) Keep 5, with a stamped clear card and a halfway chest.
   - **Recommend (b).** It keeps docs/38's 30–45 min target. The real problem is the raid-3 losses and the buried clear, which R-007(a) and R-008 fix.
8. **Replacing the streak** (R-044).
   - (a) A 7-hole punch card that never resets.
   - (b) One free "sick day" a week.
   - (c) Keep the reset.
   - **Recommend (a).** It keeps the habit without the guilt, and it also makes the REX-03 Briefing question mostly moot.
9. **The offline cap** (R-032, R-074).
   - (a) 12 h from the start with a taper (Priya).
   - (b) 12 h from the start, no taper.
   - (c) Keep 8 h / 12 h (Marcus).
   - **Recommend fixing the copy now, and (b) only if the v0.10 idle and commuter simulations keep session parity within about 1.5×.** Pair it with Marcus's supervisor-cost change.
10. **Board Meeting envelopes** (R-061).
    - (a) Approve the concept for v0.12: twice a day, hold 2, never expire, simulated directives.
    - (b) Not now.
    - **Recommend (a),** as the raid-level answer to "sway the tides". Gate it on the v0.10 balance numbers.
11. **Seasons** (R-091).
    - (a) None.
    - (b) Rotating 3-day seasons under Priya's no-FOMO rules.
    - (c) Later.
    - **Recommend (c)** after the Yearbook and the envelopes prove the peaks land. Adopt Priya's five ethics rules as standing policy now.
12. **When Case Files opens** (R-011).
    - (a) The D2 clear.
    - (b) The D3 clear.
    - (c) Leave it after the buyout.
    - **Recommend (a).** Also approve Item Audits at the first L100 item and Divisions at the D10 clear (Marcus).
13. **Theft and item locks** (R-054).
    - (a) A lock protects only from sale, salvage and merge, not from theft.
    - (b) Locks are frozen during a raid.
    - (c) As is.
    - **Recommend (a).** (b) still lets a player lock everything before the raid. Keep "never a worn item, never loot from this raid".
14. **The open v0.10 and clock questions** (docs/40 §6; REX-03).
    - **Should autopilot ignore post stances?** Recommend no: Auto-continue uses the recommended stance (R-039).
    - **Cap incidents at 3 a battle?** Recommend keep.
    - **Intro countdown at 2.6 s?** Recommend keep.
    - **Pause autopilot once at a new dungeon or a champion?** Recommend yes, with a choice, never forced (R-007c, R-027).
    - **Re-roll the Briefing after a clock correction?** Recommend a re-roll that keeps the streak or punch card (an X-12 follow-up).
15. **The shared origin** (R-101).
    - (a) Accept it and document it.
    - (b) A custom domain or subdomain.
    - **Recommend (a) now.** A move strands every existing save unless a save export/import ships first.

---

## 6. The "X factor" synthesis

Priya, Dana and Marcus describe the same gap from three chairs:
- **Priya:** the game *pays* big moments and doesn't *show* them.
- **Dana:** her best minutes were the ones where she played, and the game kept teaching her not to.
- **Marcus:** after about 11 h nothing the player does changes the outcome.

These five changes have the most leverage on all three at once:

1. **Make the peaks loud, and put one in the first session** (R-008, R-007, R-014, R-028).
   - **What:** a Grand Opening on every clear, the sound pass, the welcome polaroid and the merge moment. The first session starts on the Incident Report's premise, staffs the empty boss desk, and doesn't end at the D2 wall in silence.
   - **Why it's first:**
     - It is the cheapest change with the largest felt effect.
     - It is almost all presentation, so no balance risk.
     - It answers Dana's two lowest-rated moments of the clear ("5 for the moment it should have been a 9") and her 40-minute quit point.
     - Priya's rule: a player needs a big, earned peak every 20–40 minutes.
2. **Make every roll a decision you can see, and credit it** (R-009, R-019, R-041, R-015, R-035, R-013).
   - **What:** hope pips and a delayed reveal; good and bad cues on forks and memos; "Your calls" on the statement; "So close" with the cause; the combo counter; a board the eye can follow.
   - **Why:**
     - Dana's best moment of the hour (fun 8) was beating the wall by herding.
     - Marcus measured hand-herding as worth about 20% to D10.
     - Today the game hides both the choice and the credit.
     - This turns the minute-to-minute loop into "one more roll" with no new rules.
3. **Give the stakes back** (R-006, R-025, R-010, R-039).
   - **What:** board fatigue, the trap-row fire code and the gold-find cap, with stance safety.
   - **Why it's in an X-factor list at all:** a hook only works while outcomes depend on choices. From D8 the crew, the gear, the Directors, v0.10's stances and every reward Priya proposes are decoration, and the counter runs toward the D97 overflow. Dana's "spreadsheet late game" is this finding seen from the couch. Without it, items 4 and 5 hold for 8 hours and then go flat.
4. **Open the albums** (R-011, R-060, R-076).
   - **What:** Case Files from the D2 clear, with a NEW FILE sticker every time a first-copy hero goes down; a Staff Yearbook for the 336 looks; a Roadmap page that shows the next five silhouettes.
   - **Why:**
     - It is the collection pull of Monopoly GO's albums, built on content that already exists.
     - Dana rated Case Files 8, the highest late-game score, and met it only after a prestige she'd never have reached.
     - Marcus showed three complete pages sitting unclaimable at 20 h.
     - It also fills Marcus's D3–D5 dead zone with rewards rather than speed.
5. **An appointment with a choice, and a rhythm that respects time** (R-061, R-026, R-044, R-032, R-047).
   - **What:** Board Meeting envelopes that wait for you; a shift report that tells you when it's a good time to stop; a punch card instead of a breakable streak; kinder cap copy; "Since you left" headlines.
   - **Why:**
     - A reason to come back that is *something interesting waiting*, not something being lost, is the healthy version of Monopoly GO's calendar.
     - Envelopes are Tommy's "sway the tides" at the raid level, the level where decisions still matter after D8.
     - It is last because the directives must be simulated against item 3.

**Why not the others first:**
- **Seasons and remixes** are L, and they are only as good as the peaks underneath them.
- **Share cards and Inspection Tours** need something worth bragging about first.
- **The guidance engine (R-049, R-050)** is essential, but it reduces confusion rather than creating pull. It is v0.11's partner to the albums, not an X-factor lever on its own.

---

## Appendix: traceability (every source ID → master ID)

**121 numbered findings** (REX 16, VERA 11, MARCUS 18, PRIYA 26, JUN 30, DANA 20) **and 6 unnumbered reviewer notes** map to **102 master items**. Where a finding splits, the primary master ID comes first.

### Rex (QA and stress)

| Source | Master | Source | Master |
|---|---|---|---|
| REX-01 | R-001 | REX-09 | R-004 |
| REX-02 | R-021 | REX-10 | R-003 |
| REX-03 | R-080 (Decision 14) | REX-11 | R-023 |
| REX-04 | R-005 (Decision 4) | REX-12 | R-069 |
| REX-05 | R-052 | REX-13 | R-098 |
| REX-06 | R-053 | REX-14 | R-099 |
| REX-07 | R-022 | REX-15 | R-070 |
| REX-08 | R-071 | REX-16 | R-097 |
| REX v0.10 note (Skip during the intro picker) | R-039, T-1 | | |

### Vera (exploits and security)

| Source | Master | Source | Master |
|---|---|---|---|
| VERA-01 | R-024 | VERA-07 | R-024 |
| VERA-02 | R-040 | VERA-08 | R-086 |
| VERA-03 | R-051 | VERA-09 | R-004 |
| VERA-04 | R-001 (and the R-039 stance peek) | VERA-10 | R-065 |
| VERA-05 | R-082 | VERA-11 | R-101 (R-001 detects outside writes) |
| VERA-06 | R-054 | VERA note: Exit Interview on division tracks | R-100 |
| VERA note: render share cards from engine values | R-094 | | |

### Marcus (systems, balance and pacing)

| Source | Master | Source | Master |
|---|---|---|---|
| MARCUS-01 | R-006 | MARCUS-10 | R-011 (rollout split), R-027 (champion preview) |
| MARCUS-02 | R-010 | MARCUS-11 | R-006, R-049 (weaker-half line), R-029 (Forge bones price) |
| MARCUS-03 | R-079, R-078 (bands), R-096 (cycle rules) | MARCUS-12 | R-039 |
| MARCUS-04 | R-002 | MARCUS-13 | R-084, R-019 (Auto-path sticker) |
| MARCUS-05 | R-073 | MARCUS-14 | R-054 |
| MARCUS-06 | R-011 | MARCUS-15 | R-025 |
| MARCUS-07 | R-074, R-032 (cap tension) | MARCUS-16 | R-055 |
| MARCUS-08 | R-081 | MARCUS-17 | R-078, R-097 (crash) |
| MARCUS-09 | R-092 | MARCUS-18 | R-072 |

### Priya (retention and the X factor)

| Source | Master | Source | Master |
|---|---|---|---|
| PRIYA-01 | R-008 | PRIYA-14 | R-076 |
| PRIYA-02 | R-009 | PRIYA-15 | R-096, R-068 (numerals) |
| PRIYA-03 | R-008 | PRIYA-16 | R-035 |
| PRIYA-04 | R-011 | PRIYA-17 | R-094 |
| PRIYA-05 | R-060 | PRIYA-18 | R-102 |
| PRIYA-06 | R-026 | PRIYA-19 | R-015 |
| PRIYA-07 | R-032 (cap), R-044 (streak) | PRIYA-20 | R-043 |
| PRIYA-08 | R-061 | PRIYA-21 | R-083 |
| PRIYA-09 | R-091 | PRIYA-22 | R-047 |
| PRIYA-10 | R-007 | PRIYA-23 | R-013 |
| PRIYA-11 | R-062 | PRIYA-24 | R-058 |
| PRIYA-12 | R-014 | PRIYA-25 | R-095 |
| PRIYA-13 | R-008 | PRIYA-26 | R-007 |
| PRIYA note (§8): local, debug-only counters | R-067 | | |

### Jun (guidance, IA and accessibility)

| Source | Master | Source | Master |
|---|---|---|---|
| JUN-01 | R-050 | JUN-16 | R-019 |
| JUN-02 | R-075 | JUN-17 | R-045 |
| JUN-03 | R-016 | JUN-18 | R-037, R-070 (away hours) |
| JUN-04 | R-007 | JUN-19 | R-038 |
| JUN-05 | R-023 | JUN-20 | R-066, R-070 (away hours) |
| JUN-06 | R-017 | JUN-21 | R-033 |
| JUN-07 | R-085 | JUN-22 | R-034 |
| JUN-08 | R-046 | JUN-23 | R-031 |
| JUN-09 | R-018 | JUN-24 | R-042 |
| JUN-10 | R-049 | JUN-25 | R-056 |
| JUN-11 | R-030 | JUN-26 | R-048 |
| JUN-12 | R-063 | JUN-27 | R-087 |
| JUN-13 | R-045 | JUN-28 | R-088 |
| JUN-14 | R-036 (Decision 5) | JUN-29 | R-077 |
| JUN-15 | R-057 | JUN-30 | R-093 |

### Dana (fresh player, fun and tone)

| Source | Master | Source | Master |
|---|---|---|---|
| DANA-01 | R-007 | DANA-11 | R-064 |
| DANA-02 | R-007, R-022 (pause offer) | DANA-12 | R-023 |
| DANA-03 | R-041 | DANA-13 | R-015 |
| DANA-04 | R-013 | DANA-14 | R-048 |
| DANA-05 | R-020 | DANA-15 | R-014 |
| DANA-06 | R-027 | DANA-16 | R-062 |
| DANA-07 | R-028 | DANA-17 | R-089 |
| DANA-08 | R-012 | DANA-18 | R-059 (Decision 5) |
| DANA-09 | R-012 | DANA-19 | R-066 |
| DANA-10 | R-029 | DANA-20 | R-096, R-068 (numerals) |
| Dana note: the Strategy Board reads as a list (3h sample, friction 3) | R-090 | Dana note: the buried first clear (diary 0:24) and Case Files' placement | R-008, R-011 |

**Check:**
- Every master ID from R-001 to R-102 has at least one source above.
- Every numbered source ID appears at least once: 16 + 11 + 18 + 26 + 30 + 20 = **121**.
- Unnumbered notes (6): REX v0.10, VERA Exit Interview, VERA share card, PRIYA counters, Dana Strategy Board, and Dana's buried clear and Case Files placement. T-1 (the v0.10 guard failure) is a measurement made for this roadmap, not a reviewer finding.

# 20261221-claude-v03-playtest-001

- Change ID: 20261221-claude-v03-playtest-001
- Date/time (timezone): 2026-12-21 (America/Chicago)
- Actor / role: Claude, lead developer / integrator (review and playtest only)
- Task ID and branch: review of stacked PRs #1 → #3 → #4 → #5; branch `claude/focused-ptolemy-0g8hln`
- Base commit / target branch: `main` at 40a7a7e. Build under test: `origin/codex/p00-board-playtest` at 42695fb (v0.3.0-candidate.2).
- Scope / owned paths: this work log and one ledger entry. No source, test, art or contract changes.
- Status: findings for Tommy and Codex/ChatGPT. Not an acceptance; Tommy owns playtest acceptance.

## Work performed

Tommy asked for Claude's own read of the project and the prototype. I read the design baseline (docs 01–10), the PR #5 ledger and docs 17 and 19, built and tested the PR #5 head, and played one full 15-incident shift in headless Chromium at 390×844 with touch emulation. I made the decisions myself (no random clicking). This log records what I observed and what I recommend. Recommendations are proposals for Tommy, not approved scope.

### Shift played (fresh save, generated seed)
- Starter: Goblin Barracks. Doctrines: Damage Waiver, Buddy System, Haunted Infrastructure. Upgrade: Tough Hide.
- Built and bought: hired a second guard (event), Spike Corridor (workshop), Spike Corridor (incident 4 permit), Blacksmith support on the barracks, Training Hall specialty level 1→2 on the barracks, Arcane Workshop on both corridors. Final path: Spike → Spike → Barracks (2 guards + Blacksmith) → King.
- Outcome: won. Core 40/40 at the end, 8 heroes defeated, 41 run gold, 11 treasures delivered (614g face value), HQ rank 1 → 2, campaign Stage 16 / Dungeon Lv. 4.

## Evidence and reproducible steps
- `npm ci`, then `npm run build`: exit 0 (typecheck plus Vite). The image atlases are ~0.5–0.65 MB each; JS 462 kB (144 kB gzip); CSS 307 kB.
- `npm test`: 15 files, 173/173 passed.
- `vite preview` on localhost, driven by Playwright (Chromium at /opt/pw-browsers). No page errors or console errors seen during the shift.
- Save/resume: a reload mid-battle restored the fight paused at the same event (3/58). Reloads restored pending choices and the incident report.
- Not done: physical phone, real touch, frame pacing, more than one shift, prestige/Empire/managers beyond looking at them, multiple seeds. Balance conclusions come from one run only.

## Observations

### Working well
1. **The layout-matters moment works.** Incident 2 with just Barracks + 1 guard: a level-1 Paladin killed the guard and took 12 of 40 core HP in a 58-event fight. After about 35g of changes (second guard, a corridor in front, Training Hall), the incident 5 elite died in the barracks in 17 events. Changing the dungeon visibly changed the result. This is the core fun and it works.
2. **Doctrine drafts reacted to my build.** Buddy System (2+ defenders in a room) and Haunted Infrastructure (rooms that follow identical rooms) each became a clear choice because of what I had already built. That is the Capybara Go skill-pick feel the design aims for.
3. **Presentation.** The HQ and battle theatre look like a mobile game. The papercraft art is consistent and appealing.
4. **Hero names and event writing fit the tone**: "Sneaky Charlie Careful", "Brother Mal Whatsinside", "Goblin Leadership Podcast".
5. **Engineering**: deterministic engine, versioned saves and migration, and mid-combat resume all work.

### Problems (most important first)
1. **No difficulty after the first checkpoint.** From incident 8 on, no hero damaged a guard or the core. The champion ("Dame Terribly Professional", Lv. 5, 43 HP) lost about 24 HP to two arcane corridors and died at full core. The climax had no tension. Run gold, specialties and doctrines stack well ahead of threat.
2. **Combat is a long run of small, identical hits.** At 1× the first fight took about 75 seconds for 58 events, mostly 1–3 damage swings. There was no visible effect from personality ("Frugal") in the log. Fights are either a slow grind or trivial; neither creates "will it hold?" tension.
3. **The board is shallow as a decision.**
   - The follow camera shows about two tiles ahead, so choosing D4, D6 or D8 can't be aimed.
   - 5 of the 14 rolls are overridden by schedule (incidents 2, 4, 5, 10, 15), e.g. "Rolled 5 · Vault — Scheduled raid takes priority".
   - Building outside incidents is always available through the workshop, so construction tiles only offer a small discount.
   - The player is the dungeon, but a Goblin King token walks a separate Monopoly-style loop. Two maps compete for attention.
4. **Reward inflation and disconnected meta.**
   - A routine fight dropped a Legendary worth 170g. One shift delivered 614g of treasure against an 8g branch upgrade cost.
   - The Empire tab is an AdVenture Capitalist cycle timer ("3g / 8.0s") with a paragraph of rules text and no link to dungeon play.
   - The checkpoint hands out salary, reputation, XP, mission, museum and milestone rewards all at once. Many currencies, little meaning.
5. **Scope ran well past the P00 gate.** DEC-013 / spec 05 kept P00 to 15 incidents, 4 rooms and no HQ/economy, plus the stop rule "if not fun, fix before expanding". v0.3 adds 6 regions, 11 rooms, 98 treasures, 6 business branches, research, managers, museum, carnival/relay, prestige, doctrines and standing orders. T09 (Tommy's fun validation) never passed before expansion. Tommy's T-035-A ("separate mechanics rather than a finished product") is the symptom.
6. **UX and copy defects:**
   - The run HUD reads "Shift 2/15" while the HQ reads "Incident 2/15". Per DEC-031 the run HUD should say Incident.
   - The result card shows "Core lost 2 HP" when the core actually healed 28 → 30 (Damage Waiver).
   - The incident report's "Net incident gold (incl. doctrine)" showed −29g for a 10g purchase; it counts workshop spending made between incidents.
   - Dungeon management uses native `<select>` dropdowns and shows "Room ID: room:1" to players, which reads as a webpage (Tommy's T-035-A again).
   - A newly built room is appended in front of the core with no placement choice. I only noticed my order was wrong several incidents later.
   - The upgrade draft offered "Brigadier Boots — Wardens gain 3 attack" with no Wardens owned. Spec 05 says avoid dead offers.
   - The cautious surname pool repeats: two different heroes named "… Watchstep" in one shift.
   - Auto-roll can't be persisted and moves on past the checkpoint "manage your company" prompt before you can act.
7. **Code health risks for integration:**
   - About 12k lines across 5 unreviewed stacked PRs; `main` is docs only.
   - Some code is golfed into very long lines (one `App.tsx` line is 1,731 characters).
   - Seven per-version CSS files (`v03.css`, `native.css`, `mobile.css`, …).
   - Company save schemas 1–5 and shift schemas 1–6 are all kept replayable for an unreleased prototype.

## Recommendations (proposals for Tommy)
1. **Freeze new systems** until one shift is fun and tense on a real phone.
2. **Decide what the board is for.** Option A: drop the token loop and let incidents come to the dungeon (offers as cards). Option B: make the board the heroes' route, so tiles are rooms and the dice drive the adventurer, which ties the two maps together. Either way, show where each die can land before the roll, and say up front when the next incident is fixed by schedule.
3. **Make the hero walk the star.** Fewer, bigger hits (say 3–6 actions per room), visible personality behaviour (greedy detours to the vault, cowardly retreats), and one clear "your build did this" receipt line per fight.
4. **Tune threat against build power, not stage count.** Make the champion a real check: roughly 50–70% win rate for a reasonable build in the first hours. Use Codex's seeded simulator to fit this.
5. **Fold the meta into the run, or hide it.** Unlock Empire/Museum/Carnival only after the core loop is accepted. Cut currencies to run gold plus one company currency for now.
6. **Fix the copy and UX defects in item 6** (cheap, high-trust).
7. **Integration plan:** keep PR #5's engine and saves; don't merge to `main` until scope is cut back to an agreed core. I will propose an integration branch once Tommy picks the direction.

## Possible ChatGPT / Codex follow-ups (only if Tommy assigns them)
- Balance: run the seeded simulator over many seeds and build policies; report champion win rate by phase and the core HP curve; propose a threat curve tied to build power.
- Narrative: a personality behaviour/barks table (one line each for entering a room, low HP, treasure, retreat) for the 8 personalities, so fights carry the comedy.
- Design: a one-page "core loop" brief comparing board options A and B above for Tommy's decision.

## Outstanding decisions and handoff
- Tommy: the board's role, a feature freeze, which systems to defer, and the target champion difficulty.
- No code changed; no PR opened; no deployment touched.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261221-claude-v03-playtest-001 -->`
- Note: `main`'s ledger is behind the PR #5 ledger. Append this entry to the PR #5 ledger on integration, keeping both histories.

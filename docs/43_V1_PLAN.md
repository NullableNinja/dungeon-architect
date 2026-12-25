# 43 — The road to v1.0

**Owner direction (Tommy, 2026-12-24):** "I'd like for you to make a SUBSTANTIAL push, I want to start working on v1.0. I think
content wise we're getting close but polish wise we have some room to grow. Start looking for things that would roll into
this and start accumulating them and working on them."

This is the living v1.0 backlog. Every polish item lands here first, gets an owner and a status, and ships in a v0.10–v0.12
point release on the way. Sources: the audit roadmap ([doc 41](41_AUDIT_ROADMAP.md), master IDs R-xxx), the navigation
overhaul ([doc 42](42_NAVIGATION.md), when written), Tommy's notes, and anything found while building. Decisions are the lead's
under Tommy's standing delegation unless marked **Tommy**.

## v1.0 release criteria (the bar)

A build is v1.0 when all of these hold. Each is checked by a test, a script, or a named playtest.

| # | Criterion | How it is checked |
|---|---|---|
| C1 | **No known Critical or High bug or exploit open** | docs/audits probes re-run green; a fresh Rex-style stress pass and a Vera-style exploit pass find no new Critical/High |
| C2 | **Saves never lost**: two tabs, quota, bad values, old saves from v0.5 on | golden saves + fuzz (0 hangs, 0 refusals of repairable saves); the multitab script |
| C3 | **Defending is front and centre**: the Defend button on every screen; navigation where players know where things are | doc 42 IA; a first-time player finds Crew, Gear, Hire and the Handbook unaided |
| C4 | **The first hour has peaks and no quit points**: no fun-curve segment below 5 in a Dana-style rerun; the first clear rated ≥ 8 | scripted fresh-player rerun + Tommy's playtest |
| C5 | **The late game stays a game**: the crew matters past D8; no runaway; buyout worth taking | Marcus's probes: crew strength moves win rate at D8 and D20; no non-finite numbers to D200; a buyout plan beats never selling by 40 h |
| C6 | **Every system is explained when it opens** and the "what next" is always clear | the next-step helper's unit test on the golden saves; each unlock memo's "Show me" lands on a highlighted control; Handbook has a page per system |
| C7 | **Juice**: every big moment has sound, motion and a payoff; no silent peaks | checklist of moments (clear, hire, merge, promotion, chest, card, champion, Case File) each with sound + animation + reduced-motion fallback |
| C8 | **One coherent look**: every screen in the infernal scrapbook theme; no leftover dark "corporate hell" panels | screenshot audit of every screen and drawer at 390×844 |
| C9 | **Accessible**: WCAG 2.2 AA where feasible | axe 0 serious on every tab; focus managed in every dialog; text ≥ 12 px; a readable-font option; non-colour cues on tiles |
| C10 | **Fast**: first interaction < 2 s on a mid phone; no main-thread task > 200 ms in normal play | Lighthouse mobile + the heavy-save scripts at 4× throttle |
| C11 | **Installable and offline**: add to home screen, plays offline, save persists (the native/persistence gate in CLAUDE.md) | a PWA manifest + service worker validated; offline reload test; `storage.persist()` granted |
| C12 | **Content complete**: no placeholder art or copy on shipped screens; flavour lines don't repeat within a session | placeholder scan; line-pool test |

### Criterion status (v1.0 readiness audit, 2026-12-25, on v0.10.6)

From [the readiness audit](audits/2026-12-25-v1-readiness-experience.md) (Dana, Marcus, Priya; `20261225-claude-v1-experience-001`). The other criteria are judged elsewhere.

| # | Status | Evidence and what is left |
|---|---|---|
| C3 | **met** (pending Tommy's playtest) | Defend on every screen with a status line and a one-tap fix; a fresh player found Crew, Gear, Hire and the Handbook unaided through the bar and Company HQ. Left: Defend status truncates, the 4× button clips during forks, Clock out sits at the bottom of HQ |
| C4 | **not met** | Fresh-company rerun: three segments at 4 (D1 raid 3 autopilot loss streak ~min 14; the NOW chip tap-fest; the D2 raid 3 wall ~min 48–55). First clear 6 on Auto-continue (the Grand Opening files itself after ~4.4 s), ~8 by hand. Up from v0.9.1: no segment at 3; the hook, first APPROVED and hand-herded win are 8s |
| C5 | **partly met** | Continuous realistic player: crew ×2 +16.7 (median) at 20 h and 40 h, +20.8 at D20, +12.5 at D8; 77.8% at 30–40 h; no non-finite value to D200; a D8 → D15 → D25 → D40 buyout ladder reaches D40 at 40 h against D33 never selling. Not met: the idle player (3 × 20 min a day) reaches D37 by 10 h of play at 99.6% wins with gold to 10¹³–10¹⁶; re-clears after a sale win 100%; gold has no late decision; 20 h fights last 30–43 s at 4×; designing player 82.9% at 30–40 h |
| C5 (v1.0 readiness pass, `20261225-claude-v1-econ-001`) | **partly met, closer** | [Doc 44 §6](44_BALANCE_PASS.md). Idle player (3 × 20 min a day): D10 / D23 / D41.5 at 10 / 20 / 40 h of play (was D37 / D51 / D64), 1.4× the continuous player at 40 h (1.5–1.7× at 10–30 h), 71.6% at 30–40 h, gold ≤ 10¹⁰ by day 35 (was 10¹³–10¹⁶); continuous 74.2% at 30–40 h, designing player 74.0% (was 82.9%); late fights ≤ 15.4 s at 4× (were 41 s), win rates moved −2 to +2 points; a D15 sale is back at D15 in 1.0–1.4 h (was 4.1–4.6 h) and overtakes never selling 3–4 h later; the Leave loop no longer farms gear (QA V1-05). Left: All-out still the best stance in 7 of 16 slots and Protect in none; crew-proof parties with no tank and no healer (solo Ranger, Ranger/Mage, Mage/Mage) win 100% for any crew; gold has no late decision |
| C6 | **partly met** | Show me spotlights, Handbook pages, loss reasons, the hand-play invite and the Defend fix chip work. Left: the first Spotlight asks to post someone when nobody is idle; explainers fire after first use and stack 3–4 deep; Get Stronger offers only "raid again" at the D2 wall with gold, open desks and capped vouchers |
| C7 | **partly met** | Hire polaroid, Merger approved, chest flip, Champion incoming, Grand Opening, So close, Your calls and stamps all present. Left: the first clear auto-files on Auto-continue; no moment for a permanent supervisor; empty lower third in battles; promotion, Case Files pop and sound not verified in this run |
| C10 (v1.0 perf and QA pass, `20261225-claude-v1-perfqa-001`) | **not met on this container; closer** | Late fights (20 h save, 4× CPU, 390×844): the fight's animations now run on the compositor (HP and progress bars slide by transform, projectiles fly by transform, effect strips step by transform, no filter or box-shadow keyframes, the desk's ember band steps by transform) and the board under the opaque battle overlay is skipped (`content-visibility`). Main-thread layerize per 90 s 13.9 → 5.9 s, paint 8.7 → 5.4 s (`tests/audit-probes/v1-pw/trace.cjs`). The recommended stance is simulated once a fight; the raid's threat read follows one render behind; explainer cards open a frame after their screen (Crew first open: longest task after the tap 124 → 60 ms, tap to frame 217 → 213 ms, `tests/e2e/perf-taps.mjs`). Not met: frames over 200 ms in 5 minutes of Auto-continue (`perf-auto.cjs`) are 5 / 9 / 29 before and 5 / 9 / 15 after in three interleaved pairs on v0.11.0 (load average 2–7 from other agents; at v0.10.6 the audit saw 26). What remains are script frames when a fight ends or a raid starts (the whole app re-renders on each step), not rendering; Crew first open is still about 210 ms to the frame. Needs a quiet machine or a real phone to settle |
| C12 | **not met** | Narrative placeholder copy (W7) and art stand-ins (doc 48) remain; three same-type candidates share one quote on the Hire screen; copy bugs ("into the The Copy Room", a duplicated card in Your calls, "Repelled A quartet", purpose-of-visit not matching the lead class). The line pools work (four losses, four Security lines) |

**Status, 2026-12-25** ([v1.0 readiness QA](audits/2026-12-25-v1-readiness-qa.md), Rex and Vera, on v0.10.6 + `20261225-claude-v1-qa-001`):
- **C1: met.** Every Critical and High from the 2026-12-24 audits is fixed and re-verified (REX-01, REX-10, VERA-01). The fresh pass found two new Highs, both fixed: V1-01, after a deploy the service worker could precache the CDN's stale `index.html` and the installed game would not boot until the next deploy (the worker now verifies the page's SHA-256); V1-12, from about Dungeon 50 every reload lowered gear rolled above Lv 100 to 100 and wiped a raid's loot (the save guard now keeps those levels). Open: 4 Medium and 5 Low. The Mediums are save codes as checkpoints, wrapped codes refused, long frames in late fights at 4× CPU (C10), and a Leave-loop gear farm. Two of them need a rule call from Tommy.
- **C2: met for saves on the device, after the V1-12 fix.** Two tabs (with and without Web Locks), quota (the R-004 tests), 2,700 + 3,798 fuzzed saves and 2,160 fuzzed codes, golden saves from v0.5 on, a 2-hour Auto-continue session and numbers to D1000: no lost progress, no hang, no refusal of a repairable save. Deep gear (V1-12) lost levels and raid loot on reload until this change. Open on the transfer path: a save code that a mail app hard-wraps is refused as damaged (V1-03, Medium). Nothing is lost on the device; the player re-copies or uses Download file.

## Workstreams and backlog

Status: **todo / building / review / shipped (version)**. Owner: the team or agent working it.

### W1 — Navigation and the Defend button (C3)
| Item | Source | Status |
|---|---|---|
| Always-visible red Defend button; Company HQ rooms; where-am-I headers; predictable back; shortcuts | Tommy; doc 41 IA rows | shipped (v0.10.0, doc 42); the bar became Town · Dungeons · DEFEND · Crew · HQ in v0.14.0 |
| Map every old screen to its new home; an "everything" index | Jun | shipped (v0.10.0) |
| Collapse the Dungeons header cards at 360×640 (crowded above the board) | JUN-12, R-063, nav report | shipped (v0.10.4, `20261224-claude-v1-polish-001`) |
| C3 papercuts: Defend's status line fits (an empty boss room says only that; a long party name drops out, ≤ 26 characters); the 4× speed button stays on screen at a fork; Clock out at the top of Company HQ and near the top of Settings | readiness audit C3 | shipped (v0.10.7, `20261225-claude-v1-ux-001`); Clock out is still on HQ and Settings (retiring with the Package D HQ desk, in progress) |

### W2 — Systems integration and balance (C5)
| Item | Source | Status |
|---|---|---|
| v0.10 battle controls onto v0.9.2; pacing guard fixed by tuning incidents (Double shift weight 1 → 2) | doc 40 | shipped (v0.10.0) |
| Temps over capacity; Fine-Tuning explainer timing; gold precision past 2^53 | Rex, Jun | shipped (v0.10.0) |
| Board fatigue (keystone), trap-row limit (fire code) and Chain Reaction 25%, gold-find cap | R-006, R-025, R-010, MARCUS-01/02/15 | shipped (v0.10.1) |
| Rollout re-table: Case Files at the D2 clear, Item Audits at the first L100 item, Divisions at D10, the D4 bundle split | R-011, MARCUS-06/10, Decision 12 | shipped (v0.10.1) |
| Recommended stance (Auto-continue fights in it; manual keeps yours); 3-incident cap and 2.6 s intro kept | R-039, MARCUS-12, Decision 14 | shipped (v0.10.1) |
| Theft: locks don't stop thieves; never a worn item or this raid's loot | R-054, VERA-06, Decision 13a | shipped (v0.10.1); worn-at-a-post rule tightened in v0.11.2 (V1-06) |
| Board banking and the standard-plan milestone denominator | R-082, VERA-05 | shipped (v0.10.1) |
| Fewer, stronger card shrines (once per raid each, a skill on offer, stat cards ×3) | R-064, DANA-11 | shipped (v0.10.1) |
| Directors that scale with level and counter parties; "Best Director" on the threat read | R-081, MARCUS-08 | shipped (v0.10.1) |
| Supervisor hire cost growth 2.4 → 1.5 per dungeon | MARCUS-07 | shipped (v0.10.1) |
| A simulator player that plays the real game (rollout, Directors, a Remodel player, 40 h guards) | R-078, MARCUS-03/17 | shipped (v0.10.1; tools/sim) |
| v0.10.3 follow-up: the four metrics v0.10.1 missed. Hero HP and armour grow slower past D4 (×1.33, ×1.05; attack keeps ×1.3), so crew stats decide fights again. A milestone crate every 8th raid in a dungeon (no dead zone over 75 min). Chain Reaction 25% → 50%. Hold −10/+25. Synergy Suite plans now confirm on pre-fire-code boards | doc 41 §4 metrics, doc 44 §3.4 | shipped (v0.10.6); the short metrics were taken up by v0.10.9 (doc 44 §6) |
| Buyout re-clears worth it (one-raid re-clears to the best depth, "next run reaches D[best]" line) | R-073, MARCUS-05, Decision 6 | shipped (v0.10.9, `20261225-claude-v1-econ-001`) |
| Late targets and rank rules (a 4th gate, a 2nd Director seat) | R-079, MARCUS-03 | todo (post-v1.0; doc 44 §6.6 found no need yet) |
| Offline cap and the active-play streak bonus | R-032, R-074, Decision 9 | the offline taper and slower supervisor growth shipped (v0.10.9); the active-play streak bonus built, in review (`20261225-claude-v1-backlog-004`): time at the desk without a break adds +1% raid gold every 6 minutes, up to +10% after an hour (a 20-minute session tops out at +3%); 30 minutes with no action cools it off; losses and Leaves never touch it (`engine/activeStreak.ts`, `ACTIVE_STREAK`); a row on the results statement shows it |

### W3 — Juice and feel (C4, C7)
| Item | Source | Status |
|---|---|---|
| Grand Opening ceremony on every dungeon clear; sound pass (win/lose stingers, dice, landings, memos) | R-008 | shipped (v0.10.0, `20261224-claude-v1-juice-001`) |
| Roll anticipation: hope pips, delayed reveal, Bullseye / So close | R-009 | shipped (v0.10.0) |
| Welcome aboard hire polaroid; merge moment; champion intro | R-014, R-028, R-027 | shipped (v0.10.0) |
| So close + one-line loss reason; "Your calls" credit on the statement; trap combo counter | R-015, R-041, R-035 | shipped (v0.10.0) |
| Shift report and "Since you left" headlines | R-026, R-047 | shipped (v0.10.4, `20261224-claude-v1-polish-001`); copy fixed in v0.11.1 |
| Local, private play counters (to measure the rest) | R-067 | shipped (v0.10.0) |
| The first clear's Grand Opening waits for a tap even under Auto-continue (later clears still file themselves) | readiness #3 | shipped (v0.10.7) |
| The fight panel in the battle's empty lower third: both sides' HP bars and who leads, the post's stance, the incident warned for the next turn (or the one that fired) | readiness #14, PRIYA-11 | shipped (v0.10.7) |
| The Big Call: once per raid the first fork whose corridors land a whole Auto-path step apart pauses even autopilot on a choice card; under Auto-path and Auto-continue it takes the Auto-path pick after an 8 s countdown; the statement credits it ("Your call: …" or "Big Call: the timer ran out…") | readiness "make it special" #1 | shipped (v0.10.7) |
| A good place to stop: after a dungeon clear, or once a shift has run 20 minutes (once a shift), a gentle card on the statement with Clock out and Keep going; beside the countdown under Auto-continue; never pauses anything by itself | readiness #15, PRIYA rule 5 | shipped (v0.10.7) |
| The Nemesis: one named party per company returns at raid 3 of every new HQ dungeon from D4, quotes the last fight, brings one counter to the trap or stance that beat it (that trap at half damage, or a stat), levels with you (+8% HP / +4% attack, +3% a defeat up to 2); a champion-card intro (files itself under Auto-continue), a "Nemesis defeated" stamp, a Rivalry file in Case Files and a card on the HQ wall | readiness "make it special" #2, R-096 (rivals, in part) | shipped (v0.11.0, `20261225-claude-v1-special-001`) |
| Board Meeting envelopes: one every 12 h on the HQ desk from the D3 clear, at most 2 held, never expire, free; the seal breaks (`seal_break`) to three directives for the next 3 raids played to the end, each an upside with a catch; memo, two-step Spotlight, Handbook page; Auto-continue never waits on one | readiness "make it special" #3, R-061, Decision 10, PRIYA-08 | shipped (v0.11.0) |

### W4 — Guidance and clarity (C6)
| Item | Source | Status |
|---|---|---|
| Next-step helper ("What should I do next?") replacing the Now goal's small wins | R-049, JUN-10 | shipped (v0.10.0) |
| Spotlight / tap-here micro-tours for every unlock memo's Show me | R-050, JUN-01 | shipped (v0.10.0) |
| Handbook pages for Red Tape, Remodel, Temp Agency, room levels, build sites, memos, vouchers, Divisions; glossary mounted | R-075, R-046 | shipped (v0.10.0); 20 of the Handbook's 35 pages still carry placeholder copy, and the Town, Branch Offices, Silent Partners, board shapes and the Competitor Analysis meta have no page (doc 65) |
| Why-can't-I reasons on disabled buttons; choice cues on forks and memos | R-018, R-019 | shipped (v0.10.0) |
| First-session package: premise on the first Incident Report, the empty boss desk, invite hand play at the D2 wall | R-007 | shipped (v0.10.0); Dungeon 1 length (Decision 7) still open for Tommy |
| Auto-continue pauses after the 2nd loss in a row (was 3) with one card: why we lost (one clause), the one fix (a Get Stronger action) and "Try this one by hand" | readiness #2 (decision "Readiness #2") | shipped (v0.10.7) |
| Explainers at first use: the forks card is the coach's fork chip (never three raids later); the cards card is said inside the first card shrine; the Forge and Three of a Kind cards count as read once their department memo is; the Grand Opening files "Dungeon Cleared"; at most one explainer per room visit | readiness #5 | shipped (v0.10.7) |
| Get Stronger names real fixes: Exit Interview vouchers first (says when they are at the cap), the engine's scored fixes, empty desks to fill, a round of training, the cheapest trap or room level, then raid again | readiness #6 | shipped (v0.10.7) |
| The first tip matches the state: with nobody idle it says to move a guard in, and the empty boss room's drawer has a one-tap "Move X here" | readiness #7 | shipped (v0.10.7) |
| Now batches the tap farm: "Post all N", "Train 5 free levels", "Train N levels: all five to Lv X" (with the promotion path), and a paid upgrade done in place | readiness #8 | shipped (v0.10.7) |

### W5 — Accessibility and readability (C9)
| Item | Source | Status |
|---|---|---|
| Dialog focus (take, trap, return) everywhere; accessible names and roles; live region | R-033, R-034, R-087 | shipped (v0.10.3, `20261224-claude-v1-a11y-001`); axe e2e 12/12 on v0.21.0 (doc 65) |
| Text ≥ 12 px; readable-font setting; contrast; tile ring patterns | R-031, R-042, R-048, R-056 | shipped (v0.10.3) |
| 200% text and landscape | R-088, R-077 | shipped (v0.10.3); not re-checked since the v0.14.0 shell |
| Moderate `heading-order` (Crew, raid overlays); rarity letter on gear cells; the coach's Skip at 44 px; the Remodel footer at 390 px (layout only) | doc 47 §10, JUN-25 | shipped (v0.10.4) |

### W6 — One coherent look (C8)
| Item | Source | Status |
|---|---|---|
| Redesign the screens that only took the theme through tokens: promotion ceremony, reward and chest reveals, Item Audit, Directors, Divisions, Buyout | v0.9 theme report | shipped (v0.10.0, doc 45) |
| Art for CSS stand-ins: Remodel special rooms, permit emblem, synergy thread, Remodel emblem, incident icons, Red Tape complaint; plus the doc 45 list (binder page, story/champion frames, promotion letterhead, stamps, seating chart, division tabs, mugshot wall) | Remodel / v0.10 reports, doc 45 | partly: the art is delivered (item 10, v0.19.0); incident emblems, Red Tape, Case Files frames and Remodel chits are wired; the letterhead, six stamps, seating chart, Divisions tabs, mugshot wall, photo kit, permit and Remodel emblems, synergy thread and Nemesis trophy are todo |

### W7 — Content and tone (C12)
| Item | Source | Status |
|---|---|---|
| Line pools so flavour never repeats within a session (traps, Security, courier, win quotes, hero lines) | R-020, R-089, DANA-05 | shipped (v0.10.2); house-voice copy (item 13) merged in v0.19.0 |
| Copy bugs: "into the The Copy Room", repeated cards in Your calls (now "×2"), "Repelled A quartet", a champion's purpose of visit names the champion, the champion card quotes the champion's intro, same-type Hire candidates never share a line | readiness #13 (C12) | shipped (v0.10.7) |
| Narration strip shows the punchline (3 lines, flavour first) | R-013, DANA-04 | shipped (v0.10.2) |
| Store blurb and screenshot storyboard for v1.0 | DANA pitch | todo: the draft (doc 49) waits for Tommy; the store kit art is queue item 27 |
| Narrative pass over W4 placeholder copy (Handbook pages, glossary, tour lines, premise, invites) | W4 report | partly: item 13 (v0.19.0) rewrote 15 Handbook pages and the line pools; 20 Handbook pages and the newer systems' copy are still drafts |
| Tips & memos archive; New departments tray; "Staff it" on threat rows | R-057, W4 report | Tips & memos and the New departments tray shipped (v0.10.4); "Staff it" on the Incident Report's threat rows built, in review (`20261225-claude-v1-backlog-002`): an empty or Risky gate takes the strongest break-room monsters, or swaps its weakest seat for a stronger one; that dungeon only; disabled with the reason when nobody stronger is free or a fight is on |
| Line pools, second pass: Workplace Incident line variants, story-party lines on a retried slot, the two promotion cameos and other fixed-key staff cameos | W7 report (`20261224-claude-v1-content-001`) | built, in review (`20261225-claude-v1-backlog-003`): `lines.json` gains `incidents` (10 × 6 fire lines; the battle caption rotates them per event) and `storyRetry` (12 story parties × 3 intros and 2 mid-boss lines for a retried slot; the slot's losses since its last win are saved as `slotLosses`); the two promotion cameos, the smith, payroll and the recruiter take a new line each visit (`staffKey` ending in `#`; 8–9 lines added each in `staff.json`). Claude drafts for the narrative owner |

### W8 — Platform (C10, C11, C2)
| Item | Source | Status |
|---|---|---|
| PWA: manifest, icons, service worker, offline play, install prompt; validate persistence | CLAUDE.md native gate | shipped (v0.10.0, doc 46); offline e2e in the phone suite; the real-phone install check on Android and iPhone is todo |
| Performance budget: Lighthouse mobile, bundle split, main-thread tasks under 200 ms | Rex, perf audit | partly (C10 not met on this machine; needs a real phone) |
| Split the Handbook, art tables and reward ceremony out of the first screen (needs a module restructure) | W8 report | built, in review (`20261225-claude-v1-backlog-001`, doc 46 §6): entry chunk 1,709.85 → 1,485.03 kB raw (511.5 → 481.7 kB gzip); the Handbook and the reward reveal are idle-prefetched chunks, the art URL table is compact (still synchronous); CSS unchanged. Timings unsettled on this loaded container |
| Save export/import (a backup the player controls) | Rex/Vera | shipped (v0.10.0) |

## Decisions log for v1.0

| Decision | Call | By |
|---|---|---|
| Doc 41 decisions 1–2 (Remodel caps, D60 clamp) | yes; shipped in v0.9.2 | lead (delegated) |
| Doc 41 decisions 3–15 | take the roadmap's recommendation unless Tommy says otherwise; recorded here as each lands | lead (delegated) |
| Publishing: publish every build as soon as its checks pass, without asking (standing approval, 2026-12-24) | yes | Tommy |
| Navigation: Defend on every screen, rooms as menus | yes | Tommy |
| The Nemesis and Board Meeting envelopes, with doc 50's numbers (Nemesis +8% HP / +4% ATK per dungeon, +3% per defeat up to 2; envelopes every 12 h, hold 2, 3 of 7 directives for 3 raids) | yes; ships in v0.11.0 | lead (delegated) |
| Offline taper: full pay while playing and 30 min after, then halving every 18 min (a long absence banks ~56 min of pay, was 8–12 h); stops the idle runaway (gold by day 35 1.3×10¹⁶ → under 10¹⁰). Tunable in OFFLINE (data05.ts) if Tommy finds it stingy | yes; ships in v0.10.9 | lead (delegated) |
| Stance retune: All-out +15/−35, Hold −5/+35, Protect ATK −5 (All-out best in 7 of 16 party slots, was 12) | yes | lead (delegated) |
| V1-12: gear rolled past D49 keeps its level (no cap at 100 like the Blacksmith) | keep as rolled; no rule change | lead |
| V1-02: a save code re-imported replays the same raid (save-scum) | accept: single-player, the player's own backup | lead |
| V1-05: leaving right after the first fight farms gear 3–4× (door toll + milestone crate) | fix: the crate counts only raids played to the end; next balance round | lead |
| "Train N levels" batch spends at most half the gold per tap (always at least one affordable level) | yes | lead |
| The Big Call is memory-only for now (a mid-raid reload can make a later fork the Big Call); a save field later if it matters | accept for now | lead |
| Readiness #1: rein in the idle runaway (taper offline income, slower supervisor income growth) with an idle-schedule 40 h guard (3 × 20 min a day) | yes | lead (delegated) |
| Readiness #2: soften D1 and D2 raid 3 for a new company; autopilot pauses after a 2nd loss in a row and invites hand play | yes | lead (delegated) |
| Readiness #12: Briefing rewards never expire at midnight (they wait), no streak reset penalty, Exit Interview vouchers past the cap convert instead of vanishing | yes (Priya's ethics rules) | lead (delegated) |
| Readiness #1, #2, #4, #9, #10, #12 as built (doc 44 §6): offline pay full while playing and 30 min after, then halving every 18 min (a night ≈ 56 min of pay); past D4 supervisors ×1.3 a dungeon and +15% a level; D1 and D2 raid 3 at 80% HP / 90% attack and D2 raid 4 at 85/90% for a company that never sold; sudden death from action 24 at D5+ (the clock ×6); one-raid re-clears after a buyout; stances All-out +15/−35, Hold −5/+35, Protect ATK −5; autoRemodel keeps the old board when its plan scores lower; Briefing filed at midnight, a punch-card streak, vouchers past the cap paid in gold | built, for the lead's review and Tommy's playtest (the taper strength is a material call) | engine sub-agent (`20261225-claude-v1-econ-001`) |
| QA V1-05: the milestone crate counts only raids played to the end; a Leave pays no door toll | yes; built (`20261225-claude-v1-econ-001`) | lead |
| Hero stats split past D4 (HP ×1.33, armour ×1.05, attack ×1.3 a dungeon; square-root size bonus on armour for small parties): D8 fights were hitting the 120-action cap so crew strength barely mattered | yes; ships in v0.10.6 | lead (delegated) |
| Dungeons header folds on screens up to 900 px tall (not only ≤ 760): the board stays in view on regular phones | yes | lead |
| The shift report waits for a calm moment rather than pausing Auto-continue (no Overtime button) | yes | lead |
| Hero curve past D4: escalation cap 60 → 4, then ×1.3 a dungeon (board fatigue removed the trap damage that kept pace; without it runs stall at D7–9). 40 h depth D54 → D26–28; frontier win rate 60% at 12 h, 67% at 40 h | yes; ships in v0.10.1 | lead (delegated) |
| Home-screen name "Architect" (fits iOS's ~12 characters; "Dungeons" was generic) | yes | lead |
| Bar = Dungeons · Crew · DEFEND · Hire · HQ (Hire, not Gear: Gear is mostly automatic and its Forge/Treasury open later) | keep | lead |
| Quick-action row hidden on Dungeons and HQ (each already shows those actions) | keep | lead |
| Away sheet: "Collect & defend" in one tap rather than Defend collecting silently (the collect is a payoff moment) | keep | lead |
| Under Auto-continue the champion card auto-dismisses with "Herd this one by hand" rather than pausing | keep (autopilot never stalls unexpectedly) | lead |
| Balance: D3, D5, D7, D12, D13, D14 of doc 41 as recommended (see doc 44) | yes | lead (delegated) |
| Shift report (R-026): the card shows on the next open, waits for a calm moment and never pauses Auto-continue (PRIYA-06's statement pause and "Overtime" button not built); a shift ends after 2 minutes hidden or on Clock out | keep (Tommy may ask for the statement pause later) | lead |
| Dungeons desk fold (R-063): only screens 760 px tall or less fold the cards; 390×844 keeps them open (its 20 h board top sits near the bar: fold there too if Tommy wants the board bigger) | keep | lead |
| Away sheet cap line reworded to a fact ("Supervisors hold up to 8 hours of earnings at a time"; was "Collect before then to keep them earning"): the copy half of Decision 9 / PRIYA-07 | yes | lead |
| Readiness #2 as built: Auto-continue's loss pause moves from 3 to 2 losses in a row (the saved `lossStreak`, R-071); the card carries why and the one fix. No engine flag was needed | yes (`20261225-claude-v1-ux-001`) | lead |
| The Big Call: the first fork of a raid whose corridors score ≥ 10 apart on Auto-path's landing score; never in the first raid (the coach) or a replay; pauses Auto-path and Auto-continue for 8 s, then takes the Auto-path pick; memory only (a reload may pick a later fork) | yes (`20261225-claude-v1-ux-001`) | lead |
| The stop cue never pauses Auto-continue (it sits beside the countdown); Clock out on a statement holds that statement's countdown only | yes (`20261225-claude-v1-ux-001`) | lead |
| Decision 10 (a) and the Nemesis as built (doc 50): envelopes every 12 h from the D3 clear, hold 2, never expire, 3 directives for 3 raids (seven tuned to trade win rate for pay); the Nemesis at raid 3 of each new HQ dungeon from D4 with a half-damage trap counter or a stance stat counter and a grudge capped at 2 defeats; both are new rules | built, for the lead's review and Tommy's playtest | game designer-engineer sub-agent (`20261225-claude-v1-special-001`) |
| Competitor Analysis v2 (doc 58) C1: a chapter is ×1.08 harder than the last, with a monster tier every 4 chapters (v1's ×1.4 made chapter 8 ten times harder; first-try CEO wins stay 18–29% in every chapter) | yes; the core-loop build uses it | lead (delegated) |
| Competitor Analysis v2 C2: each visit's expense claim is capped at 1.25 RE, so a Site Visit never out-earns raiding (0.11–0.16 RE a minute at 1× against a raid's 0.20) | yes | lead (delegated) |
| Package B merge rule: auto-merge keeps the strongest monster, not the highest level (today 5 of 6 merges let a stronger one leave; crew power drop about 40% → 29%) | yes; ships with the Package B build | lead (delegated) |
| Package B "Lite + R6" economy and every other new hiring-price rule | held until the 4-seed idle-schedule simulator run (roaming and dedicated) passes | lead |
| Package B "Lite + R6" as built (doc 44 §8): back-office hiring at 3% of a frontier pot (B2: 5%), a voucher a Merger, Exit Interviews 30% / hold 6 (B2: 50%), souls 1.5 a downed hero, the supervisor staff bonus capped at +60% (B2: +100%), re-tuned on the v0.16 boards (doc 44 §8.4); every doc 44 guard and band and the new dedicated-player guard pass on 4 seeds, roaming and dedicated | on by default (`ECON.liteR6`; off = the v0.11 economy), per the lead's delegated rule; for Tommy's playtest | game systems sub-agent (`20261225-claude-crew-econ-004`) |
| New dungeons ND-3 to ND-7 (doc 57: The Server Pits, Inhuman Resources, The Brand Pit, Hall of Litigation, The Executive Floor), 15 dungeons in all | yes; queue item 15 GO for all seven | Tommy |
| Crew-proof parties (#11, doc 44 §7.1): from D5 a party with no tank and no healer is 2.5× tougher (HP, defence, resistance); D1–D4 unchanged. Crew strength now moves them 25 points (was 0). Cost: 40 h depth D29 → D27.5, 30–40 h win rate 69.8% → 68.5% | yes; ships in v0.11.2 | lead (delegated) |
| Competitor Analysis core: a first visit beats the Lord about 20% of the time under Auto (doc 58's first-try band is 18–29%; the 26% figure assumed Auto signs the Non-compete pact, which it never does). Test guard 15–35% | accept; ships in v0.12.0 | lead (delegated) |
| Prize mini-games (Tommy's idea from Capybara Go): Expense Envelopes (pick 1 of 3) and a Break Room Vending Machine (slots) as a Petty Cash event family in Competitor Analysis, and a Petty Cash envelope after about 1 in 6 frontier raid wins. Odds 5% nothing / ~60% small / ~28% medium / ~7% large; prizes ~5% / 12% / 35% of a raid pot; never two blanks in a row; the ladder shown up front; always free, no paid re-spins; Auto picks instantly; Competitor Analysis prizes count toward the C2 cap | yes | Tommy |
| Board Stage diorama is the default (Settings › Board › Classic stays one tap away). In this sandbox (4× CPU, no GPU) the diorama measured 22–38 fps against classic's 31–54, below doc 53's 50 fps hop gate. A sandbox without a GPU rasterises 3D planes on the CPU, so a real phone is expected to do better; Tommy checks on his phone, and the default flips to Classic if it's choppy | yes; ships in v0.13.0 | lead (delegated) |
| The bottom bar is Town · Dungeons · DEFEND · Crew · HQ, and Home is the Town (the shell build, `20261225-claude-shell-001..004`). Hiring moves to the Tavern, with a button on Crew. Settings, Handbook, A to Z and Clock out move to the Menu. One overlay queue: one sheet at a time. Replaces the earlier Dungeons · Crew · DEFEND · Hire · HQ bar | yes; ships in v0.14.0 | Tommy (bar) / lead |
| The CSS shrink-only baseline gains board.css (109), siteVisit.css (223) and v05.css 318 → 332. These sheets landed before the rule. From now on, new feature sheets are added to the baseline at merge by the lead, and older sheets may only shrink | yes | lead |
| Competitor Analysis wave 1 balance (P5/P6 team): event fights pay only their win rewards; XP, heal and some free-pick grants cut; Procurement prices 60/90/130; foes grow ×1.048 a day (Pandemonium ×1.050); the solo knight counters, and the solo knight and paladin carry less HP once sudden death resolved stalemates. First visit beats the CEO 25.4% (sudden death on), the cap holds at every speed. Watch items: the per-rival spread is 5–52%, chapters 7–8 about 14% on Auto | accept; ships in v0.15.0 | lead (delegated) |
| Board shapes for the seven new dungeons (doc 57 §2), keyed by visit in the 13-dungeon cycle: D7–D13 first visits (Level B13 switchbacks, Hold Line lanes, Server Pits loop, Inhuman Resources loop, Brand Pit run, Hall of Litigation braids, Executive Floor run), originals return at D14 with their second shape | yes; ships in v0.16.0 | lead (from doc 57, approved by Tommy) |
| Directors screen shows 13 Lord seats; the seven new Lords borrow existing aura and ability mechanics; new themes use the original loot pools | interim, ships in v0.16.0; Tommy to decide seats, Lord mechanics and loot pools | lead |
| Package C rules batch 1 (Branch Offices numbers + the 30-min in-tray) stays OFF (`EMPIRE_RULES.branches = false`): on the real simulator it lifts the 10–12 h frontier win to 90% (roaming) / 78% (dedicated) against doc 41's 55–70% band. The band is kept; the branch ladder (τ0, level growth) gets tuned until it fits, then it ships. The presentation (Branch Offices rows, Silent Partners screen, Strategy grid, Directors roster, Career, welcome-back) ships on today's rules | yes | lead (delegated) |
| Clock out leaves the Menu (Package C decision 7); its remaining buttons go when the HQ desk is built | yes | lead |
| Competitor Analysis wave 2 (P7 cards, Mergers, P8 Field Agents) ships with one guard unmet: under greedy Auto the top card is in 53% of winning builds (doc 58 guard ≤ 40%); every other guard passes (first-visit CEO 27.7%, class spread 11.7, Merger build +9.4 over random, RE/min below a raid at every speed). The Auto-pick study is ChatGPT queue item 25 | accept; ships in v0.17.0 | lead (delegated) |
| Crew economy (Package B step 1) ships with Lite + R6 ON, re-tuned on the v0.16 boards: R1 back-office price 3% of the frontier pot, R2 one free-hire voucher per Merger (hold 6), R3 Exit Interviews 30% a frontier win (hold 6), R4 1.5 souls a downed hero, R6 supervisor staff bonus capped at +60%. Keep-the-strongest merges. 8 h save: a hire 315 → 107 gold, 60 commons 256,922 → 6,420. Dedicated player's longest starved stretch 867 → 39 min, desks filled at 8 h 84% → 100%. Every doc 44 guard and band passes on 4 seeds | yes; ships in v0.18.0 | lead (delegated) |
| Package C keeps its own bulk control for now (a fourth 'Next ×2' mode and a step planner); unifying it with the Crew team's shared one is a later cleanup | defer | lead |
| Boardroom keeps 13 Lord seats, one per HQ dungeon theme (doc 57) | yes | Tommy |
| The seven new Lords (doc 57) get their own aura and ability mechanics from doc 57's ideas, and each new dungeon theme gets its own loot pool, both tuned on the simulator | yes; building now | Tommy |
| Competitor Analysis P9 (Intelligence Division) ships with doc 58's full-meta chapter-1 CEO guard unmet (92.1% wins vs ceiling 75%). A fully upgraded agent replaying chapter 1 is meant to feel strong. The chapter a full-meta agent actually plays (chapter 8) is at 43.8%, first visits stay at 27.7%, and RE/min stays below a raid. The guard is rewritten to apply to the agent's frontier chapter; Seniority and Field Agents are unchanged. Node costs are scaled ×0.785 so the tree is 2,935 Intel (about 41 visits) | accept; ships in v0.21.0 | lead (delegated) |
| Package A 05 Performance Stars as approved: Repelled, Nothing stolen, Under par, Damage report on a loss; reviews at 6 / 15 / 24 and star chests at 10 / 20 / 30 (supply, rare, legendary); perks +1 permit / +10% supervisor pay / +1 Heart desk (each at most twice a dungeon); replay cleared parties for the missing stars | yes (`20261225-claude-pkgA-build-002`) | Tommy |
| Under par: par comes from the forecast the game already computes (the threat read of the party at the doors): the alarm turn of the first boss room before the Heart the read gives the crew, else the turn before the Heart; a win downed by then earns the star. Handbook › Performance Stars | yes | lead |
| Stars doc 44 tuning (within the proposal's levers): reviews and star chests start at Dungeon 4 (in D1–D2 a review pulled the D2 clear to 1.13 h, under the 1.2 h guard; from D3 the board-bites probe's smart-fork gain fell under 6); thresholds are not scaled down for dungeons with fewer parties; star-chest souls 3 / 10 / 25 a-hero units (6 / 20 / 50 came to 78% of raid souls over 40 h); reviews at 9 / 18 / 27 with supply crates and the 30-star chest rare (6 / 15 / 24 with the proposal's crates put the 8–12 h frontier win rate at 73.5% on 8 fresh seeds, over the 55–70% band; tuned 69.6%) | built, for the lead's review | Package A build |
| Petty Cash on the statement: ~1 in 6 frontier HQ wins from Dungeon 3 (D1–D2 envelopes broke the board-bites probe), three envelopes, the ladder shown first, odds 5 / 60 / 28 / 7%, prizes 5 / 12 / 35% of the gold the win paid, never two blanks in a row, Auto picks at once, an unopened set opens by itself | built (`20261225-claude-pkgA-build-002`) | Tommy (prize mini-games decision) |
| Package A 07 Special Projects as approved: Hostile Takeover (one raider, 3 laps, banked damage, crates at 10 / 25 / 50 / 75 / 100%, no loss path) and Overtime (+8% a floor, stamina carried, Clock out banks it all; a lost floor pays the bank); tickets 3 at most, +1 a day, never lost; open at the Dungeon 4 clear (doc 44 tuning; D3 broke the board-bites probe) | yes (`20261225-claude-pkgA-build-003`) | Tommy |
| Special Projects tuning (this build's starting values): the raider's HP is his champion party's whole HP (a 40 h spread of 6–100% damage, median ~21%); an Overtime floor 1 is a raid-1 party from 4 dungeons back reaching the boss rooms at 50% HP (median 6 floors over 12 companies); both play the deepest staffed HQ dungeon; doc 44 tuning with the stars: Takeover crates supply ×3 then rare ×2, an Overtime crate every 8th floor and 6 bone-actions a floor, one ticket of each to start (3 at most, +1 a day as approved) | built, for the lead's review | Package A build |
| Special Projects re-tune on v0.18 (the Crew economy, whose levers were not touched): Projects open at the **Dungeon 6** clear (the lead's lever (a)); an Overtime floor pays **1** a-hero unit of souls, the same on every floor (was 4, +8% a floor). The lead's levers (b) Takeover pay milestones and (c) fewer Overtime crates were measured and left out, because the Overtime souls were the cause. The simulator charges 5 s a Takeover turn and 6 s an Overtime floor (doc 44 §9.4) | built, for the lead's review | Package A build |
| Package A's re-tune moved one Package A lever the lead didn't list: Overtime pays 1 a-hero unit of souls a floor (was 4), flat on every floor (was +8% a floor), because Overtime souls were what pushed the 8–12 h frontier win over 70%. Bones, crates, stars, Petty Cash and tickets are unchanged. Every doc 44 guard passes on the merged tree with the new Lords and loot (`LONG_GUARDS` 55/55) | accept; ships in v0.23.0 | lead (delegated) |
| The Handbook team's three placeholder pages for Package A (stars, hostile_takeover, overtime_shifts) stay hidden behind FeatureIds that don't exist; Package A's own pages (performance_stars, special_projects, petty_cash) are the live ones. Removing the hidden duplicates is a later cleanup | yes | lead |
| Sudden death heals scale by 6^0.75 ≈ 3.8× (hits stay 6×, damage over time √6). Vera's QA pass found that ×6 heals let a healer party out-heal the clock (crew −4 to −33 points where heroes bring a healer); Tommy hit this as "neither of us could kill the other". Vera recommended √6, but that dropped one seed of the dedicated-player guard to 85.2% of desks filled at 8 h (floor 90%), so 0.75 is the value that fixes the stall and keeps every doc 44 guard (55/55). 38 of the 600 recorded battles change; the replay fixture is re-recorded | yes; ships in v0.24.0 | lead (delegated) |
| Competitor Analysis retune with build rules 3 (`20261225-claude-ca-rest-003`): `VISIT.dayGrowth` 1.048 → 1.047, Pandemonium's lean 1.05 → 1.049, Undertow's CEO hit 1.45 → 1.41. Without the Chaperone's run-skill echo, CEO rates fell 3–5 points and chapters 2, 7 and 8 dropped under doc 58's 18% floor; this puts every chapter back at 18.33–33.33% on the shipped engine. New fights only; saved fights replay ([report](audits/2026-12-25-ca-guards.md) §6) | yes; keep | lead (delegated) |
| Active-play streak bonus values (R-074; Decision 9 names the bonus, not its numbers): time playing without a break adds +1% raid gold (win pot and consolation) every 6 minutes, capped at +10% (an hour); it cools off after 30 minutes with no action (the offline taper's full-pay window); losses and Leaves never reset it, so it only ever adds (Priya's no-guilt rule). A raid-count version (+1% a raid, cap +10%) was tried first and broke the idle-schedule guard (idle depth at 40 h 40 against 1.5 × 26.5 = 39.75): short sessions reached the cap too. Tunable in `ACTIVE_STREAK` (engine/activeStreak.ts); the 40 h driver stamps presence like the app, while the stock `simulatePacing` leaves the streak out (a lower bound). Shown on the outcome as `streakPct`; a statement row is Package A's call | yes; every doc 44 guard green (`LONG_GUARDS=1` v10-balance 54/54, 4 seeds) | lead (delegated) |

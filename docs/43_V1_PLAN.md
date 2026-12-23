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

## Workstreams and backlog

Status: **todo / building / review / shipped (version)**. Owner: the team or agent working it.

### W1 — Navigation and the Defend button (C3)
| Item | Source | Status |
|---|---|---|
| Always-visible red Defend button; Company HQ rooms; where-am-I headers; predictable back; shortcuts | Tommy; doc 41 IA rows | merged on v1-int (doc 42) |
| Map every old screen to its new home; an "everything" index | Jun | merged on v1-int |
| Collapse the Dungeons header cards at 360×640 (crowded above the board) | JUN-12, nav report | todo |

### W2 — Systems integration and balance (C5)
| Item | Source | Status |
|---|---|---|
| v0.10 battle controls onto v0.9.2; pacing guard fixed by tuning incidents (Double shift weight 1 → 2) | doc 40 | merged on v1-int |
| Temps over capacity; Fine-Tuning explainer timing; gold precision past 2^53 | Rex, Jun | merged on v1-int |
| Board fatigue (keystone), trap-row limit (fire code) and Chain Reaction 25%, gold-find cap | R-006, R-025, R-010, MARCUS-01/02/15 | review (v0.10 balance pass, [doc 44](44_BALANCE_PASS.md)) |
| Rollout re-table: Case Files at the D2 clear, Item Audits at the first L100 item, Divisions at D10, the D4 bundle split | R-011, MARCUS-06/10, Decision 12 | review (doc 44; docs/35 updated) |
| Recommended stance (Auto-continue fights in it; manual keeps yours); 3-incident cap and 2.6 s intro kept | R-039, MARCUS-12, Decision 14 | review (doc 44) |
| Theft: locks don't stop thieves; never a worn item or this raid's loot | R-054, VERA-06, Decision 13a | review (doc 44) |
| Board banking and the standard-plan milestone denominator | R-082, VERA-05 | review (doc 44) |
| Fewer, stronger card shrines (once per raid each, a skill on offer, stat cards ×3) | R-064, DANA-11 | review (doc 44) |
| Directors that scale with level and counter parties; "Best Director" on the threat read | R-081, MARCUS-08 | review (doc 44) |
| Supervisor hire cost growth 2.4 → 1.5 per dungeon | MARCUS-07 | review (doc 44) |
| A simulator player that plays the real game (rollout, Directors, a Remodel player, 40 h guards) | R-078, MARCUS-03/17 | review (doc 44: `REAL_PLAYER`, tools/sim/balance.ts) |
| v0.10.3 follow-up: the four metrics v0.10.1 missed. Hero HP and armour grow slower past D4 (×1.33, ×1.05; attack keeps ×1.3), so crew stats decide fights again. A milestone crate every 8th raid in a dungeon (no dead zone over 75 min). Chain Reaction 25% → 50%. Hold −10/+25. Synergy Suite plans now confirm on pre-fire-code boards | doc 41 §4 metrics, doc 44 §3.4 | review ([doc 44 §5](44_BALANCE_PASS.md); met: gaps, D5 swap +10.4, the seven held; short: crew ×2 at D8 +12.5 (16 seeds +10.4), D19 +12.5 (16 seeds +16.1), stance spread at D8 ±4) |
| Buyout re-clears worth it (one-raid re-clears to the best depth, "next run reaches D[best]" line) | R-073, MARCUS-05, Decision 6 | todo (later; needs the new wall, doc 44) |
| Late targets and rank rules (a 4th gate, a 2nd Director seat) | R-079, MARCUS-03 | todo (later) |
| Offline cap and the active-play streak bonus | R-032, R-074, Decision 9 | todo (later; decide together with the idle and commuter re-simulation) |

### W3 — Juice and feel (C4, C7)
| Item | Source | Status |
|---|---|---|
| Grand Opening ceremony on every dungeon clear; sound pass (win/lose stingers, dice, landings, memos) | R-008 | built, in review (20261224-claude-v1-juice-001) |
| Roll anticipation: hope pips, delayed reveal, Bullseye / So close | R-009 | built, in review (20261224-claude-v1-juice-001) |
| Welcome aboard hire polaroid; merge moment; champion intro | R-014, R-028, R-027 | built, in review (20261224-claude-v1-juice-001) |
| So close + one-line loss reason; "Your calls" credit on the statement; trap combo counter | R-015, R-041, R-035 | built, in review (20261224-claude-v1-juice-001) |
| Shift report and "Since you left" headlines | R-026, R-047 | todo |
| Local, private play counters (to measure the rest) | R-067 | built, in review (20261224-claude-v1-juice-001) |

### W4 — Guidance and clarity (C6)
| Item | Source | Status |
|---|---|---|
| Next-step helper ("What should I do next?") replacing the Now goal's small wins | R-049, JUN-10 | merged on v1-int (`20261224-claude-v1-guidance-001`) |
| Spotlight / tap-here micro-tours for every unlock memo's Show me | R-050, JUN-01 | merged on v1-int (plus R-023 one guidance queue) |
| Handbook pages for Red Tape, Remodel, Temp Agency, room levels, build sites, memos, vouchers, Divisions; glossary mounted | R-075, R-046 | merged on v1-int (placeholder copy for the narrative owner) |
| Why-can't-I reasons on disabled buttons; choice cues on forks and memos | R-018, R-019 | merged on v1-int |
| First-session package: premise on the first Incident Report, the empty boss desk, invite hand play at the D2 wall | R-007 | merged on v1-int (presentation only; Dungeon 1 length, Decision 7, still open) |

### W5 — Accessibility and readability (C9)
| Item | Source | Status |
|---|---|---|
| Dialog focus (take, trap, return) everywhere; accessible names and roles; live region | R-033, R-034, R-087 | partly in W1; todo |
| Text ≥ 12 px; readable-font setting; contrast; tile ring patterns | R-031, R-042, R-048, R-056 | todo |
| 200% text and landscape | R-088, R-077 | todo |

### W6 — One coherent look (C8)
| Item | Source | Status |
|---|---|---|
| Redesign the screens that only took the theme through tokens: promotion ceremony, reward and chest reveals, Item Audit, Directors, Divisions, Buyout | v0.9 theme report | merged on v1-int (doc 45) |
| Art for CSS stand-ins: Remodel special rooms, permit emblem, synergy thread, Remodel emblem, incident icons, Red Tape complaint; plus the doc 45 list (binder page, story/champion frames, promotion letterhead, stamps, seating chart, division tabs, mugshot wall) | Remodel / v0.10 reports, doc 45 | requested: [doc 48](48_V1_ART_REQUEST.md), ChatGPT queue item 10 READY |

### W7 — Content and tone (C12)
| Item | Source | Status |
|---|---|---|
| Line pools so flavour never repeats within a session (traps, Security, courier, win quotes, hero lines) | R-020, R-089, DANA-05 | built, in review (`20261224-claude-v1-content-001`: 15 pools in `content/lines.json`, no-repeat rotation picker, 20-minute session test; Claude drafts for the narrative owner) |
| Narration strip shows the punchline (3 lines, flavour first) | R-013, DANA-04 | built, in review (`20261224-claude-v1-content-001`) |
| Store blurb and screenshot storyboard for v1.0 | DANA pitch | draft for Tommy ([doc 49](49_STORE_COPY.md)) |
| Narrative pass over W4 placeholder copy (Handbook pages, glossary, tour lines, premise, invites) | W4 report | todo (narrative owner) |
| Tips & memos archive; New departments tray; "Staff it" on threat rows | R-057, W4 report | todo |
| Line pools, second pass: Workplace Incident line variants, story-party lines on a retried slot, the two promotion cameos and other fixed-key staff cameos | W7 report (`20261224-claude-v1-content-001`) | todo (needs shared-component keys; narrative owner) |

### W8 — Platform (C10, C11, C2)
| Item | Source | Status |
|---|---|---|
| PWA: manifest, icons, service worker, offline play, install prompt; validate persistence | CLAUDE.md native gate | merged on v1-int (doc 46); real-phone check on Android and iPhone still todo |
| Performance budget: Lighthouse mobile, bundle split, main-thread tasks under 200 ms | Rex, perf audit | partly: first paint 1.99 → 1.06 s, Defend ready 3.63 → 3.16 s; still over 200 ms on the 20 h save at 4× CPU: first Crew open ~450 ms, Defend ~240 ms, Collect all ~250 ms (render/layout) — todo |
| Split the Handbook, art tables and reward ceremony out of the first screen (needs a module restructure) | W8 report | todo |
| Save export/import (a backup the player controls) | Rex/Vera | merged on v1-int (Settings › Save code) |

## Decisions log for v1.0

| Decision | Call | By |
|---|---|---|
| Doc 41 decisions 1–2 (Remodel caps, D60 clamp) | yes; shipped in v0.9.2 | lead (delegated) |
| Doc 41 decisions 3–15 | take the roadmap's recommendation unless Tommy says otherwise; recorded here as each lands | lead (delegated) |
| Publishing: publish every build as soon as its checks pass, without asking (standing approval, 2026-12-24) | yes | Tommy |
| Navigation: Defend on every screen, rooms as menus | yes | Tommy |
| Hero curve past D4: escalation cap 60 → 4, then ×1.3 a dungeon (board fatigue removed the trap damage that kept pace; without it runs stall at D7–9). 40 h depth D54 → D26–28; frontier win rate 60% at 12 h, 67% at 40 h | yes; ships in v0.10.1 | lead (delegated) |
| Home-screen name "Architect" (fits iOS's ~12 characters; "Dungeons" was generic) | yes | lead |
| Bar = Dungeons · Crew · DEFEND · Hire · HQ (Hire, not Gear: Gear is mostly automatic and its Forge/Treasury open later) | keep | lead |
| Quick-action row hidden on Dungeons and HQ (each already shows those actions) | keep | lead |
| Away sheet: "Collect & defend" in one tap rather than Defend collecting silently (the collect is a payoff moment) | keep | lead |
| Under Auto-continue the champion card auto-dismisses with "Herd this one by hand" rather than pausing | keep (autopilot never stalls unexpectedly) | lead |
| Balance: D3, D5, D7, D12, D13, D14 of doc 41 as recommended (see doc 44) | yes | lead (delegated) |

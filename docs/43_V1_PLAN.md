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
| Always-visible red Defend button; Company HQ rooms; where-am-I headers; predictable back; shortcuts | Tommy; doc 41 IA rows | building (nav team) |
| Map every old screen to its new home; an "everything" index | Jun | building |

### W2 — Systems integration and balance (C5)
| Item | Source | Status |
|---|---|---|
| v0.10 battle controls onto v0.9.2; pacing guard fixed by tuning incidents | doc 40 | building (integration team) |
| Temps over capacity; Fine-Tuning explainer timing; gold precision past 2^53 | Rex, Jun | building (integration team) |
| Board fatigue (keystone), trap-row limit (fire code) and Chain Reaction 25%, gold-find cap | R-006, R-025, R-010, MARCUS-01/02/15 | review (v0.10 balance pass, [doc 44](44_BALANCE_PASS.md)) |
| Rollout re-table: Case Files at the D2 clear, Item Audits at the first L100 item, Divisions at D10, the D4 bundle split | R-011, MARCUS-06/10, Decision 12 | review (doc 44; docs/35 updated) |
| Recommended stance (Auto-continue fights in it; manual keeps yours); 3-incident cap and 2.6 s intro kept | R-039, MARCUS-12, Decision 14 | review (doc 44) |
| Theft: locks don't stop thieves; never a worn item or this raid's loot | R-054, VERA-06, Decision 13a | review (doc 44) |
| Board banking and the standard-plan milestone denominator | R-082, VERA-05 | review (doc 44) |
| Fewer, stronger card shrines (once per raid each, a skill on offer, stat cards ×3) | R-064, DANA-11 | review (doc 44) |
| Directors that scale with level and counter parties; "Best Director" on the threat read | R-081, MARCUS-08 | review (doc 44) |
| Supervisor hire cost growth 2.4 → 1.5 per dungeon | MARCUS-07 | review (doc 44) |
| A simulator player that plays the real game (rollout, Directors, a Remodel player, 40 h guards) | R-078, MARCUS-03/17 | review (doc 44: `REAL_PLAYER`, tools/sim/balance.ts) |
| Buyout re-clears worth it (one-raid re-clears to the best depth, "next run reaches D[best]" line) | R-073, MARCUS-05, Decision 6 | todo (later; needs the new wall, doc 44) |
| Late targets and rank rules (a 4th gate, a 2nd Director seat) | R-079, MARCUS-03 | todo (later) |
| Offline cap and the active-play streak bonus | R-032, R-074, Decision 9 | todo (later; decide together with the idle and commuter re-simulation) |

### W3 — Juice and feel (C4, C7)
| Item | Source | Status |
|---|---|---|
| Grand Opening ceremony on every dungeon clear; sound pass (win/lose stingers, dice, landings, memos) | R-008 | building (juice team) |
| Roll anticipation: hope pips, delayed reveal, Bullseye / So close | R-009 | building (juice team) |
| Welcome aboard hire polaroid; merge moment; champion intro | R-014, R-028, R-027 | building (juice team) |
| So close + one-line loss reason; "Your calls" credit on the statement; trap combo counter | R-015, R-041, R-035 | building (juice team) |
| Shift report and "Since you left" headlines | R-026, R-047 | todo |
| Local, private play counters (to measure the rest) | R-067 | building (juice team) |

### W4 — Guidance and clarity (C6)
| Item | Source | Status |
|---|---|---|
| Next-step helper ("What should I do next?") replacing the Now goal's small wins | R-049, JUN-10 | building (guidance team) |
| Spotlight / tap-here micro-tours for every unlock memo's Show me | R-050, JUN-01 | building (guidance team) |
| Handbook pages for Red Tape, Remodel, Temp Agency, room levels, build sites, memos, vouchers, Divisions; glossary mounted | R-075, R-046 | building (guidance team) |
| Why-can't-I reasons on disabled buttons; choice cues on forks and memos | R-018, R-019 | building (guidance team) |
| First-session package: premise on the first Incident Report, the empty boss desk, invite hand play at the D2 wall | R-007 | building (guidance team) |

### W5 — Accessibility and readability (C9)
| Item | Source | Status |
|---|---|---|
| Dialog focus (take, trap, return) everywhere; accessible names and roles; live region | R-033, R-034, R-087 | partly in W1; todo |
| Text ≥ 12 px; readable-font setting; contrast; tile ring patterns | R-031, R-042, R-048, R-056 | todo |
| 200% text and landscape | R-088, R-077 | todo |

### W6 — One coherent look (C8)
| Item | Source | Status |
|---|---|---|
| Redesign the screens that only took the theme through tokens: promotion ceremony, reward and chest reveals, Item Audit, Directors, Divisions, Buyout | v0.9 theme report | todo |
| Art for CSS stand-ins: Remodel special rooms, permit emblem, synergy thread, Remodel emblem, incident icons, Red Tape complaint | Remodel / v0.10 reports | todo (ChatGPT queue) |

### W7 — Content and tone (C12)
| Item | Source | Status |
|---|---|---|
| Line pools so flavour never repeats within a session (traps, Security, courier, win quotes, hero lines) | R-020, R-089, DANA-05 | todo (ChatGPT queue) |
| Narration strip shows the punchline (3 lines, flavour first) | R-013, DANA-04 | todo |
| Store blurb and screenshot storyboard for v1.0 | DANA pitch | todo |

### W8 — Platform (C10, C11, C2)
| Item | Source | Status |
|---|---|---|
| PWA: manifest, icons, service worker, offline play, install prompt; validate persistence | CLAUDE.md native gate | todo |
| Performance budget: Lighthouse mobile, bundle split, main-thread tasks under 200 ms | Rex, perf audit | todo |
| Save export/import (a backup the player controls) | Rex/Vera | todo |

## Decisions log for v1.0

| Decision | Call | By |
|---|---|---|
| Doc 41 decisions 1–2 (Remodel caps, D60 clamp) | yes; shipped in v0.9.2 | lead (delegated) |
| Doc 41 decisions 3–15 | take the roadmap's recommendation unless Tommy says otherwise; recorded here as each lands | lead (delegated) |
| Navigation: Defend on every screen, rooms as menus | yes | Tommy |

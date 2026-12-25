# v1.0 readiness: QA stress and exploit pass (Rex and Vera), v0.10.6 (2026-12-25)

**Change:** `20261225-claude-v1-qa-001` · **Build:** local `v1-int` at `fea0449` (v0.10.6) · **Auditors:** Rex (QA and stress) and Vera (exploits and security), one team · **Scope:** [doc 43](../43_V1_PLAN.md) criteria **C1** (no known Critical/High bug or exploit) and **C2** (saves never lost), and C10/C11 where they touch robustness. Earlier audits are not re-reported: [Rex 2026-12-24](2026-12-24-rex-qa.md), [Vera 2026-12-24](2026-12-24-vera-exploits-security.md), docs 27, 32 and 34.

Two Highs were found and fixed: V1-01 (the service worker could install a broken build) and V1-12 (deep gear lost levels, and a raid its loot, on every reload past Dungeon 49). No Critical. Every Critical and High from the 2026-12-24 audits is fixed. Four Medium and five Low remain as findings, with suggested fixes; none of them loses a save.

## How it was tested

- **Engine probes** (vitest, skipped in the normal suite):
  - the old ones: `REX_PROBES=1` (rex-stress, rex-deep, rex-fuzz F1, rex-actions, rex-clock) and `VERA_PROBES=1` (vera-probes);
  - the new ones: `V1_PROBES=1 npx vitest run tests/audit-probes/v1-readiness.test.ts --reporter=verbose --silent=false`. 15 probes: save-code fuzz, huge codes, the version guard, mail-mangled codes, save codes as checkpoints, the milestone crate and Leave loops, board banking through the UI path, theft, recommended-stance cost, a fire-code fuzz, D150–D1000 overflow, clock skew on the shift report and the away sheet, a Defend-button fuzz, deep gear across a reload, and the offline cap at Collect (no gain from promoting first).
- **Browser probes** (Playwright, `/opt/pw-browsers/chromium`, 390×844, touch, against `vite preview` on port 4391; scripts in `tests/audit-probes/v1-pw/`, run with `NODE_PATH=../../e2e/node_modules URL=http://localhost:4391/ node <script>`):
  - `sw-stale.cjs`: the GitHub Pages sub-path (`/dungeon-architect/`) and a deploy where the CDN still serves the last build's `index.html` (V1-01);
  - `longrun.cjs`: Auto-continue at 4× with forced-GC heap samples, DOM, listeners, timers and open dialogs every 2 minutes, and a "player" who steps in only when nothing changes for 24 s (60 s in a fight). A 2-hour D1-replay farm, a 60-minute fresh company and a 30-minute run from the 3 h save (dungeon clears and ceremonies);
  - `checks.cjs`: CSP violations across every room and a raid; hostile save codes through Settings › Save code (script in names, a newer version, a damaged code); two tabs with Web Locks;
  - `multitab.cjs`: REX-01 / VERA-04 again, with Web Locks and with `navigator.locks` removed;
  - `perf-auto.cjs` and `profile.cjs`: long animation frames and a CPU profile under Auto-continue at 4× CPU.
- Checks with the fix: `npx tsc --noEmit` clean, `npx vitest run --maxWorkers=2` green, `npm run build` OK and the phone smoke green (numbers in the [work log](../../worklogs/claude/20261225-claude-v1-qa-001.md)).

## Findings

| ID | Finding | Severity | Status | Probe |
|---|---|---|---|---|
| V1-01 | A deploy that meets a CDN still holding the old `index.html` leaves the installed game unable to boot, online or offline, until the next deploy | **High** | **fixed** (test-first) | `v1-pw/sw-stale.cjs`; `tests/v1-qa-fixes.test.ts` |
| V1-12 | From about Dungeon 50, gear rolled above Lv 100 is clamped to 100 on every reload, and a raid in progress loses its heroes' gear (the loot) and its statement | **High** | **fixed** (test-first) | `REX_PROBES` P2 round trip; `V1_PROBES` GL; `tests/v1-qa-fixes.test.ts` |
| V1-02 | A save code is a checkpoint: export before a risky raid, import after a loss, and the same raid replays die for die | Medium | open (rule) | `V1_PROBES` SC4 |
| V1-03 | A save code with hard line breaks (mail wrap, quoting) is refused as damaged | Medium | open | `V1_PROBES` SC5 |
| V1-04 | Late-game fights at 4× CPU: long frames up to ~600 ms (C10); the recommended stance is simulated twice per Auto-continue fight | Medium | partly fixed (`20261225-claude-v1-perfqa-001`: compositor animations, stance once a fight; 200 ms not yet met) | `v1-pw/perf-auto.cjs`, `profile.cjs`, `trace.cjs`; `V1_PROBES` RS |
| V1-05 | A "Leave after the first fight" loop farms gear 3–4× faster than playing (door toll + milestone crate; no item theft on D1–2) | Medium | open (rule) | `V1_PROBES` MC |
| V1-06 | Theft is avoided by parking valuables on benched monsters ("never a worn item") | Low | **fixed** (`20261225-claude-v1-perfqa-001`: only gear worn at a post is safe) | `V1_PROBES` TH; `tests/v1-perfqa.test.ts` |
| V1-07 | Reload (update) in the tab that runs the company hands it to a queued background tab, possibly an old build | Low | **fixed** (`20261225-claude-v1-perfqa-001`: the reloading holder takes the company back) | `v1-pw/checks.cjs` (two tabs); `tests/v1-perfqa.test.ts` |
| V1-08 | Clock skew: after a fast clock is corrected, a closed tab's shift never ends until the clock catches up; a negative length shows as "under a minute" | Low | **fixed** (`20261225-claude-v1-perfqa-001`) | `V1_PROBES` SK; `tests/v1-perfqa.test.ts` |
| V1-09 | The away sheet opens over the Incident Report when the game resumes at a raid's report | Low | **fixed** (`20261225-claude-v1-perfqa-001`: the away sheet first, then the report) | `v1-pw/perf-auto.cjs` (screenshot); `tests/v1-perfqa-ui.test.tsx` |
| V1-10 | The version guard reads `"version":"3"` (a string) as damaged rather than newer | Low | open | `V1_PROBES` SC3 |
| V1-11 | A failed service-worker install left a half-filled shell cache (~2 MB per failed version) until the next update | Low | **fixed** with V1-01 | `v1-pw/sw-stale.cjs` (`caches`) |

**Counts:** Critical 0 · High 2 (both fixed) · Medium 4 · Low 6 (one fixed).

---

### V1-01 · High · A stale `index.html` in the new worker's precache (fixed)

**Repro** (`v1-pw/sw-stale.cjs <distA> <distB>`; two builds of the same source with different hashes, served under `/dungeon-architect/` by a small server that emulates the Pages edge cache):
1. Open build A, let the worker install and take control.
2. Deploy build B. The edge already has B's `sw.js` but still has A's `index.html` (Pages sends `max-age=600`, and edge copies expire independently).
3. The update check installs B's worker. It precaches A's page with B's chunks. "A new version is ready · Reload" appears; tap Reload.
4. Open the game the next day (the browser's own HTTP cache no longer holds A's chunks).

**Expected:** build B boots, or build A keeps running.
**Actual:** the cached page asks for A's main chunk, which the deploy deleted: a 404, and the boot card ("Opening the office…") forever. It stays broken after the edge refreshes and offline, because navigations are answered from the precache, until the next deploy replaces the worker. The save is untouched, but the natural player fix (clear site data) deletes it.

| Run | Boots after the update | After the edge refreshes | Offline |
|---|---|---|---|
| before, edge stale for the plain URL | **no** | **no** | **no** |
| before, edge stale for every URL | **no** | **no** | **no** |
| after, edge stale for the plain URL | yes (build B) | yes | yes |
| after, edge stale for every URL | yes (build A: B's install refused) | yes | yes |

**Cause:** `scripts/sw.template.js` precached `index.html` with `cache.addAll` like the hashed chunks. The chunks are safe (their names are content hashes), the page is not: its name never changes.

**Fix:**
- `scripts/sw-precache.mjs` adds `pages: { "index.html": <SHA-256> }` to the manifest.
- On install the worker fetches the page, checks the digest, retries once with `?v=<build version>` (which misses the edge's copy), and otherwise fails the install. The old worker then keeps serving its own consistent build, and the browser retries the update later.
- A failed install deletes its half-filled shell cache (V1-11).
- Tests: `tests/v1-qa-fixes.test.ts` runs the generated worker's install in a sandbox: the digest in the manifest; a stale plain URL (installed from the busted URL); a stale every-URL (install fails, no cache left); an up-to-date CDN (one plain fetch, no query). 3 of 4 failed before the fix, and the cache-cleanup assertion failed without its line.

### V1-12 · High · Deep gear loses levels, and a raid its loot, on every reload (fixed)

**Repro:**
- `REX_PROBES=1 … rex-stress -t P2` (5 Investor Buyout loops): from loop 2 (55 dungeons) the round trip `decodeSave(encodeSave(c))` differs: `$.inventory.462.level: 101 vs 100`, and so on for every deep item.
- `V1_PROBES` GL and `tests/v1-qa-fixes.test.ts`: supervisor gear rolled at Dungeon 55 is Lv 109, at Dungeon 60 Lv 119, at Dungeon 100 Lv 199. Before the fix a reload returned all of it at Lv 100. A raid in progress at Dungeon 55 (hero gear Lv 109) reloaded with **no hero gear at all** (`[]`), so the loot of that raid was gone. A finished raid's statement with Lv 109 items reloaded as `null`.

**Cause:** hero gear, chests and supervisor gear are rolled at `round(heroLevel / 2)` (`heroes.ts`, `treasury.ts`), which passes 100 from about Dungeon 50; the Blacksmith stops at `GEAR_MAX_LEVEL` (100). The save guard (`saveGuard.ts`) clamped inventory levels to 100, filtered hero and dropped items above 100 out of a resumable raid, and voided a statement holding one.

**Who meets it:** anyone past Dungeon 49, which a first run does not reach in 40 h (D26–32, doc 44) but the second buyout loop does (P2: 55 dungeons). Phones reload often (the OS kills background tabs), so every return lowered every deep item by up to 99 levels (stats are linear in level: Lv 119 → 100 is about −15% on that item) and could wipe a raid's loot. This is silent progress loss, so it is High against C2.

**Fix (no rule change):** the save guard keeps the levels the game itself generates. Items are whole levels from 1 to `GEAR_LEVEL_CEILING` (10,000, like the guard's other "far above anything reachable" ceilings; stats, sale and salvage values are linear in level, so it can't overflow), and an affix is bounded by the absurd value at the item's own level. Corrupt levels are still repaired. `tests/audit-invariants.test.ts`' item-level invariant now reads the same ceiling.
- Tests: `tests/v1-qa-fixes.test.ts` V1-12 (supervisor gear, a raid at Dungeon 55, its statement, corrupt levels). 3 of 4 failed before the fix. `rex-fuzz` F1 after the fix: 2,700 mutations, 0 crashes, 0 bad numbers.
- **For Tommy (a rule question, not changed here):** should gear rolled past Dungeon 49 be capped at Lv 100 like the Blacksmith? That would change hero stats slightly from Dungeon 50 on, so it is a balance call.

### V1-02 · Medium · Save codes are checkpoints (save-scumming)

**Repro (SC4):** on the 8 h save, export a code, play the next raid, import the code, play it again: `won gold=6040` both times. Raid seeds are `${seed}:raid:${counters.raids}`, so an import replays the same dice, forks, fights and loot.
**Impact:** the VERA-04 two-tab rollback, closed by the tab lock in v0.9.2, is back as a supported feature: export before a frontier raid, a merge, a chest or a contract, and re-import on a bad result. It needs ~10 s and two confirmations, and the game is single-player with no ranking or store, so it is Medium.
**Suggested fix (Tommy's call: it changes what an import restores):** salt the rng streams with an import counter kept in the save (`imports: n` → raid seed `${seed}:raid:${raids}:${n}`), so a re-import plays a different raid. Or accept it and say so in the Handbook.

### V1-03 · Medium · A wrapped save code can't be imported

**Repro (SC5):** a 3 h code with a line break every 76 characters (`\n` or `\r\n`), every 998 characters (the mail line limit), or with `> ` quoting: all refused with "That save code is incomplete or damaged". A BOM and non-breaking spaces are fine.
**Impact:** Settings suggests keeping the code "in a note or an email to yourself". Some mail clients hard-wrap plain text; the player only finds out when restoring.
**Suggested fix:** in `readCode`, delete `\r` and `\n` (and a leading `> ` per line) before `JSON.parse`. Raw line breaks cannot occur inside a valid JSON string, so this loses nothing. Smart quotes should stay refused (folding them could alter names).

### V1-04 · Medium · Long frames in late-game fights (C10)

**Repro (`perf-auto.cjs <save> 5 4`):** 5 minutes of Auto-continue at 4× CPU.

| Save | Raids | Frames over 150 ms | Over 200 ms | Worst |
|---|---|---|---|---|
| D1 replay farm (rex-deep D0) | 24 | 0 | 0 | — |
| 20 h golden save (D13 frontier) | 1 | 35 | **26** | **592 ms** |

- `profile.cjs` on the 20 h save (60 s at 4×): 39 s of the 60 s is the browser's own style, layout and paint work ("(program)"), 14 s idle, and under 1 s in any single JS function. The cost is in rendering the fight (likely the paper effects on many units), not in the engine.
- The recommended stance (`recommendedStance`) simulates the fight on 3 seeds for each stance: 13–19 ms on average per call on the 12 h company's D8 fights and 13–32 ms on the 20 h save (worst 21–60 ms), on this shared desktop core (two runs; the host was loaded). Under Auto-continue it runs twice per fight: `BattleControls`' `useMemo` for the tag and `applyRecommendedStance` in `startFight`. At 4× CPU that is roughly 100–250 ms per fight start before any rendering.
- Doc 47 §8 measured taps; this is steady play, so C10's "no task > 200 ms in normal play" is not met on the 20 h save.
**Suggested fix:** memoise `recommendedStance` per raid key (seed, turn, gates, stance options) so the intro tag and the fight share one result; profile the battle stage's paint with the paper filters off (DevTools Rendering › Paint flashing) and contain it (`contain: paint`, fewer animated shadows).
- Also noted: on the 20 h golden save, D13 fights still run to the 120-action cap (~40 s each at 4×, one raid in ~8 minutes). That is a C5 balance question for doc 44, not a bug.

### V1-05 · Medium · Leave-after-the-first-fight gear loop

**Repro (MC):** gold spent and only worn items kept, then 32 raids leaving as soon as the crew has fought once (the exit-toll rule makes them count for the crate), against 8 raids played out:

| Where | Mode | Minutes (1×) | Crates | Items stolen | Item worth / min | Gold / min |
|---|---|---|---|---|---|---|
| D2 (no item theft on D1–2) | Leave loop | 31.0 | 4 | 0 | **4.71** | 5 |
| D2 | play | 26.8 | 1 | 0 | 1.37 | 209 |
| D9 frontier (12 h company) | Leave loop | 45.4 | 4 | 31 | **2.45** | 83 |
| D9 | play | 45.0 | 0 | 2 | 0.54 | 2,127 |

- "Item worth" uses the theft ranking's rarity weights (common 1 … mythic 6.6).
- Every Leave after a fight gets the surviving heroes' door toll (A-05, an old ruling) and counts toward the milestone crate (v0.10.3), at no cost on D1–2 with gold spent.
- It is a gear farm, not a gold farm, and slow in absolute terms, so Medium.
**Suggested fix (rule):** count only raids that reached a boss gate (or were won) toward the crate; or no door toll on a Leave (the escaping party keeps its gear).

### V1-06 · Low · Theft skips anything worn, even on a benched monster

**Repro (TH):** with a mythic item loose, a Leave steals the mythic. Equip it on any monster (posted or in the break room) and the same Leave steals the next best item (legendary).
**Impact:** within the Decision 13a rule ("never a worn item"). Monsters have several slots, so a player can protect a dozen valuables. Locks no longer protect (R-054), but parking does.
**Suggested fix (rule):** count only gear worn by monsters posted in that raid's dungeon as safe.

### V1-07 · Low · Reloading the tab that runs the company hands it to a background tab

**Repro (`checks.cjs`, two tabs):** tab B holds the company, tab A waits. A reload of B (its update toast's Reload, or the OS) lets A take the lock, and B comes back read-only: "This company is open in another tab". If A is an old build whose worker was replaced by B's update, A's lazy screens can no longer load their chunks (from reading the worker's `activate`, which deletes old shell caches and claims every tab; not run).
**Impact:** no data loss (the revision check and the lock hold); one extra tap ("Use it here").
**Suggested fix:** in `applyUpdate`, broadcast "updating" so queued tabs give up their place, or reload all tabs of the game on the update.

### V1-08 · Low · Shift report under clock skew

**Repro (SK):** a shift started while the clock was a year fast keeps `lastSeen` a year ahead after the correction. When it ends through the hidden path it reports a negative length (−525,598 min in the probe), shown as "under a minute". A tab closed without a `pagehide` (killed) would not end that shift at all until real time catches up (from `shiftEnded`; not run). The away sheet itself is safe: with the clock 5 h behind the last Collect it shows nothing (0 h, not meaningful).
**Suggested fix:** in `openShift`, treat `lastSeen > now + SHIFT_END_MS` as ended at `now`.

### V1-09 · Low · Two sheets stacked on resume

**Repro:** a save with a raid waiting at its Incident Report and supervisor income waiting (the rex-deep D0 save after 38 min): the "While you were away" sheet opens over the Incident Report. Auto-continue waits for both. One tap (Collect all) clears it; nothing is stuck.
**Suggested fix:** hold the away sheet while raid mode is showing the report (the R-023 calm rule), or show it when the raid closes.

### V1-10 · Low · Version guard and string versions

**Repro (SC3):** version `3` and `2.5` read "comes from a newer version"; `"3"` (a string), `0`, `-1` and `null` read "damaged"; `1` migrates; `2` loads. Only a hand-edited code has a string version. **Fix:** treat any non-1/2 version that parses as a number above 2 as newer.

### V1-11 · Low · Orphan shell cache after a failed install (fixed)

Before the fix, a refused install left `da-shell-<version>` with 19 of 20 files until the next successful update (the `caches` field of `sw-stale.cjs`). It is deleted now (covered by `tests/v1-qa-fixes.test.ts`).

---

## Old findings, re-run

| ID | Was | Now | Evidence |
|---|---|---|---|
| REX-01 / VERA-04 | Critical / Medium: a stale second tab overwrites the save | **fixed** | `multitab.cjs`: with Web Locks the second tab is read-only from the start and its taps change nothing; A's raid survives A's reload. Without Web Locks the newest tab takes over at its first save, the older one goes read-only, and nothing played is lost. `checks.cjs`: "Use it here" moves the company and the other tab goes read-only. |
| REX-10 | Critical: a huge `itemDust` hangs every Collect | **fixed** | `rex-fuzz` F1: 2,700 mutations, 0 hangs, 0 crashes, 0 bad numbers, 1 refusal (no dungeons). F2 (every numeric field of 6 saves at 1e15, −5 and 0.5; the sweep that found REX-10): 3,798 cases, 0 hangs, 0 slow (> 1.5 s), 0 crashes. Both re-run after the V1-12 fix. |
| VERA-01 | High: build-site wall prints room levels | **fixed** | `VERA-01/02`: 0 build sites or memos bought past the caps; after Reset the D6 supervisor pays 171,464/h against 176,246 for 30 standard raids. |
| REX-02 | Major: Auto-continue stalls after Relocate team | fixed | `tests/v092-gameplay-ui.test.tsx` R-021; the fresh 60-minute run relocated and went on |
| REX-03 | Major: frozen supervisors after a clock correction | fixed in the UI (R-080) | `rex-clock` C1 still shows 0 h through raw engine calls, as expected: the app runs `restampRewound` on open and on resume (test R-080). The Daily Briefing date stays as ruled (X-12). |
| REX-04 | Major: Gear tab freeze | fixed | R-005 test; the v0.9.2 ledger evidence (278 ms at 4× on 1,839 items) |
| REX-05 | Major: toasts stay under reduced motion | fixed | R-052 test |
| REX-09 | Major: one null currency refuses the save | fixed | `rex-clock` S1: gold, souls, bones, gems null or negative and rank 0 all load and repair |
| VERA-02, 03, 05, 06, 08 | Medium / Low | fixed | `VERA-03` next trap equal both ways at every dungeon; `VERA-04` Show-all clear hours equal the normal schedule; `V1_PROBES` BB: upgrade-then-Collect minus Collect-then-upgrade is 0 gold through `withStaffBanking` (VERA-05's raw-engine number is unchanged, as the probe notes); `VERA-06` a locked legendary is now stolen (the probe's assertion is flipped); `VERA-08` Hoard cap 99,192 at HQ, after a buyout and in a division |
| VERA-09, 11 | Low | as before | quota: backups pruned to 3 (R-004); the shared origin is unchanged (needs a custom domain) |
| VERA-10 | Low: no CSP | fixed (meta CSP); `frame-ancestors` still impossible on Pages | `checks.cjs`: 0 violations across Dungeons, Crew, Hire, HQ, Settings and a raid on the 20 h save |

`rex-stress` P1 (three 40 h seeds) and P2 (5 buyout loops), `rex-deep` D1/D2 and `rex-actions` A1 (1,930 raids, 68,567 steps, every action interleaved): 0 internal errors, 0 invariant breaks, 0 stuck raids, every number finite, and every save round-trips except P2's from loop 2 (deep gear, which is V1-12). Details in the work log.

## What changed since the last audit, and held

- **Service worker scope and caches.** Served from `/dungeon-architect/`, the worker registers with scope `/dungeon-architect/`, controls the page, plays offline and keeps exactly one shell cache and the art cache after an update (`da-art-v1`, `da-shell-<current>`). The update toast never shows in raid mode.
- **Save codes.** 2,160 fuzzed codes from the 19 golden saves (truncation, byte flips, wrappers, field swaps, version edits): 1,235 load and pass the invariants and a round trip, 925 are refused with a readable reason, 0 throw, slowest 8–14 ms. A 1.4 MB code (1,500 monsters, 10,000 items) reads in 44–54 ms; a 1 MB monster name in 12–16 ms. Old v0.4 envelopes (version 1) migrate.
- **Script in imported names.** `<img onerror>`, `<script>` and `javascript:` names imported through the real Settings flow render as text: no script ran, no element was injected, no CSP violation, no sideways scroll. The current company went to Backups first.
- **Remodel and the fire code.** 300 random sequences of 30 edits on D6 (swaps, purchases, removals, fit-outs, layout codes and Manage-drawer traps; 4,694 applied, 4,306 refused): no edit added a trap row past the fire code.
- **Board banking.** Through the UI path an upgrade before or after Collect pays the same to the gold (5, 20 and 50 upgrades).
- **Recommended stance.** Simulated on `${seed}:advice:k` scratch seeds, never the fight's own; under Auto-continue it can't peek. Its cost is V1-04.
- **Defend button.** 1,800 golden and mutated saves: modes collect 370, start 712, blocked 18, resume 700; it never throws, a "Defend" it shows never fails, and every Relocate or Post-idle fix leaves it unblocked.
- **Overflow past D200.** The 12 h crew at D150, D200, D400 and D1000: 5 raids each, then 12 h of a Lv 50 supervisor: every number finite (gold 1.2e159 at D1000), and each company reloads. Extrapolated, supervisor income would pass 1e300 near D1900, far past any reachable depth.
- **CSP.** 0 violations in any room or the raid, with the art, fonts and the worker loading.
- **Guidance queue and ceremonies.** See the long runs below.

## Long sessions (memory, C10, stuck states)

`longrun.cjs` at 4×, Auto-continue, 390×844. Heap after two forced GCs, every 2 minutes. A "stop" is 24 s without any change in the save (60 s in a fight).

| Run | Raids | Page errors | Heap (MB) | DOM nodes | Listeners | Live timeouts / intervals | Every stop was |
|---|---|---|---|---|---|---|---|
| D1-replay farm (rex-deep D0 save), **2 h** | 579 (237 → 816) | 0 | 11.4 → 13.5 (min 8.0, max 14.2) | 308–862 | 239–352 | ≤ 8 / 3 | one, at the start: the away sheet over the Incident Report (V1-09) |
| Fresh company, 60 min | 39 | 0 | 7.9–14.0 | ≤ 814 | ≤ 521 | ≤ 6 / 3–6 | the first tip, the first Defend, 3-loss pauses and "staff the new dungeon first" (all intended) |
| 3 h save, 30 min | 56 | 0 | 7.7–13.5 | ≤ 967 | ≤ 540 | ≤ 5 / 3 | the opening away sheet and 3-loss pauses |

- **Memory:** over 2 hours the heap rose about 1 MB an hour while the save grew from 55 to 75 KB and the inventory from 200 to 363 items (A-16's soft cap). DOM nodes, listeners and timers stayed flat, so nothing leaks per raid. 8 hours unattended would add about 8 MB; not a C10 risk.
- **Ceremonies under 4× Auto-continue:** two Grand Openings (Basement in the fresh run, Vault Division in the 3 h run) and two champion cards passed without a stop, as did the Incident Report of every raid. No promotion happened in these runs, so the promotion ceremony under 4× was not exercised here.
- **Guidance queue:** the only guidance overlay found at a stop was the fresh company's first coach tip, before any raid (it waits for the player by design). No explainer, memo, spotlight or shift report was left on screen holding the turn.
- **Defend and the statement:** "Collect first" (the away sheet) and "Staff … first" with its Relocate fix appeared. After Relocate in the fresh run (at 1,275 s) the countdown restarted and raids went on (REX-02 holds).
- **Observation for C4 (not a bug):** a fresh company left on Auto-continue from the first raid won 8 of 38 and stayed at Dungeon 2, because the autopilot never hires or posts the Mini-boss room and Defend lets a raid start with that room empty ("Boss room empty" on the button). The first-session coach covers this for a player who reads it.

## Reproduction

- Engine: `V1_PROBES=1 npx vitest run tests/audit-probes/v1-readiness.test.ts --reporter=verbose --silent=false` (about a minute; the 12 h company is simulated once). Old probes: `REX_PROBES=1 REX_FUZZ_N=150 REX_RAIDS=400 npx vitest run tests/audit-probes/rex-*.test.ts` and `VERA_PROBES=1 npx vitest run tests/audit-probes/vera-probes.test.ts`.
- Browser: `npm run build && npx vite preview --port 4391`, then from `tests/audit-probes/v1-pw/`: `NODE_PATH=../../e2e/node_modules URL=http://localhost:4391/ node checks.cjs`, `node multitab.cjs ../../fixtures/saves/8h.json`, `node longrun.cjs <minutes> <tag> [save]`, `node perf-auto.cjs <save> <minutes> 4`, `node profile.cjs <save> 60`. For V1-01 build twice with different hashes (a second Vite config that changes `__BUILD_SHA__`) and run `node sw-stale.cjs <distA> <distB> [port]` (no preview server needed).
- The rex-deep saves (`/tmp/rex-d1-replay.json`, `/tmp/rex-deep-save.json`) come from `REX_PROBES=1 … rex-deep.test.ts`.

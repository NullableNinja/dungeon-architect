# 20261223-claude-v09-decisions-impl-001

- Change ID: 20261223-claude-v09-decisions-impl-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, senior engineer (subagent for the lead developer), v0.9 decisions implementation
- Task ID and branch: docs/38 decisions C-1, C-3, C-4, unlock timings, Leave theft, Hoard cap, D1 pacing target, header tap targets, Case Files binder art; worktree-agent-acb833028dd862c41
- Base commit: v08-int 05df42e
- Status: see ledger entry

## Work performed
Test-first: `tests/v09-decisions.test.tsx` (33 tests) was written and run red (30 failing) before the code.
- **C-1, Fine-Tuning on the Strategy Board:**
  - `StrategyBoard.tsx` has a new `FineTuningRow`, the board's bottom row. It uses the same `buySoulLevel`, `soulCost`, `SOUL_EFFECT` and `soulCap` as the Company tab's old list, so prices, bonuses, levels and the crit and dodge caps are unchanged.
  - The Company tab's "Soul fine-tuning" section is gone.
  - `strategyBoardVisible`: the entry shows once the lanes open (Dungeon 3) or Fine-Tuning opens (rank 2). At rank 2 before Dungeon 3, the board holds only the row and the lanes chip ("Opens after Dungeon 3"), so no bonus is ever out of reach. The Company chip skips `strategy_board` while the entry shows.
  - No save change: `soulLevels` is read as before. The 20 h golden save round-trips and its levels show.
  - Copy updated: the soul_tuning explainer (placeholder and handbook.json), the promotion and strategy_board pages, the rank 2 ceremony, the souls wallet row, the Buyout keep-list, and the Help link (soul_tuning now opens the Strategy Board page).
  - The row is named Fine-Tuning, not the brief's "Overtime", because Overtime is already the battle rule in the glossary.
- **C-3, Career Renewal:**
  - `renewalVisible(c)` is true after a buyout, or if any monster has renewed (grandfathered).
  - `CareerPanel` hides the Renewal button and its cap hint behind it. The souls wallet hides the "Career Renewal" row.
  - The handbook careers page says "After your first Investor Buyout". The careers explainer drops Renewal.
  - The engine still allows renewing: hidden, not cut.
- **C-4, gem dust:**
  - The header gem chip ring, `gemRing`, the wallet's "Next gem: N%" and the "(the ring)" label are removed, along with the `.v8-gem-ring` CSS.
  - `claimIncome` still accrues `gemDust`.
- **Unlock timings (`unlocks.ts`):**
  - The Forge opens with `cleared 1` (rank 3 still opens it too).
  - Careers open with `cleared 5`, placed after the buyout so the schedule order holds.
  - Grandfathering is unchanged.
  - New careers memo line. docs/35 rows, notes and open questions are updated. Seven expectations in `v08-unlocks` moved with the schedule.
- **Leave theft (`raid.ts`):**
  - The theft block is now `escapeTheft`, shared by losses and Leaves.
  - Once `turn > 0`, a Leave applies it: 15% of banked gold capped at the pot, Finance talents, and the best unlocked unworn item (none on D1–2).
  - A turn-0 Leave still costs and pays nothing, so the A-05, A-06 and X-03 tests are unchanged.
  - `leavePreview(c)` feeds the new `LeaveConfirm` paper memo, which replaces `window.confirm`: "The party leaves with what they carry: 1.4K gold and your Bone Paperweight (epic, Lv 24)."
  - The loot handbook page is updated in both sources.
- **Hoard (`shift.ts`, `data05.ts`):**
  - `raidIncomePerHour(n) = raidPot(n,1,false) × 60 / RAID.raidMinutesTarget (5)`.
  - `hoardCapGold = 2 h` of it at the frontier dungeon. `hoardPct(gold, cap)` is linear to +50%.
  - Full strength comes at 6,000 gold at D1, 24,384 at D5 and 140,856 at D10 (was 50,000 everywhere).
  - `specialFlavorFor` shows the cap in the Tavern and in the dragon/djinn personnel file. monsters.json and the placeholder text no longer say "1,000 gold".
- **D1 pacing:**
  - New guard: the 10-seed median D1 clear (`simulatePacing(seed, 1.5)`) must land in 0.5–0.75 h. Measured: 0.595 h (35.7 min). Seeds a–j: 0.53, 0.73, 0.65, 0.88, 0.54, 0.49, 0.60, 0.57, 0.91, 0.59.
  - The v05-economy comment and docs/26 are updated. No tuning change.
- **Tap targets:**
  - `v09.css`: `.v4-header > .v4-icon-button` is 44×44 with `margin: -4px`, and its `::before`/`::after` faces are inset 4 px, so the drawn button stays 36 px and the layout doesn't move.
  - e2e `tabs.e2e.mjs` asserts at least 44 px for both header buttons on every walk, without adding a test.
  - Playwright at 390×844 measured Help 44×44 and Settings 44×44.
- **Case Files binder (`CaseFiles.tsx`):**
  - Art resolves through `companyArtUrl`, overridable by an `artUrl` prop, with a per-piece fallback to the code-drawn look.
  - `binder_page` is drawn as a 9-slice `border-image` (slice 240/24/24/84). The lamp glow stays in the corner and the punched edge repeats.
  - `frame_card` frames class cards; `frame_story` and `frame_champion` frame Special Cases, using the new `SpecialCard.kind` (not saved).
  - The portrait sits in the manifest window (48, 64, 416×416 of 512×768, as `--win-*` percentages; the test checks the manifest). The caption sits in the lower bands.
  - `page_<id>` icons go on the tabs, and `stamp_case_closed` on completed pages (a text stamp as fallback).
  - Long names wrap (`.v9-casefile-name`, no ellipsis). "The Office Archaeologists" shows on two lines at 390 px, with 0 clipped captions measured.
- `v09.css` is loaded last in `main.tsx`. Its tokens sit at the top for the parallel re-skin. No emoji.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean.
- `npx vitest run --maxWorkers=2`: 81 files passed, 2 skipped; 1,141 tests passed, 17 skipped. Base: 80 files, 1,108 tests. The +33 are the new file.
- `EXPLOIT_PROBES=1 npx vitest run tests/exploit-probes`: 15/15.
- `npm run build` OK. Entry 307.87 KB gzip against 307.53 KB on the base build of v08-int 05df42e.
- Phone smoke: `cd tests/e2e && npm ci && npx playwright test --config local.config.mjs --workers=2 --trace off` gives 40 passed (2.2 min). The local config, not committed, adds `executablePath: /opt/pw-browsers/chromium`.
- Screenshots at 390×844 DPR 2, built preview, looked at, in /tmp/claude-0/s/497567161513/scratchpad/v09-decisions/:
  - strategy-board-top.png and strategy-board-fine-tuning.png (20 h save);
  - case-files-class.png, case-files-class-grid.png and case-files-special.png (state-buyout save, Knights page completed);
  - leave-confirm.png (8 h save, D6 raid, turn 1);
  - header-home.png.
  - The first pass showed a glow seam on the binder and dark-on-dark page heads; both were fixed and re-shot.

## Risks / open items
- Hoard is stronger early (D1 dragon at +50% from 6,000 gold) and weaker late; the pacing guards are unchanged and green.
- The Leave trigger is one roll; doc 34 A-06 says why.
- C-2 stays deferred per doc 38.

# Triage of ChatGPT's C1 phone playthrough on current `claude/v1-build`

**Stream:** Q3, asked by the lead. **Date:** 2026-12-27 UTC. **Base:** C1 is `codex/c1` e35da39a, which read only. It ran
on `claude/v1-build` `1a9af3b9`. Re-run on `claude/v1-build` `50e14c33` (v0.35.1).

**Method:** a scratch worktree of v1-build with C1's `tests/qa/` files copied in, then `vite build`, `vite preview`, and
C1's own runner and spec. The runner was `codex-playthrough.mjs`, 300 GO taps per save at 390×844, `QA_SPEED=4`.
Chromium 159.

## 1. Why GO runs stall: three live bugs

C1 reported "a sheet blocked further progress". The run hit three bugs.

| # | Bug | Repro | Screenshot | Owner |
|---|---|---|---|---|
| **B1** | **GO loops on "Open a sealed envelope · Board Meeting".** The task's action is `go: { place: 'notices' }` only (`engine/nextTask.ts` L113). GO opens the Notice Board, but does not open the envelope or scroll to it; the envelope section is below the Briefing. Every later GO tap does nothing, so GO is stuck until the player finds the envelope. The 8 h, 20 h and v0.22 40 h lanes made all 300 taps with no progress after this task. | 20 h save, 390×844. Close the away sheet. Tap GO until it reads "Open a sealed envelope" (4 taps). Tap GO: the Notice Board opens. Tap GO 3 more times: no change. | `go-envelope-loop.png` | **H1** (nextTask), with **S6/R6** (the Notice Board page) |
| **B2** | **GO acts behind the "While you were away" sheet.** The away sheet stays up (it is not `aria-modal`) while GO, drawn above it, equips gear and spends gold on training behind it. 20 h: 4 GO taps spent 368K → 34K gold under the open sheet. Its Collect all and Close still work, so it is not a dead end, but GO's tasks happen out of sight, and GO never offers the one thing on screen (Collect). | 20 h save, 390×844. On load, with the away sheet up, tap GO 4 times. The sheet stays; gold and gear change behind it. | `away-sheet-go-behind.png` | **H1** (GO should offer Collect all while the away sheet is up), **R4** (`AwayGoals.tsx`: `aria-modal`), **K1** (GO over a modal sheet) |
| **B3** | **A tall popup's buttons sit under the GO bar.** `.ds-popup` may be `100dvh − --s6` tall (`system/system.css` L181), but its scrim now stops above the GO bar (`shell/v2-gobar.css` L36–40). A long popup overflows the scrim, and its action row lands under the bar. The "5 new departments opened" memo's Got it could not be tapped, which stopped the fresh lane at GO 20. | Fresh company at 390×844, play to the Dungeon 1 clear: the 5-department unlock memo opens. Its Got it is under the GO bar. | `unlock-memo-under-gobar.png` | **K1** (`v2-gobar.css`: cap `.ds-popup` at `100dvh − var(--gobar-h) − var(--s6)` while the bar is up), **R6** (`system.css`) |

**Also seen, test-harness only:** `TypeError: Cannot read properties of undefined (reading 'waiting')` in every lane. It
comes from `platform/pwa.ts`: C1's runner blocks service workers, so `register()` returns `undefined`. Not seen with
service workers on, but a guard (`if (!o) return`) would be cleaner. Owner: the lead.

## 2. C1's four findings, re-run (`tests/qa/phone-findings.e2e.mjs`)

C1 tested a preview build (`VITE_PREVIEW=1`); the Defend premise and the preview hub exist only there. Each case marks
its bug as an expected failure after its setup passes.

| Finding | 390×844 | 360×640 | Owner |
|---|---|---|---|
| The preview hub pill is under 44 px | still fails | still fails | the lead (`ui/preview`, hubfab) |
| The raid wallet button is 32 px tall | still fails | still fails | S2 (`raid/raidHud.css`). **Fixed** in `claude/v1-s2` 1c1206b7 (s2-038): `--tap` tall |
| The first party name clips ("The One-Man Committee") | still fails | still fails | S2. **Fixed** in s2-038: the name may wrap to 2 lines and fits at both widths |
| GO hides the quoted gold ("Train 2 levels…") | still fails | still fails | K1 (`shell/v2-gobar.css`) |

All four reproduced (8 of 8 expected failures) on 50e14c33. Since then S2's s2-038 fixes the wallet and the party name;
S2 checked them with a copy of the spec that has `test.fail()` removed. The spec lives on `codex/c1` (read only for Q3), so
its owner should flip those two markers when C1 merges.

## 3. The full suite on v1-build plus C1

`npx vitest run`: 306 files passed (40 skipped); 4,127 tests passed, 246 skipped, 44 todo, **0 failed**. The 117 failures
C1 saw on its old base are gone. C1 adds no vitest tests, only the runner and the Playwright spec above.

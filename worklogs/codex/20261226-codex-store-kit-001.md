# 20261226-codex-store-kit-001

- Change ID: 20261226-codex-store-kit-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Codex and subagents, store art
- Task ID / branch: queue item 27, codex/store-kit
- Base / target: 652a5c6c, claude/focused-ptolemy-0g8hln
- Scope: the six specified public PNGs, three store WebPs, the store validator, contact sheet, ledger and work log
- Status: ready for Claude review

## Work performed

- Chose the horned briefcase from the two requested icon motifs. The three normal app sizes retain the main icon's cut-paper silhouette. The maskable variant fits the system crop and the 64 px favicon simplifies details.
- Painted a dusk Head Office splash with an open sky for the code-placed logo. Painted a Foundry feature showing three defending P-B monsters against three heroes on the paper board. Created the exact Dungeon Architect title wordmark on transparent cardstock.
- Checked the feature at mobile display widths, the icon at 29 px, the favicon at 16 px and the logo on cream and basalt. [Contact sheet](../../art-source/store-kit/contact.webp).

## Verification

- Store art PASS: 6 PWA PNGs, 3 store WebPs. The farthest maskable foreground pixel sits 195.93 px from the centre within the 204.80 px safe radius.
- TypeScript and production build passed. Content and system tests passed 119/119. Art processor 4/4 and outline dry check found zero to bake.
- Staged ledger, scope and whitespace checks passed. Required public PNGs are outside Doc 67 §1.2's self-merge scope.

## Commit record

- PROJECT_LEDGER.md marker <!-- change: 20261226-codex-store-kit-001 -->.

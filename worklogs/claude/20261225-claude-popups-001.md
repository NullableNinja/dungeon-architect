# 20261225-claude-popups-001

- Change ID: 20261225-claude-popups-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (pop-up family, cloud sub-agent of the lead)
- Task ID and branch: Package D prototype 07, the pop-up family across the game; branch claude/v1-popups
- Base commit / target branch: 291ba53 (the Package D prototypes on top of the unreviewed "WIP popups" snapshot 1e82361) / claude/v1-popups (the lead merges; no PR)
- Scope / owned paths: src/v04/ui/shell/Popup.tsx (from the WIP), src/v04/ui/juice/RaidJuice.tsx (ChampionIntro only), src/v04/ui/system/system.css (overlay section), juice.css, bulk.css, a11y.css (deletions), tests/v1-popup-family.test.tsx, tests/fixtures/css-baseline.json; removes the committed tests/e2e/node_modules symlink
- Status: done (family 1 of 4: reveals and ceremonies, the takeovers)

## Review of the WIP snapshot (1e82361)
- Read the whole diff. It adds `shell/Popup.tsx` (Popup, Takeover, Popover, PopoverOption on the one queue, with focus, Back and the battle hold), lets a player-asked takeover show at once over a sheet (`overlay.ts`), and converts the promotion, the reward reveal, the Treasury and Tavern ×N grids, Welcome aboard and the Grand Opening to `Takeover`; the memo, shift report and tab lock to `Popup`; the away sheet and Settings to the shared `Drawer`; the two bulk chips to `Popover`; and deletes the CSS each replaced. It removed `ChestReveal`, which was already dead (the shared reward reveal plays single chests since v0.8).
- tsc 0 and vitest green except the stale CSS baseline. Kept all of it.
- Defects found on screen at 390×844 and fixed here and in 002: the reveal grids' tiles inherited the dark desk's light text (names unreadable), so the tile now sets its ink; "Tap to file" was invisible on the desk because a11y.css still painted `button.jc-tap-hint` transparent (rule deleted); a title focused on open showed the dashed ring (a heading is read, not operated: no ring on a `tabindex=-1` dialog title).
- It also committed `tests/e2e/node_modules` as a symlink to itself, which broke `grep -r` and the e2e install; removed.

## Work performed
- Champion / Nemesis intro (`RaidJuice.tsx`): now a `Takeover` (player origin: the Defend tap asked for the raid), no Back (it is answered); its own z-index and background rule deleted. Button names unchanged. Smallest edit; the raid team is told in docs/66.
- `tests/v1-popup-family.test.tsx`: Popup named by its title, title focus, two actions, queue entry, focus back to the opener; waits for a sheet; Back closes it; a player takeover shows over a sheet; Popover checked-and-focused option, pick, outside tap.

## Evidence
- See the ledger entry 20261225-claude-popups-004 for the full gates on the final tree. This commit: tsc 0; `npx vitest run tests/v1-popup-family.test.tsx tests/v1-system-lint.test.ts` green.
- Screenshots (before = 291ba53~2, after = final tree), 390×844 DSF 2: scratchpad shots/before and shots/after: promotion-takeover, chest-reward-takeover, treasury-grid-takeover, hire-grid-takeover, welcome-aboard-takeover.

# 66 — The pop-up family in the game (Package D prototype 07)

Status: built on `claude/v1-popups` (ledger `20261225-claude-popups-001..004`). Tommy approved the Package D prototypes; this
is prototype 07 (`docs/proposals/prototypes/pkg-D/07-popups/`) carried across `src/v04/ui/**`.

## The family

Four kinds and a toast, each drawn once, all through the one overlay queue (`src/v04/ui/shell/overlay.ts`, `useOverlay`):

| Kind | Component | Tier | Look | Dismiss |
|---|---|---|---|---|
| Sheet (drill-in) | `Drawer` (`paper.tsx`, shell-002) | 1 (the away sheet 2.5) | handle, title, one 44 px ✕, manila tab; a drill replaces the sheet with a "‹ back" crumb | ✕, scrim, drag, Back, Escape |
| Pop-over (a chip's menu) | `Popover` + `PopoverOption` (`shell/Popup.tsx`) | sheet lane | 240 px card at its chip, options with a line each and the check on the current one | a pick, a tap outside, Back, Escape |
| Popup (one decision or reward) | `Popup` (`shell/Popup.tsx`) | 2 | taped card centred on a dim desk, optional 64 px art, brush title, at most two full-width buttons (primary first), no ✕ | its buttons; Back when it has `onBack` |
| Takeover (a ceremony) | `Takeover` (`shell/Popup.tsx`) | 3 | the whole screen, dark desk with the warm glow; content is a `ds-letter` or the ceremony's own card, CTA at the bottom | its CTA; Back when it has `onBack` |
| Toast | `ToastHost` / `pushToast` (`shell/Toast.tsx`, shell-002) | lane of its own | one line under the HUD | times out; repeats collapse ("3 level-ups") |

Rules every member keeps (prototype 07 panel, docs/47):

1. One modal on screen at a time; the game's own surfaces wait and come in tier order (takeover > popup > sheet), first come first served on a tie. A surface the player's tap asked for (their sheet, a reveal after a Claim) shows at once.
2. Focus goes to the title (or the named control), Tab stays inside, focus returns to the opener on close. A title that only takes focus to be read shows no ring.
3. Back and Escape close the top surface only (doc 42's back stack registers only what is showing).
4. Every member holds battles and the Auto-continue countdown while it shows (`useDrawerHold`).
5. Motion: sheets rise, popups pop from 86%, takeovers fade with the letter rising; Settings › Motion › Reduced makes every one a 1 ms step (system.css section 2).
6. Taps ≥ 44 px, text ≥ 12 px. Button names are unchanged, because the e2e tours press them by name.

## Inventory (every pop-up in `src/v04/ui/**`)

Status: **family** (already the family before this work), **converted** (this work), **left (team)** (in another team's file; listed for them), **not a pop-up** (inline or guidance, by design).

### Reveals and ceremonies (takeovers) — 20261225-claude-popups-001

| Surface | File | Was | Status |
|---|---|---|---|
| Promotion ceremony | `V04App.tsx` (`Ceremony`) | `.v4-ceremony` z 60 + own confetti, own focus and Back | converted: `Takeover`, the rank pin as the letter's seal, CTA "Back to work"; Package D's H-tier ladder and its sound plan kept |
| Reward reveal (chest, contract, merger, collect) | `reward/RewardReveal.tsx` | `.rw-reveal` fixed z 85, own Back and focus | converted: `Takeover` (player origin), `.ds-letter` card; Package D's reward ladder (tier pacing, haptic, collect beat, skip gate) runs inside it through `frameRef`; "Back to work" / "Welcome aboard" kept |
| Treasury ×N reveal grid | `GearScreen.tsx` (`RevealGrid`) | `.bk-reveal` fixed z 80 light page | converted: `Takeover`; "Equip best", "Done" kept |
| Single chest reveal | `GearScreen.tsx` (`ChestReveal`) | `.g6-reveal` fixed z 90 | removed: dead code since v0.8 (the shared reward reveal plays single chests); its CSS deleted |
| Tavern ×N hire reveal | `TavernScreen.tsx` (`HireReveal`) | `.bk-reveal` | converted: `Takeover`; "Done" kept |
| Welcome aboard (one hire) | `juice/WelcomeAboard.tsx` | `.jc-welcome` fixed z 84 | converted: `Takeover`; "Tap to file" is now a real secondary button |
| Grand Opening (a clear) | `juice/StatementJuice.tsx` | `.jc-grand` fixed z 86 | converted: `Takeover`, `.ds-letter` card; "Continue" kept |
| Performance review (Package A) | `results/Stars.tsx` (`ReviewCeremony`) | borrowed `.v4-ceremony` / `.v1-letter` frame rules (deleted by this work), own queue/focus/Back | converted on the merge with claude/v1-next (smallest edit): `Takeover` (its origin kept), `.ds-letter`, CTA row; "Accept · open the crate", "Later (the review waits)", the perk radios and `data-*` kept |
| Champion / Nemesis intro | `juice/RaidJuice.tsx` | `.v5-overlay.jc-champ` z 52 | converted (smallest edit; raid team informed): `Takeover`, no Back (it is answered); "Bring it on", "Keep autopilot", "Herd this one by hand" kept |

### Popups (one decision) — 20261225-claude-popups-002

| Surface | File | Was | Status |
|---|---|---|---|
| Unlock memo ("New department opened") | `Unlocks.tsx` | a `Drawer` with a stray "Got it" | converted: `Popup` on V04App's `memo` turn; "Got it", "Show me" kept |
| Shift report | `polish/ShiftReport.tsx` | a `Drawer` | converted: `Popup` on the `shift` turn; "Back to work" kept |
| Second-tab lock | `SaveAlerts.tsx` (`TabLockSheet`) | `.v92-tab-lock` fixed z 1000 | converted: `Popup` `alertdialog` outside the queue (a system alert over everything, `.ds-lock`); "Use it here" kept |
| Remodel "Discard N changes?" | `FranchiseEditor.tsx` | `.dl-ask` absolute z 63 | converted (smallest edit): `Popup` `alertdialog`, player origin; "Keep editing" primary, "Discard" |

### Sheets — 20261225-claude-popups-002

| Surface | File | Was | Status |
|---|---|---|---|
| While you were away | `AwayGoals.tsx` (`AwaySheet`) | `.v8-away-scrim` fixed z 64, own ✕, own Back/focus/hold | converted: the shared `Drawer` on the `away` turn (rendered in place, `inline`); "Collect all", "Collect & defend", "Close" kept |
| Settings | `V04App.tsx` (`SettingsSheet`) | `.v4-sheet-backdrop` z 55 + `OverlayBack` | converted: the shared `Drawer` |
| 30 other sheets (Wallet, Handbook, Everything, Town directory, Staffing plan, Branch Offices, Strategy Board, Case Files, Board Meeting, Board of Directors, Internal audit, Investor Buyout, Temp Agency, Daily Shift Briefing, What should I do next?, Personnel/Item file, Manage (gate, room, trap, corridor, tile), currency sheets, Board legend, Dungeon portfolio, Auto-merge, Arrange posts, first-time explainers…) | many | the shared `Drawer` | family (shell-002) |
| HUD Menu | `shell/Hud.tsx` | — | family (shell-003) |
| "Leave this raid?", "Raid abandonment form" | `RaidView.tsx` | the shared `Drawer` | family |

### Pop-overs — 20261225-claude-popups-003

| Surface | File | Was | Status |
|---|---|---|---|
| Bulk-buy mode chip ("How many to buy") | `empire/BulkControl.tsx` | `.em-pop` z 30, own queue/Back/outside-tap code | converted: `Popover`; option names kept |
| Branch Offices chips (window, sort) | `empire/BranchOffices.tsx` (`ChipMenu`) | `.em-pop` with inline position | converted: `Popover` (`up start`) |

### Left for other teams (not converted here)

| Surface | File | Pattern now | Team | What to do |
|---|---|---|---|---|
| Raid intro ("a raiding party arrives") | `RaidView.tsx` | `.v5-overlay.v5-intro` fixed z 50, own focus | Raid team | `Takeover` (game origin) or the raid HUD's own card |
| Offer pick sheet | `RaidView.tsx` | `.v5-overlay.v5-sheet-overlay` | Raid team | `Drawer` or a `Popup` with the cards in its body |
| Workplace Incident memo | `RaidView.tsx` | `.v5-overlay.v5-sheet-overlay .v5-memo` | Raid team | `Popup` (two choices fit the family's two buttons) |
| Build site panel | `RaidView.tsx` | `.v61-build` fixed z 45, non-modal | Raid team | a half `Drawer` or keep as raid HUD |
| Battle overlay | `RaidView.tsx` | `.v5-overlay.v5-battle-overlay` | Raid team | raid HUD, not a pop-up; keep |
| The Big Call (fork) | `ux2/BigCall.tsx` | `.v5-overlay.ux2-bigcall`, own focus | Raid team (raid HUD) | `Popup`-sized decision with three options: needs the family's "options" body; keep until then |
| Explainer buttons, Handbook term pop-over | `help/Help.tsx` | inside the shared `Drawer`; `.v6h-btn`, `.v6h-term-pop` | Handbook/juice team | buttons to `ds-btn`; term pop-over to `Popover` |
| Supervisor moment, new memos | handbook/juice | new work | Handbook/juice team | build on `Popup` / `Takeover` |
| Competitor Analysis sheets and pop-overs | `siteVisit/BuildSheets.tsx`, `VisitSheets.tsx`, `SiteVisitScreen.tsx` | own `sv-ov-*` scrim/sheet/pop, on the queue | Copy team | `Drawer` / `Popover` / `Popup` |
| Hostile Takeover / project views | `results/Projects.tsx` (`Overlay`) | own `.pa-overlay` fixed z 60 on the queue as a takeover, own focus/Back | Package A | a game screen more than a pop-up; could wrap in `Takeover` |
| Crew Sort and actions menus | `crew/Popover.tsx` | its own pop-over on the queue, drawn with `ds-popover` / `ds-opt`, focus and Back: matches the family | Crew screens | fold into `shell/Popup.tsx`'s `Popover` (it positions by viewport, the shell's by its chip) |
| Results, stars, Petty Cash sheets | Package A files | the shared `Drawer` | Package A | family |
| HQ desk, odometer, reward ladder, dice | Package D polish | theirs | Package D polish | — |

### Not pop-ups (by design)

| Surface | File | Why |
|---|---|---|
| Spotlight tips, the Coach finger | `guide/Spotlight.tsx`, `help/Coach.tsx` | guidance, on the guidance queue; unchanged and still working |
| Career Renewal confirm, term-sheet confirm, save-code import confirm | `CareerPanel.tsx`, `Buyout.tsx`, `platform/Platform.tsx` | inline confirms inside a sheet (no scrim); Lords team / Package A may move them to `Popup` later |
| Board tile tips | `boardLegibility.tsx` | tooltips |
| Drag ghosts | `drag/`, `system/staffboard.css` | drag feedback |

## Counts

- Converted in this work: 18 surfaces (9 takeovers, 4 popups, 2 sheets, 2 pop-over sites, plus the dead `ChestReveal` removed).
- Package D's new HQ desk (`hq/`) has no pop-ups; the Crew monster file's sheets are the shared `Drawer`.
- Already the family: 33 `Drawer` sites, the Menu, the toast.
- Left for other teams: 12 rows above.

## CSS

Selectors (`tests/v1-system-lint.test.ts` counting), before (`291ba53~1`) → after:

| | Before | After |
|---|---:|---:|
| Older sheets (shrink-only) | 5,049 | 4,912 |
| System (`system/`, `shell/`, `town/`) | 348 | 382 |
| Total | 5,397 | 5,294 |

After merging claude/v1-next (f272692) into this branch: claude/v1-next alone 5,203 older / 677 system / 5,880 total → merged 5,065 / 711 / 5,776.

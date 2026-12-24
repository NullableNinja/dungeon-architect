# 20261224-codex-chatgpt-draft-001

- Change ID: 20261224-codex-chatgpt-draft-001
- Date: 2026-12-24 UTC
- Owner: Codex with raid layout, navigation and outcome agents
- Target: `chatgpt-draft` from `882a6cb` on `claude/focused-ptolemy-0g8hln`
- Task: Build a playable version of the mobile playtest recommendations for Tommy’s review.

## Decisions

- The raid uses a dedicated floor plan area. Party, alarm and location stay visible, with full party details, threat, history and automation in drawers. The live floor plan can follow the party or fit the whole map. Fork paths and actual destination tiles are drawn from the same movement walk used by the controls. Build options bring the corresponding target into the visible plan and keep sign-off in the shelf below it.
- Incident Report opens on the forecasts. Its footer keeps Open the doors and the first relevant staffing action visible while the report scrolls. Staffing reuses the current assignment drawer and updates the forecast. At a full post, selecting a candidate exposes a named swap before saving.
- Assisted mode rolls automatically and pauses for decisions, including a Red Tape nudge when the existing landing score finds an improvement. It lets the player decide whether to spend the token. Fork copy describes the immediate effect and marks a staffed battle as uncertain. The heal estimate is capped by each hero’s missing HP.
- Dungeons, Crew and HQ are management destinations. Defend and Resume are separate actions. Crew links to Hire and Gear. HQ retains Treasury and company functions. Returning to Dungeons parks the raid at the same state.
- The statement puts the result, earned rewards and continuation up front. The full receipt and ready Briefing claims open in drawers. Using a voucher pauses Auto-continue and keeps the statement available. The hire card opens Crew for reassignment. Initial hire placement still uses the existing assignment rules.

## Verification

- Built the Vite app with `npm run build -- --base /dungeon-architect/chatgpt-draft/`. The draft can also run with `npm run dev -- --base /dungeon-architect/chatgpt-draft/`.
- Chromium touch checks at 390×844 and 360×640 verified fresh briefing staffing, the old raid state on Resume, selectable fork routes, the selected build target within the plan, and reachable sign-off. The steady play board measured 558 and 363 CSS pixels tall respectively, with the first-roll coach below it. The Playwright first-session test finished a 12-roll fresh raid at each size.
- Independent navigation checks verified Crew → Hire and Gear, HQ → Treasury, and exact preservation of the `golden-a:raid:6` saved fork. Independent outcome checks used `state-outcome` with one voucher and a ready local-day objective. They verified that double activation recruited only one employee, Crew handoff filed the hire once, and returning to Dungeons kept the statement.
- Physical iPhone Safari and installed-app safe areas still need a hands-on pass. Standalone shift objectives such as Protect the vault remain a design proposal.

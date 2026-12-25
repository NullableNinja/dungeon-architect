# 20261225-claude-ca-rest-001

- Change ID: 20261225-claude-ca-rest-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (Competitor Analysis remainder, item 1)
- Task ID and branch: CA rest item 1 → claude/v1-ca-rest
- Base commit / target branch: 3e7a5a2 (v0.22.0) / claude/v1-ca-rest
- Scope / owned paths: src/v04/ui/siteVisit/doorways.tsx (new), standIns.ts (`doors` table), SiteVisitScreen.tsx (World), VisitSheets.tsx (one badge in each door sheet's kicker), siteVisit.css, tests/v2-site-visit-doorways.test.ts, tests/fixtures/css-baseline.json (siteVisit.css only), PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- **The doorway layer** (docs/58 AV-1b; the P11 hand-back "the doors have a lookup but no doorway layer"). `doorways.tsx` is pure: `doorKindAt(v, day)` says whether a door belongs at a stop and which: an event room (Treasure, Shrine, Merchant, Mystery), the Bullseye's secret door (today at the door stage, and every day in `secretDays`), or the CEO's Corner Office (fixed, so known ahead). Days walked and today once rolled read `v.kinds`; days ahead only their fixed kind. No random stream is read, no visit changes.
- **Data-driven art:** `STAND_INS.doors` maps day kinds to door kinds and each door kind to the manifest ids it tries in order (`{biome}_door` today, `{biome}`/`{rival}` filled in). The first id that `STAND_INS.art` holds draws via the existing `caUrl` lookup; with none, the CSS stand-in arch. So CA-2 to CA-5's doors draw when their manifest ids join `art`, with no layer change.
- **The walk:** `World` draws the doors for the rooms on screen, just past where the agent stands on that day (world x = (day−1)×270+160, 96×192 on the floor line). Off during a fight. Event doors carry the day's icon on a plaque; the CEO door a CORNER OFFICE plate; the secret door a plum glow.
- **Looked at and fixed:** (1) the Bullseye and CEO doors stand under their sheets, which scroll, so nothing can peek above them: each sheet's kicker row now shows today's door as a small badge from the same lookup (`DoorBadge`, an `<i>` because the kicker styles spans as its pill). (2) At the CEO door the world snapped back a day while the sheet was up; the offset now keeps the agent at the door in the `ceodoor` phase. (3) The first badge overlapped the CEO's name; resized to 22×40.

## Evidence & reproducible steps
- `npx tsc --noEmit`: 0.
- `npx vitest run` on the 16 Site Visit suites and `ca1-art-wiring`: 215 passed. New `tests/v2-site-visit-doorways.test.ts` (4): doors at event rooms only, CEO door known ahead (days 30 and 60), Lost Property's fixed door, the secret door, positions, CA-1 art for Undertow's sewer and postal floors, stand-in for a biome with no art.
- `tests/v1-system-lint.test.ts`: siteVisit.css 556 → 567 (doorway selectors), only that entry re-baselined.
- `npm run build`: OK.
- Screenshots (390×844, DSF 2), local Playwright config (webServer `npx vite preview --port 4869`): `/tmp/claude-0/s/191175619215/scratchpad/shots/{event-ch1,event-ch2,mystery-ch2-postal,secret-ch2,ceo-ch2}.png`. Event door: chapter 1 stand-in arch on the boiler room floor; chapter 2 the sewer arch; day 20 the postal arch. The Bullseye and CEO sheets show the door badge.

## Outstanding / handoff
- The CEO door is seen on the walk up to day 30 and on its sheet; the Bullseye door only on its sheet (it appears with the roll).
- The stand-in arch is CSS; CA-2 to CA-5 replace it per biome by manifest id.

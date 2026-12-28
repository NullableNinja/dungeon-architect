# 98 — Redesign C ("Best of both") approved

Tommy approved prototype C on 2026-12-28. Sources: `docs/redesign-1228/best-of-both/index.html` (gallery), `comparison.md`, `audit-findings.json`, `chatgpt-art-requests.md`.

## Six rules (binding on every screen)
1. **One red.** Outside a takeover the only filled red is GO. Sheets and takeovers own their single primary, and GO hides.
2. **One lit thing.** The GO target gets the only red dot. Everything else is a quiet grey dot. No number badges.
3. **One Pip.** A docked note that never scrims and advances when the player acts. Memos, unlocks and old statements go to the Inbox; nothing opens on its own.
4. **One stage.** Nothing unrelated to the raid draws over the board. Decisions are tags on tiles. Hops are counted. Fights that can't be won settle in 1 s.
5. **Always a next step.** Every end state ends on one concrete action. Every disabled control says why. Back, Town and the scrim always close the top layer.
6. **Honest and safe.** Odds come from one selector. Spends default to ×1, show "leaves N" on every price, and need a hold to confirm above half your gold.

Keep the approved structure: six buildings, compact Town, and a single Back · GO · Town row. Fix in C before building: commons are always free and an uncommon is a flat 100 (C's mock says "first 3 free" and 107).

## Build order and owners
**Step 1, the rules (little art):**
- K1: attention budget, one-red check over every screen, GO hides in takeovers, Inbox shell.
- H1: GO as the single advisor (merge the Menu's "What next" and Head Office "Next up"), hold GO for why and alternatives, a feed for Today.
- S7: Town gets the three-line Today list; "While you were away" becomes a Today receipt line, not a pop-up.
- S5: results end on one spend; a loss shows the best fix with odds before and after; "Retry" is only a link; promotions fold into the Statement.
- S3 (via I1): Mixer with Pip's pick circled by hand, no second red button.

**Step 2, the raid stage:**
- S2: full-height board (done), dice tray, counted step coins, one label at a time, HELD/BREACHED stamps on rooms, Pace: Calm / Normal / Fast.
- S7: calm chrome (done).

**Step 3, the stationery kit and type:**
- K1 with A1: stamp-press primary, GO ticket, letterhead titles (serif) with sans for everything you tap, paper content areas, painted interior headers. Handwriting only for Pip.

**Step 4, reward beats and art:**
- A1: send `chatgpt-art-requests.md` to ChatGPT as one high-priority brief, batches 1–3 first.

**Onboarding:** E6, a board-first intro of about 6 beats taught by doing. Claude writes the narrative pass.

Each step ships behind a switch (`redesignC`, P) until Q3 passes it, then goes live.

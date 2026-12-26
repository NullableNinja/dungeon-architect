# 20261226-claude-monetize-001

- Change ID: 20261226-claude-monetize-001
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (monetization and platform planner, for the lead)
- Task ID and branch: doc 73 monetization and platform plan + shop prototype · `claude/monetization`
- Base commit / target branch: 20974ae (decisions-007, v0.30.0 tree) · hand-back to the lead; no PR
- Scope / owned paths: `docs/73_MONETIZATION_AND_PLATFORM.md`, `docs/proposals/redesign-v2/shop/`, a copy of the Redesign v2 kit and LANGUAGE.md from `origin/claude/redesign-v2` at 1b333f9 (byte-identical, without `kit/before/` screenshots, so the prototype opens on this branch), PROJECT_LEDGER.md, this log
- Status: ready for Tommy's decisions (doc 73 §0)

## Work performed
- Read AGENTS.md, CLAUDE.md, the ledger, doc 43's 2026-12-26 decisions, doc 46, doc 51 §6 ethics, the Redesign v2 LANGUAGE.md and kit.
- Read today's gem sources and sinks in `src/v04/engine` (daily.ts, data05.ts `GEMS` and `GEMS_PER_MANAGER_HOUR`, album.ts, treasury.ts chests, data07.ts contracts, careers.ts respec) and the golden saves' gem balances (fresh 0, 3h 0, 20h 17).
- Wrote doc 73: decisions for Tommy (T1–T12), gem sinks/sources and the no-PvP-power rule, price ladder, rewarded-ads-only plan and the ad-free recommendation, platform options (a)/(b)/(c) with fees and timelines and a phased recommendation, shared backend with doc 71 (Supabase + RevenueCat), compliance (loot boxes, odds, age rating, privacy, refunds, restore, parental controls, dark patterns), save/account migration, estimates, Tommy's own set-up list, hand-offs.
- Built the shop prototype from the kit: Treasury gem counter, packs, Welcome Packet, Do Not Disturb sign (ad-free) sheet, rewarded-ad flow on the away sheet and the sponsored memo, wallet gem sheet with weekly free earnings, spend limit, odds/refunds/restore, five states (fresh, 3 h, 20 h, ad-free owner, web build).

## Key findings
- Today gems buy random chests and random recruit contracts (one is Mythic power). Once gems are sold those are paid loot boxes: doc 73 T2 proposes moving them to earned currencies first.
- Supervisor gem dust mints ~39 gems a day with 13 staffed dungeons: not "few"; doc 73 proposes removing it (grandfathered).
- Doc 51's "no currency can be bought" and "never a paid reroll" conflict with selling gems and Red Tape; recorded as T3/T4.
- Docs 70–72 and their branches were not on the remote; their decisions are marked [doc 70/71/72].

## Evidence & reproducible steps
- Prototype: open `docs/proposals/redesign-v2/shop/index.html` as a file. Playwright (preinstalled Chromium, 1280×1000) walked all five states, the ad-free sheet, the away sheet → ad → ceremony, a pack sheet and the wallet: 0 page errors. Kit live checks at 390×844 in every state: C1 one tomato pass, C5 2 currencies pass, HUD 52 px · 2 stubs pass, C9 ≤ 1 pass, C7 0 pass, targets under 44 px 0 pass, smallest text 12 px pass, DOM 400–414 (≤ 600) pass, images 76–95 KB pass; words in view 78–104 against 80 (warning, noted in the prototype).
- No source, package.json or gh-pages change. No external service contacted or configured.
- `python3 scripts/check_ledger.py --staged`: see commit.

## Risks / follow-ups
- Tommy's decisions T1–T12. Native spike (P2) is the gate before promising any store build.
- The economy, PvP and events designers were sent the summary; their docs must confirm earn rates, PvP matching and the shared backend.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-monetize-001 -->`

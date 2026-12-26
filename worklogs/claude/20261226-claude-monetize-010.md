# 20261226-claude-monetize-010

- Change ID: 20261226-claude-monetize-010
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (monetization and platform planner, for the lead)
- Task ID and branch: Store re-skinned to Tommy's mock-ups (Redesign v2 §6b) · `claude/monetization`
- Base commit / target branch: da8caec (monetize-009) · for the orchestrator's pull of shop/; no PR
- Scope / owned paths: `docs/proposals/redesign-v2/shop/index.html`; the kit, `reference/`, LANGUAGE.md and ROOMS.md refreshed from `origin/claude/redesign-v2` 2d79bd7 (byte-identical, without `kit/before/`); PROJECT_LEDGER.md; this log
- Status: ready for review

## Work performed
- Re-skinned the Store to the v2 look (LANGUAGE §6b, kit.css §25, Tommy's Gear mock-up as the closest model):
  - title bar "‹ Treasury · Store";
  - paper tabs: Spend / Buy / Season;
  - a tool row with the gem count (opens the wallet) and an outlined Sponsored memo;
  - gold-framed offer tiles: gem items with their gem price, and packs, Welcome Packet, Do Not Disturb sign and Expense Account with their real price;
  - the picked offer in the riveted K.detail panel, with the one deep-red primary showing the store price or the gem cost, and the earned route in the affix row.
- The season pass got its own tab. A uniform (200 gems, or earn: event album page) was added to the gem items.
- Fixed `.k-tile img` sizing the inline gem icons to 56 px.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: "shop/index.html: 5 states, fails 0, banned 0, errors 0" (its review.json/md outputs were not committed; they belong to the orchestrator's gallery).
- Playwright over the 5 states plus the Buy and Season tabs, a pack purchase sheet, and the away → sponsored memo → ceremony flow: 0 page errors.
- Warnings:
  - C1 reads 0 where the picked gem item is unaffordable (fresh, 3h, 20h, web). The primary is shown disabled with its reason, on purpose; recorded in ROOM.notes.
  - Words in view are 92 against 80 on the Season tab (the accepted price-list reason).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-monetize-010 -->`

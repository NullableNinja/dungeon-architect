# Visual direction & mobile navigation

**Decision:** DEC-024, DEC-025 and DEC-027 — approved art/experience direction, 2026-12-19. The user rejected the prior painted and retro pixel concepts, then endorsed the layered papercraft HQ and dungeon mockups. These are **concept references, not final UI, balanced stats, or game assets**. No full headquarters/marketplace or final-art production in P00.

## Approved concepts

### Headquarters (home)

![Papercraft Dungeon Architect headquarters concept](style/concepts/hq-papercraft.webp)

### Active quarter (dungeon)

![Papercraft active quarter concept](style/concepts/run-papercraft.webp)

These are web-optimized full-dimension copies of the generated concept art. The displayed counts, health, currencies and layout are illustrative. Do not extract components from these composites as production assets or hardcode the example values. Art and layout need mobile QA; e.g. both top-level integrity and lord/core bars must agree in the actual app.

### Modular dungeon scenes and character explorations

Tommy endorsed the latest paper dungeon direction on 2026-12-19. The [Papercraft Art Style Guide](style/ART_STYLE_GUIDE.md) is the shared handoff for implementation and future asset creation. It contains the new full dungeon cutaway, four P00 room concepts, two provisional character sheets, room/actor layering and anchor guidance, mobile review and staged asset acceptance. Use it alongside this navigation document; no new production asset or mechanic is approved simply because it appears in a picture.

## Art direction

- Original layered, shaded paper-craft fantasy meets corporate office UI. Not pixel art, photorealistic, heavy painted 3D, or imitation of any proprietary design. Related visually to Tommy's paper aesthetic without using Dojo Deckbuilder's characters, lore or mechanics.
- Simple cut-paper shapes, expressive distinct silhouettes, deliberate narrow cast shadows/offset layers, restrained cardstock texture, bold flat blocks and clear hierarchy. Cream paper, deep indigo, forest green, ochre/gold, muted burgundy/terracotta as initial palette; verify contrast.
- Corporate satire through purposeful objects: earnings receipts, ledger, dossiers, permits, stamped certifications, folders, blueprints, notices, paperclips and limited tape. The functional UI comes first.
- Modular dungeon room pieces that can be rearranged; distinguish attack path rooms from support attachments with clear connections, icons and names. Character cutouts, background tiles, room furniture, traps, equipment and UI separately reusable. No forced asset-heavy animation or broad content art before validating P00.
- Production art, if approved later: consistent sprite bounds/pivots, separate alpha backgrounds for isolated assets, palette and perspective/facing rules, repeatable room tile slots and entity anchors, atlas and memory budget. For smooth paper-cut animation use layered transforms or small sprite sequences. Final technical contracts are future decisions, not guessed dimensions.
- UI text as actual editable/rendered HTML or game UI, not baked into background images; keep controls high contrast, touchable, localized and readable on phone. Paper cutouts/shadows may never hide status/controls. Reduced motion, keyboard/focus and scalable text. Concept visual density can be reduced for function.

## Home experience: entry point and feature navigation

Player starts on headquarters when not in an active run. Large one-thumb **Play** action starts run selection or new run; clearly labeled **Resume** if a valid saved quarter exists; never silently overwrite an active quarter. Header balances reflect owned currencies only. Offline earnings receipt appears only once an eligible automated business/branch and claim exist; reveal elapsed time, amount, cap (when set), safe claim; no mandatory ads, artificial timer or claim loss if briefly interrupted. Credit exactly once and show feedback. Avoid misleading zero-value rewards or inaccessible dead navigation.

| Destination | Actual responsibility | Earliest gate |
|---|---|---|
| Play / Resume | New quarter, resumable current run | P00 minimal entry page |
| Offline earnings | Collect eligible passive branch/business earnings | D04 after business automation; D05 branches |
| Marketplace | Sell recovered eligible loot, buy goods | D04 once D03 inventory exists |
| Monster Resources / Roster | Recruit/manage/equip/persistent employees | D03 |
| Dungeon Lords | Pick and develop lords | P00 single lord; D03/D05 collection |
| Businesses | Invest, upgrade, manage income | D04 |
| Branches | Independent lord-driven operations, automation | D05 |
| More | Available collection, research, achievements, help/settings | Settings first; other features as unlocked |

Suggested stable bottom-level navigation in V1: Home, Roster, Market, Branches, More. HQ feature cards can be shortcuts where helpful; consolidate redundant nav or keep fewer cards if legibility suffers. Locked future systems do not become nonfunctional clickable placeholders in P00. Path to sell item: Home → Market → Sell → validated item/quantity → confirm → balance+inventory update and receipt. No unnecessary extra layers. Do not build these features early just because mockups show them.

## Marketplace

Marketplace is economically meaningful: hand in recovered equipment/treasure/materials, reinvest gold, acquire useful future loadout or supplies. Initial D04 scope: sell eligible deposited loot at transparently shown price and buy a small set of available goods. D03 establishes persistent unique inventory IDs and ownership/eligibility. Proposed UX segments Buy/Sell; filter/sort, clear item attributes and value, preview transaction; protect locked, equipped, quest/unique/untradeable items; explicitly confirm high-value sales. Exact pricing and eligibility remain open. Atomic sale (one transaction ID updates inventory and wallet together), no dupes on refresh/rapid tap; revalidate before committing; insufficient funds and stale inventory fail without mutation. Temporary run inventory cannot be sold from the HQ until eligible settlement. Advanced: rotating merchant stock, appraisals, bulk sell by rarity with protected exclusions, traveling merchants, purchase monsters/traps/blueprints where economy permits, sell outputs from branch production. All later enhancements gated and tested; avoid mandatory grind or real-money trade.

## Run screen

Top incident/shift and treasury/run gold distinction + core status; incoming hero name/class/personality, meaningful effect details, readable HP. Central vertical path with draggable reorder handles or accessible move buttons and small attached support tiles. Select room to inspect, show actual occupant/trap/support info; cannot rearrange mid-battle. Show combat feedback as clear symbols, changes in HP/status and compact expandable log. Bottom pause and 1×/2×/4× controls; main Next Incident action contextual and disabled only when combat or pending decision requires it. No fixed illustrated castle that blocks construction. Choices may use a contextual sheet rather than cluttering board. HQ navigation preserves run.

## QA gates

P00: simple play/resume, portrait room board, readable controls, placeholder paper visual tokens only if inexpensive; no feature scope expansion. D03–D05: only unlocked working navigation/market/claim, test purchase/sale protection and idempotence, backgrounds, resume and accessibility. D06: final art style consistency review, compositional density and touch readability on real device, animation performance. Validate header values and labels against real state; mockups are not acceptance evidence.
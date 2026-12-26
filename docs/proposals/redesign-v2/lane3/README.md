# Redesign v2 · Lane 3 (gear and money)

Five clickable static prototypes, built on the orchestrator's kit (`../kit/`). Open any `index.html` straight from disk.
The evidence is in [AUDIT.md](AUDIT.md), the spec in [DESIGN.md](DESIGN.md). Real numbers come from the golden saves through the engine
([`tools/extract-data.test.ts.txt`](tools/extract-data.test.ts.txt) → [`shared/l3-data.js`](shared/l3-data.js)).

| Room | Path | Type | States |
|---|---|---|---|
| Gear (inventory, equip, auto-equip, stockroom, Clear out) | [gear/](gear/index.html) | list | fresh (empty), 3 h, 20 h (full), item file, Equip best receipt, Clear out |
| The Forge (upgrade, bulk) | [forge/](forge/index.html) | detail | fresh (locked), 3 h (gold warning), 20 h, after upgrade, one item |
| The Treasury (chests, loot ceremony) | [treasury/](treasury/index.html) | list + ceremony | fresh (locked), 3 h, 20 h (free chest), open ×1, open ×10, free chest |
| HQ desk and in-tray (Claim all, tiles, search) | [hq-desk/](hq-desk/index.html) | hub part | fresh, 3 h, all caught up, 20 h, Claim all receipt, search |
| Wallet / currency sheet | [wallet/](wallet/index.html) | sheet | fresh, 3 h (from souls), 20 h, from the Forge, a locked one |

## Cross-room flows

- **HQ desk → back.** The in-tray's Go rows open Gear's Equip best receipt and the Forge (`?from=hq`), and those rooms' back then says "‹ HQ". The Claim all receipt opens the free chest in the Treasury.
- **Chests → Gear.** A chest's "Equip N upgrades" opens Gear's receipt.
- **The Forge → Gear.** The Forge's notice links to Gear's Equip best.
- **The wallet.** In all five rooms, every HUD stub opens the real wallet sheet on that currency (`shared/l3.js` `walletSheet`). Its one primary goes to the room that spends it (lane 2 Tavern, lane 4 Strategy Board, lane 5 Competitor Analysis…).

## Taps (before → after)

| Task | Before | After |
|---|---|---|
| Equip the best gear | 3 (Crew menu) / 5 (Gear) | 4 (Town → Gear → Equip best → Done) |
| Equip one specific item (the unworn Mythic bow) | 5+, guess the monster | 3 |
| Upgrade all worn gear | 5 | 4 |
| Open a chest | 6 + a scroll | 3 |
| Claim everything free | 3, and the player is told nothing per source | 3, with a per-source receipt |
| Find out what souls (or Intel, Red Tape, a voucher) are for | 1–2 + a scroll (Intel and the rest: not in the game's wallet) | 1 |

## Performance

Before: live, 20 h save, 4× CPU, the median of the longest task.
After: the static page, kit live check, 4× CPU.

| Screen | Before | After |
|---|---|---|
| Gear (Inventory) | 195 ms · 616 nodes (Gear opened on the Forge: 154 ms · 1,602) | 50 ms · 481 nodes (32 tiles, windowed) |
| Forge | 100 ms · 1,587 nodes | under 50 ms · 229 nodes (per-item list only in its sheet) |
| Treasury | 72 ms · 191 | under 50 ms · 138 (ceremony 90) |
| HQ desk | 98 ms · 208 | under 50 ms · 194 |
| Wallet | 67 ms · 248 | under 50 ms · 199 |

## Proposals for Tommy (nothing applied)

1. **Equip best never lowers power.** It ranks by the power number the game shows.
   - Today's Auto-equip lowers three monsters at 20 h, for a net +2,487.
   - A power-safe pass gives **+222,830** (+54%).
2. **Show the stockroom overflow.** Name the next item it would sell, and say "N sold to make room" on every reward. Optionally add a **Loading dock** instead of auto-selling.
3. **A gold floor for the Forge's bulk upgrade.** At 3 h, 407 of 410 gold went on it. Also, the Forge stops equipping as a side effect.
4. **Hiring contracts move from the Treasury to the Tavern.**
5. **Free chests (Case Files) land on the Treasury shelf** instead of opening silently inside Claim all.
6. **Rename "Exit Interview voucher" to "Free-hire pass"**, so "voucher" means only the Travel Voucher. The HQ tile then counts Travel Vouchers.

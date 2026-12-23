# v0.8 Franchise Builder: design (foundation)

**Status:** foundation built (engine, editor, tests); NOT mounted in the live app. Every call below was made by the lead developer while Tommy was away, as he asked. Each one is numbered so Tommy can overrule it by number ("overrule F3: let unspent permits carry over"). The numbers all live in `FRANCHISE` and `SYNERGY_TUNING` at the top of `src/v04/engine/franchise.ts`.

Source idea: [2026-12-23-v08-franchise-builder-proposal.md](2026-12-23-v08-franchise-builder-proposal.md).

## 1. What the player gets

- **Remodel** any dungeon between raids. Tap a tile, then tap another slot, and the two swap. Tap an empty corridor, then a component in the tray, to buy it.
- **A permit allowance per dungeon.** It is spent on extra components and on fitting out levels. Once it runs out, components cost gold.
- **Synergies** light up live: gold glow on the tiles, gold lines between them, and a list with effects.
- **Reset to standard** returns the generated plan.
- **Layout codes** (`DA8-…`) copy a floor plan out and apply one in, the seed of PvP sharing.

## 2. The calls

| # | Question | Call | Why | Overrule by |
|---|---|---|---|---|
| F1 | Ring and corridors: fixed or drawable? | **Fixed shape.** The ring plus two chords from `board.ts` stays generated. The player arranges tiles on its slots. START (slot 0) never moves. | FloorPlan, the boss rooms, the art and the camera all depend on the shape. Validation already accepts a custom route graph (`validateLayout(d, layout)`), so a corridor editor can come later. | A free-form corridor editor (a later version) |
| F2 | Boss gates | **Unchanged.** Bosses are alarm-driven rooms off the route, so they cannot be moved or cut off. Validation checks the route so the party always gets back to START and the alarms keep counting. | This is how the board already works. | n/a |
| F3 | The franchise fee | **The clear is the fee.** Clearing dungeon n−1 still opens dungeon n, with no gold charged. The opening grants the standard kit (the generated tiles) and the permit allowance. A gold fee is wired but set to 0: `FRANCHISE.feePotPct`. At 50, for example, opening charges half of the new dungeon's first raid pot (never below 0 gold), and the outcome reports `franchiseFee`. | Today's unlock cost is the clear. A gold charge would land on the celebration screen, at the start of a harder dungeon, while the economy package is being retuned. The allowance is what makes the idea work. | Set `feePotPct` |
| F4 | Allowance currency | **Permits**, a per-dungeon budget, not gold. 5 at dungeon 1, +1 per dungeon, capped at 16. | (1) Every player gets to customise, however poor. (2) Gold already competes with hires, upgrades and supervisors. (3) PvP and tournaments need an equal design budget per dungeon, and gold is not equal between players. | `permitsBase`, `permitsPerDungeon`, `permitsMax` |
| F5 | Does unspent allowance carry over? | **It stays with that dungeon, forever.** Permits never move to another dungeon. They come back in full when you remove what they bought. | A budget, not a currency: experimenting is free, and nothing can be farmed. | n/a |
| F6 | Beyond the allowance | Each missing permit costs `goldPerPermit(n)` = 40 × 1.45^(n−1) gold, so a trap is 80 gold at dungeon 1. That is in line with `addTrapCost` (60 × 1.45^(n−1) × 1.25^traps). Mixed payment is allowed: permits first, then gold. | Tommy: "from the allowance first, then with gold". | `goldPerPermit*` |
| F7 | Refunds | **Bought component:** all permits back, plus 50% of the gold. **Standard tile:** removed for nothing (it goes back to the supplier), and Reset brings it back free. **Levels** on a removed tile are lost; the UI warns. | Free experimenting with permits; gold stays a real sink; trading in the kit would inflate the budget. | `goldRefundPct`; `kitTradeIn` not built |
| F8 | When can the layout change? | **Between raids only, and free.** Every edit (swap, place, buy, remove, fit-out, reset, apply) is refused while that dungeon is raided. Other dungeons can be edited. | It keeps raids honest. A mid-raid re-layout budget is a possible later twist. | n/a |
| F9 | Levelling rooms ("a certain amount") | **Fit-out:** 1 permit per level, at most +3 levels per room or trap. Gold upgrades stay uncapped and separate. | Tommy's "level up the rooms a certain amount" without replacing the gold upgrade economy. | `fitPermits`, `fitCap` |
| F10 | Components | Any trap type: 2 permits. Vault: 2. Build site: 2. Memo: 1. Minion room: 3. Card shrine: 3. **New special rooms** at 3 each: Break Room, Records Room, Furnace. Campfires and shrines are not sold; you get them in the kit. | Prices scale with power. Card shrines and rooms are the strongest. Campfires and shrines help heroes, so nobody would buy one. | `COMPONENTS` |
| F11 | Rules (validation) | Slot count matches the plan. START at 0 only. Known tiles. Every slot is reachable and can walk back to START. Minimums: 3 minion rooms, 1 vault, 1 card shrine, and 2 campfires and 2 shrines (**fire code**). A minimum never exceeds what the plan was built with. Maximums: 4 vaults, 2 of each special room. No campfire or shrine in the 2 slots after START (the generator's own rule). Division tiles come only with their division's boards. An edit is refused only if it **adds** a problem, so an odd old save never gets stuck. | Raids must not break. Campfires and shrines help heroes, so the fire code stops players simply deleting them. | `minimum`, `maximum`, `lobbySlots` |
| F12 | Generated versus designed | **Generated stays the default** (the "standard floor plan"). Build sites still upgrade the dungeon mid-raid. Old saves keep their generated layout: it is recorded as the starting plan the first time the player edits. | Nothing changes for anyone who never opens the editor. | n/a |
| F13 | Hero AI | **Heroes keep rolling dice.** The player already herds them at every fork, and that now matters more because the player designs what lies down each branch. | Dice plus forks keep the game's identity. Path-finding heroes are a PvP-era question. | n/a |
| F14 | Vault placement | **Left to the player** through synergies (F16). A vault heals heroes 10% but feeds the loot sack, which pays +50% if you win. A room right before a vault halves theft if you lose. | Risk and reward come from placement, not from a new rule. | n/a |
| F15 | Synergies on generated boards | **They apply everywhere.** A synergy is a rule of the board, not a reward for using the editor. A standard board averages 1.9 synergies (warm shift 1.0, security detail 0.5, chain reaction 0.34, rigged shrine 0.02; 1,000 boards). The editor shows the ones you already have. | It is consistent and discoverable. It is also the source of the pacing change in §4. | Gate them on `d.franchise` (one line per hook) |
| F16 | Supervisor income | **+2% supervisor gold per active synergy, capped at +16%.** | Designing pays off in the idle loop too, not only in raids. | `incomePctPerSynergy`, `incomeMaxPct` |
| F17 | Sharing format | `DA8-<base64url JSON>-<FNV-1a checksum>`. The JSON is `{v, n, size, chords, slots}`; slots is one character per tile (letters per kind, 1–6 for trap types). It is about 120 characters, versioned (a newer `v` is refused), and checks the checksum, size and characters. It carries no levels or staff. **Applying** a code keeps your matching tiles (exact matches first, then any tile of the kind, so levelled traps survive and may differ in type), buys what is missing (permits, then gold) and sells the rest. A preview is shown first. | PvP needs a stable, compact, shareable format from day one. | `LAYOUT_CODE_VERSION` |
| F18 | Reset to standard | Bought components are sold back. Standard tiles go home with their levels and staff. Removed standard tiles come back at level 1. Traps built since the first edit (gold or build sites) take the plan's empty corridors, staying put where they can. | "Reset" must be safe to press. | n/a |

## 3. Synergies (adjacency = linked by a corridor either way; "before" = the party arrives from it)

| Synergy | Rule | Effect in a raid | Hook |
|---|---|---|---|
| Chain Reaction | trap next to trap | Landing on a trap also fires each neighbouring trap at 50% of its own damage (no statuses), and the log says so. Grouping traps is the point. | `trapMultAt` in the land→trap case |
| Security Detail | minion room right before a vault | Heroes who win steal 50% less gold (does not stack). | `theftMultOf` in finishRaid |
| Warm Shift | campfire next to a minion room | The standing staff of that room heal 25% of max HP after each fight there. Today this pays off when a fight ends in an Overtime retreat. | `roomPostHealPct` in resolveRaidBattle |
| Rigged Shrine | shrine with a trap right before AND right after | The party gets no blessing. Replaces the proposal's "trap levels count double for card picks", which had no clear meaning in the rules. | `shrineRigged` in the land→shrine case |
| Forge-heated | Furnace next to a trap | That trap deals +30% damage. | `trapMultAt` |
| Rested Staff | Break Room next to a minion room | That room's staff fight at +10% stats. | `roomStatMult` in fight() |
| Research Library | Records Room next to a card shrine | That shrine offers +1 card. | `shrineExtraCards` |
| Foundry Floor | Furnace next to a build site | That build site offers +1 option. | `buildExtraOptions` |

**Special-room landings:**
- **Furnace:** 4% of max HP to every hero, never below 1 HP, plus burn.
- **Records Room:** every party blessing −5, not below 0. It counters shrines.
- **Break Room:** nothing happens to the party; its value is Rested Staff.

The icons are CSS-drawn with no emoji, matching the division tiles, until art arrives.

## 4. Pacing impact (economy simulator, `simulatePacing`, 8 active hours)

| Seed | D1 clear | D2 | D3 | D4 | D5 | Rank 3 |
|---|---|---|---|---|---|---|
| pace-a before | 0.87 h | 1.69 | 3.52 | 5.14 | 7.25 | 2.89 |
| pace-a after | 0.87 h | 1.69 | 3.44 | 4.65 | 6.54 | 2.86 |
| pace-b before | 0.74 h | 1.63 | 3.11 | 4.57 | 6.25 | 2.59 |
| pace-b after | 0.67 h | 1.60 | 2.95 | 4.41 | 5.75 | 2.40 |

- The first hour is unchanged.
- From dungeon 3 onward, clears come about 3–10% sooner, because standard boards already hold about 1.9 synergies (F15).
- `tests/v05-economy.test.ts` stays green.
- The simulator does not use the editor, so a designing player will be faster again.
- That is the lever to retune if needed: `SYNERGY_TUNING`, or gate synergies on designed plans (F15).

## 5. Not built (next steps)

- Mount the editor (a "Remodel" button on Home).
- Show `franchiseFee` in the clear banner if F3 is turned on.
- Art for the three special rooms. ChatGPT request: papercraft icons for `break_room`, `records` and `furnace`, matching the board icon sheet.
- Strategy Board discount on component gold.
- Simulator buys components and arranges synergies, to measure a designing player.
- PvP: ghost raids against a code, rankings, normalised levels.

## 6. v0.9 WP-12 Remodel: the player-facing flow (calls R1-R6)

Shipped in v0.9 (docs/38), unlocked at the Dungeon 4 clear with the room-levelling memo. Engine: `src/v04/engine/remodel.ts`; UI: `src/v04/ui/FranchiseEditor.tsx` (mounted from Home's Remodel chip); styles: `src/v04/ui/v09-remodel.css` (colour tokens in one `:root` block).

| # | Question | Call |
|---|---|---|
| R1 | Do edits apply as you tap? | **No: a draft.** Edits (swap, buy, remove, fit out, a designed plan, a layout code) replay on a copy of the company. Review shows cost, permits, synergies gained and lost, supervisor income, staff sent to the break room and stockroom levels; only Confirm changes the save. Undo pops the last edit. |
| R2 | Levels on a removed tile (overrules F7's "levels are lost") | **Kept in the stockroom.** A removed room's or trap's gold and build-site levels (level minus fit-out) wait per kind, highest first; the next room or trap placed in that dungeon (bought, reset or from a code) comes out at that level. Fit-out levels refund their permits. No gold refund for levels, so nothing can be farmed. |
| R3 | Staff | Staff and Temp Agency temps move with their room. A removed room's staff go to the break room (posted nowhere), named in the review and in the confirmation; nobody is fired. Boss posts never move. |
| R4 | Income | Confirming banks the remodelled dungeon's supervisor income first (old board, old staff), then runs through `withStaffBanking`. |
| R5 | Designed floor plans | Three: Standard (Reset, F18), Trap Gauntlet and Synergy Suite. The last two are free, deterministic greedy swaps of the tiles you own (no purchases), scored by weighted synergies. |
| R6 | The simulator | `SimOptions.remodel` (true = after the unlock, 'always' = probe) runs `autoRemodel` before each raid: permits into spike traps beside traps, then the Synergy Suite. Measured (9 h, pace-a / pace-b): D5 clear 7.62 → 6.70 h and 7.83 → 5.91 h with the shipped unlock; D1-D4 unchanged. |

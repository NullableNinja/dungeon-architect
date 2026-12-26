# Lane 2 design: the crew rooms, redesigned

**Status:** draft for the orchestrator's consistency pass, then Tommy. **Inputs:** [AUDIT.md](AUDIT.md) (the confusion IDs C1…A5 below), the approved Package B prototypes (`docs/proposals/prototypes/pkg-B` 02–06), Package A 04 (staffing board), doc 51 (M1–M14, V1–V9, B1–B6), doc 36 and doc 44 §8 (the Crew economy, unchanged). **Words, tokens, headers, buttons and number formats** follow the kit's `LANGUAGE.md`; where this draft names a word before the kit lands, LANGUAGE.md wins.

The lane's one idea: **the crew rooms answer three questions, in this order: who's on staff, where are they working, and who should I hire or let go.** Every screen shows the answer to its question before it shows a button.

## Cross-room rules (Lane 2)

| # | Rule | Fixes |
|---|---|---|
| L1 | **One strength number, labelled everywhere: Power.** Same icon, same format (`30.0K`), on the tile, in the file, on the staff board and in every before → after. No "PWR". | C1 |
| L2 | **Merge advice, not merge badges.** A Merger is marked *worth doing* only when it empties no desk (the two who leave are idle, or you have more monsters than desks). Otherwise the file says why to hold: "Hold: 2 desks would go empty and crew power drops 1,581 → 704". The rule is unchanged; only when the game *recommends* it changes. | C3, C6, F2, F3 |
| L3 | **One Posts sheet** (owned by Lane 2) opened from the Crew dock, the monster file's Post, and the Dungeons board's "All dungeons" hand-off. Three verbs: **Fill every paying post** (post idle, then hire the rest), **Swap in stronger** (the old Best team / Upgrade posts), **Call temps**. "Edit by hand" opens the drag board. | S1, S2, S5 |
| L4 | **One door to hiring**: the Tavern. Crew's Hire, the goal strip's "Hire a monster" and Main Street's Tavern sign all open the same Tavern screen, which always returns where you came from. | T1 |
| L5 | **Prices are prices.** "76 gold a hire" on the button; the reason is one tap away under "Why this price?". Bulk totals say their average when it differs from the sticker ("276 hires · 350.3K · 1,269 each on average: rarer recruits cost more"). | T2, T3 |
| L6 | **Temps and interims are cover crew**, shown on the desk or the dungeon they cover, with their cost in gold per raid and their end condition ("goes home when you post a real monster", "made permanent when you clear D1"). | A1–A5, S4 |
| L7 | **Same file, same tab.** The monster file always opens on Overview (who, where, power, the one advice line), and remembers the tab you pick for the session. | F1 |

## Room 1: the Crew tab (Org Chart)

- **Header:** "Crew · 30" and one status chip that changes with the state: "276 desks open" (tomato dot) / "11 idle" / "All desks filled". The stat dump goes into the chip's sheet (C10).
- **Tile:** portrait, Lv tab, post chip (D13 / Idle), **Power 30.0K** labelled, and one corner stamp with words-free icons: *merge worth doing* (teal ✓), *career ready*, *pinned*. The "2/3" copy counter moves into the file's Merge tab (C2).
- **Sort/filter:** the approved chips stay (M5). Filter "Something to do" splits into **Merger worth doing** and **Career ready** (C8). New sort **"Weakest first"** answers "which monster to keep?" from the other side (C4).
- **Dock (primary):** what the crew needs most, in this order: post idle monsters → fill empty desks at the frontier → nothing (no dock). At 20 h the dock no longer offers to fill 276 desks in 12 cleared dungeons (see Staffing, P-L2-1): it says "Frontier full · 12 cleared dungeons have empty desks" and opens the Posts sheet (C5).
- **Paging:** 24 tiles, then "Show 24 more · 282 left" (C9). Measured in the prototype.

## Room 2: the monster file

- **Overview first** (L7): portrait, name, type · role · rarity, Lv with bar, **Power** big, post chip with "Move", and **one advice line** from the engine's own facts: "Strongest Tank in D13", "Idle: posting adds +599 Power to D1", "Merger worth doing: Glim and Nork are idle".
- **Gear:** the paper doll stays (M8); one commit, **"Equip best · +22.7K Power"**, with "Upgrade at the Forge" as a secondary link. The three per-slot "+1" badges become one Forge note (F4).
- **Merge tab:** the three polaroids, then two numbers in the headline: **Power of these three** and **desks left empty**, then the verdict (L2). When fewer than 3: "1 more Uncommon Mummy Records Clerk to merge" with a Tavern link (F2).
- **Post:** the Posts sheet in single-monster mode, dungeons sorted by need (empty boss desks first, then frontier, then cleared), each row saying what posting does ("+30.0K Power to D12's Heart · supervisor +10%") (F5).
- **Pin** gets a label: "Keep as is" with a one-line explanation (F6). The gem button gets the plum premium style (F7).

## Room 3: the Tavern

- **Order (top to bottom):** the three candidates (the approved Package B order), the order sizes ×1 / ×10 / Max with one commit, then the poster and contracts (T4).
- **Rate line:** "76 gold a hire" + "Why this price?" sheet with the head-count rule in plain words (T2). Bulk shows the average when the mix of rarities moves it (T3).
- **Free hires and vouchers** in one counter at the top, "2 free hires", and every hire button reads "Hire · Free" while any are held (T5).
- **HUD** keeps the company's usual second currency; gems appear only on the contract card (T6).
- **One hire button per candidate** ("Hire · 76"); the bulk commit is the only other (T7).
- **Reveal** says what changed: "Posted to D1 · Dungeon Heart · D1 Power +412" (T8).

## Room 4: Staffing (the Posts sheet, the drag board, the Dungeons hand-off)

- **Posts sheet:** top line "Desks 30 / 306 filled", three verbs (L3), then **one row per dungeon** with a fill bar, its role in one word (Frontier / Cleared · supervised / Under raid) and what filling it does: frontier rows show Power; cleared rows show "+10% supervisor pay a monster, up to 6" (S6).
- **Cleared dungeons**: a cleared, supervised dungeon only needs 6 monsters for the full staff bonus (doc 44 §8, R6 cap). The sheet offers "Fill to 6" per cleared dungeon. **Proposal P-L2-1 for Tommy** (no rule change; what the big button targets): "Fill every paying post" fills the frontier and up to 6 per cleared dungeon by default, with "Fill all 306" in its pop-over. At 20 h (frontier already full) that is 12 × 6 = 72 hires instead of 276; a cleared dungeon you replay can still be filled from its row.
- **Edit by hand:** the Arrange-posts board, one dungeon at a time, Power labelled, virtualised rooms.
- **Dungeons board hand-off (with Lane 1):** the board keeps its break-room tray and drag-to-post for the dungeon on screen. Anything about other dungeons ("Post all 11 idle · 22 open desks", "All dungeons") opens the Posts sheet with that dungeon highlighted and a "‹ Dungeon 3" back (deep link `#d=<n>`). The board's tray says where the open desks are: "0 open here · 22 in D1, D2" (S3).
- **Temps on the board** are drawn as dashed paper cut-outs in the desk they cover, and the counts read "11 desks · 3 monsters + 8 temps" (S4).

## Room 5: Temp Agency and interim supervisors

- **Temp Agency** stays a Main Street building and becomes a row in the Posts sheet ("Call temps · 8 desks · 64 gold a raid"), the same screen from both doors (A3).
- **Card:** what a temp is in one line ("70% as strong as a hire, no level, no gear"), the total cost ("8 temps × 8 gold = 64 gold from every raid's winnings"), the end condition, and two buttons: **Temps for boss rooms** (primary) / **Fill every paying post with temps**.
- **Interim supervisor:** the Supervisor card shows "Interim · 25% pay" with the progress to permanent as a bar ("1/5 raids · permanent and free at 5/5"). A Collect of 0 reads "Starts earning on your next action" instead of a disabled "Collect 0 · 0" (A4, A5).
- **Words:** temp = desk cover; interim = supervisor cover. Both carry a "cover" stamp in the same style so they read as one family (A1).

## Proposals for Tommy (rule or default changes)

| ID | Proposal | Why | Rules touched |
|---|---|---|---|
| P-L2-1 | "Fill every paying post" defaults to frontier + 6 per cleared dungeon (the supervisor bonus cap); "Fill all" stays one tap away. | At 20 h the default spends 350.3K on 276 hires; frontier + 6 each is 72 hires for 94.8K and the same supervisor pay. Past 6 a cleared dungeon gains nothing unless you replay it. | None (the target of a bulk button) |
| P-L2-2 | The "merge ready" badge only marks Mergers that empty no desk. | 3h auto-merge: −39% Power, 4 desks empty; 20h-306: 104 Mergers, −53% Power, 467K fees, 208 desks empty. | None (advice) |
| P-L2-3 | Sort "Weakest first". | Answers "who do I let go / merge" directly. | None |

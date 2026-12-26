# Redesign v2: the language

**Status:** v1, 2026-12-26 UTC. **Owner:** the Redesign v2 orchestrator (Claude). **Binding on:** the five lane prototypes
(`docs/proposals/redesign-v2/lane1` … `lane5`). **Approval:** this is a design proposal. Tommy approves; nothing here
changes a gameplay rule. Where a rule below would change one, it is marked **[Tommy]**.

**Builds on, does not replace:** [doc 51](../../51_CREATIVE_DIRECTION.md) (pillars P1–P3, mobile rules M1–M14, art
rules A1–A10, copy voice V1–V9, ethics, the review checklist), [doc 42](../../42_NAVIGATION.md) and Package D's
component system (`docs/proposals/prototypes/pkg-D/01-components/system.css`), which the kit copies unchanged as its
base. Doc 51 says *what the game is*. This page says *how every room is laid out so a new player always knows what to
do*.

The evidence is in [AUDIT.md](AUDIT.md): a walk of v0.30.0 at 390×844 with a fresh company and the 3 h and 20 h golden
saves. Rule numbers below cite the audit finding they fix (F-nn).

Contents (6b = Tommy's mock-ups, the visual target): 1 Clarity rules · 2 Words (the glossary) · 2b The merged set · 3 Numbers · 3b The ladder · 4 Layout grammar · 5 Header, navigation and back ·
6 Type, colour, spacing · 7 Motion · 8 Performance budget · 9 Accessibility floor · 10 The prototype checklist ·
11 Change log

---

## 1. Clarity rules

The ten marked ★ are the ones sent to every lane. All fifteen bind.

| # | Rule | Pass when | Fixes |
|---|---|---|---|
| ★ C1 | **One primary action per screen.** One tomato button, in the dock (bottom 30%). Everything else is secondary (paper) or ghost. | Count the tomato fills on screen: exactly 1 (0 on a screen that is only for reading). The Defend tab counts unless it is in its compact paper form. | F-03, F-07, F-11 |
| ★ C2 | **"What do I do next" is always on screen.** Hubs show a **Next card** in the dock: one verb, its object, its cost, one tap to do it. Rooms show it as the primary button. When nothing is waiting, say so: "All caught up. A good place to stop." | A cold reader can name the next action from a screenshot. | F-01, F-02, F-12 |
| ★ C3 | **Every number says what it is.** A number carries a unit or label (`+628.8K gold`, `Lv 24`, `9 of 10 repelled`). Bare numbers are allowed only for a level inside a `Lv` chip and a count inside a badge. | No orphan numbers. Hover-free: the label is visible, not in `aria-label` only. | F-05, F-09 |
| ★ C4 | **Every system has one sentence of why.** Under each room title: a 1-line subtitle saying what the room is for, in plain words ("Spend bones to raise a gear item's level"). The "?" opens 2–4 sentences and a Handbook link. | Subtitle present, ≤ 60 characters, no jargon from §2's banned column. | F-04, F-14 |
| ★ C5 | **At most two currencies in the HUD, three on a screen.** The HUD shows gold plus the one currency this room spends (souls in the Boardroom, bones in the Forge, gems in the Treasury). A cost button shows only its own currency. | Count distinct currency icons in the viewport: ≤ 3. | F-06 |
| ★ C6 | **One name per thing, one verb per action.** Use §2. A building's sign, the room title, the HQ tile and the A–Z entry are the same word. No double names ("Forge · Facilities & Maintenance"). | Grep the prototype for every banned word in §2: zero hits on controls and titles. | F-04, F-13 |
| ★ C7 | **No paragraphs on a screen.** A text block is at most two lines at 390 px. Mechanics explanations go behind "?" or in a sheet. Flavour: one line, one joke per screen (V3). | Longest visible text block ≤ 2 lines; words on first view ≤ the grammar's budget (§4). | F-08, F-10 |
| ★ C8 | **Disabled says why and when.** (Exception proposed for Tommy: during the Dungeon 1 intro, locked things are hidden, not greyed; doc 74 R8.) A locked or unaffordable control shows the reason and the unlock ("Opens after Dungeon 3", "Need 1.2K more gold"). Never a silent grey button. | Every `aria-disabled` control has a visible reason. | F-15 |
| ★ C9 | **One notice at a time.** At most one banner or notice strip on a screen; others queue behind a count ("+2 more"). Tutorials offer once, in the Next card, never as a stacked banner. | ≤ 1 `.ds-banner`/notice visible. | F-03 |
| ★ C10 | **Results answer three questions in order: what happened, why, what next.** Outcome word + takings first, one-line reason second, one primary next step third. | The statement's first view has these three, top to bottom, and one tomato button. | F-07 |
| C11 | **No hidden to-do.** Anything that needs the player (a free hire, a claim, a ready merge) appears in the Next card or as a badge on a visible destination, never only somewhere off-screen on a scrolling street. | From each hub, every badge-worthy item is reachable in ≤ 2 taps without scrolling. | F-02 |
| C12 | **At most three facts per tile or row.** Collections show art, level and one status; the rest goes in the detail sheet (M7). | Count text/number items per tile: ≤ 3. | F-09 |
| C13 | **No dead ends.** Every screen has a back that names its destination and a forward (the primary or the Next card). Every empty state has a verb ("No gear yet · Defend to loot some"). | Walk every state: never stuck, never only "Close". | F-16 |
| C14 | **Bulk by default.** Repeated verbs offer ×1 / ×10 / Max or "All" with the total cost and result on the button (M10). | Each repeated verb has a bulk form. | — |
| C15 | **Explain changes you caused.** When a number changes because of the player, show the delta where they are looking (`+12 power`) for ≥ 600 ms. | Each state-changing tap in the prototype shows its delta. | F-17 |

## 2. Words: the glossary

One word per concept, everywhere: controls, titles, sheets, toasts, the Handbook. The left column is the only word a
control or title may use. "Banned" words may still appear in flavour lines and lore, never on a control, title or chip.
Lanes add rows here through the orchestrator; never invent a synonym locally.

| Use | Means | Banned on controls and titles |
|---|---|---|
| **Raid** | One hero party's visit to one dungeon, board to result | shift, incident (on controls), quarter, run |
| **Defend** | The verb that starts or resumes a raid | play, start raid, open the doors (keep as the raid's first-roll flavour only) |
| **Party** | The heroes in one raid | adventurers (fine in flavour), visitors |
| **Repelled / Escaped** | The two raid outcomes (you won / they got away) | won, lost, written off |
| **Dungeon** + number (D1…D13) | One board you own | branch (that is Branch Offices), division (Package-level only) |
| **Clear** | Repel the required number of parties in a dungeon | complete, finish |
| **Crew** | All the monsters you employ | staff (as noun), employees, roster |
| **Post** (verb) · **post** (noun) | Put a monster on a room; the room's slot | desk, staff (verb), station, assign, seat (except Directors) |
| **On duty / Idle** | Posted / not posted | free, unstaffed (use "empty post") |
| **Empty post** | A room slot with nobody on it | open desk, unstaffed |
| **Hire** | Get a new monster (Tavern) | recruit (fine in flavour), buy |
| **Supervisor** | The monster who runs a cleared dungeon while you're away | manager |
| **Temp** | A monster rented for one raid (Temp Agency) | interim, contractor |
| **Acting supervisor** | The stand-in (25% pay) who runs Dungeon 1 until it's cleared | interim supervisor, temp supervisor |
| **Paying post** | A post that earns (the frontier's plus 6 per cleared dungeon); "Fill every paying post" vs "Fill all N posts" | productive desk, active desk |
| **Bestiary** | The room of every monster, hero, Lord and dungeon you've met | compendium, codex, album |
| **Dossier** | One Bestiary entry | card, entry (on controls) |
| **Page** | A group of dossiers that pays gems when complete | set, collection |
| **Do Not Disturb sign** | The ad-free purchase | remove ads, premium |
| **Sponsored memo** | An opt-in rewarded ad | watch ad, video |
| **Expense Account** | A 30-day pass that does not auto-renew | subscription, VIP, battle pass |
| **Welcome Packet** | The one-time starter pack | starter bundle, deal |
| **Item Audit** | The Forge section that audits one item (one name) | internal audit, audit request |
| **Mastery** | An item's level of Item Audit progress (kept through merges) | expertise, proficiency |
| **Stockroom** | Where spare gear is kept (200-item cap) | inventory (on controls), storage, bag |
| **Equip best** | The one-tap auto-equip | auto-equip, optimise (for equipping) |
| **Directive** | A Board order that applies for the next N raids (in the Memo from the Board) | order, mandate |
| ~~Intel · Travel Voucher · Board approval · Division · Special Projects~~ | Retired by the merge map (§2b): they fold into the Endless Dungeon and PvP. Don't design new screens with them; a returning player sees them only in Lane 5's "Where did it go?" sheet | — |
| **Endless Dungeon** | Your own showcase dungeon (opens at the D3 clear); every upgrade pays into it | showcase, sandbox |
| **Overtime** · **Clock in / Clock out** | The farm run inside the Endless Dungeon, and its verbs | shift, run, project |
| **Field Trip** | A PvP raid on another company's dungeon | attack, battle, match |
| **Notice** | The 8 h before a monster posted in the Endless Dungeon can move out | cooldown, lock |
| **Tier** | Your deepest cleared dungeon (sets the Endless Dungeon's scale) | band, bracket (on controls) |
| **Season** | One live-events season, 6–8 weeks | battle pass |
| **Payroll Track** · **Executive Track** | The season's free and paid tracks ("Staff Track" proposed; "staff" is banned on controls) | premium pass, free pass, staff track |
| **Merit** | Season progress points | XP, season points |
| **Brownie Points** (BP) | An event's score (event-scoped, never in the HUD) | event points, score |
| **Raffle Ticket** · **Swag Bag** | One mini-game play · a bag of 3 Binder stickers (event-scoped) | spin, loot box |
| **Multiplier ×2 / ×5** | The event roll multiplier, paid with Red Tape (plain words, V1). Not "Overtime" (the Endless farm run), not "Rush"; no sixth currency ("Coffee") | overtime (for this), boost, coffee |
| **Today's Job** | The one daily event job; it is delivered in the Memo from the Board | daily quest |
| **Events** **[Tommy]** | The live-events place in Town. Proposed by the events designer to replace the Notice Board and the Daily Briefing; the approved merge map puts the Briefing in the Memo, so until Tommy decides, Events is its own place and the daily jobs stay in the Memo | — |
| **Appoint** (a supervisor) | Put a supervisor in charge of a cleared dungeon ("hire" is a Tavern word) | hire supervisor |
| **Approve** (a node) · **Fine-tune** | Buy a Strategy Board node (Boardroom) · spend souls on small stat nudges | unlock, research · tweak |
| **Duty Office** | The mini-boss room's name (today "Supervisor on Duty", which clashes with Supervisor; intro audit A4) | Supervisor (as a room name) |
| **Director** | A board member seated in a dungeon (Boardroom) | lord (in UI), executive |
| **Gear** | Equippable items | loot (loot = what a raid drops, before it's gear), items |
| **Upgrade** | Raise a level by paying (gear at the Forge, attributes at HQ) | train, improve, level up (as a button) |
| **Merge** | 3-of-a-kind → 1 higher (HR) | M&A, combine, fuse |
| **Claim** | Take a reward that is ready | collect (only "Collect" for idle takings and the away sheet), redeem |
| **Collect** | Take idle takings (supervisors, Branch Offices) | claim |
| **Takings** | Gold and goods earned by a raid or by supervisors | earnings, income (income is a rate: "8.0K/h") |
| **Promotion** | Moving up a rank at Head Office | review (the review is the *requirement*: "Review: 3 of 3 raids") |
| **Gold · Souls · Red Tape · Partners · Gems** | The five currencies of the merged set (§2b). Bones fold into gold. | coins, essence, crystals, scrap, bones (new designs) |
| **Red Tape** | Nudges a roll by ±1 (the live rule, engine/redTape.ts) and pays for the roll Multiplier. The merge map's "re-rolls" wording is **[Tommy]** to confirm | re-roll token |
| **Partners** (Silent Partners) | The prestige currency: each one raises all income (§3b L5) | shares (on controls: say partners), angels, investors |
| **Gems** | The premium currency: rarely earned in play, purchasable (Tommy, §2b) | crystals, diamonds |
| **Memo from the Board** | The one daily/board inbox: Daily Briefing, Board Meetings, Market Research and Case Files merged | briefing, case files, board meeting, envelope (as separate rooms) |

**Place names (C6).** One name each. The building, its room title, its HQ tile and its A–Z entry match:
Elevator → **Dungeons**; Tavern; **HR** (merges); Head Office;  **Forge**;
**Treasury**; Temp Agency; **Boardroom**; Training Centre → **Careers**; Archive → **Memo from the Board** (Notice Board too); Shareholder
Relations → **Buyout**; Branch Offices; Occupational Health. A building may keep its painted sign as art, but its label
is the place name. Lane 4 and lane 5 own the final list and report changes here.

## 2b. The merged set (Tommy approved, 2026-12-26; doc 43 decision rows at 20974ae)

Prototypes design toward this set, not today's. A room that no longer exists on its own appears only as a section of
its new home, or as a one-line hand-off card while the transition is explained.

| Today | Becomes | Owner in v2 |
|---|---|---|
| Overtime, Hostile Takeover, Nemesis, Competitor Analysis rivals | **The Endless Dungeon and PvP** | `endless/` (endless/PvP designer) |
| Postal and Kitchen (Divisions) | Endless boards | `endless/` |
| Daily Briefing, Board Meetings, Market Research, Case Files | **Memo from the Board** (one room) | Lane 5 (`lane5/memo`) |
| Strategy Board | A section of the **Boardroom** | Lane 4 (`lane4/boardroom`) |
| Petty Cash, Vending Machine, envelopes | **Live events** | `events/` (live-events designer) |
| Item Audit | A section of the **Forge** | Lane 3 (`lane3/forge`) |
| Bones | Fold into **gold** (the Forge costs gold) | Lane 3 |
| Intel, Travel Voucher, Exit Interview voucher | Retire with the modes they served (the economy designer confirms) | — |

**Currencies: Gold, Souls, Red Tape, Partners, Gems.** (Red Tape's live rule is a ±1 nudge to a roll; it also pays for the event Multiplier.) C5 still holds: the HUD shows gold plus the room's currency.
**Gems are premium** (Tommy): a few are earned in play and players can buy more; there is also an ad-free purchase.
This supersedes doc 51 §6's "no currency can be bought" for gems only. Pending the monetization plan (doc 73), the
redesign keeps every other ethics rule and the fairness rule **gems never buy PvP power**; a gem price is always shown
next to the earned way to get the same thing where one exists; no paid retry, no countdown in red. The store lives in the **Treasury** (C5 already pairs it with gems); the HUD keeps no "+" and the wallet's Gems row
links to the Treasury. The gem shop, the ad-free offer and rewarded-ad prompts are prototyped by the monetization
planner in `shop/` (doc 73; no pop-up offers, no countdowns, real money always shown, two taps to buy); lane 3's
Treasury hosts its entry and links to `../../shop/index.html`; no other room builds a store. **Sponsored memos** (opt-in rewarded ads) appear only where the monetization planner placed them: the away sheet (secondary under Collect, "Sponsored memo · double it", gold and souls, 3 a day), the live-event roll screen (+1 roll, 3 a day), the wallet's Gems row (+5 gems, once a day) and Forge/Careers timers (30 min off, once a day), each with "Optional · N of M left today"; closing early keeps the base; ad-free players get the bonus with no ad. Never on a loss screen, the raid board, PvP or launch.

## 3. Numbers

| Rule | Format | Examples |
|---|---|---|
| N1 Under 10,000 | Full, comma groups | `7,834` · `244` |
| N2 10K and over | 3 significant figures, then the suffix: K M B T Qa Qi Sx Sp Oc No Dc, then letters aa, ab, … ac (e36, e39, e42 …) | `10.4K` · `702K` · `1.25M` · `3.1B` · `9.99T` · `4.2Qa` · `1.5aa` |
| N3 Deltas | Sign always, then number, then unit | `+628K gold` · `−1.2K gold` · `+12 power` |
| N4 Rates | Number per unit time, `/h` or `/raid` | `8.0K/h` · `224K/h` |
| N5 Fractions | `n of m` in prose, `n/m` in chips and bars only | `9 of 10 repelled` · chip `3/5` |
| N6 Percent | Only for odds and bonuses, never for progress (progress is a bar plus a fraction) | `+2% gold` · `64% to win` |
| N7 Time | Largest two units, no seconds over 1 min | `2h 14m` · `45s` |
| N8 Odds words | One scale everywhere: **Easy · Fair · Risky · Long odds** with the % on the detail. Mapping (lane 1, from the engine's 4 test fights): 4 wins Easy, 2–3 Fair, 1 Risky, 0 Long odds | chip `Risky` |
| N10 The scale is the news | Each dungeon deals in its own magnitude (D1 hundreds–thousands, D2 tens–hundreds of thousands, D3 millions, D4 billions, D5 trillions …, Tommy 2026-12-26). The suffix is drawn heavier than the digits (`K.num`, `.k-sfx`) so 4.2**M** vs 3.1**B** reads at a glance. Never mix full digits and suffixes for the same quantity on one screen. | `4.2`**`M`** · `3.1`**`B`** |
| N9 Hand-lettered numbers | Display and currency numbers use `--f-hand`; numbers in body text stay Nunito; always `tabular-nums` | — |

The kit's `K.fmt(n)` implements N1–N2 and `K.delta(n, unit)` N3. Use them for every number in a prototype.

## 3b. The ladder: one progression system (Tommy, 2026-12-26)

Every system (player rank, traps and rooms, crew levels and grades, the Forge and gear, branches, Remodel) sits on the
same per-dungeon magnitude curve. The player should read every lock, wall and payoff as rungs of *one* ladder whose
rungs are dungeons. Exact numbers come from the economy designer (`claude/economy-v2`); prototypes use its table when it
lands and placeholder rungs until then (mark them "draft numbers").

| # | Rule | Component | Example |
|---|---|---|---|
| L1 | **One lock style.** Grade unlocks, level caps and rank caps all use the same chip: lock icon, what, and the dungeon that lifts it. Never a bare padlock, never a rank name the player hasn't seen. | `K.lock(what, dungeon)` · `.k-lockchip` | "Rare unlocks at Dungeon 5" · "Level cap 30 · rises at Dungeon 3" · "Rank cap 7 · rises at Dungeon 6" |
| L2 | **The soft wall says so.** When the next level of anything costs more than ~1 h of current income, the upgrade button keeps working but carries one line under it naming the time and the next dungeon's payoff. | `K.softwall(hours, dungeon, mult)` · `.k-softwall` | "Each level now takes ~6 h · Dungeon 5 pays ×1,000" |
| L3 | **"Ready for Dungeon N."** When the company is strong enough for the next dungeon, it outranks every other Next card (Town, Dungeons, the guide) and badges the Dungeons tab. Plain words, one tap to go. | `K.ready(n, meta)` (a Next card) | "Ready for Dungeon 5 · your crew out-powers its boss ×1.4" |
| L4 | **No seam.** Past a dungeon's own max level, levels keep counting into the next magnitude with no message, no "new curve" banner. The only guidance is L2 and L3. | — | Lv 31 simply follows Lv 30 |
| L5 | **Prestige is never hidden.** The share/Silent Partner count is in the wallet and on the HQ hub; HQ shows a live "Sell now: +N partners · +X% each" estimate; when selling becomes worth it (economy designer's threshold) the estimate turns to a mustard Claim-style state and becomes the HQ Next card. | `K.prestige(shares, gain, pct, ready)` · `.k-prestige` | "52 partners · +104% income · Sell now: +18 partners" |
| L6 | **Income visibly grows.** Wherever dungeon income is shown (Branch Offices, Dungeons, HQ), list per-dungeon income side by side with bars on a log scale so each rung is visibly bigger, and the next (locked) dungeon's projected income greyed at the end. | `K.ladder(rows)` · `.k-ladder` | D3 4.2M/h · D4 3.1B/h · D5 (next) ~2.8T/h |

**Economy v2: the magnitude ladder (economy designer, doc 70, main option; DRAFT, pending Tommy).** Every lane shows
these figures, marked "draft numbers". It supersedes the earlier B2 figures and the orchestrator's draft rungs.

| Dungeon | Raid-1 win takings = branch takings/h (Lv 25) | Crew & gear level cap | Crew grade unlocks | Gear grade unlocks | Rank cap |
|---|---|---|---|---|---|
| D1 | 150 | 15 | common | common | 2 |
| D2 | 15K | 30 | – | – | 2 |
| D3 | 1.5M | 45 | uncommon | uncommon | 3 |
| D4 | 1.5B | 60 | – | – | 3 |
| D5 | 1.5T | 75 | rare | rare | 4 |
| D6 | 1.5Qa | 90 | – | – | 4 |
| D7 | 1.5Qi | 100 | epic | epic | 5 |
| D8 | 1.5Sx | 110 | – | – | 5 |
| D9 | 1.5Sp | 120 | legendary | legendary | 6 |
| D10 | 1.5Oc | 130 | – | – | 6 |
| D11 | 1.5No | 140 | mythic | mythic | 7 |
| D12 | 1.5Dc | 150 | – | – | 7 |
| D13 | 1.5aa (e36) | 160 | – | absurd | 8 |

- **Growth per dungeon:** ×100 for D1→D3, ×1,000 for D4–D13, ×100 for D14–D26, ×10 for D27–D52, then ×1.42. Within a
  dungeon, takings grow +8% per raid. Level cap +10 a dungeon to 200 at D17, then +10 a dungeon; rank cap 1 + ⌈n/2⌉ (min 2).
- **Lock chip (L1):** "Rare unlocks at Dungeon 5" · "Level cap 45 · rises at Dungeon 4" · "Rank cap 3 · rises at Dungeon 5".
- **Soft wall (L2):** shown on a level button when next-level cost ÷ current gold per hour (raids + branches) exceeds the
  estimated time to clear the next dungeon; hidden on uncleared dungeons. "Each level now takes ~X h · Dungeon N+1 pays ×M",
  M from the table (×100 / ×1,000 …).
- **Ready (L3):** when N is cleared and the threat read for N+1's raid 1 is Fair or better (win ≥ 60%). "Ready for
  Dungeon 5: it pays ×1,000." Outranks Overtime/Endless.
- **No seam (L4):** cost per level keeps one rate (×1.10 a level) straight into the next magnitude; no label anywhere.
- **Silent Partners (L5):** offer ⌊(D−3)^2.2⌋, **+3%** each to all gold, XP and monster stats; worth it when a sale at
  least doubles the bonus, 1 + 0.03·(held + offer) ≥ 2·(1 + 0.03·held) (first at D8, about 9 h in). Chip "Partners 34 ·
  +102%"; live "Sell now: +34 partners → +102%"; one-liner "Each Silent Partner adds +3% to all gold, XP and monster
  stats, for good. They stay when you sell again." Before the first sale "Partners 0 · offer +34"; before D5 "Investors: D5".

## 4. Layout grammar

Six room types. Every prototype declares its type in `ROOM.type`; the kit's checker applies that type's budget.
Heights are at 390×844: HUD 52 px, bottom bar 64 px (Defend raised to 78), so the room body is 728 px.

```
 HUB                 LIST                DETAIL              SHEET               CEREMONY            BOARD
┌───────────┐       ┌───────────┐       ┌───────────┐       ┌───────────┐       ┌───────────┐       ┌───────────┐
│ HUD 52    │       │ HUD 52    │       │ HUD 52    │       │ (room dim)│       │           │       │ HUD 52    │
├───────────┤       ├───────────┤       ├───────────┤       │           │       │  reward   │       ├───────────┤
│ title+sub │       │ title+sub │       │‹ back  ?  │       ├───────────┤       │  art +    │       │ status ≤2 │
│           │       │ filter row│       │ hero art  │       │ handle    │       │  count-up │       │           │
│ scene /   │       │┌──┬──┬──┬─┐       │ name · Lv │       │ title     │       │           │       │  scene    │
│ overview  │       ││  │  │  │ ││       │ POWER     │       │ one line  │       │ what/why  │       │  ≥ 65%    │
│ ≥ 60%     │       │├──┼──┼──┼─┤       │ stats 3×2 │       │ content   │       │           │       │           │
│ badges on │       ││  │  │  │ ││       │ slots     │       │           │       │           │       │           │
│ places    │       │└──┴──┴──┴─┘       │ secondary │       │[primary  ]│       │[ Collect ]│       │ [ Roll ]  │
│[Next card]│       │[bulk prim.]       │[primary  ]│       │ secondary │       │ skip      │       │ chips     │
├───────────┤       ├───────────┤       ├───────────┤       └───────────┘       └───────────┘       └───────────┘
│ bar 64    │       │ bar 64    │       │ bar 64    │
└───────────┘       └───────────┘       └───────────┘
```

| Type | Rooms (examples) | Must | First-view word budget | DOM budget |
|---|---|---|---|---|
| **Hub** | Town, Dungeons tab, HQ | Title + subtitle; overview/scene ≥ 60% of the body; destinations carry badges and one status each; **Next card** in the dock (C2). No paragraphs, no second banner. | ≤ 60 | ≤ 500 |
| **List** | Crew, Gear, Case Files, Branch Offices, Item Audit | Sticky filter row: one `Showing ▾` chip, one `Sort ▾` chip, `Select` (bulk). Grid 4 across (tile ≥ 84 px) or rows ≥ 56 px. Tiles: art, level, one status (C12). Bulk primary in the dock with its total. Empty state with a verb. | ≤ 80 | ≤ 600 (window the list past 2 screens) |
| **Detail** | Monster file, gear item, dungeon, director | Title bar with named back. Hero block: art ≥ 160 px, name, one big number (power). Stats as a 3×2 grid of labelled stats. Primary in the dock; ≤ 3 secondaries in one row. Prev/next arrows when opened from a list. | ≤ 70 | ≤ 400 |
| **Sheet** | Away, confirmations, pickers, "?" explainers, wallet | Bottom sheet over the room (M6): handle, title, one line of why, content, one primary, at most one secondary. Swipe down, X (44 px) and scrim close it, except a confirmation of a spend (X and Cancel only). Never two sheets deep: a sheet replaces a sheet. | ≤ 50 | ≤ 250 added |
| **Ceremony** | Loot/chest open, promotion, new hire, raid statement reveal, clear | Full-screen takeover. The reward centred and big; numbers count up (≤ 1.2 s); the CTA is tappable from 600 ms; Skip from frame 1. After the reveal it settles into a summary that obeys C10. | ≤ 30 during reveal | ≤ 300 |
| **Board** | Raid board, battle, Competitor Analysis map/walk, Takeover | Scene ≥ 65% (M1). One status line, at most two. One action button bottom-centre (Roll / Fight / Next). Modes (autopilot, speed) are chips with pop-overs (M5). Choices (forks, picks) are a card from the bottom, ≤ 3 options, each ≤ 2 lines. | ≤ 40 outside the scene | ≤ 700 |

**The board is the live diorama (Tommy, 2026-12-26).** Wherever a dungeon board is shown (raid, Dungeons tab, intro,
event raid, Endless), it is the live game's Board Stage diorama, **unchanged**: capture or reuse the live board art and
layout, never redraw it as square tiles on a grid. The redesign changes only what sits around it (HUD, status line,
dock, chips, cards, sheets). Exception: the Endless builder may use the Remodel layout for *placing* things, but any view
presented as the board is the diorama. Capture it with `kit/tools/snap.cjs` (e.g. `snap.cjs raid-roll out.webp`).

## 5. Header, navigation and back

**HUD (every screen except Ceremony): 52 px, never changes height.**
Left: the rank ring (44 px, opens Head Office). Middle: at most two currency stubs (C5): gold always, plus the
room's currency; on a hub the second stub is souls. Right: Menu (44 px). No third stub and no "+" on any stub. Tapping a stub opens the **wallet sheet** (lane 3): every currency, what it's for, where to get it.

**Room header (Hub, List): inside the room body, not a second fixed bar.** Title in `--f-brush` `--t-h1`, subtitle
(C4) in `--t-caption` `--text-2`, "?" at the right. 56 px total. It scrolls away with the content on lists; the filter
row sticks.

**One title per screen.** A drill-in shows its name once, in the title bar; it does not repeat it in a room head below. The one-line why then sits as the first line of the body.

**Title bar (Detail, drill-ins): 44 px fixed.** Left: back, which *names its destination* ("‹ Crew", "‹ Town"),
never just "‹" or "Back". Centre: title. Right: "?" or a 44 px icon action (sort, info). Nothing else.

**Bottom bar: five tabs, fixed order:** Town · Dungeons · **Defend** · Crew · HQ. Defend is raised and tomato; on a
screen whose own primary is tomato it goes compact and paper (pkg-D's `.ds-defend--compact`) so C1 holds. The bar is
hidden only on Board and Ceremony screens. Badges: red dot = something free to claim now; number = count of ready
things; nothing else.

**Where things live (proposal, C6 and C11).** Each room has exactly one *home* and is reachable from it plus the
A–Z search. Today most rooms have three entrances (a Town building, an HQ tile, a quick-link chip) and the HQ quick-link
row duplicates the tab bar (F-13). v2: Town holds the places you *visit* (Tavern, Forge, Treasury, HR, Temp Agency,
Notice Board…); HQ holds the company's *management* (rank, Boardroom, Strategy Board, Case Files, Branch Offices,
Buyout, Careers); the duplicates go. Lanes 1, 4 and 5 own the final map; the orchestrator keeps it in §2.

**Back rules.**
1. Back (title bar, Android back, Escape) closes the top-most layer first: pop-over → sheet → drill-in → tab root.
2. Back from a tab root goes to Town; back on Town does nothing (no exit prompt on web).
3. A drill-in pushes from the right (300 ms); back pops it (220 ms). Tabs cross-fade sideways, never push.
4. Leaving a raid is a "‹ Dungeons" back in the raid HUD, and it never loses progress (the raid waits; ethics rule 3).
5. Cross-room jumps (Crew → Tavern, results → Crew) push the target with a back that returns to the source.

**Sheets and pop-overs.** One at a time. Pop-overs for modes (M5) anchor to their chip. Sheets: half height by default,
full when the content needs it; the room behind stays visible and dimmed (`--scrim`).

## 6. Type, colour, spacing

**No new palette, no new tokens.** The kit's `kit.css` §1 is pkg-D's token block copied unchanged from `theme09`.
v2 tightens how they're used.

**Type: six steps, three families.**

| Token | Size | Family | Use (only) |
|---|---|---|---|
| `--t-display` | 32 px | brush | Ceremony numbers, the one hero number on a detail |
| `--t-h1` | 22 px | brush | Room titles, primary button label |
| `--t-h2` | 18 px | hand | Section titles, currency and stat numbers |
| `--t-title` | 16 px | Nunito 800 | Row titles, button labels, sheet titles' second line |
| `--t-body` | 14 px | Nunito 600 | Everything that must be read |
| `--t-caption` | 12 px | Nunito 700 | Subtitles, chips, tab labels, metadata. **The floor: nothing smaller.** |

Hand lettering never carries a sentence. Uppercase only in `.ds-cap-label` section labels (≤ 3 words).

**Colour roles.** Screens use roles, never palette names (pkg-D §1): `--role-action` tomato = the one primary and
danger; `--role-crew` teal = your crew, help, positive deltas; `--role-reward` mustard = gold, loot, claimable;
`--role-premium` plum = bosses, gems, epic; `--role-select` sky = selection and focus, and the hero faction;
`--role-free` = the red badge dot only. Tightening:
- At most **three roles** besides neutrals on one screen's first view (tomato counts once).
- Mustard fills are for claimable rewards only (the Claim button, a ready chest); a gold *amount* is mustard ink, not a
  mustard fill.
- Rarity colours (`--r-*`) only on rarity edges and rarity chips.
- Red is never a countdown colour (ethics).

**What "tacky" means here (Tommy on the Town: "I kinda feel like it looks tacky").** This is an adult, corporate
dark-fantasy game. A screen is tacky when it has any of:
- **saturated fields:** big tomato, mustard or plum fills behind content, or more than two saturated hues on the first view;
- **cartoon signage:** sign-board labels floating over art, bubble or brush lettering on every label, labels with drop shadows on scenes;
- **clutter:** more than three badges or red dots on screen, decorative props competing with the information, every element framed;
- **noise:** glows, gradients on controls, things bouncing for no reason, a joke on every label, emoji;
- **toy scale:** huge rounded everything, tiny information.

The antidote: a quiet base (basalt, ink, cream, kraft), colour only where it means something (§6 roles), hierarchy
by size and space rather than by colour, brush lettering only for the room title and the one hero number, and art
framed in its place, not shouting over the UI.

**Spacing.** 4-pt grid: `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32. Screen gutter 16. Card
padding 12. Gap between cards 8; between sections 24. Radii: chit 4, card 10, sheet 14, pill. Elevation: three lifts
only.

## 6b. The v2 look: Tommy's mock-ups (2026-12-26)

Tommy made three mock-ups (Town street, Gear, Crew; `reference/`). They are the **visual target for every room** and
supersede the v1 skin where they differ; the kit implements them in `kit.css` §25. Approved rules still win over the
pictures (the mock-ups show bones, "+" on currency pills, "open desks" and "Staffing plan"; we use gold, no "+",
"empty posts" and "Fill every paying post").

| Element | The look | Kit |
|---|---|---|
| Frame and panel | Warm cream paper panel, inset 6 px with 16 px corners, on a near-black frame | `.ds-body-host` (automatic) |
| Headings | Bold display face (brush) for room titles, tabs, item names, place names, the primary label | `K.head`, `K.titlebar`, `.k-tabs` |
| HUD | Cream currency pills, bold numbers, gold rank ring, dark menu square; no "+" | `K.hud` |
| Title bar | Cream "‹ Town" pill, centred display title, teal "?" square | `K.titlebar` |
| Tabs | Paper tabs, the active one lighter with a red underline | `K.tabs` |
| Primary | **Deep red** (`--v9-wax` family), display label, optional caption line; one per screen | `.ds-btn--primary` |
| Secondary | Cream raised, or **outlined** (2 px ink) for tools such as Equip best, Select, Directory | `.ds-btn--secondary`, `.ds-btn--outline` |
| Chips | Rounded rectangles; the active one outlined in red | `.ds-chip[aria-pressed]` |
| Collection tiles | **Gold-framed** square tiles: art centred, "Lv 21" bottom-left, a red diamond and a dark rarity-letter badge bottom-right, the wearer's portrait in the top-right corner; selected = rarity-coloured frame | `K.itemTile` |
| People | **Portrait cards**, 3 across: a tinted portrait with a dungeon tag, name, "Lv 26 · Tank", "30.0K Power" in teal, a rule, the dungeon or status | `K.pcard` |
| Detail | A **riveted paper panel** at the bottom: framed art, name, "Mythic · Lv 21 · In storage", stat rows with before → after in green, an affix row, one primary | `K.detail` |
| Footer | A big count and the room's one primary ("72 empty posts · Fill every paying post") | `K.footbar` |
| Bar | The dark five-slot bar; the active tab is cream with a gold underline; **Defend is a dark tab** with the die and its odds in red, not a raised tomato button | `K.bar` |
| Art | Painted and lit, no extra sticker shadow inside frames | `.k-tile .ds-art` etc. |

**Colour roles change:** the one primary is the deep red; Defend no longer competes with it, so C1 counts only the deep-red
buttons in the room. Gold frames mean "a thing you own or can pick"; mustard fills stay for Claim/Collect.

**Art edges (decided by the lead, 2026-12-26; no art-pipeline change):** characters (monsters, heroes, Lords, CEOs) keep
their white die-cut edge, the approved papercraft look, which Tommy's Crew mock-up also shows; Town facades are
edge-free (v0.31.0 stops baking the edge on them, matching the street mock-up); item and gear icons were never baked,
matching the Gear mock-up. The kit only drops the extra drop shadow inside frames.

## 7. Motion

Tokens are pkg-D's D2 set (`--m-press` 70 ms, `--m-fast` 140, `--m-base` 220, `--m-push` 300, `--m-s/m/b/h` for
ceremonies; easings `--e-out`, `--e-emph`, `--e-snap`, `--e-pop`).

| Rule | Standard |
|---|---|
| MO1 Press | Every pressable paints on pointer-down (`.ds-press`, scale .94–.98). |
| MO2 Navigation | Tabs: sideways fade 220 ms. Drill-in: push 300 ms `--e-emph`; back 220 ms. Sheet in 300 ms, out 200 ms. |
| MO3 One thing moves | On a hub, at most one attention animation at a time (the Next card's pulse *or* a badge pop). Ambient loops (embers, smoke) pause off-screen and when the tab is hidden. |
| MO4 Earned moments | Rewards fly to their stub and the stub bumps; numbers count up ≤ 1.2 s. Never block input for longer than 600 ms; Skip always works. |
| MO5 Reduced motion | Replaces, never removes: transforms become 150 ms fades; count-ups jump to the final number with a glow; information is identical. The kit's Motion switch shows it. |
| MO6 No motion for its own sake | Nothing loops forever in the reading area; nothing tilts or wobbles that is interactive (doc 51). |

## 8. Performance budget (per screen, measured at 390×844)

Measured today (AUDIT.md §3): Dungeons tab 805 DOM nodes at 20 h, raid board 747, Crew 674; long tasks of 64–132 ms
on boot and the first Dungeons/Town paint.

| Budget | Hub | List | Detail | Sheet | Ceremony | Board |
|---|---|---|---|---|---|---|
| DOM nodes (whole document) | ≤ 500 | ≤ 600 | ≤ 400 | +250 over its room | ≤ 300 | ≤ 700 |
| Longest task on open / on tap | ≤ 50 ms | ≤ 50 ms | ≤ 50 ms | ≤ 50 ms | ≤ 50 ms | ≤ 50 ms (≤ 100 ms on raid start) |
| Image weight, first view | ≤ 400 KB | ≤ 350 KB | ≤ 250 KB | ≤ 120 KB | ≤ 300 KB | ≤ 500 KB |
| Tap → first paint | ≤ 100 ms | ≤ 100 ms | ≤ 100 ms | ≤ 100 ms | ≤ 100 ms | ≤ 100 ms |

How to meet them: window long lists (render 2 screens of tiles, recycle); keep only the visible board's art decoded;
images at 2× display size in WebP; animate `transform` and `opacity` only; no per-frame React state on hubs. The kit's
checker counts DOM nodes in the phone screen and image bytes; record the before (live) and after numbers in the
annotations. A prototype that cannot hit a budget says why in its notes.

## 9. Accessibility floor

| Rule | Standard |
|---|---|
| A11-1 Targets | Every tap target ≥ 44×44 px (visual can be smaller if the hit area is 44). Primary ≥ 56 px tall. |
| A11-2 Text | ≥ 12 px everywhere (the `--t-caption` floor); body 14 px; survives 200% zoom without overlap on the 390 frame. |
| A11-3 Contrast | WCAG AA: 4.5:1 body, 3:1 for ≥ 18 px text, icons and focus rings. Ink on cream passes; check text on manila, kraft, tomato and on art. |
| A11-4 Reduced motion | Every motion has its MO5 version; the kit's Motion switch must show it working. |
| A11-5 No hover-only | Nothing lives only in `title` or hover. |
| A11-6 Names | Every control has an accessible name that matches its visible label; icon-only buttons have `aria-label`. |
| A11-7 Focus | Opening a sheet moves focus to its title; closing returns it; visible `:focus-visible` ring (sky). |
| A11-8 Colour is never alone | Status uses an icon or word as well as colour (rarity has a letter on the chip). |
| A11-9 Drag has a tap fallback | M9: tap-select then tap-place. |

## 10. The prototype checklist

Every room prototype passes all of this before review. The kit's panel runs the automatic items (⚙) live; the rest the
lane ticks in `ROOM.checklist`.

**Format**
- [ ] Copied from `kit/template/`; opens as a static file (double-click, no server, no build).
- [ ] `ROOM` declares lane, id, title, type (§4) and the before screenshots.
- [ ] Shows the room at 390×844 in its key states: **fresh, 3 h, 20 h**, plus **empty** and **busy** where they exist,
      with real numbers from the golden saves (`tests/fixtures/saves`).
- [ ] Annotations: what was confusing (cite AUDIT F-nn or your own walk), what changed and why, taps before → after
      for the room's main verbs, performance before → after.
- [ ] Before/after toggle shows a live-game screenshot for each state that exists in the live game.
- [ ] Cross-room links (`data-goto-room`) point at the sibling prototype's path, even if it's another lane's.

**Clarity (§1)** — ⚙ C1 one tomato · C2 next step visible · C3 numbers labelled · C4 subtitle · ⚙ C5 ≤ 3 currencies ·
C6 glossary words only · ⚙ C7 no block over 2 lines · C8 disabled says why · ⚙ C9 ≤ 1 notice · C10 results order ·
C11 no hidden to-do · C12 ≤ 3 facts per tile · C13 no dead end · C14 bulk · C15 deltas.

**Ladder (§3b, where the room shows progression)** — L1 lock chip · L2 soft wall on upgrade buttons · L3 Ready prompt · L4 no seam · L5 prestige visible (HQ, wallet) · L6 income ladder · N10 suffix heavier.

**Grammar and chrome (§4–5)** — correct type layout · ⚙ HUD 52 px with ≤ 2 stubs · back names its destination · bar
present unless Board/Ceremony · sheet rules.

**Look (§6, doc 51 T1–T5)** — kit tokens only (no raw hex in the room's CSS) · ⚙ text ≥ 12 px · ≤ 3 colour roles ·
papercraft materials · one infernal cue · real game art · not tacky (§6 list).

**Motion (§7)** — press on everything · reduced-motion version shown.

**Performance (§8)** — ⚙ DOM nodes within budget · ⚙ image weight within budget · before/after numbers in notes.

**Accessibility (§9)** — ⚙ targets ≥ 44 px · contrast checked · names match labels · focus moves into sheets.

**Rules** — no gameplay change unless the note is marked **[Tommy]** with the current rule, the proposal and why.

## 11. Change log

| Date | Change | Told |
|---|---|---|
| 2026-12-26 | v1 published with the kit. | All lanes |
| 2026-12-26 | §3b: the economy designer's magnitude ladder table replaces B2 and the draft rungs; N2 letter notation after Dc. | All lanes, endless |
| 2026-12-26 | §4: the board is the live diorama, unchanged; the redesign changes only what's around it. | Lane 1, intro, events, endless |
| 2026-12-26 | §3b economy v2 option B2 figures (doc 70, pending Tommy); §6b art edges decided by the lead (characters keep the edge, Town facades and icons edge-free). | All lanes |
| 2026-12-26 | §6b the v2 look from Tommy's mock-ups (kit.css §25: paper panel, display headings, gold-framed tiles, deep-red primary, outlined secondary, portrait cards, detail panel, dark bar with Defend as a dark tab). Art edge question [Tommy]. | All lanes and workstreams |
| 2026-12-26 | §5: one title per screen (no title bar + room head repeat). | All lanes |
| 2026-12-26 | §2: event words (BP, Raffle Ticket, Swag Bag, Multiplier ×2/×5 (was Rush); Today's Job; Red Tape = ±1 nudge per the live rule [Tommy]; Events [Tommy]); Appoint, Approve, Fine-tune; Duty Office replaces "Supervisor on Duty". C8 exception pending Tommy: the D1 intro hides locked features instead of greying them (doc 74 R8). | All lanes, events, intro |
| 2026-12-26 | §2: Endless Dungeon, Overtime (Clock in/out, now inside Endless), Field Trip, Notice, Tier; Season, Payroll/Executive Track, Merit. Sponsored memo placements (shop). | All lanes, endless, events, shop |
| 2026-12-26 | §2: Stockroom, Equip best (lane 3). Kit: hidden toasts take no taps; state switch drops open overlays. | All lanes |
| 2026-12-26 | §2: Item Audit, Directive, Mastery; Intel, Travel Voucher, Board approval, Division and Overtime retired (merge map). Kit §23 shell variants k-titled / k-nobar. | All lanes |
| 2026-12-26 | §2: Bestiary, Dossier, Page; Do Not Disturb sign, Sponsored memo, Expense Account, Welcome Packet. §2b/§5: the store lives in the Treasury, no "+" on HUD stubs. | All lanes, shop, bestiary |
| 2026-12-26 | §2: Acting supervisor, Paying post (from lane 2). | All lanes, intro |
| 2026-12-26 | §2/§2b: Tommy's merge map: five currencies (Gold, Souls, Red Tape, Partners, Gems), bones fold into gold, Memo from the Board, Strategy Board into Boardroom, Item Audit into Forge, side games into Endless/PvP, events take Petty Cash/Vending/envelopes; gems premium and purchasable (shop/). | All lanes, endless, events, shop |
| 2026-12-26 | §3 N2/N10 magnitudes and suffixes; new §3b the ladder (L1 lock, L2 soft wall, L3 Ready for Dungeon N, L4 no seam, L5 visible prestige, L6 income ladder); §6 what "tacky" means. From Tommy via the lead. | All lanes, endless, events |
| 2026-12-26 | §2: Intel, Red Tape, Travel Voucher, free-hire pass added (from lane 3's money model). | All lanes (next review round) |

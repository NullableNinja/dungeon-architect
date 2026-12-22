# Dungeon Architect v0.6 — "Corporate dark fantasy" presentation, onboarding and auto-equip

**Decision:** Tommy, 2026-12-22 ("Run with the corporate dark fantasy direction, also … auto equip with best possible gear for the crew"). Items marked *(Claude call)* are proposals inside that direction.

## 1. Why
- Tommy: the gameplay direction is right, but "the game feels like it's made for a 10 year old, not for an adult". He likes what exists and does not want to lose it; the visual style and layout need re-imagining.
- Tommy: "it needs some explanations … right now it's just 'Here ya go, figure it out' … even I (the creator) was missing things."
- Diagnosis (Claude, from the live build): the childish read comes from the *frame*, not the papercraft characters. The causes are a rounded bubbly font (ui-rounded / Nunito), cream parchment cards on every surface, candy-coloured chunky buttons with heavy drop shadows, bouncy pop-in animations, emoji fallbacks, and every screen being a stack of similar boxes.

## 2. Goals
1. **An adult, premium look** that keeps the approved papercraft characters, effects and environments as the colourful centre, framed by a mature interface.
2. **Deadpan corporate satire:** the interface reads as the dungeon company's own paperwork (reports, memos, statements, ledgers), so the humour lands through tone rather than cartoon chrome.
3. **A clearer layout:** one persistent company status bar, full-bleed play areas, and secondary detail in drawers instead of stacked boxes.
4. **Explanations everywhere a player could get lost**, without walls of text.
5. **Auto-equip:** one tap (and optionally every raid) puts the best available gear on the crew.

## 3. Non-goals and anti-goals
- **Non-goals:**
  - No new gameplay systems (prestige, careers, marketplace stay as separate decisions).
  - No new character art; ChatGPT art keeps its current role.
  - No rebalancing beyond what auto-equip implies.
- **Anti-goals** (a failure even if it works):
  - Grimdark misery. It must stay funny.
  - Losing the papercraft warmth in a sea of grey.
  - Smaller tap targets or text below legible sizes on a phone.
  - Tutorials that block play for minutes.
  - A restyle that breaks the 4× battle readability fixed earlier.

## 4. Visual language
### 4.1 Palette (design tokens)
| Token | Use | Value *(Claude call)* |
|---|---|---|
| `--ink-0` | app background | #12100f (near-black warm) |
| `--ink-1` | panels | #1b1816 |
| `--ink-2` | raised panels, drawers | #24201d |
| `--rule` | hairline rules and borders | #3a332d |
| `--paper` | document surfaces (memos, reports) | #e9dfcb (aged paper, used sparingly) |
| `--text` | primary text on ink | #ece3d2 |
| `--text-dim` | secondary text | #a89c88 |
| `--brass` | primary accent, active states, currency | #c8a25a |
| `--oxblood` | danger, heroes, losses, alarm | #8e2f2b |
| `--verdigris` | gains, healing, success | #5e9c86 |
| `--arcane` | souls, magic | #7f74c9 |

The rarity colours are kept but desaturated about 15% so they sit on ink.

### 4.2 Type
- **Titles:** a sharp, high-contrast serif. *(Claude call:* a bundled open-licence font, e.g. "Cormorant Garamond" SemiBold, self-hosted, ≤ 60 KB subset; system serif fallback*)*.
- **UI and body:** a neutral sans. *(Claude call:* system UI stack, `ui-sans-serif, system-ui, -apple-system, "Segoe UI"`, with tabular numerals for all numbers*)*.
- **Small caps and letter-spaced labels** for section headers (`RAID REPORT · DUNGEON 1`), like a corporate filing.
- No rounded fonts, and no emoji anywhere in the interface; missing art falls back to monochrome line glyphs.

### 4.3 Shape and motion
- **Corners:** 4–6 px radius on panels, 0 on document sheets.
- **Edges:** 1 px rules and inset borders instead of thick outlines and drop shadows. Buttons are flat ink with a brass hairline; the primary action is solid brass with dark text.
- **Motion:** short and eased, 120–220 ms, no overshoot or bounce on interface elements. Game feel (dice, hits, crits, souls, loot) keeps its physicality. Respect `prefers-reduced-motion`.
- **Papercraft as exhibit:** characters, boards and effects sit on ink with a soft vignette and a thin brass frame where they're framed (portraits, cards), so they read as the colourful "product".

### 4.4 Paperwork motifs (the satire layer)
| Moment | Presented as |
|---|---|
| Raid intro | **Incident Report**: case number, party name, "purpose of visit" (their goal), threat assessment (level, classes) and a "filed by: Front Desk" stamp |
| Raid outcome | **Quarterly Statement**: line items (pot, sack + interest, hero purses), deductions (theft), assets acquired (gear), and an APPROVED or WRITTEN OFF stamp |
| Memo event | a real memo sheet on `--paper`: TO / FROM / RE, the staff courier's line, two signature-line choices |
| Card shrine | **Training Seminar**: skill cards as certificates; evolution as "Certified" |
| Build site | **Work Order**: options as checkboxes with cost "Waived" |
| Promotion | **Letter of Promotion** with the rank title, signed by the executive assistant |
| Company map | **Portfolio**: dungeons as asset sheets (status, staff, YTD raids, manager) |
| Crew | **Personnel Files**: portrait, name, title, personality as "HR notes", gear as "Issued Equipment" |
| Tavern | **Applicant Pool**: candidates as CVs |

Text and tone come from existing ChatGPT content; new interface microcopy is Claude's, deadpan and short.

## 5. Layout
### 5.1 App frame
- **Top: one compact company bar.** Rank badge and title, gold, souls, and an alert dot when something needs attention (manager income ready, promotion available, an unlock). Tapping the rank opens the Company drawer.
- **Bottom: five tabs** (Dungeons, Crew, Company, Blacksmith, Tavern), restyled as flat icons with labels. Inactive tabs are dim; the active one is brass with an underline.
- **Middle: the screen.** The play area goes full-bleed; secondary information lives in **drawers**, panels sliding up from the bottom that you drag or tap closed.

### 5.2 Raid screen (the main event)
- **Full-bleed floor plan** with the camera following the token, as now.
- **Thin overlay strip at the top:** party chip (portraits, total HP), the boss alarm track and Here / Ahead. Tapping the party chip opens a **Party drawer** with each hero's card, statuses and loot sack.
- **Bottom action bar:** Leave · ROLL (the big brass button) · speed · an Autopilot pill. Tapping the Autopilot pill opens the 4-way choice; the current one-line hint moves into the drawer.
- The landing popup becomes a slim **ticker line** above the action bar ("Spike Pit — Lv 3. Garran takes 54."), not a big bubble over the board.
- The battle theatre is unchanged in function. Its frame is restyled with an ink letterbox, serif captions and brass HP bars, with the oxblood/verdigris colours meaning heroes and crew.

### 5.3 Other screens
- **Dungeons (Portfolio):**
  - a list of asset sheets, with the frontier first;
  - Stations and Build open as full-screen sheets with a back chevron, keeping their current content restyled.
- **Crew (Personnel):**
  - a dense list of rows (portrait, name, type, level, post);
  - tapping a row opens the personnel file drawer (stats, issued equipment, post);
  - **Auto-equip** sits at the top of the screen (section 7).
- **Company:**
  - attributes as a ledger table: core, level/cap, effect, cost, Buy;
  - the promotion review as a checklist (✓ training complete, ✓ raids won 6/6).
- **Blacksmith and Tavern:** the same restyle, with the staff cameo as a slim byline, not a speech bubble.

## 6. Explanations (onboarding)
1. **Guided first raid** *(Claude call: on a new company only, skippable at any point)*:
   - the executive assistant narrates the first raid in 6–8 short coach marks, one line each, pointing at the real control;
   - the marks cover the party (Incident Report), stations ("your monsters guard these rooms"), Roll, tile meaning (traps hurt them; campfires heal them), the boss alarm, a fork (herd them), the battle, and the outcome (loot or theft);
   - the raid plays normally; marks never block more than one tap.
2. **"?" on every screen header**, opening that screen's page of the handbook.
3. **Employee Handbook** (Company → Handbook): one short page per system, plain language with one example each:
   - raids and boards;
   - forks;
   - boss alarm and bosses;
   - stations and rooms;
   - traps and building;
   - cards, skills and evolutions;
   - loot, souls and theft;
   - managers and passive income;
   - promotion and reviews;
   - Blacksmith;
   - autopilot.
4. **First-time explainers:** the first time a system unlocks or appears (first fork, first card shrine, Blacksmith at rank 3, first cleared dungeon / manager, soul tuning at rank 2), a one-card explainer appears once. Seen flags are kept in the save.
5. **Glossary tooltips:** long-press (or tap the dotted underline on) a term such as "Overtime", "Shatter" or "Ticket Booth" for a one-line definition.
- All explainer text is Claude's placeholder, in the deadpan company voice. ChatGPT can later polish it via a text request.

## 7. Auto-equip (Tommy)
- **Crew screen → "Auto-equip best gear":**
  - reassigns gear across the whole roster to maximise the crew where it matters;
  - priority order: monsters on the Dungeon Heart, then mid-boss, then mini-boss, then minion rooms, then the break room; ties break by monster power.
  - Each gets the item per slot that raises its combat value most. Value is a simple score: HP/4 + main attack stat (atk or mag by attack type) + def + res, with crit/critdmg/dodge weighted as points.
- **Rules:**
  - never equips over a monster's slot when nothing better exists;
  - locked items can be equipped (locks only stop selling and merging);
  - never moves gear onto a monster in a raid that's in progress *(Claude call: auto-equip is disabled during a raid, like stations)*.
- **"Auto-equip after each raid" toggle** *(Claude call: on by default, since Tommy asked for it)*: when a raid ends, newly looted gear is equipped automatically and the outcome statement lists "Issued: 2 items".
- **Shows what changed:** a summary toast ("3 upgrades: Grubnik +12% power …") and an Undo for that single action *(Claude call)*.

## 8. Constraints
- **Keep:**
  - every mechanic, save format (no breaking change; seen-flags and settings are additive), test and approved art;
  - the 4× battle readability rules (beats, EFFECT_MS).
- **Phone first** at 360–430 px wide; tap targets ≥ 44 px; body text ≥ 14 px; contrast WCAG AA on ink.
- **Performance:** one extra font file at most (subset, ≤ 60 KB), no new heavy dependencies.
- **Ownership:** Claude owns UI, CSS, microcopy and engine changes. ChatGPT may later be asked for paper textures, a brass UI icon set and stamp art (a separate request).

## 9. Approaches considered
1. **Re-skin and re-layout in place (chosen):** keep the React screens and engine, replace the visual tokens and CSS, restructure screens into bar, full-bleed and drawers, add the onboarding layer. It keeps everything that works and is the fastest to a playable result.
2. A fresh UI framework or component library (e.g. a design-system kit). Rejected: heavy, generic-looking, and fights the bespoke paperwork motifs.
3. Commission ChatGPT for a full painted UI kit first, then build. Rejected for now: it blocks the work on art round-trips. The token-based restyle can adopt painted textures later without a rewrite.

## 10. Left to the builder
- Exact spacing and type scale, provided they meet section 8.
- Component structure (shared Drawer, Sheet, Stamp, Ledger primitives).
- The precise coach-mark copy.
- Glyph set for icon fallbacks.
- Whether v04.css and v05.css are replaced by a single new stylesheet (recommended) or layered.

## 11. Calls settled after the builder check *(all Claude calls, for Tommy to check)*
1. **Auto-equip order across dungeons:**
   - the frontier dungeon (newest uncleared, or the one being raided) goes first, through all its posts (Heart, mid-boss, mini-boss, rooms);
   - then other dungeons newest to oldest;
   - then the break room.

   Gear goes where you are actually fighting. Managed income doesn't depend on gear.
2. **Auto-equip after each raid:**
   - runs the same full optimisation as the button, but skips any monster with **"Keep my loadout"** pinned (a new toggle on the personnel file), so hand-built loadouts are protected;
   - the outcome statement lists what was issued, and Undo restores the previous assignment for that run.
3. **Item scoring:**
   - value = HP/4 + main attack stat (atk or mag by the monster's attack type) + def/2 + res/2 + spd/2;
   - crit, crit damage and dodge count as `points × mainStat / 20`, so they scale with level;
   - gold-find counts as `goldfind × mainStat / 25` for monsters stationed in the dungeon being raided, and is a tiebreaker elsewhere, so gold-find loadouts aren't silently stripped.
4. **Explainers for existing saves:**
   - missing seen-flags mean unseen, but explainers show **one at a time, only when you visit the screen they belong to**, so nothing stacks up on first load;
   - existing saves get a one-time "Orientation available" card offering the guided raid (also in the Handbook as "Replay orientation").
5. **Frame during a raid:**
   - the company bar collapses (gold and souls move into the raid's top strip) to give the board room;
   - the five tabs stay, so you can still pop into Crew or Blacksmith mid-raid, as today.
6. **No separate Company drawer:**
   - tapping the rank opens the Company tab;
   - the company bar keeps a settings button and gains a "?" button opening the Handbook for the current screen;
   - the Handbook is also listed on the Company tab.

## 12. Direction A — "Corporate Hell" (Tommy, 2026-12-22) — supersedes §4.1–4.2 where they differ
Tommy chose mockup A: an adult *cartoon* in the spirit of Disgaea and Hazbin Hotel, still told through deadpan corporate paperwork (it's a corporation in Hell).
- **Palette:**
  - surfaces: `--ink-0 #0b0607`, `--ink-1 #170a0d`, `--ink-2 #22111a`, `--rule #4a2a30`;
  - text: `--text #f6e7ea`, `--text-dim #b79aa2`;
  - accents: `--gold #e7b84c` (lines, frames, currency), `--crimson #b3122e` (primary actions, heroes, danger), `--hot #ff3d8b` (highlights, paths, labels), `--mint #3ecf9a` (gains, healing), `--arcane #9b7bff` (souls, magic);
  - paper sheets: `--paper #f1e3d3` with crimson ink.
- **Type:**
  - display/titles: a bold condensed face, ALL CAPS, with an offset crimson drop shadow *(Claude call: "Anton", OFL, self-hosted latin subset)*;
  - UI: system sans with tabular numbers;
  - labels: letter-spaced small caps in hot pink or gold.
- **Shape:** sharp and angular, with clipped corners on frames, chevron/slanted chips, and gold double-rule art-deco borders; no soft pill shapes. Horned frames for key actions (the PLAY button, the promotion letter).
- **Home screen** (replaces the Dungeons list as the default view):
  - The current dungeon's floor plan fills the screen. Tap any minion room, trap or corridor to staff or upgrade it in a drawer; tap a boss room to staff it.
  - Arrows switch dungeons. "All dungeons" opens the Portfolio list (clears, managers, replays).
  - Chips show the next party and manager income (collect).
  - A big horned **OPEN FOR RAIDS** button sits in the middle (bottom third), with the next raid's name under it.

## 13. Navigation (Tommy, 2026-12-22: "the navigation … is pretty rough") — supersedes §5.1 and §11.5 where they differ
- **Diagnosis (Claude):**
  - nested sub-pages (Stations and Build behind "‹ Map");
  - the crew detail renders below a long list, off-screen;
  - a raid hijacks the Dungeons tab;
  - the phone back gesture does nothing (no history);
  - tabs never signal pending actions.
- **Tabs (5):** Home (current dungeon) · Crew · Gear (Blacksmith plus inventory; the forge section stays locked until rank 3; auto-equip lives here and on Crew) · Hire (Tavern) · Company (training, ranks, Handbook). Each tab shows a **badge** when something is actionable:
  - Hire: free or affordable hire;
  - Gear: better unequipped gear exists;
  - Company: promotion ready or an affordable core;
  - Home: manager income or an unstaffed frontier post.
- **Drawers, not pages:** all secondary views open as bottom drawers over the current screen, closed by swipe-down, tapping the scrim or Back:
  - staff a room or boss room;
  - upgrade a trap or room;
  - a monster's personnel file;
  - the gear picker;
  - the dungeon list ("All dungeons").
- **Raid mode:** full-screen with its own top strip and no tab bar. **Back to HQ** returns to the tabs while the raid keeps its state. A slim "Raid in progress · Return" pill shows on every HQ screen.
- **Back:** the browser/phone back action closes the top drawer, else leaves raid mode to HQ, else returns to Home. Implemented with history state, with no URL routing library *(Claude call)*.

## 14. Dungeon management during raids and easier staffing (Tommy, 2026-12-22)
- **Build mid-raid:** tapping a minion room, trap or corridor on the raid board between rolls (stage roll or fork, never during a battle or pick) opens the same upgrade / add-trap drawer as on the home screen. The engine already allows `upgradeTile` and `addTrap` during a raid; only the UI hid them.
- **Restaff mid-raid:**
  - the engine allows `station()` in the raided dungeon between rolls (not in stage `battle`);
  - a monster's raid HP travels with it, and knocked-out monsters stay knocked out wherever they're moved;
  - pending battles always use the stations as they were when the fight started (already true: battles are pre-simulated).
- **Staffing drawer:**
  - shows available monsters by default: the break room plus whoever is already at this post;
  - monsters posted elsewhere hide behind "Show monsters on other posts" and are labelled "Move from <post>";
  - during a raid, knocked-out monsters are shown greyed and can't be picked;
  - rows show portrait, name, type, level and a power number, sorted by power;
  - a "Fill with best available" button fills the post's free slots with the strongest available monsters.

## 15. Auto-merge (Tommy, 2026-12-22) and the v0.7 follow-up
- **v0.6:** Gear tab gets **Auto-merge**: one tap merges every eligible 3-of-a-kind (same item and rarity, unlocked, not worn), repeatedly, highest rarity first, respecting the Absurd rank gate. It shows a summary ("4 merges: …").
- **Deferred to v0.7 "Forge & Treasury"** (its own design, with Tommy):
  - a deeper Blacksmith in the Capybara Go / Rogue Legend mould: upgrade, merge, reforge, salvage, sets (with ChatGPT's PR #10 proposal);
  - **bones**, earned automatically from every board action;
  - **gems**, a rare resource that buys gear chests.

## 16. Supervisor levels and manager souls (Tommy, 2026-12-22: gold is slow; managers should collect souls)
- **Managers level up:**
  - **Level up** on a managed dungeon costs gold: `managerCost(n) × 0.5 × 1.32^(level − 1)`;
  - income multiplier = `(1 + 0.25 × (level − 1)) × 2^floor(level / 10)` *(Claude call; AdVenture Capitalist milestones)*;
  - shown as "Lv N supervisor" with the next level's income.
- **Souls:**
  - managers earn `3 × 1.25^(n − 1)` souls per hour, times the same level multiplier (up from 0.6/h);
  - the Collect button always shows both gold and souls.
- The pacing simulator buys supervisor levels when they pay back within ~2 hours of income, and the pacing bands are re-checked.

## 17. Forge & Treasury — now in v0.6 (Tommy, 2026-12-22: "add Forge & Treasury to v0.6, this will be a substantial upgrade")
All numbers are *(Claude calls)* tuned later by the simulator; names are fixed contracts between engine and UI.

### 17.1 Resources (CompanyState additions; old saves repaired to 0)
- **`bones: number`**: common, earned automatically on the board. Every movement step gives `bonesPerAction(n)` = `round(2 × 1.25^(n−1))`. On top of that:
  - a trap hitting the party: +1×;
  - any battle fought: +3×;
  - each hero downed: +5×.

  Bones are banked the moment they're earned, so they're kept win or lose. The raid strip shows a running "+bones" counter.
- **`gems: number`**: rare. Sources:
  - first clear of dungeon n: `25 + 5n`;
  - winning a champion raid: 10;
  - each promotion: 20;
  - managers: 0.125 gems per hour per managed dungeon, banked with Collect (whole gems only, remainder kept as `gemDust`).
- **`chestPity: number`**: legendary chests opened since the last legendary item.

### 17.2 Treasury (chests)
| Chest | Price | Items | Guarantee |
|---|---|---|---|
| Supply Crate | `round(400 × 1.42^(f−1))` gold (f = frontier dungeon) | 2 | none |
| Rare Chest | 40 gems | 3 | at least 1 rare+ |
| Legendary Chest | 120 gems | 4 | at least 1 epic+; a legendary+ at the latest on the 10th legendary chest since the last (pity) |
- **Item draws:** from the frontier dungeon's theme drop pool (`dropPool`), at item level `max(1, round(heroLevel(f, 1) / 2))`. Rarity weights favour higher tiers per chest: Supply ×1, Rare ×3, Legendary ×6 on non-common weights.
- **Determinism:** seeded by company seed plus a `chestsOpened` counter, so a reload never re-rolls a chest.

### 17.3 Forge (Gear tab; the Blacksmith still opens at rank 3 for upgrade, reforge and salvage; merging and auto-merge also open at rank 3)
- **Upgrade:** `levelItem` now costs **bones** `round(3 × 1.06^(level−1) × RARITY_COST[rarity])` plus gold at half of today's price. Cap stays 100.
- **Merge and auto-merge:**
  - existing 3→1 rules;
  - `autoMerge(c)` repeats `mergeItems` over every eligible stack, highest rarity first, never locked or worn items, respecting the Absurd rank gate;
  - it returns `{ company, merges: { defId, from: Rarity, to: Rarity }[] }`.
- **Affixes:**
  - `ItemInstance.affix?: { stat: SubId; value: number }` is one bonus stat line;
  - value = `AFFIX_BASE[stat] × RARITY_MULT[rarity] × (1 + 0.05 × (level − 1))`, with `AFFIX_BASE` = atk 3, def 3, hp 12, mag 3, res 3, spd 1.5, crit 1, critdmg 3, dodge 0.6, goldfind 2;
  - new drops and chest items roll an affix: rare and above always, uncommon 50%, common never;
  - `gearStats` callers include the affix through a new `itemStats(item)` helper used by `monsterStats`, `itemScore` and the UI.
- **Reforge:** `reforgeItem(c, uid)` re-rolls the affix stat for `round(25 × RARITY_COST[rarity] × (1 + 0.05 × (level − 1)))` bones; it's seeded by a per-item reforge counter.
- **Salvage:** `salvageItem(c, uid)` destroys an unlocked, unworn item for `round(10 × RARITY_MULT[rarity]^1.3 × (1 + 0.05 × (level − 1)))` bones. Selling for gold stays.
- **Sets:** deferred to the equipment-mastery follow-up (ChatGPT PR #10).

### 17.4 Supervisors and manager souls
Implements §16: `levelUpManager(c, n)`, `managerLevelCost(n, level)`, and income and souls multiplied by `managerMult(level)`.

### 17.5 Contract (engine exports the UI relies on)
- `engine/treasury.ts`:
  - `CHESTS: { id: 'supply' | 'rare' | 'legendary'; name; items; currency: 'gold' | 'gems' }[]`;
  - `chestPrice(c, id): number`;
  - `openChest(c, id): { company; items: ItemInstance[] }`.
- `engine/forge.ts`:
  - `bonesLevelCost(level, rarity)`;
  - `autoMerge(c)`, `reforgeItem(c, uid)`, `reforgeCost(item)`;
  - `salvageItem(c, uid)`, `salvageValue(item)`;
  - `itemStats(item): Partial<Record<SubId, number>>`;
  - `rollAffix(seed, rarity, level)`.
- `engine/data05.ts`: `bonesPerAction(n)`, `managerLevelCost(n, level)`, `managerMult(level)`.
- `engine/dungeon.ts`: `levelUpManager(c, n)`.
- `CompanyState`: `bones`, `gems`, `gemDust`, `chestPity`, `chestsOpened`. `RaidOutcome` gains `bones: number` and `gems: number`.

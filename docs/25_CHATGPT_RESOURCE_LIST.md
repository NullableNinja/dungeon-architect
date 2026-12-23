# Everything Claude needs from ChatGPT: master list

**Updated:** 2026-12-22 (v0.7 request added: doc 29) · Status key: **READY** (a prompt exists, paste it) · **NEXT** (prompt to follow) · **DONE** (merged).

All art: dimensional layered-cardstock papercraft (the approved style), now framed by the "Corporate Hell" interface (black, crimson, hot pink, gold art deco).

## A. Already merged (for reference)
| Delivery | PR | Status |
|---|---|---|
| v0.4 content (monsters, adventurers, gear, cards, company, floors) and art | #6 | DONE |
| v0.5 content (dungeons, parties, skills, board, memos, hero events) and art; 216 adventurer looks | #7 | DONE |
| 192 monster looks and 24 office staff | #8 | DONE |
| Combat effects batch 1 (30 effects), 200 monster names, 72 staff quips | #9 | DONE |
| Equipment mastery / careers proposal (design doc) | #10 | DONE (design only) |

## B. Ready to send now
| # | What | Why it matters | Prompt |
|---|---|---|---|
| B1 | **UI kit:** 32 icons (tabs, currencies, actions, stats), 12 rank pins, 8 rubber stamps, 4 textures, with manifest and validator | Replaces the colourful v0.4 icons and emoji fallbacks so the new interface looks finished | `docs/24_V06_CHATGPT_UI_KIT_REQUEST.md` (boxed prompt) |
| B2 | **handbook.json:** 24 handbook pages, 7 coach lines, 14 explainers, 24 glossary terms | The game's explanations, in the company voice | Same prompt as B1. **Add the page ids `forge` and `treasury`, the explainer id `treasury`, and the glossary terms Bones, Gems and Supervisor** (added after that prompt was written). **v0.7 additions (2026-12-22):** page ids `strategy_board`, `case_files`, `daily_briefing`, `directors`, `item_audits`, `ranked_monsters`, `contracts`, `careers`, `buyout`; explainer ids `strategy_board`, `case_files`, `daily_briefing`, `directors`, `item_audits`, `ranked_monsters`, `careers`, `buyout`; glossary terms Shares, Mastery, Tenure, Director, Title, Renewal star, Merger, Contract, Pity, Briefing streak, Talent (v0.8 renamed "Career grade" to Title and "Promotion (monster)" to Merger; the old keys are still accepted). Same limits (page title 32, body 420, example 160; explainer title 32, body 220; glossary 110 characters). Every number must match the game: copy them from Claude's placeholders in `src/v04/ui/help/handbook.ts`, which read them from the engine |
| B3 | **Biome stages, batch 2:** battle stage plus mini, mid and final boss stages for sewer, foundry and tower (12 images) | Dungeons 4–6 borrow other themes' scenes | `docs/22_ART_PRODUCTION_BRIEF.md` §5 roadmap, Batch 2 |
| B4 | **Tile-skin atlases, batch 3:** one per theme | Every floor plan currently uses the same tile icons | `docs/22_ART_PRODUCTION_BRIEF.md` Batch 3 |

## C. Needed for v0.6 Forge & Treasury (small, can ride with B1)
| # | What | Spec |
|---|---|---|
| C1 | **Chests:** Supply Crate, Rare Chest, Legendary Chest, each **closed** and **open** (6 images) | 1024×1024 transparent, 3/4 view, centred, gold, crimson and black papercraft with rising grandeur. File `art-source/ui-kit/chests/<supply|rare|legendary>_<closed|open>.webp` |
| C2 | **Resource icons:** bones, gems, bone pile, gem cluster | Add to `icons_stats.webp` or a new 4×4 `icons_resources.webp` (cells 0 bones, 1 gems, 2 bone pile, 3 gem cluster) |
| C3 | **Forge station art** (optional): an anvil-and-bellows vignette for the Gear tab header | 1536×640 opaque, side-on, `art-source/ui-kit/backgrounds/forge.webp` |

## D. Needed for v0.7 (the seven ideas, careers and the expanded roster): READY
All of D1–D9 are in one paste-ready request, **`docs/29_V07_CHATGPT_REQUEST.md`** (boxed prompt at the top; exact ids, files, layouts, manifests and text schemas; four batches). Paste the box once per batch.

| # | Feature | Art | Text | Status |
|---|---|---|---|---|
| D1 | **Directors** (dungeon lords as management) | 6 full-body Director characters (the dungeon lords in `dungeons.json`), idle and action poses like the character library; a portrait crop each | Director titles, aura and ability names and flavour, intro, promotion and defeat lines | **READY**: doc 29, batch 1 |
| D2 | **Item Audit** (Disgaea Item World) | 3–4 "inside the item" floor-plan backgrounds (weapon, armour, trinket, absurd) and an audit-floor stamp | Audit flavour lines, floor names | **READY**: doc 29, batch 3 |
| D3 | **Investor Buyout** (prestige) | Boardroom scene (1536×1024), 6 investor characters (demonic VCs), share-certificate art | Investor names and pitches, buyout ceremony text | **READY**: doc 29, batch 4 |
| D4 | **Case Files album** (Monopoly GO stickers) | A case-file card frame (by rarity), album page art, and a "page complete" stamp. Card faces reuse existing portraits | Album page names and themes, card blurbs for story parties and champions | **READY**: doc 29, batch 2 |
| D5 | **Daily Shift Briefing** | A clipboard/briefing-board vignette and objective icons (12) | ≥ 60 daily objective lines in the company voice | **READY**: doc 29, batch 3 |
| D6 | **Strategy Board** (talent tree) | ~40 talent node icons in 4 branches (Operations, HR, Finance, R&D) and a branch-banner background | Talent names and one-line effects (the effects are Claude's mechanics; ChatGPT names and flavours them) | **READY**: doc 29, batch 2 |
| D8 | **Employee careers** (PR #10 follow-up) | 9 career-grade badges (Intern → Legend) as gold and crimson pins; a promotion burst effect (4 frames); later a pilot of career outfit accents for 8 monsters (32 frames) | 24 specialisation names and one-line flavours (3 per monster type), grade titles, Career Renewal ceremony lines | **READY**: doc 29, batch 2 (now 96 path names for 32 types; the outfit-accent pilot is not included) |
| D9 | **Expanded Roster: 24 new monster types** (v0.7 design §13) | 6 looks per type (144 looks, 288 idle/action frames) in the monster-library format (`monsterId` = new type id, facing right) | Per type: name, description, special name and flavour, 3 hire lines, barks (the monsters.json schema), plus 3 career paths each | **READY**: doc 29, batch 1 (looks 01–02) and 3 (looks 03–06) |
| D7 | **Expansion Divisions** (new realms) | Per realm: board backdrop, battle stage, 3 boss stages and a tile-skin atlas. Start with 2 realms: Purgatory Postal Service and Hell's Kitchen | Realm descriptions, party templates, memo events | **READY**: doc 29, batch 4 |

## E. Standing rules for every ChatGPT delivery
- **Branch and files:** one branch per batch (`codex/<topic>-batch-N`); touch only `art-source/<library>/**` and the named `src/v04/content/*.json`.
- **Records:** one ledger entry and a work log per commit (AGENTS.md).
- **Checks and manifests:**
  - a manifest and a `validate.py` per art library;
  - validate the JSON before committing.
- **Content rules:**
  - no text in art except stamps;
  - adventurers face left, monsters right; transparent backgrounds except stages and textures;
  - PG-13, original names only.

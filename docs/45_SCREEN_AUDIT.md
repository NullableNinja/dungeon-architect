# 45 — Screen audit for one coherent look (v1.0 W6, C8)

Change `20261224-claude-v1-screens-001` (Claude; base `v1-int` at b66b610). The goal is in [doc 43](43_V1_PLAN.md) W6. Several screens took the v0.9 "infernal company scrapbook" theme ([doc 37](37_THEME_CASE_STUDY.md), [doc 39](39_V09_THEME_ART_REQUEST.md)) only through its tokens, so they still read as the old dark "corporate hell" panels. This pass redesigns them in the theme's own language. The work changes layout and visual treatment only. Every control, label, accessible name and behaviour is unchanged, and no rule, engine or save field changed.

## Method

1. **Phone smoke.** The phone smoke tour (`tests/e2e`) was captured at 390×844 for the fresh company and every golden save in `tests/fixtures/saves`. It covers all bar rooms, Gear and the Treasury, Company and HQ, and the Settings, Briefing, Personnel, Everything, Handbook, Strategy Board and Case Files drawers, plus each mid-raid stage.
2. **Ceremony and drawer captures.** A capture script reached the ceremonies and drawers that the tour does not open. It ran at 390×844 with a device scale factor of 2 and reduced motion, so every moment shows its end state. It used these saves:
   - **20h:** the promotion ceremony (training set to the rank cap), the Buyout term sheet and its confirmation, a Treasury chest reveal, and a hiring-contract reveal.
   - **state-director:** the Board of Directors and the Director's Chair picker.
   - **state-division:** the Divisions switcher, with the raid set aside.
   - **state-buyout:** the Case Files album and its claim reveal, plus the Item Audit request.
   - **state-item-audit:** the audit floor, then Cash out to reach the Audit Report.
3. **Review and reshoot.** Each shot was reviewed by eye. The after shots were retaken at 390×844, at 360×640 and at 1280×800.

Every pair below shows the old screen on the left and the redesign on the right. The full-resolution shots are in the work log's scratch folder (see [the work log](../worklogs/claude/20261224-claude-v1-screens-001.md)).

## Offenders, worst first

| # | Screen | What was wrong | Redesign |
|---|---|---|---|
| 1 | **Promotion ceremony** (V04App `Ceremony`) | Floating white cards and pale type over a dark desk with diagonal light streaks. The unlock line was mustard on a grey slab, below contrast. Nothing looked like paper. | It is now a letter from the Board on lined paper, taped to the desk. The rank pin is pressed into a blank wax seal, and the inked PROMOTED stamp (ui-kit art) slams beside it. The new title is hand-lettered and the speech is in the hand font. Each unlock is a sticky note, and the two staff cameos sign as cc slips under a dotted rule. A `confetti_burst` FxSprite plays unless reduced motion is on. The letter scrolls at 360×640. |
| 2 | **Reward reveals** (`src/v04/ui/reward/`: chest, contract, merger, claim, collect) | Everything sat on a dark slab. The title was Impact-style capitals with a crimson drop shadow. A one-item chest stretched its card to the full width, and the item name was **white on cream (unreadable)**. The tally was a zig-zag receipt. | The moment is now one lined paper card on the desk, taped in a colour per kind. The kicker is in tomato ink and the title is hand-lettered. Each name is a rubber stamp inked in its rarity colour, and the post line is a ledger line. The tally shows ledger lines with hand-written teal figures. The CASE CLOSED and other verdicts are double-ruled rubber stamps. Chest cards are cream die-cut stickers in their rarity ring with ink names, and one card stays card-sized. Card backs are manila with the horned wax seal. The contract envelope is manila with that seal too. |
| 3 | **Board of Directors** | The Level up and Assign buttons were the old v0.7 uppercase crimson-gradient and gold-outline style. The stats sat in four grey boxes, and the tags were gold outlines. The drawer repeated its own title. | A kraft seating chart now shows six wax seals, one pressed for each Lord who has joined. Each portrait is a taped polaroid, and the name is hand-lettered. Lv and Tenure are printed tabs, and the seat ("Sits in D2" / "Unseated") is a rubber stamp. The stats are one ledger line (HP · ATK · DEF · SPD) with hand-written figures. The bio is in the hand font, and the aura and ability get coloured margin rules. The theme's buttons replace the old ones. A vacant seat is a manila folder. |
| 4 | **Item Audit** (request, floor, report, battle skip) | The same old uppercase gradient buttons. Meta pairs were clipped side by side, and the auditor's quote was plain italic. The crew HP floated loose. | The work order's meta now reads as typed ledger lines. The auditor's line is a sticky note. The floor number is hand-lettered with its stage name as a kicker. Crew HP is a clipboard of ledger lines. The theme's buttons replace the old ones, with the floor or fee on a second line. |
| 5 | **Divisions** switcher | The active branch was a crimson-to-dark gradient. Its "1 dungeon open" line was **dark red on tomato, below AA**. The other tabs were dark slabs, and the branch rule was 11 px grey text. | The branches are now index tabs on the company file. The active tab is pulled up onto the page with a tomato lip. Names are hand-lettered, and the status line is ink or tomato-ink. The branch rule is a sticky note. |
| 6 | **Buyout** term sheet | The meta lines were ellipsised: "The Board of Infernal…", "Acquisition of your dung…" and **"Deepest dungeon cleared: 1.."** (the number was cut). The boardroom photo had a dark rounded slab. | The meta is now typed ledger lines that wrap. This also fixes a load-order bug: v06.css re-applied `nowrap` after the v08.css fix, so the fix now applies to every sheet. The Infernal Board crest sits on the letterhead. The boardroom is a taped polaroid, and the investor's pitch is a sticky note. Resets and You keep get tomato and teal margin rules. Sign, Yes and Not yet share one row. |
| 7 | **Director's Chair** (Dungeons page) | The name wrapped to four capital lines, the Change button was clipped by the Supervisor card, and the picker opened **off the left edge of the phone**. | The name is now hand-lettered with the button on its own line. The picker opens to the right of the chair, within the screen. |
| 8 | **Case Files** album | Every portrait window was a dark maroon well, and the page tabs were cut off with no hint of more. | Mugshot backdrops (pale blue-grey with height lines) replace the wells. The tab strip fades at its edge, snaps and marks completed pages in teal. The binder and card-frame art are unchanged (see the art list). |
| 9 | **Strategy Board** | Locked nodes were faded to 55%, leaving grey text below AA. The summary slip was a plain cream box. | Locked nodes are now unfilled dashed slips in full ink-2, and node titles are in the hand font. The summary is a sticky note pinned to the blueprint. |

Also checked and left as they are, because they are already in the theme language: the Dungeons, Crew, Hire and HQ rooms, Gear, the Treasury, Company, the Personnel file, Everything A to Z, the Handbook, the raid board and HUD, the Incident Report, offers, build sites and battles. The Settings sheet is plain cream rather than a manila folder. That is minor and left for the navigation owner, since Settings is part of the shell.

## Before → after

| | |
|---|---|
| Promotion | ![](screen-audit/promotion.webp) |
| Promotion with an unlock | ![](screen-audit/promotion-unlock.webp) |
| Chest reveal | ![](screen-audit/chest-reveal.webp) |
| Contract reveal | ![](screen-audit/contract-reveal.webp) |
| Claim reveal | ![](screen-audit/claim-reveal.webp) |
| Directors | ![](screen-audit/directors.webp) |
| Directors (vacant seats) | ![](screen-audit/directors-p2.webp) |
| Item Audit floor | ![](screen-audit/audit.webp) |
| Audit request | ![](screen-audit/audit-setup.webp) |
| Audit Report | ![](screen-audit/audit-report.webp) |
| Divisions | ![](screen-audit/divisions.webp) |
| Buyout | ![](screen-audit/buyout.webp) |
| Buyout confirmation | ![](screen-audit/buyout-confirm-p3.webp) |
| Director's Chair picker | ![](screen-audit/chair-picker.webp) |
| Case Files | ![](screen-audit/casefiles.webp) |
| Strategy Board | ![](screen-audit/strategy.webp) |

## Implementation

- **`src/v04/ui/v1-screens.css`.** This new file is loaded last from `src/main.tsx`. It uses only v0.9 tokens and `--art-*` variables (paper_lined, paper_kraft, basalt_desk, crest, the wax seals, the tapes), and each art use keeps a CSS fallback. Reduced motion shows the finished state with no rise, seal press, stamp slam or confetti.
- **Markup changes:**
  - `V04App` `Ceremony`: wrapped in a letter, with the Stamp and FxSprite added and the unlock lines built as a list. The same five texts appear.
  - `Directors.tsx`: the seat seals are decorative and `aria-hidden`. Its buttons use `g6-btn [primary] v1-act` instead of `v7d-btn`.
  - `AuditView.tsx`: the same button classes.
- **Constraints checked:** tap targets are at least 44 px, redesigned text is at least 12 px, and text on paper uses ink, ink-2, tomato-ink, teal-dk, mustard-ink or plum-dk.
- **Out of bounds:** the engine, ManageDrawer, the Remodel screen and the navigation shell were not touched.

## Art that would finish the look (for the ChatGPT queue)

1. **Case Files binder page** (`binder_page`) in the scrapbook palette. It should be a kraft or manila ring binder with a lined insert. The delivered page has a dark leather edge, the last dark frame in the meta screens.
2. **`frame_story` and `frame_champion`** card frames in cream and manila with a wax-seal corner. The delivered frames are maroon.
3. **A Promotion letterhead.** The Infernal Board's "Memo of Advancement", a 1024×256 strip with a crest and a signature line, would head the ceremony letter.
4. **Rubber-stamp art** for the words that are still CSS text stamps: OFFER, PASSED, CASE CLOSED (as a ui-kit stamp to match), COLLECTED, SEATED, VACANT and UNSEATED.
5. **A boardroom seating-chart plate.** A long kraft strip with six chair outlines (to hold the Directors' seals) would replace the CSS kraft and dashed circles.
6. **A Divisions index-tab set.** Three printed folder tabs (Headquarters, Purgatory Postal Service, Hell's Kitchen) with small emblems: a crest, a stamped envelope and a ladle.
7. **A mugshot backdrop** (a height-chart wall, 512×512, tileable) for the Case Files portrait windows. A CSS version stands in now.
8. **A paper-clip and polaroid-corner set** for portraits and photos (Directors, the boardroom, Personnel files).

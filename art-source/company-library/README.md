# Company library

## Investor Buyout (v0.7 D3)

| Asset | Source | Use |
|---|---|---|
| Boardroom | [boardroom.webp](boardroom/boardroom.webp) | Ceremony scene with a clear floor band |
| Investors | [investors.webp](boardroom/investors.webp) | Six left-facing investors, two poses each |
| Share certificate | [certificate.webp](boardroom/certificate.webp) | Parchment with blank typography and seal areas |

![Corporate Hell boardroom](boardroom/boardroom.webp)

![Investor atlas](boardroom/investors.webp)

![Blank share certificate](boardroom/certificate.webp)

| Cells | ID | Investor |
|---|---|---|
| 0–1 | investor_01 | Orrin Nightledger, horned owl financier |
| 2–3 | investor_02 | Cinder Flintwick, salamander executive |
| 4–5 | investor_03 | Garran Stonevest, gargoyle chair |
| 6–7 | investor_04 | Neris Inkcurrent, cephalopod dealmaker |
| 8–9 | investor_05 | Vesper Silktally, moth principal |
| 10–11 | investor_06 | Facet Aureline, crystal investor |
| 12–15 | | Empty |

The investor atlas alternates idle then action. [The manifest](manifest.json) has the source rectangles and framing. The investor and ceremony copy lives in [buyout.json](../../src/v04/content/buyout.json). Run `python3 art-source/company-library/validate.py` from the repository root with Pillow installed.

## Item Audits (v0.7 D2)

[Four stages and a cleared-floor stamp](audit/README.md) · [Audit copy](../../src/v04/content/audit.json)

## Strategy Board (v0.7 D6)

Each branch atlas has ten node emblems in cells 0–9, a branch emblem in cell 10, and transparent spare cells 11–15. Node numbering starts at 1. The [manifest](manifest.json) records the node numbers, milestone flags and source rectangles. [talents.json](../../src/v04/content/talents.json) holds the corresponding branch and node flavor text.

### Operations

![Crimson and steel Operations icons](strategy/talents_operations.webp)

### Human Resources

![Pink Human Resources icons](strategy/talents_hr.webp)

### Finance

![Gold Finance icons](strategy/talents_finance.webp)

### R&D

![Violet R&D icons](strategy/talents_rnd.webp)

### Strategy backdrop

![Dark Strategy Board backdrop with four vertical lanes](strategy/strategy_bg.webp)

Use `python3 art-source/company-library/validate.py` with Pillow to verify the source package.

## Career Titles and Case Files

The Title atlas follows `careerGrade().index` from Intern through Legendary Distinction. The Renewal star occupies cell 9. The card frames use the same 416×416 portrait window, with separate blank bands for the name and case note.

![Nine rounded Title badges and the Renewal star in the source atlas](careers/badges.webp)

| Class card | Story card | Champion card |
| --- | --- | --- |
| ![Manila case-file frame with a folder tab and paper clip](casefiles/frame_card.webp) | ![Crimson case-file frame bound with blank red tape](casefiles/frame_story.webp) | ![Black cardstock champion frame with a double gold foil border](casefiles/frame_champion.webp) |

The tabs follow the album order from Knight through Paladin and Special Cases. The page completion stamp uses a single crimson ink.

| Binder page | Page tabs | Completion stamp |
| --- | --- | --- |
| ![Black cardstock binder and cream page with three ring holes](casefiles/binder_page.webp) | ![Nine manila page tabs with printed class emblems](casefiles/page_tabs.webp) | ![Crimson CASE CLOSED stamp](casefiles/stamp_case_closed.webp) |

## Daily Shift Briefing

The wide clipboard band sits above the objective cards. The horned clip holds a blank cream sheet, and a coffee ring sits to its right.

![Paper Material clipboard header with a gold foil horned clip](briefing/clipboard_header.webp)

The objective icons follow the game’s order from **Down** through **Traps**, then the streak flame and claimed seal.

![Nine Briefing objective icons followed by the streak and claimed emblems](briefing/objectives.webp)

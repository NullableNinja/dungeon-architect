# Director art library

Dungeon Lords join the board as Directors after the first clear of their theme. This source library supplies a right-facing idle pose and ability action for each Director, plus a matching bust portrait. The [manifest](manifest.json) maps art to the six existing theme IDs. [Directors text](../../src/v04/content/directors.json) supplies titles, biographies, aura and ability flavor, and board and battle lines. Lord names come from the existing dungeon catalogue.

## Director sprites

Each row contains one Director. The idle frame is at left, with the action at right. Full-body cells are 512×512 with a common baseline near 450 px.

| Atlas | Row 0 | Row 1 | Row 2 |
|---|---|---|---|
| `directors_01` | Basement | Crypt Annex | Vault Division |
| `directors_02` | Sewer Services | Foundry Works | Arcane Tower |

![Basement, Crypt Annex, and Vault Division Directors in idle and action poses](directors_01.webp)

![Sewer Services, Foundry Works, and Arcane Tower Directors in idle and action poses](directors_02.webp)

## Lord portraits

The first six 256×256 cells follow `THEME_IDS`. Cells 6–15 are reserved and fully transparent.

![Six Lord portraits from Basement through Arcane Tower](portraits.webp)

Run `python3 art-source/director-library/validate.py` from the repository root with Pillow installed.

## New dungeon pilots

[Level B13 character proof](gallery/parking.webp) pairs Warden Clampjaw's idle and action with his portrait and Gristle Ticketwhistle's supervisor bust. [The draft text](v1/parking.json) uses the theme and Director content shapes for Claude's runtime handoff. The source sprites ship with clean alpha for Claude's die-cut outline.

[The Hold Line character proof](gallery/callcentre.webp) pairs Duchess Queuella Holdwell’s idle and transfer action with her portrait and Barry Headsett’s supervisor bust. [Draft text](v1/callcentre.json) supplies the current content fields for both.

[The Server Pits character proof](gallery/servers.webp) shows Rootkit at ease and in action, his bust and the Helpdesk Lead bust. The [draft text](v1/servers.json) records the CTO and supervisor fields.

[Inhuman Resources character proof](gallery/hr.webp) pairs Madame Grievance Thornquill’s idle and disciplinary action with her portrait and Doris Formwell’s supervisor bust. [Draft text](v1/hr.json) provides the theme and Director content fields for Claude.

[The Brand Pit character proof](gallery/marketing.webp) shows Vicereine Spinwell Glossmaw’s idle, Rebrand action and bust alongside Kip Hashtagg’s bust. [Draft copy](v1/marketing.json) supplies both characters’ fields.


[The Hall of Litigation character proof](gallery/legal.webp) pairs Archbarrister Clauseworth Hexwrit’s right-facing idle and Fine Print action with his portrait and Paralegal Mumsby Quillfeather’s supervisor bust. [Draft content](v1/legal.json) keeps the Doc 57 names and theme and Director entries.

## ND-7 · The Executive Floor

[Character proof](gallery/executive.webp) shows Lord Tarquin Gilt-Hornsby in idle and action, his matching bust, and Ms Pennywhistle Sharpe. The source art has no baked outline. [Draft content](v1/executive.json) follows the new-dungeon handoff schema.

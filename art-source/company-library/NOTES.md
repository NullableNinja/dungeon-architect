# Company library QA notes

## Investor Buyout (v0.7 D3)

- Source WebP payload 888,352 bytes. The 1536×1024 RGB boardroom is 328,932 bytes. The 1024×1024 RGBA investor sheet is 170,540 bytes. The 1536×1024 RGBA certificate is 388,880 bytes. Each file meets the v0.7 source budget.
- Reviewed all 12 investor poses at 96 px per cell. Each identity faces left in both poses and has a distinguishable gesture, silhouette and costume. The last four cells are fully transparent and visible feet align to 225 px.
- The boardroom leaves about 41% of its height clear at the bottom and includes an unlettered share-price board. The parchment has an empty title area, blank fields and an unmarked wax seal.
- The validated copy covers the six investor IDs, the signed share-count placeholder and the buyout terms. Art and copy are ready for Claude's ceremony loader, on-screen placement and mobile review.

## Item Audits (v0.7 D2)

See [Item Audit production notes](audit/NOTES.md) for stage selection and positioning.

## Strategy Board (v0.7 D6)

- Source payload 557,018 bytes. The four 1024×1024 RGBA atlases use 115,508 bytes for Operations, 100,846 for HR, 126,266 for Finance and 127,834 for R&D. The 1024×1536 RGB backdrop uses 86,564 bytes. Each WebP meets its source budget.
- Reviewed each atlas at 96 px per cell. Branch colors distinguish the four lanes, milestone designs use additional gold paper and a larger silhouette, and the unused bottom cells are transparent. The dark backdrop has four subdued gold lanes.
- Compared all titles and milestone positions directly to the current `talents.ts`. The 40 flavor lines stay with the node themes and leave mechanics to the runtime effect text.
- Claude owns loading, runtime sizing, lane alignment and mobile review.

## Career Titles and Case Files

- Batch 5 adds the Title badge atlas, the page-tab atlas, three Case Files frames, the binder page, and the completion stamp.
- The seven new WebPs total 383,686 bytes. The Title badge atlas uses 93,272 bytes. The Case Files assets use 290,414 bytes.
- The validator checks each atlas cell, clear margins, transparency, distinct sprites and file sizes. It checks that every portrait aperture is exactly transparent and that the name and note bands stay opaque.
- Reviewed the badges and tabs at 24 px on ink (`#170a0d`) and cream (`#f1e3d3`). The Title badges progress from a simple mark to layered foil and leave the highest badge clear for the runtime numeral. OCR read the stamp as `CASE CLOSED`.
- Keep the stable `grade_0`–`grade_8`, `renewal_star`, and `page_<pageId>` IDs when wiring the art. Use the supplied window coordinates to place the existing hero portraits in the cards.

## Daily Briefing

- The 1024×256 lossless clipboard WebP is 154,914 bytes. The 1024×1024 objective atlas is 168,026 bytes at quality 90 with lossless transparency. Five unused cells are fully transparent. The icons follow the engine objective order, followed by the streak and claimed seals.
- The clipboard leaves its paper clear for live text and has at least 43 px of visible margin. The header and icons were checked at phone sizes on cream `#F8F1E3` and basalt `#3A2F2C`.
- Preserve the clipboard’s 4:1 aspect ratio in the runtime export. The current generic `vignette` export is 512×384. Use a size such as 512×128 for `clipboard_header` when wiring the Briefing.

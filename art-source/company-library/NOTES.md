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

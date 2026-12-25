# Modular board art

| Biome | Source kit | Gallery | Diorama mock |
|---|---|---|---|
| Level B13 | [parking/](parking/) | [Cream and basalt](gallery/parking.webp) | [Board composition](gallery/parking-mock.webp) |
| The Hold Line | [callcentre/](callcentre/) | [Cream and basalt](gallery/callcentre.webp) | [Board composition](gallery/callcentre-mock.webp) |
| The Server Pits | [servers/](servers/) | [Cream and basalt](gallery/servers.webp) | [Board composition](gallery/servers-mock.webp) |
| Inhuman Resources | [hr/](hr/) | [Cream and basalt](gallery/hr.webp) | [Board composition](gallery/hr-mock.webp) |
| The Brand Pit | [marketing/](marketing/) | [Cream and basalt](gallery/marketing.webp) | [Board composition](gallery/marketing-mock.webp) |
| Hall of Litigation | [legal/](legal/) | [Cream and basalt](gallery/legal.webp) | [Board composition](gallery/legal-mock.webp) |
| The Executive Floor | [executive/](executive/) | [Cream and basalt](gallery/executive.webp) | [Board composition](gallery/executive-mock.webp) |

The six source files follow Doc 53 §8 and Doc 57 §4. The floor repeats on both axes. The dressing atlas contains twelve objects in its first three rows. See [the art notes](NOTES.md) for the cell order.

Run `python3 -I art-source/board-library/validate.py` with Pillow to verify the manifest, codecs, cell geometry, unused cells and repeat seams.

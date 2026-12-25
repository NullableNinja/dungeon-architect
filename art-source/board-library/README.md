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

# Papercraft board library

Source art for the tilted loop and following-camera road boards in [Doc 53](../../docs/53_BOARD_REDESIGN.md#8-art-request-board-library-for-chatgpt--codex). Floors, slabs and decals are straight overhead. Stand-ups include their 3 px paper edge. The game lays the route and places its own contact shadows.

The gallery shows the same files on cream `#F8F1E3` and basalt `#3A2F2C`. Each mock board puts the art together in a hand-placed tilted loop using the tiled floor. See the [manifest](manifest.json) and [QA notes](NOTES.md).

## Shared kit

From top to bottom, [stand base](kit/stand_base.webp), [eight stand-ups](kit/board_kit.webp), [step coin](kit/step_coin.webp), [fog paper](kit/fog_sheet.webp) and [fog peel](kit/fog_peel.webp).

![Shared board kit on cream and basalt](gallery/kit.webp)

## The Foundry

Source gallery from top to bottom covers [floor](foundry/floor.webp), [landmark](foundry/landmark.webp), [bossrooms](foundry/bossrooms.webp), [slabs](foundry/slabs.webp), [dressing](foundry/dressing.webp), [decals](foundry/decals.webp).

![The Foundry source art on cream and basalt](gallery/foundry.webp)

![The Foundry tilted mock board](gallery/foundry-mock.webp)

## The Basement

Source gallery from top to bottom covers [floor](basement/floor.webp), [landmark](basement/landmark.webp), [bossrooms](basement/bossrooms.webp), [slabs](basement/slabs.webp), [dressing](basement/dressing.webp), [decals](basement/decals.webp).

![The Basement source art on cream and basalt](gallery/basement.webp)

![The Basement tilted mock board](gallery/basement-mock.webp)

## Crypt Annex

Source gallery from top to bottom covers [floor](crypt/floor.webp), [landmark](crypt/landmark.webp), [bossrooms](crypt/bossrooms.webp), [slabs](crypt/slabs.webp), [dressing](crypt/dressing.webp), [decals](crypt/decals.webp).

![Crypt Annex source art on cream and basalt](gallery/crypt.webp)

![Crypt Annex tilted mock board](gallery/crypt-mock.webp)

## Vault Division

Source gallery from top to bottom covers [floor](vault/floor.webp), [landmark](vault/landmark.webp), [bossrooms](vault/bossrooms.webp), [slabs](vault/slabs.webp), [dressing](vault/dressing.webp), [decals](vault/decals.webp).

![Vault Division source art on cream and basalt](gallery/vault.webp)

![Vault Division tilted mock board](gallery/vault-mock.webp)

## Sewer Services

Source gallery from top to bottom covers [floor](sewer/floor.webp), [landmark](sewer/landmark.webp), [bossrooms](sewer/bossrooms.webp), [slabs](sewer/slabs.webp), [dressing](sewer/dressing.webp), [decals](sewer/decals.webp).

![Sewer Services source art on cream and basalt](gallery/sewer.webp)

![Sewer Services tilted mock board](gallery/sewer-mock.webp)

## Arcane Tower

Source gallery from top to bottom covers [floor](tower/floor.webp), [landmark](tower/landmark.webp), [bossrooms](tower/bossrooms.webp), [slabs](tower/slabs.webp), [dressing](tower/dressing.webp), [decals](tower/decals.webp).

![Arcane Tower source art on cream and basalt](gallery/tower.webp)

![Arcane Tower tilted mock board](gallery/tower-mock.webp)

## Purgatory Postal Service

Source gallery from top to bottom covers [floor](postal/floor.webp), [landmark](postal/landmark.webp), [bossrooms](postal/bossrooms.webp), [slabs](postal/slabs.webp), [dressing](postal/dressing.webp), [decals](postal/decals.webp), [stops](postal/stops.webp).

![Purgatory Postal Service source art on cream and basalt](gallery/postal.webp)

![Purgatory Postal Service tilted mock board](gallery/postal-mock.webp)

## Hell’s Kitchen

Source gallery from top to bottom covers [floor](kitchen/floor.webp), [landmark](kitchen/landmark.webp), [bossrooms](kitchen/bossrooms.webp), [slabs](kitchen/slabs.webp), [dressing](kitchen/dressing.webp), [decals](kitchen/decals.webp), [stops](kitchen/stops.webp).

![Hell’s Kitchen source art on cream and basalt](gallery/kitchen.webp)

![Hell’s Kitchen tilted mock board](gallery/kitchen-mock.webp)

Run `python3 -I art-source/board-library/validate.py` from the repository root.

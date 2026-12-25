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

Run `python3 -I art-source/board-library/validate.py` from the repository root.

#!/usr/bin/env python3
"""Validate cumulative FX source atlases and their manifest. Requires Pillow."""

import hashlib
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent
FRAME_SIZE = 256
COLUMNS = 4
ROWS = 6
SHEET_SIZE = (COLUMNS * FRAME_SIZE, ROWS * FRAME_SIZE)
EXPECTED_ROWS = {
    "fx_skills_01": (
        "throwing_stars_evo_proj", "throwing_stars_evo_impact",
        "fireball_evo_proj", "fireball_evo_impact",
        "chain_lightning_evo_proj", "chain_lightning_evo_impact",
    ),
    "fx_skills_02": (
        "ice_shard_evo_proj", "ice_shard_evo_impact",
        "poison_cloud_evo_proj", "poison_cloud_evo_impact",
        "meteor_evo_proj", "meteor_evo_impact",
    ),
    "fx_skills_03": (
        "paper_cut_evo_proj", "paper_cut_evo_impact",
        "arcane_memo_evo_proj", "arcane_memo_evo_impact",
        "combo_shatter", "combo_chain_jump",
    ),
    "fx_combat_01": (
        "hit_spark", "crit_burst", "heal_sparkle", "shield_bubble", "ko_puff", "dodge_whoosh",
    ),
    "fx_status_01": (
        "status_burn", "status_freeze", "status_shock", "status_poison", "status_bleed", "status_weaken",
    ),
    "fx_loot_01": (
        "coin_shower", "gear_pour", "soul_gain", "thief_dash", "loot_sack_states", "vault_door_states",
    ),
    "fx_paper_01": (
        "confetti_burst", "seal_break", "red_tape_snip", "merger_slam", "coin_chips", "synergy_thread",
    ),
    "fx_career_01": ("grade_up", "rarity_promotion", "career_renewal"),
}
LATER_BATCHES = {"fx_loot_01": 2, "fx_paper_01": 3, "fx_career_01": 4}
PAPER_SHEETS = {"fx_paper_01", "fx_career_01"}
STATIC_STATES = {
    "loot_sack_states": ("empty", "half", "full", "bursting"),
    "vault_door_states": ("closed", "ajar", "open", "open_glowing"),
}
SKILLS = {
    "throwing_stars", "fireball", "chain_lightning", "ice_shard",
    "poison_cloud", "meteor", "paper_cut", "arcane_memo",
}
STATUS_IDS = {"burn", "freeze", "shock", "poison", "bleed"}
BORDERS = (
    (0, 0, FRAME_SIZE, 1),
    (0, FRAME_SIZE - 1, FRAME_SIZE, FRAME_SIZE),
    (0, 0, 1, FRAME_SIZE),
    (FRAME_SIZE - 1, 0, FRAME_SIZE, FRAME_SIZE),
)
ALPHA_THRESHOLD = [0] * 41 + [255] * 215


def frame_rect(cell):
    x = cell % COLUMNS * FRAME_SIZE
    y = cell // COLUMNS * FRAME_SIZE
    return x, y, x + FRAME_SIZE, y + FRAME_SIZE


def validate_effect(entry, expected_id):
    entry_id = entry["id"]
    assert entry_id == expected_id, (expected_id, entry_id)
    assert len(entry["name"]) <= 28 and entry["tier"] == "approved-upcoming", entry_id
    assert entry["element"] in {"physical", "magic", "fire", "ice", "shock", "poison"}, entry_id
    assert entry["skillId"] in SKILLS | {None}, entry_id
    assert entry["statusId"] in STATUS_IDS | {None}, entry_id
    assert entry["combo"] in {"shatter", "chain_jump", None}, entry_id
    assert entry["evolved"] == ("_evo_" in entry_id), entry_id

    if entry_id in STATIC_STATES:
        kind, fps, anchor = "states", None, "ground"
    elif entry_id.endswith("_evo_proj"):
        kind, fps, anchor = "projectile", None, "center"
    elif entry_id in {"coin_shower", "synergy_thread"}:
        kind, fps, anchor = "loop", 8, "center"
    elif entry_id.startswith("status_") or entry_id == "shield_bubble":
        kind, fps, anchor = "loop", 8, "torso"
    else:
        kind, fps, anchor = "impact", 12, "ground" if entry_id == "thief_dash" else "center"

    assert (entry["kind"], entry["fps"], entry["anchor"]) == (kind, fps, anchor), entry_id
    assert entry["loop"] is (kind == "loop"), entry_id
    assert len(entry["frames"]) == (2 if kind == "projectile" else COLUMNS), entry_id
    if entry["sheetId"] == "fx_loot_01":
        assert entry["skillId"] is entry["statusId"] is entry["combo"] is None, entry_id
        assert entry["element"] == ("magic" if entry_id == "soul_gain" else "physical"), entry_id
    if entry["sheetId"] == "fx_paper_01":
        assert entry["skillId"] is entry["statusId"] is entry["combo"] is None, entry_id
        assert entry["element"] == ("magic" if entry_id in {"seal_break", "merger_slam"} else "physical"), entry_id
    if entry["sheetId"] == "fx_career_01":
        assert entry["skillId"] is entry["statusId"] is entry["combo"] is None, entry_id
        assert entry["element"] == "magic", entry_id


def validate_frame(image, entry, column, frame, used_cells, frame_hashes):
    entry_id = entry["id"]
    cell = entry["row"] * COLUMNS + column
    rect = frame_rect(cell)
    assert (frame["frame"], frame["cell"], frame["x"], frame["y"],
            frame["width"], frame["height"]) == (column, cell, *rect[:2], FRAME_SIZE, FRAME_SIZE), (
        entry_id, column, "frame geometry"
    )
    assert cell not in used_cells, (entry_id, cell, "duplicate cell")
    used_cells.add(cell)
    if entry["kind"] == "projectile":
        assert frame["part"] == ("body", "trail")[column], (entry_id, column)
    else:
        assert "part" not in frame, (entry_id, column)
    if entry_id in STATIC_STATES:
        assert frame["state"] == STATIC_STATES[entry_id][column], (entry_id, column)
    else:
        assert "state" not in frame, (entry_id, column)

    cropped = image.crop(rect)
    alpha = cropped.getchannel("A")
    bounds = alpha.point(ALPHA_THRESHOLD).getbbox()
    assert bounds and 5 < bounds[0] < bounds[2] <= 251 and 5 < bounds[1] < bounds[3] <= 251, (
        entry_id, column, bounds
    )
    assert all(alpha.crop(border).getextrema()[1] == 0 for border in BORDERS), (entry_id, column)
    if entry["sheetId"] in PAPER_SHEETS:
        assert min(bounds[:2]) > 12 and max(bounds[2:]) < 244, (entry_id, column, bounds)
        red, green, blue, coverage = (band.tobytes() for band in cropped.split())
        edge = [index for index, value in enumerate(coverage) if 40 <= value <= 200]
        assert not edge or sum(min(red[i], green[i], blue[i]) > 235 for i in edge) / len(edge) < .2, (
            entry_id, column, "near-white edge",
        )
    frame_hash = hashlib.sha256(cropped.tobytes()).digest()
    assert frame_hash not in frame_hashes, (entry_id, column, "duplicate frame")
    frame_hashes.add(frame_hash)


def main():
    manifest = json.loads((ROOT / "manifest.json").read_text())
    assert manifest["schemaVersion"] == 1 and manifest["library"] == "fx-library"
    assert manifest["frameWidth"] == manifest["frameHeight"] == FRAME_SIZE

    sheets = {sheet["id"]: sheet for sheet in manifest["sheets"]}
    entries = {entry["id"]: entry for entry in manifest["entries"]}
    assert len(manifest["sheets"]) == len(sheets) == 8
    assert set(sheets) == set(EXPECTED_ROWS)
    assert len(manifest["entries"]) == len(entries) == 45
    assert set(entries) == {entry_id for row_ids in EXPECTED_ROWS.values() for entry_id in row_ids}
    assert {sheet["file"] for sheet in sheets.values()} == {path.name for path in ROOT.glob("*.webp")}

    frame_hashes = set()
    unused_count = 0
    for sheet_id, expected_entries in EXPECTED_ROWS.items():
        sheet = sheets[sheet_id]
        assert sheet["file"] == f"{sheet_id}.webp", sheet_id
        assert sheet["batch"] == LATER_BATCHES.get(sheet_id, 1), sheet_id
        if sheet_id in PAPER_SHEETS:
            assert (ROOT / sheet["file"]).stat().st_size <= 300_000, sheet_id
        assert (sheet["width"], sheet["height"]) == SHEET_SIZE, sheet_id
        assert (sheet["columns"], sheet["rows"]) == (COLUMNS, ROWS), sheet_id
        assert sheet["frameWidth"] == sheet["frameHeight"] == FRAME_SIZE, sheet_id
        assert sheet["entryCount"] == len(expected_entries), sheet_id

        used_cells = set()
        with Image.open(ROOT / sheet["file"]) as image:
            assert image.format == "WEBP" and image.mode == "RGBA" and image.size == SHEET_SIZE, sheet_id
            for row, entry_id in enumerate(expected_entries):
                entry = entries[entry_id]
                assert (entry["sheetId"], entry["row"]) == (sheet_id, row), entry_id
                validate_effect(entry, entry_id)
                for column, frame in enumerate(entry["frames"]):
                    validate_frame(image, entry, column, frame, used_cells, frame_hashes)

            alpha = image.getchannel("A")
            unused_cells = set(range(COLUMNS * ROWS)) - used_cells
            for cell in unused_cells:
                assert alpha.crop(frame_rect(cell)).getextrema()[1] == 0, (sheet_id, cell)
            unused_count += len(unused_cells)

    assert len(frame_hashes) == 164 and unused_count == 28
    print("PASS: 8 RGBA 1024×1536 sheets, 45 exact effect IDs, 164 distinct padded cells, "
          "28 fully transparent unused cells.")


if __name__ == "__main__":
    main()

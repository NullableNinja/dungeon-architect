#!/usr/bin/env python3
"""Validate company-library source artwork and copy. Requires Pillow."""

import hashlib
import json
import re
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent
CONTENT = ROOT.parents[1] / "src" / "v04" / "content"
INVESTOR_IDS = [f"investor_{number:02d}" for number in range(1, 7)]
BOARDROOM_SHEETS = {
    "boardroom": ((1536, 1024), "RGB", (1, 1), 1, 900_000),
    "investors": ((1024, 1024), "RGBA", (4, 4), 6, 450_000),
    "certificate": ((1536, 1024), "RGBA", (1, 1), 1, 900_000),
}
VISIBLE_ALPHA = [0] * 41 + [255] * 215
AUDIT_STAGES = ("weapon", "armor", "trinket", "absurd")
AUDIT_SHEETS = {"stamp_audited", *(f"stage_{stage}" for stage in AUDIT_STAGES)}
AUDIT_ENTRIES = {"stamp_audited", *(f"audit_{stage}" for stage in AUDIT_STAGES)}
AUDIT_LINES = {
    "start": (4, 110, ("{item}",)),
    "floorCleared": (6, 90, ("{floor}", "{item}")),
    "seniorCleared": (4, 90, ("{floor}",)),
    "cashOut": (4, 90, ("{mastery}",)),
    "fallen": (4, 90, ("{floor}",)),
}

STRATEGY_BRANCHES = {
    "operations": (
        "Operations",
        ("Safety Waiver", "Sharper Spikes", "Load-Bearing Walls", "Bulk Concrete", "Fourth Quote",
         "Hazard Pay", "Spec Sheet", "Value Engineering", "Site Survey", "Double Dose"),
        {5, 10},
    ),
    "hr": (
        "Human Resources",
        ("Referral Bonus", "Onboarding Deck", "Mentorship", "Team Building", "Open Plan",
         "Career Ladder", "Lunch and Learn", "Talent Pipeline", "Succession Plan", "Executive Suite"),
        {5, 10},
    ),
    "finance": (
        "Finance",
        ("Petty Cash", "Cost Centre", "Accruals", "Overhead Audit", "Quarterly Close", "Compound Ledger",
         "Shrinkage Report", "Hedge Fund", "Offshore Account", "Iron Vault"),
        {10},
    ),
    "rnd": (
        "R&D",
        ("Whiteboard", "Prototype", "Card Index", "Lab Budget", "Peer Review", "Field Kit",
         "Patent Office", "Skunkworks", "Moonshot", "Early Adopter"),
        {3, 6, 10},
    ),
}
STRATEGY_SHEET_IDS = {"strategy_bg", *(f"talents_{branch}" for branch in STRATEGY_BRANCHES)}
STRATEGY_ENTRY_IDS = {
    "strategy_bg",
    *(f"branch_{branch}" for branch in STRATEGY_BRANCHES),
    *(f"talent_{branch}_{node:02d}" for branch in STRATEGY_BRANCHES for node in range(1, 11)),
}
BADGE_IDS = tuple(f"grade_{index}" for index in range(9)) + ("renewal_star",)
CASE_PAGE_IDS = ("knight", "mage", "cleric", "rogue", "ranger", "barbarian", "bard", "paladin", "special")
CASE_CARD_KINDS = ("card", "story", "champion")
CASE_WINDOW = (48, 64, 416, 416)
OBJECTIVE_KINDS = ("down", "down_class", "win", "upgrade", "hire", "merge", "chest", "collect", "traps")
OBJECTIVE_IDS = (*(f"objective_{kind}" for kind in OBJECTIVE_KINDS), "briefing_streak", "briefing_claimed")
BATCH_FIVE_SHEETS = {
    "badges": ("careers", (1024, 1024), "RGBA", (4, 4), 10, 300_000),
    "page_tabs": ("casefiles", (1024, 1024), "RGBA", (4, 4), 9, 300_000),
    "binder_page": ("casefiles", (1024, 1536), "RGB", (1, 1), 1, 350_000),
    "stamp_case_closed": ("casefiles", (1024, 512), "RGBA", (1, 1), 1, 350_000),
    **{f"frame_{kind}": ("casefiles", (512, 768), "RGBA", (1, 1), 1, 350_000) for kind in CASE_CARD_KINDS},
}
BATCH_FIVE_ENTRY_IDS = {
    *BADGE_IDS, *(f"page_{page_id}" for page_id in CASE_PAGE_IDS),
    *(f"frame_{kind}" for kind in CASE_CARD_KINDS), "binder_page", "stamp_case_closed",
}
BATCH_SIX_SHEETS = {
    "clipboard_header": ("briefing", (1024, 256), "RGBA", (1, 1), 1, 350_000),
    "objectives": ("briefing", (1024, 1024), "RGBA", (4, 4), 11, 300_000),
}
BATCH_SIX_ENTRY_IDS = {"clipboard_header", *OBJECTIVE_IDS}
PAPER_ATLASES = {
    "badges": BADGE_IDS,
    "page_tabs": tuple(f"page_{page_id}" for page_id in CASE_PAGE_IDS),
    "objectives": OBJECTIVE_IDS,
}


def check_transparent_border(alpha):
    width, height = alpha.size
    borders = (
        (0, 0, width, 1),
        (0, height - 1, width, height),
        (0, 0, 1, height),
        (width - 1, 0, width, height),
    )
    assert all(alpha.crop(rect).getextrema()[1] == 0 for rect in borders), alpha.size


def validate_boardroom_art(sheets, entries):
    for sheet_id, (size, mode, grid, entry_count, budget) in BOARDROOM_SHEETS.items():
        sheet = sheets[sheet_id]
        assert sheet["file"] == f"boardroom/{sheet_id}.webp" and sheet["batch"] == 4, sheet_id
        assert (sheet["width"], sheet["height"]) == size and sheet["mode"] == mode, sheet_id
        assert (sheet["columns"], sheet["rows"]) == grid and sheet["entryCount"] == entry_count, sheet_id
        assert (sheet["frameWidth"], sheet["frameHeight"]) == (size[0] // grid[0], size[1] // grid[1]), sheet_id
        file_path = ROOT / sheet["file"]
        assert file_path.stat().st_size <= budget, (sheet_id, file_path.stat().st_size)
        with Image.open(file_path) as image:
            assert (image.format, image.size, image.mode) == ("WEBP", size, mode), sheet_id
            if sheet_id == "certificate":
                alpha = image.getchannel("A")
                check_transparent_border(alpha)
                assert alpha.histogram()[255] > 500_000 and alpha.histogram()[0] > 10_000

    for entry_id, kind in (("boardroom", "scene"), ("certificate", "certificate")):
        entry = entries[entry_id]
        assert entry["kind"] == kind and entry["sheetId"] == entry_id, entry_id
        assert entry["frames"] == [{"frame": 0, "cell": 0, "x": 0, "y": 0, "width": 1536, "height": 1024}]

    frame_hashes = set()
    with Image.open(ROOT / sheets["investors"]["file"]) as atlas:
        for index, entry_id in enumerate(INVESTOR_IDS):
            entry = entries[entry_id]
            assert (entry["kind"], entry["sheetId"], entry["facing"]) == ("investor", "investors", "left"), entry_id
            assert entry["baselineY"] == 225 and len(entry["frames"]) == 2, entry_id
            for pose_index, (pose, frame) in enumerate(zip(("idle", "action"), entry["frames"])):
                cell = 2 * index + pose_index
                x, y = cell % 4 * 256, cell // 4 * 256
                assert frame == {
                    "frame": pose_index, "pose": pose, "cell": cell, "x": x, "y": y, "width": 256, "height": 256,
                }, (entry_id, pose)
                sprite = atlas.crop((x, y, x + 256, y + 256))
                alpha = sprite.getchannel("A")
                visible = alpha.point(VISIBLE_ALPHA)
                bounds = visible.getbbox()
                assert bounds and 5 < bounds[0] < bounds[2] <= 251 and 5 < bounds[1] < bounds[3], (
                    entry_id, pose, bounds
                )
                assert 216 <= bounds[3] <= 230 and visible.histogram()[255] > 1500, (entry_id, pose, bounds)
                check_transparent_border(alpha)
                checksum = hashlib.sha256(sprite.tobytes()).digest()
                assert checksum not in frame_hashes, (entry_id, pose, "duplicate frame")
                frame_hashes.add(checksum)
        assert len(frame_hashes) == 12
        assert atlas.getchannel("A").crop((0, 768, 1024, 1024)).getextrema()[1] == 0


def check_text(value, limit, placeholders=()):
    assert isinstance(value, str) and value == value.strip() and 0 < len(value) <= limit, value
    assert set(re.findall(r"\{[^{}]*\}", value)) <= set(placeholders), value
    assert not re.search(r"[{}]", re.sub(r"\{[^{}]*\}", "", value)), value


def validate_buyout_text(entries):
    buyout = json.loads((CONTENT / "buyout.json").read_text())
    assert buyout["schemaVersion"] == 1
    assert [investor["id"] for investor in buyout["investors"]] == INVESTOR_IDS
    assert len({investor["name"] for investor in buyout["investors"]}) == len(INVESTOR_IDS)
    for investor in buyout["investors"]:
        assert entries[investor["id"]]["name"] == investor["name"], investor["id"]
        for field, limit in (("name", 28), ("firm", 32), ("title", 32), ("pitch", 160), ("signLine", 90)):
            check_text(investor[field], limit)

    ceremony = buyout["ceremony"]
    check_text(ceremony["certificateTitle"], 32)
    for field, limit in (("opening", 160), ("terms", 160), ("signed", 110)):
        lines = ceremony[field]
        assert isinstance(lines, list) and len(lines) == len(set(lines)) >= 3, field
        for line in lines:
            check_text(line, limit, ("{shares}",) if field == "signed" else ())


def validate_audit_art(sheets, entries):
    checksums = set()
    for sheet_id in AUDIT_SHEETS:
        is_stamp = sheet_id == "stamp_audited"
        sheet = sheets[sheet_id]
        size, mode = ((1024, 512), "RGBA") if is_stamp else ((1536, 1024), "RGB")
        assert sheet["file"] == f"audit/{sheet_id}.webp" and sheet["batch"] == 3
        assert (sheet["width"], sheet["height"]) == (sheet["frameWidth"], sheet["frameHeight"]) == size
        assert (sheet["mode"], sheet["columns"], sheet["rows"], sheet["entryCount"]) == (mode, 1, 1, 1)
        path = ROOT / sheet["file"]
        assert path.stat().st_size <= 900_000, sheet_id
        with Image.open(path) as image:
            assert (image.format, image.size, image.mode) == ("WEBP", size, mode), sheet_id
            checksum = hashlib.sha256(image.tobytes()).digest()
            assert checksum not in checksums, sheet_id
            checksums.add(checksum)
            if is_stamp:
                alpha = image.getchannel("A")
                check_transparent_border(alpha)
                box = alpha.point(VISIBLE_ALPHA).getbbox()
                assert box and min(box[:2]) > 5 and box[2] < size[0] - 5 and box[3] < size[1] - 5

        stage = sheet_id.removeprefix("stage_")
        entry = entries[sheet_id if is_stamp else f"audit_{stage}"]
        assert entry["sheetId"] == sheet_id and entry["kind"] == ("stamp" if is_stamp else "stage")
        assert entry["frames"] == [{"frame": 0, "cell": 0, "x": 0, "y": 0, "width": size[0], "height": size[1]}]
        if not is_stamp:
            assert entry["rarity" if stage == "absurd" else "slot"] == stage


def validate_audit_text():
    audit = json.loads((CONTENT / "audit.json").read_text(encoding="utf-8"))
    assert audit["schemaVersion"] == 1
    assert tuple(stage["id"] for stage in audit["stages"]) == AUDIT_STAGES
    for stage in audit["stages"]:
        check_text(stage["name"], 28)
        floors = stage["floorNames"]
        assert len(floors) == len(set(floors)) == 10
        for floor in floors:
            check_text(floor, 28)
    titles = audit["seniorTitles"]
    assert len(titles) == len(set(titles)) >= 5
    for title in titles:
        check_text(title, 28)
    assert audit["lines"].keys() == AUDIT_LINES.keys()
    for key, (count, limit, allowed) in AUDIT_LINES.items():
        lines = audit["lines"][key]
        assert len(lines) == len(set(lines)) >= count, key
        for line in lines:
            check_text(line, limit, allowed)


def validate_strategy_icon(image, entry, cell, hashes):
    x, y = cell % 4 * 256, cell // 4 * 256
    assert entry["frames"] == [
        {"frame": 0, "cell": cell, "x": x, "y": y, "width": 256, "height": 256}
    ], entry["id"]
    frame = image.crop((x, y, x + 256, y + 256))
    alpha = frame.getchannel("A")
    bounds = alpha.point(VISIBLE_ALPHA).getbbox()
    assert bounds and 5 < bounds[0] < bounds[2] <= 251 and 5 < bounds[1] < bounds[3] <= 251, (
        entry["id"], bounds
    )
    visible_extent = max(bounds[2] - bounds[0], bounds[3] - bounds[1])
    if entry.get("milestone"):
        assert 175 <= visible_extent <= 195, (entry["id"], visible_extent)
    else:
        assert 140 <= visible_extent <= 170, (entry["id"], visible_extent)
    check_transparent_border(alpha)
    digest = hashlib.sha256(frame.tobytes()).digest()
    assert digest not in hashes, entry["id"]
    hashes.add(digest)


def validate_strategy_art(sheets, entries):
    background = sheets["strategy_bg"]
    assert background["file"] == "strategy/strategy_bg.webp" and background["batch"] == 2
    assert (background["width"], background["height"], background["mode"]) == (1024, 1536, "RGB")
    assert (background["columns"], background["rows"], background["entryCount"]) == (1, 1, 1)
    assert (background["frameWidth"], background["frameHeight"]) == (1024, 1536)
    file_path = ROOT / background["file"]
    assert file_path.stat().st_size <= 900_000
    with Image.open(file_path) as image:
        assert (image.format, image.size, image.mode) == ("WEBP", (1024, 1536), "RGB")
    entry = entries["strategy_bg"]
    assert (entry["sheetId"], entry["kind"]) == ("strategy_bg", "background")
    assert entry["frames"] == [{"frame": 0, "cell": 0, "x": 0, "y": 0, "width": 1024, "height": 1536}]

    hashes = set()
    for branch_id, (name, titles, milestones) in STRATEGY_BRANCHES.items():
        sheet_id = f"talents_{branch_id}"
        sheet = sheets[sheet_id]
        assert sheet["file"] == f"strategy/{sheet_id}.webp" and sheet["batch"] == 2, sheet_id
        assert (sheet["width"], sheet["height"], sheet["mode"]) == (1024, 1024, "RGBA"), sheet_id
        assert (sheet["columns"], sheet["rows"], sheet["entryCount"]) == (4, 4, 11), sheet_id
        assert (sheet["frameWidth"], sheet["frameHeight"]) == (256, 256), sheet_id
        file_path = ROOT / sheet["file"]
        assert file_path.stat().st_size <= 300_000, sheet_id
        with Image.open(file_path) as atlas:
            assert (atlas.format, atlas.size, atlas.mode) == ("WEBP", (1024, 1024), "RGBA"), sheet_id
            for node, title in enumerate(titles, 1):
                entry = entries[f"talent_{branch_id}_{node:02d}"]
                assert (entry["sheetId"], entry["branchId"], entry["kind"]) == (sheet_id, branch_id, "talent"), entry["id"]
                assert entry["node"] == node and entry["name"] == title, entry["id"]
                assert entry["milestone"] is (node in milestones), entry["id"]
                validate_strategy_icon(atlas, entry, node - 1, hashes)

            entry = entries[f"branch_{branch_id}"]
            assert (entry["sheetId"], entry["branchId"], entry["kind"]) == (sheet_id, branch_id, "branch"), entry["id"]
            assert entry["name"] == name, entry["id"]
            validate_strategy_icon(atlas, entry, 10, hashes)
            for cell in range(11, 16):
                x, y = cell % 4 * 256, cell // 4 * 256
                assert atlas.getchannel("A").crop((x, y, x + 256, y + 256)).getextrema()[1] == 0, (
                    sheet_id, cell
                )
    assert len(hashes) == 44


def validate_strategy_text():
    content = json.loads((CONTENT / "talents.json").read_text(encoding="utf-8"))
    assert content["schemaVersion"] == 1
    assert [branch["id"] for branch in content["branches"]] == list(STRATEGY_BRANCHES)
    for branch in content["branches"]:
        name, titles, _ = STRATEGY_BRANCHES[branch["id"]]
        assert branch["name"] == name and 0 < len(name) <= 20, branch["id"]
        assert 0 < len(branch["blurb"]) <= 60, branch["id"]
        assert [entry["node"] for entry in branch["nodes"]] == list(range(1, 11)), branch["id"]
        assert [entry["title"] for entry in branch["nodes"]] == list(titles), branch["id"]
        for entry in branch["nodes"]:
            flavor = entry["flavor"]
            assert 0 < len(entry["title"]) <= 24 and 0 < len(flavor) <= 80, entry["title"]
            assert all(not character.isdigit() and character not in "%{}" for character in flavor), entry["title"]


def check_paper_alpha(image, label, margin):
    alpha = image.getchannel("A")
    bounds = alpha.point(VISIBLE_ALPHA).getbbox()
    width, height = image.size
    assert bounds and min(bounds[0], bounds[1], width - bounds[2], height - bounds[3]) >= margin, (label, bounds)
    check_transparent_border(alpha)
    red, green, blue, coverage = (band.tobytes() for band in image.split())
    edge = [index for index, opacity in enumerate(coverage) if 40 <= opacity <= 200]
    assert not edge or sum(min(red[i], green[i], blue[i]) > 235 for i in edge) / len(edge) < .2, (
        label, "near-white edge",
    )


def validate_paper_atlas(atlas, sheet_id, entry_ids, entries, hashes):
    for cell, entry_id in enumerate(entry_ids):
        x, y = (cell % 4) * 256, (cell // 4) * 256
        entry = entries[entry_id]
        assert entry["sheetId"] == sheet_id, entry_id
        assert entry["frames"] == [{"frame": 0, "cell": cell, "x": x, "y": y, "width": 256, "height": 256}], entry_id
        if sheet_id == "badges":
            assert entry["kind"] == "badge", entry_id
            if cell < len(BADGE_IDS) - 1:
                assert entry["gradeIndex"] == cell, entry_id
            else:
                assert "gradeIndex" not in entry, entry_id
        elif sheet_id == "page_tabs":
            assert entry["kind"] == "page_tab", entry_id
        elif cell < len(OBJECTIVE_KINDS):
            assert (entry["kind"], entry["objectiveKind"]) == ("objective", OBJECTIVE_KINDS[cell]), entry_id
        else:
            assert entry["kind"] == "icon", entry_id

        sprite = atlas.crop((x, y, x + 256, y + 256))
        check_paper_alpha(sprite, entry_id, margin=12)
        digest = hashlib.sha256(sprite.tobytes()).digest()
        assert digest not in hashes, (entry_id, "duplicate cell")
        hashes.add(digest)
    alpha = atlas.getchannel("A")
    for cell in range(len(entry_ids), 16):
        x, y = (cell % 4) * 256, (cell // 4) * 256
        assert alpha.crop((x, y, x + 256, y + 256)).getextrema() == (0, 0), (sheet_id, cell)


def validate_paper_single(image, sheet_id, entry):
    width, height = image.size
    assert entry["sheetId"] == sheet_id
    assert entry["frames"] == [{"frame": 0, "cell": 0, "x": 0, "y": 0, "width": width, "height": height}], sheet_id
    if sheet_id == "binder_page":
        assert entry["kind"] == "background"
        return
    if sheet_id == "stamp_case_closed":
        assert entry["kind"] == "stamp"
        check_paper_alpha(image, sheet_id, margin=41)
        return
    if sheet_id == "clipboard_header":
        assert entry["kind"] == "vignette"
        check_paper_alpha(image, sheet_id, margin=41)
        return

    assert entry["kind"] == "frame" and entry["cardKind"] == sheet_id.removeprefix("frame_"), sheet_id
    assert tuple(entry["window"]) == CASE_WINDOW, sheet_id
    x, y, window_width, window_height = CASE_WINDOW
    alpha = image.getchannel("A")
    assert alpha.crop((x, y, x + window_width, y + window_height)).getextrema() == (0, 0), sheet_id
    for top, bottom in ((512, 592), (616, 704)):
        assert alpha.crop((x, top, x + window_width, bottom)).getextrema() == (255, 255), (sheet_id, top)
    check_paper_alpha(image, sheet_id, margin=21)


def validate_paper_batch(batch, specifications, sheets, entries, hashes):
    for sheet_id, (folder, size, mode, grid, entry_count, budget) in specifications.items():
        sheet = sheets[sheet_id]
        assert sheet["file"] == f"{folder}/{sheet_id}.webp" and sheet["batch"] == batch, sheet_id
        assert (sheet["width"], sheet["height"]) == size and sheet["mode"] == mode, sheet_id
        assert (sheet["columns"], sheet["rows"]) == grid and sheet["entryCount"] == entry_count, sheet_id
        assert (sheet["frameWidth"], sheet["frameHeight"]) == (size[0] // grid[0], size[1] // grid[1]), sheet_id
        path = ROOT / sheet["file"]
        assert path.stat().st_size <= budget, (sheet_id, path.stat().st_size)
        with Image.open(path) as image:
            assert (image.format, image.size, image.mode) == ("WEBP", size, mode), sheet_id
            if sheet_id in PAPER_ATLASES:
                validate_paper_atlas(image, sheet_id, PAPER_ATLASES[sheet_id], entries, hashes)
            else:
                validate_paper_single(image, sheet_id, entries[sheet_id])


def main():
    manifest = json.loads((ROOT / "manifest.json").read_text())
    assert manifest["schemaVersion"] == 1 and manifest["library"] == "company-library"
    sheets = {sheet["id"]: sheet for sheet in manifest["sheets"]}
    entries = {entry["id"]: entry for entry in manifest["entries"]}
    assert set(sheets) == (set(BOARDROOM_SHEETS) | AUDIT_SHEETS | STRATEGY_SHEET_IDS
                           | set(BATCH_FIVE_SHEETS) | set(BATCH_SIX_SHEETS))
    assert len(sheets) == len(manifest["sheets"])
    assert set(entries) == ({"boardroom", "certificate", *INVESTOR_IDS} | AUDIT_ENTRIES
                            | STRATEGY_ENTRY_IDS | BATCH_FIVE_ENTRY_IDS | BATCH_SIX_ENTRY_IDS)
    assert len(entries) == len(manifest["entries"])
    declared = {sheet["file"] for sheet in sheets.values()}
    assert declared == {path.relative_to(ROOT).as_posix() for path in ROOT.rglob("*.webp")}
    validate_boardroom_art(sheets, entries)
    validate_buyout_text(entries)
    validate_audit_art(sheets, entries)
    validate_audit_text()
    validate_strategy_art(sheets, entries)
    validate_strategy_text()
    hashes = set()
    validate_paper_batch(5, BATCH_FIVE_SHEETS, sheets, entries, hashes)
    validate_paper_batch(6, BATCH_SIX_SHEETS, sheets, entries, hashes)
    print("PASS: 22 company WebPs, 12 Investor poses, 4 Audit stages and stamp, 40 Strategy Board nodes, "
          "8 milestones, 4 emblems, 10 career badges, 9 Case Files tabs, 3 exact card windows, binder and stamp, "
          "11 Briefing icons and clipboard header, 38 spare atlas cells across Strategy Board and Batches 5–6, "
          "3 text catalogues.")


if __name__ == "__main__":
    main()

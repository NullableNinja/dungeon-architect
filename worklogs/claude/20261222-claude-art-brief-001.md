# 20261222-claude-art-brief-001

- Change ID: 20261222-claude-art-brief-001
- Date/time (timezone): 2026-12-22 14:27 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: f0c819e
- Status: see ledger entry

## Work performed
- Art production brief (docs/22_ART_PRODUCTION_BRIEF.md) for Tommy's 11 categories with EXISTING / APPROVED-UPCOMING / SPECULATIVE tiers, decided conventions (standalone item icons, rarity drawn by code, item families, modular biome kits, 256 px atlases with manifests, per-library validators, codex/art-<library>-batch-N branches), a 14-batch roadmap starting with the effects library, and one consolidated ChatGPT prompt. Work split: ChatGPT produces art-source/<library>/ (art, manifests, validators, catalogue text) and two text files (names.json, staff.json); Claude owns processing, runtime, mechanics, IDs. Also: design doc section 14 records as-built tuning; process-v05-art.py --force no longer crashes (missing import); support-staff backlog doc.

## Evidence & reproducible steps
- Brief reviewed; script parses; repo facts cross-checked by the drafting agent (inconsistencies listed in the brief §6 and ledger).

## Outstanding decisions / defects / handoff
- Tommy hands section 8 to ChatGPT. Decision needed before large gear batches: bounded theme-weighted drop pool vs family merges (brief §6.1).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-art-brief-001 -->`

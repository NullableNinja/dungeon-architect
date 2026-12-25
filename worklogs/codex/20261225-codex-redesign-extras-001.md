# 20261225-codex-redesign-extras-001

- Change ID: 20261225-codex-redesign-extras-001
- Date: 2026-12-25 UTC
- Actor: Codex, queue item 20
- Branch: `codex/redesign-extras`
- Status: ready for review

## Work performed

Delivered the 23 Doc 60 §1 source WebPs and 23 byte-identical standalone runtime files. The class chits have distinguishable tools at 28 px. The two perforated tickets use a blank Board seal or plum hourglass. The plaques progress from a single brass plate through a laurel to a crowned crest. The star chests retain the ink-and-mustard design in each state. The Hostile Takeover raider uses the P-B hero proportions, faces left, and holds the case and paper sword in two readable poses. Both cells share a 190 px figure height and a y225 baseline. The six supervisor busts use the named themes and props drawn from the existing manager descriptions.

The manifest uses a dedicated `redesign` array for the standalone files. Existing sheet and extras entries continue through the current processor. Claude owns the application UI wiring.

## Evidence

- The 23 masters total 719,232 bytes. Decoded alpha, lossless files, transparent margins, dimensions, roster IDs, raider crop and byte-identical runtime copies are checked.
- [Display-size contact sheet](../../art-source/ui-kit/redesign/contact.png) includes the classes at 28 px, the other assets on cream and basalt, and neighbouring UI references.
- `python3 -I art-source/ui-kit/validate.py` passed 28 existing sheets, 72 entries, seven extras, the Handbook check and all 23 lossless redesign pairs.
- `npm exec -- vitest run tests/v05-art.test.ts --maxWorkers=1` passed 19 tests.
- `python3 scripts/check_ledger.py --staged` and `git diff --cached --check` exited 0.

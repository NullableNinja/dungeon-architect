# 20261227-codex-portrait-stages-ps4-001

- Change ID: 20261227-codex-portrait-stages-ps4-001
- Date: 2026-12-27 UTC
- Actor: Codex, portrait art and asset QA
- Branch: `codex/portrait-stages-ps4`

Painted original ImageGen rival premises for Foundry, The Server Pits, Arcane Tower, The Brand Pit. Images are full portrait paintings with one measured actor-floor horizon across all scenes in each biome. The structural pillars and back-wall bands allow any corridor order.

## Verification

- `validate.py --portrait --batch PS4 --strict` passed 24 stages.
- In every four-walk set, all sixteen orderings measured 0.00/255 RGB mean absolute difference across the opposite 24-pixel edges. The support pillars and upper bands align in the checked contact orders.
- The production portrait writer emitted 24 opaque 1170 × 1560 runtime WebPs at 62,194–102,966 bytes. Floors register to y=1370. The walks and CEO panels have measured blank sign plate boxes. The secrets have null plate boxes.
- Display proofs render shipped sprite art in the 390 × 585 encounter frame.

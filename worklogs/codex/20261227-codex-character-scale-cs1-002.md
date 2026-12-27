# 20261227-codex-character-scale-cs1-002

- Change ID: 20261227-codex-character-scale-cs1-002
- Date/time (timezone): 2026-12-27 UTC
- Actor / role: Codex, character identity restoration and art validation
- Task / branch: CS1 PR #98, `codex/character-scale-cs1`
- Parent / target: `8f2e6ae3` / `claude/v1-a1` at `86434d2f`

## Identity restorations

- Restored the female Paladin from A1's existing `paladin_a_01` with the antique gold sun halo, dark ponytail, square hammer and cross-bearing red shield.
- Restored the blue field behind the Knight's ivory fleur-de-lis while keeping the pose sequence and costume.
- Restored the Cleric's original navy, muted teal and cream palette and dark hair while keeping her current ring staff and pose sequence.
- The six corrected source frames match their earlier alpha-above-40 boxes exactly. All three pre-outline idle metric pairs are still `[0.3906, 0.9375]`. The other eight CS1 PNG/WebP pairs match the original PR bytes. Both existing galleries now show the restorations.

## Verification

- A1's current standalone source validator reported `PASS: 11 looks`. The three-look official processor run reported zero anomalies and baked all three runtime 512 × 256 RGBA WebPs. All six corrected source cells have zero near-white runs. Whole-checkout outline check reported 642 already baked and zero pending, with two existing CSS fallbacks.
- The CS2–CS6 stack was still open and its head `a457359e` was absent from the live A1 and v1-build histories, so this remains a standalone PR against A1. A separate scratch union of the actual CS1 and CS2–CS6 assets completed `PASS: 31 looks`. All 31 runtime digests matched and all 20 later metrics, processor cache entries and outline locks were preserved.
- The CS1 manifest and `lookMetrics.json` are byte-identical to the prior PR revision. The cache and bake lock each update exactly the three restored look keys.
- Two character-scale tests and four art-processor tests passed.

## Handoff

- Review the refreshed [idle lineup](../../art-source/character-scale/gallery/cs1-lineup.webp) and [pose gallery](../../art-source/character-scale/gallery/cs1.webp). Keep CS1 through CS6 contiguous in that order in the eventual shared manifest. Claude owns integration.

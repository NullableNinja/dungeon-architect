# 20261227-codex-character-scale-cs5-001

- Change ID: 20261227-codex-character-scale-cs5-001
- Date/time (timezone): 2026-12-27 UTC
- Actor / role: Codex, original art delivery and verification
- Task / branch: true-scale character batch CS5, `codex/character-scale-cs5`
- Base / target: `bc77628a`, `claude/v1-a1`

## Work performed

- Redrew the Wisp Consultant, Banshee Receptionist, Beholder Auditor and Werewolf Night Lead in the approved matte paper style using their existing look IDs and costume references. Each pair faces right in both poses, with the original role props. The Banshee's call and Werewolf's howl include small, separate paper accents, as in the source action poses.
- Registered each pair on two transparent 768 × 768 cells, idle then action. For both poses, the Wisp measures 190 px and ends at y=594, the Banshee measures 420 px and ends at y=670, the Beholder measures 590 px and ends at y=636, and the Werewolf measures 590 px and ends at y=720. Coordinates use an exclusive alpha box at threshold 40. The first three use A1's hover factors 0.30, 0.12 and 0.20 against the shared y=720 floor.
- The tightest measured top clearance is 46 px and the tightest side clearance is 59 px. The eight source frames returned zero near-white edge pixels in the canonical run-length check. The outline processor baked four runtime strips in a four-look scratch run with no fallback.
- The gallery compares both poses at a common scale with the CS1 knight on cream and basalt. The four runtime strips are 512 × 256 RGBA WebP and total 56,012 bytes after the outline bake. Idle metrics drawn before that bake are Wisp `[0.5234, 0.7734]`, Banshee `[0.3242, 0.8711]`, Beholder `[0.0586, 0.8281]`, and Werewolf `[0.168, 0.9375]`.
- This PR is based on the A1 branch's standalone art intake. During review of CS1–CS5, combine the distinct manifest records and four-look metadata updates from each approved batch. The source look IDs and presentation tags are managed by A1's existing data.

## Verification

- Current A1 source validator with `--batch CS5` and the whole character-library validator each printed `PASS: 4 looks`. The scoped processor reported no anomalies and the outline bake accepted all four looks. Four output digests match their production lock entries and eight baked cells retain clear pixel gutters. The full checkout's outline check reported zero waiting to bake and two existing CSS fallbacks.
- `python3 -I tests/test_character_scale.py` passed two tests. `python3 -I tests/test_art_processor.py` passed four tests.
- True-scale display, look presentation and bundle budget tests passed 15/15. Entry JS measured 574,896 / 575,000 bytes gzip.
- Compared the cache, look metric and outline lock JSON against `bc77628a`. Each comparison contains exactly four intended keys and the character metrics are byte-equivalent after parsing.

## Handoff

- Review the knight-relative [idle lineup](../../art-source/character-scale/gallery/cs5-lineup.webp) and [full pose sheet](../../art-source/character-scale/gallery/cs5.webp). Claude owns merge and in-game review.
- Ledger marker `<!-- change: 20261227-codex-character-scale-cs5-001 -->`.

# 20261223-codex-paper-material-batch3-001

- Change ID: 20261223-codex-paper-material-batch3-001
- Date: 2026-12-23 UTC. Codex and delegated production agents. Paper Material Batch 3, Doc 30 §6 and Doc 29 §§7–8. Branch `codex/paper-material-batch-3`, based on `1925e60` on `claude/focused-ptolemy-0g8hln`.
- PR #33 merged at `20939c8f5`; queue item 3 was GO at the source revision.

## Delivery

- Eight source WebPs total 630,736 bytes. `badges.webp` includes nine Title badges and the Renewal star. `fx_career_01.webp` contains three four-frame impacts for a new Title, a Merger, and Career Renewal.
- Case Files adds three frames, a binder page, nine page tabs in album order, and the CASE CLOSED stamp. The frames share the exact 416×416 transparent portrait aperture and opaque blank name and note bands.
- Added cumulative sheet records for company-library batch 5 and fx-library batch 4. Prior art and manifest entries match the base. The companion career and Case Files copy is tracked in Doc 33 PRs #27 and #28.

## Verification

- `python3 art-source/company-library/validate.py` passed on the complete 20-sheet company library. `python3 art-source/fx-library/validate.py` passed on all eight atlases, 45 effects and 164 occupied cells. All four tests in `python3 -I tests/test_art_processor.py` passed.
- Reviewed the badge and page-tab motifs at 24 px and career effects at 64 px on ink and cream. Reviewed all three card frames, the binder and the stamp on both backgrounds. OCR returned `CASE CLOSED`.
- The current processor produced 24 company runtime assets and three career FX strips in an isolated tree with zero anomalies. Verified the output dimensions, modes, transparent frame windows, and effect index. In a separate QA run, the existing Doc 33 career and Case Files content passed 111 tests across the content gate and two engine suites.
- `npm run build` passed with the generated art. The full runtime suite initially passed 810 tests with two skipped and three failures in `tests/v07-art-plumbing.test.tsx`, all of which expected career placeholders. In the QA worktree, the three affected tests asserted the delivered badge and star URLs, the numbered Title badge, and the three runtime effects. The rerun of `npm test -- --maxWorkers=2` passed 813 tests with two skipped.

## Claude handoff

- Generate the three career effect strips and their runtime index entries during integration. The art-wire test reads anchors for each source effect and requires these generated entries. Generate the company assets in the same pass, then inspect the Case Files overlay in the phone layout before opening Batch 4.
- Update the three fallback-only assertions in `tests/v07-art-plumbing.test.tsx` when the runtime art is generated. The authored copy remains in its own Doc 33 PRs.
- PROJECT_LEDGER.md marker `<!-- change: 20261223-codex-paper-material-batch3-001 -->`.

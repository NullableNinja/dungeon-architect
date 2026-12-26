# 20261226-codex-town-s3-staging-001

- Change ID: 20261226-codex-town-s3-staging-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Codex, Town art integration handoff
- Task ID and branch: item 31, S3, codex/town-s3
- Parents / target: a9582ca862463e27df56073e48955ba13dccbdc0, 500f9359ed8ef83b7f28345ea6babcc07ba6322b, claude/focused-ptolemy-0g8hln
- Scope: Town staged source and runtime assets, v2 manifest, validator, ledger and log

## Review fix

The current Town renderer reads the legacy overlay boxes. A full repaint lit image or animation at a legacy path could be scaled into that old box. Staged all 24 source/runtime pairs at repaint paths beside the current library, preserving their exact reviewed pixels, stem names, sizes and asset IDs. The current app still reads the original manifest and active assets. The existing gallery represents those identical repaint pixels.

Review the [integration handoff](../../art-source/town-library/repaint/README.md) for the coordinated switch. The runtime assets in this PR are outside Doc 67 §1.2's self-merge allowlist.

## Verification

- Batch validator passed all 24 repaint files. The active compatibility check covers all 94 legacy rows and their exact asset bytes.
- TypeScript, the content and system suites, production build, art processor tests, outline dry check, staged ledger and whitespace checks passed.

## Commit record

- PROJECT_LEDGER.md marker <!-- change: 20261226-codex-town-s3-staging-001 -->.

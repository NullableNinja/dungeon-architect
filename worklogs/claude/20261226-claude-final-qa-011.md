# 20261226-claude-final-qa-011

- Change ID: 20261226-claude-final-qa-011
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead; the lead asked for the open Mediums fixed before the cut)
- Task ID and branch: C8-08 · `claude/v1-final-qa`
- Base commit / target branch: 2f28519 · hand-back to the lead
- Scope: `src/v04/ui/system/system.css` (two rules, tokens only); test `tests/e2e/a11y.e2e.mjs`.
- Status: ready for review.

## Cause
Settings › Text and Text size (`a11y/textPrefs.tsx`) were plain `<fieldset>`s with the browser's grey 2 px frame and a thin legend, unlike the Board group and the Motion segment below them (C8 walk, every save).

## Fix
`.a11y-text-settings` and `.a11y-size` lose the browser frame and padding, and their legends take the Motion segment's legend type (`800 var(--t-body)/1.2 var(--f-body)`, `var(--ds-text)`). The rules sit in the system sheet (tokens only; the older sheets are shrink-only). No markup change. Checked by eye at 390×844: the Text, Text size, Board and Motion headings now read alike.

## Evidence
- New e2e `C8-08: the Text and Text size groups in Settings match the paper groups`: failed before on phone and small (`border 2px`); passes after. `a11y.e2e.mjs` 14/14 on the rebuilt dist (local config, `vite preview --port 4873`).
- `tests/v1-system-lint.test.ts` passes.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-011 -->`

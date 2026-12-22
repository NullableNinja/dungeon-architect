# Synchronize the Corporate Hell UI-kit PR

- Change ID: 20261222-codex-v06-ui-kit-sync-001
- Date: 2026-12-22 (America/Chicago). Codex owner for PR #11, `codex/v06-ui-kit`, from published head `4a7c1e50ddab16ec89393e26998edafaded0d42c` and Claude target `d11d2a886341d98d677e0945728de72689919bd7`.
- Reconciled the single ledger conflict by preserving the current Claude ledger verbatim, then appending the existing UI-kit delivery entry. Both published histories and the original assets and handbook data are retained. The open PR remains against Claude's branch.
- The authored handbook exposed a test that hard-coded a placeholder heading and compared unescaped title and example strings to HTML. Updated the render assertions to check actual handbook copy in its HTML-escaped form. No application code or artwork needed changes.
- `python3 art-source/ui-kit/validate.py` passed 16 sheets, 60 entries, 7 extras and 41 source text entries. A Vite SSR check used the shipping handbook loader and confirmed that it accepted and returned the 41 entries exactly, with zero rejections. The two help test files passed all 37 tests. The full suite passed all 631 tests across 54 files. TypeScript and the production build passed. Browser presentation and source-asset processing remain Claude's review.

# 20261222-codex-v07-buyout-sync-001

- Change ID: 20261222-codex-v07-buyout-sync-001
- Date: 2026-12-22 (America/Chicago). Codex integration. Branch `codex/v07-company-buyout`; incorporated `codex/v07-company-directors` at `c7c762c`.
- Reconciled the project ledger by retaining all incoming and outgoing revision entries. The only merge conflict was the append region of `PROJECT_LEDGER.md`.
- Reran `python3 art-source/company-library/validate.py` and the ledger guard. The batch scope is limited to the existing source deliverables and reconciliation records relative to its review base.

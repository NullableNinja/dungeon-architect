# Player choice in Town

- Change ID: 20261229-codex-world-navigation-001
- Date: 2026-12-29 (America/Chicago)
- Owner: Codex · codex/foldhaven-review-1228 · documentation review on PR #179
- Status: DA-055 approved by Tommy for the redesign. Implementation remains with Claude.

Tommy chose the world itself for navigation, with no universal GO, next-activity recommendation or forced rotation. The existing campaign and the review wireframes are historical references where they differ. The precise route around cross-faction gates remains open. The destination signs, checkpoint behavior and examples are tests to run during integration.

## Verification

The four existing source documents and the ledger guard were checked against the GitHub blob IDs at 95be8d1. The local review uses only that subset. Check the 55 sequential decision IDs, the DA-055 links in both handoffs, the preserved ledger history and a five-file Markdown-only diff. Run `git diff --cached --check` and `python3 scripts/check_ledger.py --staged`. No runtime, gameplay, deployment, balance or phone tests apply to this text change.

Claude should verify a full session in each mode and switch away with a pending choice, then return and collect each reward once. Record any gate that strands a player. If a ruling changes, supersede it in a subsequent logged revision.

# Dungeon Architect — agent operating instructions

Applies to every contributor and sub-agent in this repository. Read [PROJECT_LEDGER.md](PROJECT_LEDGER.md) first, then [docs/01_WORKFLOW.md](docs/01_WORKFLOW.md). The product owner is **Tommy**.

## Authority and responsibilities

- Tommy: creative director, final product/design decisions, prioritization, playtest approval, publishing approval.
- Claude: lead developer and implementation integrator. Own assigned feature code and integration, not unilateral design approval.
- Codex / ChatGPT: lead architecture, game design specifications, balance models, independent review, QA and assigned isolated implementation. Codex can implement independently owned tasks, but must not silently change Claude's contracts.
- Additional agents: narrowly scoped owners; coordinator is responsible for integration and evidence. Parallelize only non-overlapping tasks after interfaces are agreed.
- Narrative/script ownership: proposed ChatGPT as primary narrative designer/writer and continuity editor; Claude as runtime integration owner; Tommy as final creative approver. Await Tommy's confirmation. Until then write only minimal functional prototype copy, do not introduce unapproved canon. See [narrative brief](docs/10_NARRATIVE_AND_SCRIPT.md).

## Before work

1. Inspect repository instructions, actual working tree, remote/branch, current ledger, assigned task and prerequisites. Fetch latest shared state; do not stomp local changes.
2. Claim a ready task in the ledger using an explicit owner, branch, paths, and intended acceptance evidence; coordinate with the other agent. Work in a dedicated branch/worktree. If a task is already claimed, choose another or escalate.
3. Start/update your separate running work log (see workflow). Record decisions, edits, tests, risks and handoff information.
4. Obey the scope ceiling: P00 first. Later ideas go into the backlog; never sneak them into P00 as scaffolding. Use the provisional defaults only as reversible experiments. Raise material uncertainties for Tommy.

## Implementation rules

- Mobile first (portrait, touch, short sessions); web first to speed tests and deployment; native packaging later after a technical spike.
- Keep gameplay simulation independent of UI, storage and platform APIs. Data-driven content, stable IDs, seeded RNG, versioned saves and rules. No duplicate engines or arbitrary hardcoding of content.
- Before visual or asset work, read the [Dungeon Architect art style guide](docs/style/ART_STYLE_GUIDE.md) and [visual/navigation spec](docs/09_VISUAL_AND_NAVIGATION.md). Use the approved modular papercraft direction, independent layers and state-driven visuals; reference sheets are not production assets or approved character canon.
- No generated production assets or huge content library before core fun is validated. Original assets, rules, names and visuals only; reference games are inspiration, not replicas.
- Preserve established code conventions and identifiers unless explicitly approved to rename/refactor. Respect existing user changes. No destructive reset, force push, secret exposure or unsolicited publishing.
- Test changes at the correct layer. Use deterministic replay, state invariants, browser/mobile viewport checks and eventually physical-device tests. Report test output, commands, environment, exact build/seed and untested claims. A green check without actual assertions is not evidence.
- No new mechanics, changes in canonical rules, milestone completion or scope expansion without recording approval/status in ledger. Do not declare fun, device support, store readiness or market success based on automation alone.

## Mandatory before every commit (including docs-only fixes)

1. Record change in your own work log; fetch/update latest shared ledger from the target branch and reconcile it with your work (merge by entries, do not overwrite).
2. Update **PROJECT_LEDGER.md** with task/status, revision entry, actual evidence, and outstanding blockers; update relevant spec/decision/backlog as needed. Use unique change ID, not self-referential commit hash.
3. Include the corresponding tracked work log and ledger in the *same commit* as relevant changes.
4. Review the staged diff; run tests relevant to the change and the supplied staged documentation guard. Resolve conflicts with both histories retained.
5. Commit with change ID in message, submit review/PR, and hand off exact revision plus receipts. No checkbox completion without evidence. See workflow for rebase/merge and exception procedure.

A report, claim or partial commit is not a milestone acceptance. Tommy decides whether the product meets the intended experience. Independent review verifies evidence, not just narrative.

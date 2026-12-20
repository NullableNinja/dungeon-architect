# Team workflow — mandatory repository contract

## Roles and decision rights

| Responsibility | Tommy | Claude | Codex / ChatGPT |
|---|---|---|---|
| Product, creative direction, scope, deadlines, commercial decisions | Accountable / approves | Consulted | Advises |
| GDD, rules, contracts, balance hypotheses | Approves | Consulted; raises implementation constraints | Drafts, reviews and maintains |
| Feature implementation and integration | Prioritizes | Lead, owns assigned implementation | Assigned isolated implementation only |
| Automated tests | Reviews receipts | Writes feature/contract tests | Independent tests and regression review |
| Debugging | Reproduces in play | Fixes assigned implementation issues | Diagnoses, verifies, reproduces |
| Browser & physical device experience | Hands-on acceptance | Builds and fixes | Browser/device QA where able; disclose limits |
| Art and lore | Final creative approval | Integrates | Concept/spec and audit, if assigned |
| Narrative and script (proposed; Tommy to confirm author) | Approves voice, lore, characters, script and canon | Owns runtime, event/dialogue data integration and engine contracts | Proposed primary narrative designer/writer and continuity editor; draft and maintain script registry |
| Publishing and release | Explicit approval | Prepares deploy and release | Independent smoke test and sign-off recommendation |
| Shared ledger and task logs | May edit; final decision | Every commit | Every commit |

Claude and Codex are partners, not competing implementations. No agent owns another's active task without a handoff. Tommy breaks ties; do not allow agents to iterate endlessly on the same design disagreement.

## Burst workflow

1. **Inspect / synchronize**: run `git status --short`, `git remote -v`, `git branch --show-current`, `git log -1 --oneline`; fetch once remote exists. Read actual current ledger and task prerequisites. Never assume remote branch name.
2. **Plan / claim**: propose task ID, owned paths, estimated behavior/receipt, dependencies; coordinate in ledger claim row. Reserve a unique branch/worktree for agent/task. Claim through the shared integration channel or Tommy when parallel; a claim visible only in a private branch does not reserve shared ownership. Record on the target branch via an approved documentation-only claim commit or PR before independent overlapping work begins. For very small sequential work, Tommy's explicit assignment suffices, then log it at commit.
3. **Contract first**: define stable data interfaces, effect semantics and expected tests. Separate feature folders or fixtures by owner. Lead integrator assigns shared paths (e.g., schemas, entry point, lockfile) to one writer. Coordinate API breaks before coding.
4. **Implement smallest testable slice**. State what is not in scope. If you discover a useful future mechanic, add a backlog entry rather than expanding the slice.
5. **Record evidence**: actual commands, exit statuses, assertion meaning, seed/build, state/steps, screenshots if appropriate, timing, device or viewport. A test that prints "success" without assertions, screenshots from a prior build, or an unobserved UI does not prove a feature. Store lean reproducible fixtures in repo; never commit credentials, full personal saves or huge trace dumps.
6. **Reconcile/commit/review** (below). One gate at a time. Tommy can redirect after a graybox test; do not plan months of code ahead of feedback.

### Separate running log

Each agent keeps its own task/commit notes in a private local draft (e.g. `.worklog-drafts/CLAUDE-P00-02.md`; ignored) as work progresses, then snapshots the relevant notes into a **tracked** file `worklogs/claude/<change-id>.md` or `worklogs/codex/<change-id>.md`. Tommy can use `worklogs/tommy/`. For an integration-only or additional agent commit, create a scoped log under `worklogs/<actor>/`. Do not put active task-specific clutter in the shared ledger; summarize it there and keep the receipts in the log.

Use [worklog template](../worklogs/TEMPLATE.md). Work log never contains secrets, sensitive user info or unrelated raw transcripts. Drafts may be local; snapshots are the audit trail. A new change ID per commit, e.g., `20261219-claude-p00-02-01`. If the task spans several commits, use separate suffixes. Timestamps with explicit timezone when known.

### Required commit transaction

The living project ledger MUST accompany every commit, including documentation, refactors, bug fixes and review-only work.

- Finish or checkpoint the assigned changes and your own draft log. Record evidence honestly; a pending test means not verified.
- Fetch the latest remote and integrate target changes safely. Typical **clean worktree** flow: `git fetch origin`, then inspect `git log --oneline HEAD..origin/<target>`; if approved and unpublished, rebase your topic branch onto current target. If uncommitted changes exist, preserve them first with a safe local patch or intentionally stashed work (verify restoration), never reset or overwrite. Do not force-push or rebase someone else's published history without owner approval. Use a new branch/PR or authorized merge when necessary.
- Read the latest target `PROJECT_LEDGER.md`. Reconcile its task states, decisions and revision entries with your draft; **never copy your older whole file over latest**. In a conflict, retain all unrelated entries/markers and reconcile status row by row with actual evidence. Conflicting decisions/ownership go to Tommy. Avoid fabricated status. If no remote yet, reconcile with current local HEAD.
- Create the tracked snapshot log, update relevant spec/registry and append unique `<!-- change: ID -->` revision entry to ledger. Update checklists, status and blockers. Include links to relevant log and evidence.
- Stage only intended files, confirm `git diff --cached` and `git status`. Run relevant tests. When Python 3 is available, run `python3 scripts/check_ledger.py --staged` (Windows: `py -3 scripts/check_ledger.py --staged`). The guard checks a fresh marker and a matching staged tracked log; it is structural only, not proof of accuracy. If Python unavailable, manually verify equivalent conditions and record limitation.
- Commit, e.g. `git commit -m "P00-02: resolve room entry traps [20261219-claude-p00-02-01]"`. The ledger records the change ID (the commit cannot include its own hash). Use `git show` to verify the actual commit includes ledger, tracked log and related code/docs. `git log --all --grep=<change-id>` locates commit.
- Push only authorized topic branches; open PR to integration target. Use PR template. Require review, not silent direct production changes. Prefer preserving audited commits (rebase/merge as appropriate); if a squash is chosen, its final commit must contain new/merged ledger entries and matching logs and retain all evidence. Merge/integration commits, if made manually, require their own log and appended marker too. Do not use a hosting merge button that creates an undocumented merge commit if the per-commit audit requirement cannot be met; prefer approved fast-forward after review or a consciously documented squash/integration commit. Branch protection and CI are proposed once repository exists.
- If target moved before review, sync again and resolve ledger conflicts. Repeat tests affected by reconciliation. Do not mark complete until the committed revision passes the acceptance evidence and Tommy approves milestone where required.

### Bootstrap

Package already contains a baseline ledger entry and matching tracked log. Import into empty repo or deliberately merge into existing repo. For a new initial commit, stage package files and run the guard; it recognizes a new root tree as no prior ledger. If an existing ledger is present, do not replace it with the baseline. Add a new import entry instead, retain history, and match tracked log. Tommy/authorized importer may commit `docs: establish design baseline [20261219-baseline-001]`. The kit does not contain a .git directory or create/push a remote.

### Guard usage (optional hook, mandatory policy)

`scripts/check_ledger.py --staged` validates what is staged (not uncommitted files).
`python3 scripts/check_ledger.py --commit HEAD` validates an existing commit relative to its first parent (root supported).
Install optional hook manually only with owner consent (`git config core.hooksPath .githooks` is *not* set by this package). For CI, run the guard on every newly introduced commit, not just the final diff; merge commits must obey above. Check semantics and receipts in human review. Don't modify the guard to evade policy. If an emergency prevents synchronization, report and obtain Tommy's explicit exception, preserve local data, reconcile before integration, and log the reason. No automated force push.

## Handoff packet

- Task, change ID, branch, actual commit hash/PR link, owned paths and base revision.
- What changed and which approved decision/feature it implements.
- Tests/commands/results, exact seed(s), diagnostic bundle, viewport/device/build, screenshots if required.
- What is still unverified, failure/reproduction steps, risks, blockers, known technical debt.
- What the next agent should do, what not to touch, and whether Tommy must decide.
- Link tracked work log and current ledger checkpoint.

## Approval and governance

Classify features CORE/V1/EXPANSION/EXPERIMENTAL/BACKLOG/REJECTED. Add IDs before implementation; record proposed rules as provisional. No unsolicited scope growth. A completed test is not the same as design validation. User acceptance, physical device verification, licensing/title review, monetization/privacy and public distribution are separate gates. Avoid dates until burst capacity and physical testing are measured. Use reusable calculators and simulators instead of wasting limited agent usage on repetitive data work.

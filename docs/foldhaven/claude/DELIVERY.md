# Delivery checklist

[Start here](README.md) · [Test matrix](PLAYTEST.md) · [Detailed file map and acceptance cases](../ENTERPRISE_PLAN.md)

**Scope.** The standalone example may demonstrate later work early. These are proposed production changes, each independently reviewable. Tommy decides scope and acceptance. Claude owns shared runtime edits, Codex reviews behavior and balance independently, and art contributors supply reviewed assets. Keep the public build unchanged during the experiment.

## E0 • Agree on the first change

- [ ] Inspect the current branch, [project ledger](../../../PROJECT_LEDGER.md), [agent instructions](../../../AGENTS.md), [Claude brief](../../../CLAUDE.md) and [workflow](../../01_WORKFLOW.md). Reconcile other active claims. Record the actual baseline and owned paths. This review used [main at 12d40257](https://github.com/NullableNinja/dungeon-architect/tree/12d40257c6ac0ec39876cb6a936ef0ee51f79ba9), package 0.36.13.
- [ ] Compare the [demo](../play/README.md) with DA-054. Write down one thing to keep, one to test and one to drop. Flag any conflict with current runtime rules.
- [ ] Agree on the six identities below, the safe review branch and a test fixture. For each subsequent PR include the affected ledger entry, matching work log, test output and remaining uncertainty. Run `python3 scripts/check_ledger.py --staged` before committing.

| Identity | Owner and invariant |
|---|---|
| Market | A region and industry own a fixed set of weighted customer orders. An order belongs to exactly one holder. Derive the total from those orders. |
| Supply route | A standing delivery between businesses may satisfy a bid. Toggling it never mints a customer contract. |
| Firm | Reuse `lowchimney_boilers` and `sootglen_instruments` from `src/v04/content/rivalLadder/firms.json`. Store local sale terms separately. |
| Deed | A local division can be purchased once. Bind the price, eligible order IDs, terms revision and one explicit choice to the offer. |
| Receipt | One completed transaction identifies the cost, new ownership, choice and optional evidence. It can be reopened safely. |
| Evidence | A document can be owned before it can be understood. The story cursor determines what can be displayed. |

## Proposed PR order

1. **E1 · Engine and content.** Add a small pure module under `src/v04/engine/`, a market definition under `src/v04/content/` and focused Vitest cases. Start at the 35-contract [fixture](cinderpeak-fixture.json). Preview both choices, commit one, then replay the other quote. Test refusal, organic expansion and income conservation. The module accepts explicit time and returns state or a reason for rejection. Keep UI, storage, timers and demo imports out of it.
2. **E2 · Street.** In a test build, use the mounted `V04App` and existing lazy navigation. Show one scene and a common order/deed sheet. Bind art by ID. Mark the demo visually. Verify the action from the street, cancellation, focus return and reduced motion. Request a phone playtest while the company is still disposable.
3. **E3 · Save and time.** Add optional, versioned Enterprise data to `CompanyState` only after the behavior is worth keeping. Verify old and future saves, idle settlement, storage errors, competing tabs, interrupted purchase and feature rollback. Run the [integration checks](PLAYTEST.md#integration-checks).
4. **E4 · Opening.** Teach the Slime Farm, automation, charter and optional cooling route. Test a clean company and an account with eligible salvage. Both entry paths consume the same one-time entitlement. Keep the pump route viable without a linked supplier.
5. **E5 · Expansion.** Add a second region through data. Measure how many decisions it creates before adding directors, group purchases or mega-projects. Keep the wider catalog, currency conversion and Enterprise prestige in the backlog until separately scoped.

## Integration risks to resolve in review

- **Three similar names.** Local contracts belong to the district. Ladder Market Share changes Gold through `ladderGoldMult`. Investor Buyout resets the player's company through `investorBuyout`. Acquiring a rival touches neither. Existing Branch Offices, dungeon divisions and combat directors retain their current responsibilities.
- **Time and replay.** Preview against immutable state. On confirmation settle the old rate once in a draft, check the quote against current ownership and spendable funds, then debit and transfer as one change. Ordinary income alone should leave valid terms intact. A stale or rejected offer discards the draft. Preserve earned-versus-acquired provenance for later eligibility.
- **Durability.** Route production actions through `V04App` and its existing writer. Keep side effects outside React state updaters. A screen change does not prove a successful write. A stale writer must reload authoritative state before retrying. A failed save must be visible. Preserve unknown versions without granting a new starter balance. Leave `V04_SAVE_KEY` and the existing epoch unchanged.
- **Isolation.** Keep the standalone demo separate from production imports and storage. The Vite preview can copy game keys on first launch. Use disposable profiles and synthetic fixtures. Disable the production switch for rollback, retain stored Enterprise data, then re-enable in test to verify the recorded deed and clock.

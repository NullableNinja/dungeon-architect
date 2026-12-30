# Four-mode proof of concept

- Change ID: 20261230-codex-four-modes-poc-001
- 2026-12-30 (America/Chicago) · Codex · Tommy's request to publish the existing playtest to GitHub as a proof of concept.
- Task POC-4 · codex/poc-four-modes-1230 from main 12d40257c6ac0ec39876cb6a936ef0ee51f79ba9.
- Owned paths include proofs-of-concept/four-modes/, this log and the ledger entry only. The source is the isolated four-mode playtest. Review the screen labels, asset integrity, independent saves, tests and GitHub file identities. No production integration or design approval.

## Handoff for Claude

The test exposes the map, Dungeon Defense, Hero Expeditions, Adventurer’s Guild and Dungeon Enterprise. The banner, titles and documentation flag it as **proof of concept, for testing only**. Tommy has not adopted this implementation as the game design. Check [PR #179](https://github.com/NullableNinja/dungeon-architect/pull/179) for the separate design review. Report what worked or failed before proposing anything for production. No acceptance gate has changed.

The copy includes the scenario controls, local reports, tests, 235 sprite poses, illustrations and font licenses. The GitHub version uses its own save keys and keeps the files in `play/` so the repository’s distribution ignore rule cannot hide the sources. The package boundary lets the tests load classic scripts inside the main repository's module package. The source files replace the hosted-only download control. Hosting settings, archives, saves and player reports are excluded.

## Checks and limits

- Used the GitHub connector for the base revision and current ledger. Matched the complete ledger to its Git object before appending. Staged verification uses a temporary local subset with that baseline and the repository's guard. The GitHub commit uses the complete remote base tree.
- In `proofs-of-concept/four-modes`, `npm test` passed all 40 checks on Node 24.24.0. The suites include 96 seeded expeditions, mode switching at a fork, Guild away rewards, Enterprise investor isolation, checkpoint restore and all five poses for each of 47 characters.
- `node --check` passed for all play scripts. The new test checks notices and titles across all five pages and the separate save keys.
- Checked the same banner markup and styles on the private preview in Chromium. All five labels appeared in the 360 × 745 frame test. Concurrent frames can bring up the save conflict warning. Play in one tab. Checked the map, Defense and Hero banners separately at desktop width.
- No physical phone test, production build, product approval, merge or GitHub Pages release. The open question is which experiments Tommy wants to carry forward.

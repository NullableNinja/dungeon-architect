# 38 — v0.9 decisions (lead developer, delegated by Tommy)

**Date:** 2026-12-23. Tommy: "As I have expressed previously, I would like for you to make those decisions." Claude decided
the open items below; each is reversible in a later point release.

**Implementation (change `20261223-claude-v09-decisions-impl-001`):** C-1, C-3, C-4, the Careers and Forge timings, Leave theft, the Hoard cap, the Dungeon 1 target, the header tap targets and the Case Files binder art are built on `v08-int`, tests in `tests/v09-decisions.test.tsx`. Notes:
- C-1: the row is called **Fine-Tuning**, not "Overtime" as the brief proposed, because Overtime is already the battle rule in the glossary (from the 60th action). At rank 2 before the Dungeon 3 clear, the board opens with only that row; the four lanes say "Opens after Dungeon 3".
- Leave: the theft applies once the party has moved (one roll). Before the first roll they carry nothing, so a turn-0 Leave still costs and pays nothing.
- Hoard: 2 x `raidIncomePerHour(frontier)`, the first-raid pot at the 5-minute design raid (docs/26). Dungeon 1: 6,000 gold; dungeon 5: 24,384; dungeon 10: 140,856 (was 50,000 everywhere).

| Item | Decision | Reason |
|---|---|---|
| WP-12 Remodel (Franchise Builder) | **Ship in v0.9**, unlocked at the Dungeon 4 clear with the room-levelling memo | "Dungeon Architect" is the name; the board bites since WP-01, so building matters |
| WP-02 Red Tape dice | **Ship in v0.9**: tokens nudge a roll ±1. The brief's R&D node 6 swap (random starting skill → +1 starting Red Tape) is **not shipping**: it would change a talent players already bought. Red Tape stays a decision layer (the probe shows no measurable power gain at about one nudge a raid) | Blind testers asked whether rolling involves real decisions; dice stay dice but become bendable |
| C-1 Soul Fine-Tuning into the Strategy Board | **Ship** | One fewer screen |
| C-2 Forge shrinks (Requisition) | **Deferred** past v0.9 | Needs a save migration (200 items → 120 + Archive); not worth the save risk for a fast v0.9 |
| C-3 Career Renewal hidden until the first buyout | **Ship** | Second prestige should not crowd early play |
| C-4 Gem dust hidden from the UI | **Ship** | A fraction counter nobody needs |
| C-5 Item Audits at rank 4 | **Superseded** by the rollout (after the first buyout) | Rollout already gates it |
| Careers unlock | **Dungeon 5 clear** (was: first buyout) | Monsters reach Lv 10 long before the first buyout |
| Forge unlock | **Dungeon 1 clear**, with the Treasury (was: Dungeon 2) | Keeps the WP-14 early bones sink without crowding Dungeon 1 |
| Dungeon 1 pacing (~35 min after WP-01) | **Keep**; new Dungeon 1 target 30–45 min | A fast first win hooks; Dungeon 2 bites |
| Leave dodging theft (doc 34) | **Leaving loses what the party is carrying** | Giving up the dungeon gives up the loot with it |
| Hoard bonus cap (doc 34) | **2 hours of the frontier dungeon's raid income** | Scales with progress instead of capping at 50k |
| D3 hire a temp permanently (doc 36) | **No** | Slows roaming players for little gain |
| D4 ~4 h first Epic for all-in mergers (doc 36) | **Accept** | It costs them about an hour of progress: a real trade-off |
| Theme (doc 37) | Company scrapbook blend + infernal layer + basalt desk (Tommy's pick) | — |
| Help and Settings header buttons | 44 px tap targets | Review finding |

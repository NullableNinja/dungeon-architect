# 75 — The Bestiary and the story spine

**Status:** proposal, 2026-12-26 UTC. **Author:** Claude (Bestiary + story designer, branch `claude/bestiary-story`).
**Approves:** Tommy (canon, gem amounts, the Case Files move). **Voice pass:** the narrative owner (doc 10, DEC-026).
**Builds:** the lead. **Binding rules:** [doc 51](51_CREATIVE_DIRECTION.md) (pillars, copy voice, ethics),
[LANGUAGE.md](proposals/redesign-v2/LANGUAGE.md) (Redesign v2), [doc 55](55_COPY_PASS.md) (house voice).

**Deliverables:**
- [`proposals/bestiary/bestiary.json`](proposals/bestiary/bestiary.json): the content, about 15,600 words, with a stable schema.
- The prototype: [`proposals/redesign-v2/bestiary/bestiary/`](proposals/redesign-v2/bestiary/bestiary/index.html) (12 states) and
  [`story-beat/`](proposals/redesign-v2/bestiary/story-beat/index.html) (3 states).
- The audio brief: [doc 76](76_AUDIO_BRIEF.md).

Tommy, verbatim: *"We should award gems for completing pages of the bestiary as well, but I don't want this to be any
bestiary, I want details on all of them, like back stories and dossiers and statistics and all the goodies, make it fun
to explore."* He also approved a light story spine, and music.

---

## 1. The idea in one paragraph

The Bestiary is the company's personnel archive, the one place where everything the player has met is written up:
- every monster type, as a **personnel dossier**;
- every grade, as a **Grade Ledger**;
- every hero class, champion, named party and the Nemesis, as **wanted posters with HR complaints filed against them**;
- every Lord, as a **board biography**;
- every dungeon, as a **site report**.

Entries open in layers through ordinary play: a silhouette, then the basics, then the full dossier, then a redacted
secret. Each dossier shows **live statistics from the player's own save**. Entries sit on pages, and a completed page
pays **gems** once, plus a title or a cosmetic. A page never expires and its reward waits until claimed.

Room name: **Bestiary**. Subtitle (C4): *"Everyone who works here, and everyone who broke in."*

![Bestiary home at 20 h](proposals/bestiary/shots/20h.webp)

## 2. Structure

The Bestiary is a binder with five wings and 26 pages, holding 88 entries (95 with the seven proposed parties).

| Wing | What | Entries | Pages |
|---|---|---:|---|
| **Crew Files** | Monster types as personnel dossiers | 32 | Ground Floor (8 common) · Mezzanine (8 uncommon) · Middle Management (8 rare) · The Corner Offices (4 epic) · The Top Floor (4 legendary) |
| **Grade Ledger** | The grade variants: how many types have reached each grade | 6 grades | Confirmed in Post (uncommon) · Senior Appointments (rare) · Principal Appointments (epic) · Distinguished Service (legendary) · Emeritus (mythic) |
| **Visitors** | Wanted posters and HR complaints | 8 classes, 3 champions, the Nemesis, 12 story parties (+7 proposed in doc 57) | Knights … Paladins (the 8 Case Files class pages, unchanged) · Special Cases (unchanged) · Repeat Offenders (new) |
| **The Board** | Board biographies of the 13 Lords | 13 | The Founding Board (6) · The Full Board (7) |
| **Site Reports** | Every dungeon theme, with its supervisor | 13 | The Old Building (6) · The Tower Block (7) |

There are two more pages:
- **Day One**, an orientation page in the first session: the three starter types, the Basement Lord, the Basement site and the first hero class.
- **The Complete Records**, for completing every other page.

**Where it lives.** HQ holds the company's management, so the Bestiary is an HQ destination (LANGUAGE §5). Two more
ways in:
- a **File** link from every monster sheet in Crew, which opens that type's dossier;
- the **Lord's biography** link from the Boardroom.

The home screen's Next card claims every ready page in one tap (C11, C14).

**Case Files becomes the Visitors wing.** This is a proposal for Tommy. Today Case Files is a hero album: 8 class pages of
27 looks each, paying 30 gems and a Rare Chest, plus Special Cases, paying a Legendary Chest. The merge map folds it
into Memo from the Board. This proposal moves the album into the Bestiary instead:
- every filed card, every claimed page and every reward are kept unchanged (ethics rule 1);
- each class page gains a wanted poster and HR complaints on top of its mugshots;
- the Memo from the Board keeps only the inbox side (daily briefing, board meetings, market research).

The Grade Ledger is where the **grade variants** live. Each dossier also has a grade strip: the type's art in all six
grade frames, with grades not yet reached greyed out (§7, ART-B2/B3).

**The gear section is optional and deferred.** A Supply Catalogue wing, one page per slot, would follow the same schema
later. No content is written for it in this pass.

## 3. Discovery layers

| Layer | Shows | Monster | Hero class | Champion / Nemesis | Lord | Site |
|---|---|---|---|---|---|---|
| 0 Classified | A closed folder, one hint | grade not open yet | never met | never met | dungeon locked | locked |
| 1 Silhouette | Black silhouette, job title, a one-line hint | its grade opens at the Tavern (rank), or it is offered; legendary types when Hiring Contracts open | its class entered your dungeon | its party arrived / named | dungeon unlocked | unlocked |
| 2 Basics | Portrait, name, department, one-line basics, **live statistics**, field notes as they unlock | one on staff | one downed | beaten once | fought (their Dungeon Heart raid) | entered |
| 3 Full dossier | Backstory, previous employers, performance review, likes and dislikes, known incidents, grade strip | **10 raids repelled with one posted** | 25 downed | beaten 3 times | **joined your Board** | **cleared** |
| 4 Secret | The redacted fun fact is unstamped (ink lifts off) | one above its starting grade (a merge or a tavern bump; legendary: at mythic) | every mugshot filed | beaten with no monster knocked out / with each counter | 10 raids repelled with them seated | its second visit (II) cleared |

**Field notes.** Each monster has five field notes, extra lines that unlock from use and are the "fun to explore" drip:

| # | Unlocks when |
|---|---|
| 1 | Hired |
| 2 | 10 raids posted |
| 3 | Level 25 |
| 4 | That type downs 50 heroes |
| 5 | Promoted (legendary types: signed at mythic) |

**Every locked layer says what opens it** (C8), and the dossier's one primary button is that next step (C2): "Hire one · Tavern",
"Post Bramble · 0 of 10 raids", "Merge three at HR · opens the secret". Completing pages therefore teaches the game's
systems (hiring, posting, merging, Boardroom seating, clears) without a tutorial.

![A silhouette](proposals/bestiary/shots/L1.webp) ![The full dossier with its secret](proposals/bestiary/shots/L4.webp)

## 4. Save fields

These fields are new. All are optional, so old saves load. They are repaired in `saveGuard.ts` as whole non-negative
numbers, like `repairStats`, and never reset by a buyout, like the lifetime stats.

```ts
interface BestiaryState {
  v: 1;
  /** first time each entry reached layer 1 (seen); entry ids: 'monster:<type>', 'class:<id>', 'champion:<id>', 'nemesis', 'lord:<theme>', 'site:<theme>' */
  seen: Record<string, true>;
  /** per monster type; only counters that cannot be derived from today's save */
  types: Partial<Record<MonsterId, { hired: number; merged: number; kos: number; posted: number; downs: number; gold: number; bestLevel: number; bestGrade: MonsterRarity }>>;
  /** per Lord: raids repelled with them seated in the dungeon (the layer-4 rule) */
  lords: Partial<Record<ThemeId, { seatedWins: number }>>;
  /** per champion: defeats (the Repeat Offenders page) */
  champions: Partial<Record<ChampionId, { beaten: number; clean: boolean }>>;
  /** pages claimed, by page id (Case Files keeps albumClaimed; the Visitors class pages read it) */
  claimed: string[];
  /** entries opened since last viewed, for the "new" badge */
  fresh: string[];
}
// CompanyState.bestiary?: BestiaryState
```

| Counter | Incremented in | Rule |
|---|---|---|
| `hired` | `recruit.ts` hire, `roster.ts` contracts and grants, starters at `newCompany` | +1 per monster gained |
| `merged` | the promotion merge | +1 on the type of the result |
| `kos` | `battle.ts` when a monster is knocked out | +1 ("Sick days"; monsters are never lost) |
| `posted` | raid end, repelled | +1 per type posted in that dungeon (once per type per raid) |
| `downs` | `battle.ts` killing blow | +1 to the striker's type |
| `gold` | raid end, repelled | takings ÷ posted crew, credited per monster to its type |
| `bestLevel`, `bestGrade` | level-up, merge, hire | max ever |
| `seatedWins` | raid end, repelled, with a Director seated | +1 for that Director |
| `champions` | raid end, champion party defeated | `beaten` +1; `clean` if no KO |

Everything else is derived from today's save: on staff, `directors[]`, `dungeons[]`, `stats.heroesDownedByClass`,
`album`, `albumClaimed`, the Nemesis state and rank.

**Migration backfill.** The first load after the Bestiary ships fills in what can be inferred, so veterans aren't sent
back to zero:
- `bestLevel` and `bestGrade` from the crew;
- `hired` at least the number on staff;
- **layer 3 for any type with one at level 15 or more**;
- layer 4 for any type held above its starting grade;
- Lord and site layers from `directors` and `dungeons`.

The prototype applies exactly these rules to the golden saves, so its 20 h state shows what a 20-hour player would see
on day one of the Bestiary.

## 5. Pages and gems

Amounts are **draft**, sent to the economy designer and the monetization planner on 2026-12-26 (§10). Gems are one-off
per page. Every page also gives a title or a cosmetic.

| Page | Completes when | Gems | Also |
|---|---|---:|---|
| Day One | 3 starter types on staff, Basement Lord joined, Basement cleared, a hero class downed | 10 | title *New Starter* |
| Ground Floor | 8 common types at full dossier | 20 | title *Floor Walker* |
| Mezzanine | 8 uncommon types at full dossier | 25 | title *Mezzanine Regular* |
| Middle Management | 8 rare types at full dossier | 30 | title *Line Manager* |
| The Corner Offices | 4 epic types at full dossier | 30 | title *Head of Department* |
| The Top Floor | 4 legendary types at full dossier | 30 | title *Penthouse Key-Holder* |
| Confirmed in Post | 8 types ever at uncommon+ (fills from about D3) | 15 | teal-taped crew frame |
| Senior Appointments | 8 types ever at rare+ (fills from about D5) | 20 | pinned crew frame |
| Principal Appointments | 4 types ever at epic+ (fills from about D7) | 25 | wax-seal letterhead |
| Distinguished Service | 2 types ever at legendary+ (fills from about D9) | 30 | brass-cornered binder |
| Emeritus | 1 type at mythic (fills from about D11) | **0** | title *Emeritus Employer* + gold-foil frame |
| Repeat Offenders | 3 champions and the Nemesis each beaten 3 times | 25 | title *Most Wanted (by Them)* |
| The Founding Board | the 6 original Lords joined | 25 | oil-portrait frames for 6 chairs |
| The Full Board | the 7 Tower Block Lords joined | 40 | title *Chair of the Board* |
| The Old Building | the 6 original dungeons cleared | 15 | title *Building Manager* |
| The Tower Block | the 7 new dungeons cleared | 20 | title *Keeper of the Floor Plans* |
| The Complete Records | every other page claimed | 40 | title *Keeper of the Records* + gold-foil binder |
| **New total** | | **400** | |
| Case Files class pages ×8 (kept) | 27 mugshots each | 240 | Rare Chest each |
| Special Cases (kept) | every story and champion card | 0 | Legendary Chest |

**Sizing.** 400 new gems over cycle one is about 2.5 Hiring Contracts (150 each). By comparison, first clears pay 30 to 90
each (`GEMS`, `data05.ts`) and the daily briefing pays 5 per objective plus 20 per 7-day streak.

The sizing was agreed with the economy designer (doc 70) and the monetization planner (doc 73):
- **The first offer was 610.** Monetization accepted 610 only if cycle one takes 15 weeks or more, against about 50
  free gems a week plus a separate 0 to 40 a week for one-off milestones (doc 73 §1.4).
- **Cycle one is much shorter.** Economy measured about 11 to 14 hours of active play: about 2 weeks at 1 hour a day,
  5 to 6 weeks at 20 minutes a day. So the total was trimmed to about 400, as they recommended.
- **The early pages are unchanged; the middle and late pages were cut.**
- **Several late pages usually finish in cycle two:** Top Floor, Distinguished Service, Emeritus, Repeat Offenders and
  Complete Records. That spreads the one-off gems further.

**Fairness.**
- **Emeritus pays no gems.** Mythic recruits come from gem-bought Mythic Contracts, so gems back would be a
  buy-to-earn loop. If doc 73's T2 passes (contracts off gems; mythics from an earned ticket), Emeritus could pay gems.
- **The Top Floor must count legendary types from any earned source.** Hiring Contracts can be bought with earned gems.
- No page, entry or layer is ever sold.
- There is no gem skip for a layer.
- Nothing gates on other players.

**Pacing, measured on the golden saves** (seed golden-a, `docs/proposals/bestiary` extractor rules):

| Save | Rank | New pages complete | New gems claimable |
|---|---:|---|---:|
| fresh | 1 | Day One at 3 of 6 | 0 |
| 1 h | 2 | Day One | 10 |
| 3 h | 2 | Day One (Ground Floor 3 of 8) | 10 |
| 8 h | 4 | Day One (Ground Floor 5 of 8, Mezzanine 2 of 8, Founding Board 5 of 6) | 10 |
| 20 h | 7 | Day One, Confirmed in Post, Senior Appointments, Founding Board, Old Building (+ Special Cases' existing chest) | 85 |

**Tuning lever.** Between about 1 h and 12 h no new Bestiary page completes; Case Files pages fill in that stretch. To add
a mid-early beat, split Ground Floor into *Starters* (the first four common types, 10 gems) and *Ground Floor* (the next
four, 10 gems). The total doesn't change.

**Grade unlocks across the 13 dungeons (Economy v2).** The Grade Ledger reads "ever reached", so it fills as grades open
dungeon by dungeon. I've asked the economy designer which dungeon opens each grade, so the page can say "fills from about
Dungeon N".

![Page complete](proposals/bestiary/shots/complete.webp)

## 6. The story spine

The story is light: one memo at each first clear, 3 to 5 lines in the house voice, skippable from frame one. It can be
reread from the Lord's biography and the site report. Its only button is the next step.

**Premise.** The player is the newest middle manager of an infernal dungeon franchise, starting in the Basement. Nobody
has seen the Chairman for six hundred years, but his scheduled memos still arrive, cheerfully wrong. Each floor cleared
puts its Lord on your Board and adds a clue. Clause 401 of every contract, which nobody has read, says whoever clears
every floor becomes Chairman.

| D | Dungeon | Boss's personality (in the fight) | Clue in the memo | Why the next one matters |
|---:|---|---|---|---|
| 1 | Basement | Grundel shouts through a megaphone, defends his boiler | "You're management now. There's a ledger with your name in it." | Morta says you owe her money |
| 2 | Crypt Annex | Morta never raises her voice; she adds interest | "Who signs the Chairman's memos?" | Brassmaw has the books |
| 3 | Vault Division | Brassmaw snaps shut on anything shiny | The company owes rent to **the Landlord** | Everything drains to Sludgemire |
| 4 | Sewer Services | Sludgemire: impeccable manners, unforgivable smell | A pipe from the Executive Floor; nothing comes down | Clangrift's punch clock |
| 5 | Foundry Works | Clangrift fights like a shift running long | The Chairman's chair was never collected | Vellumspark's research |
| 6 | Arcane Tower | Vellumspark freezes anyone without the right form | The Tower is a lift shaft: seven more floors | The lift goes down first |
| 7 | Level B13 | Clampjaw tickets what stops, then clamps it | Bay 13B, reserved for the Chairman, empty | A call on hold for 600 years |
| 8 | The Hold Line | Queuella thanks you for your patience while draining it | The Chairman's last call: "Put me on hold." | Rootkit has the logs |
| 9 | The Server Pits | Rootkit switches you off and on again | The Executive door code is 0000 | Thornquill has your file |
| 10 | Inhuman Resources | Thornquill smiles while she suspends you | Your file: a job advert for Chairman, unsigned | Spinwell will tell your story |
| 11 | The Brand Pit | Spinwell turns confidence into doubt | "A hostile takeover, from below" | Hexwrit's small print |
| 12 | Hall of Litigation | Hexwrit wins points before you make them | Clause 401 | One floor left |
| 13 | The Executive Floor | Tarquin plays golf and copies your last move | The empty chair, "Back in five minutes", your nameplate: **Acting Chairman** | The Landlord's letter: the building next door starts in the Basement |

**Cycle two (D14+).** You are Acting Chairman, and the Landlord, who owns every building in Hell, wants the rent the old
Chairman never paid. Cycle-two clears show a one-line Board minute instead of a memo, so nothing repeats. A full beat
returns at each cycle's top floor.

**The Dungeon 1 intro.** The intro designer owns the D1 beat list (doc 74, ROOMS.md hand-offs) and has aligned on
timing. Their b9 is the CLEARED stamp at about 11:30 into a new game ("5 of 5 parties repelled", +1,000 gold), followed
by the Acting supervisor clocking in. Their b11 is "Ready for Dungeon 2". The D1 memo sits between b9 and b11, or folds
into b11, and teaches nothing.

I've offered them the narrator, the Office of the Chairman, as an optional line for their b0 premise. I've also flagged
two consistency points:
- The shipped Basement supervisor is Mosswick Dampwell.
- The shipped D1 story parties are The One-Man Committee, The Unpaid Investigators, The Pocket Patrol and the Platinum
  Inspectors with Dame Terribly Professional. The intro's placeholder parties would each need a wanted poster if they
  replace these.

Every Lord has a story role and a personality in `bestiary.json` (`lords[].storyRole`, `personality`), so their
existing join, tenure and ability lines stay consistent with the spine. **All of this is draft canon** (doc 10, V9).

![Story beat](proposals/bestiary/shots/d1.webp)

## 7. Content written (`bestiary.json`, schema v1)

| Section | Count | Each has |
|---|---:|---|
| Monster dossiers | 32 (every type) | job title, department, employee no., portrait, silhouette hint, basics, backstory, 3 previous employers, performance review (quote + reviewer from the cast), 3 likes, 3 dislikes, 2 known incidents, secret fun fact, 5 field notes with unlock rules, promotion line |
| Lord board biographies | 13 (every Lord) | species, personality, board biography, career history (3), committees (2), boardroom habits, quote, secret, story role |
| Site reports | 13 (every theme) | floor, building, supervisor, site report, hazards, amenities, 2 visitor reviews (by real party members), secret, landmark, art paths |
| Hero class wanted posters | 8 (every class) | alias, wanted for (3), last seen, distinguishing marks, basics, 3 HR complaints (filed by named monster types), known associates, secret |
| Champions | 3 | alias, wanted for, last seen, HR complaint (filed by a Lord), secret |
| The Nemesis | 1 | the naming rule, poster line, petition complaint, live stats, secret |
| Story parties | 12 shipped + 7 proposed (doc 57) | HR complaint; the proposed ones also carry their line |
| Story beats | 13 + the cycle-two hook | boss personality, 3–4 memo lines with speakers, the next hook |
| Pages | 26 | rule, entries, gems, cosmetic, expected timing |
| Art needs | 13 rows | see §8 |

The text totals about 15,600 words. The build script checks it against the game: ids and order match
`monsters.json`, `dungeons.json`, `adventurers.json` and `parties.json`; Lord names match; every art path exists. It
also checks for no exclamation marks, no emoji and no model or IP names. Every entry is marked `"status": "draft"` for
the voice pass.

## 8. Art list

The prototype uses only existing art. New art needed (doc 51 A1–A10, no text in images):

| ID | What | Files | Priority |
|---|---|---:|---|
| ART-B2 | Grade frames, one per grade (kraft, teal tape, sky pin, plum wax seal, brass corners, gold foil + ember seal) | 6 | P1 |
| ART-B3 | Grade accessory overlays (lanyard, pin, seal, brass badge, ember crown) | 5 | P1 |
| ART-B6 | Page frames, one per wing (manila folder, ledger, cork board, boardroom panelling, blueprint) | 5 | P1 |
| ART-B7 | Wanted poster paper | 1 | P1 |
| ART-B8 | Classified folder cover (the CONFIDENTIAL stamp is the allowed stamp word) | 1 | P1 |
| ART-B10 | Boardroom biography frame | 1 | P1 |
| ART-B4 | Full grade-variant art for the 4 legendary types (legendary, mythic) | 8 | P2 |
| ART-B9 | Redaction strip and ink-lift sheet (CSS stands in today) | 2 | P2 |
| ART-B13 | Cosmetic rewards: two binders and a letterhead | 3 | P2 |
| ART-B5 | Full grade variants for the other 28 types | 140 | backlog (frames and overlays carry the grade) |
| — | Silhouettes: none, the runtime filter does it; boards for the 7 new dungeons: tracked in doc 57 | 0 | — |

**P1: 19 files, P2: 13.** One ChatGPT batch, in the doc 52 format.

## 9. The prototype

`docs/proposals/redesign-v2/bestiary/bestiary/index.html`, a static file at 390×844 using the Redesign v2 kit. Its
states:
- **Home** at fresh, 3 h and 20 h, with the Next card claiming ready pages.
- **The Mezzanine page grid** at 20 h, 6 of 8.
- **One monster, the Kobold Trap Technician, followed through five real saves**, one per layer: Classified (fresh),
  Silhouette (1 h), Basics (3 h), Full dossier (8 h), Secret (20 h).
- **The Knight's wanted poster**: 50 downed, 20 of 27 mugshots, 3 HR complaints.
- **Baron Grundel's board biography**, with the Dungeon 1 memo to reread.
- **The reading screens.** Dossier prose (backstory, review, likes, incidents), all five field notes and the Lord's
  biography open in sheets, so no text block on a screen runs over two lines (C7). Secrets aren't in the page until
  they unlock: a redaction bar stands in.
- **Links.** The dossier links to Lane 2's monster file (`lane2/monster-file`). Bestiary statistics are per type and
  lifetime, and per-monster statistics stay in the monster file.
- **The entry.** `bestiary/index.html` is the workstream entry and opens the Bestiary at 20 h.
- **The page-complete gem ceremony** (The Founding Board, +40 gems).

`story-beat/index.html` shows the memo sheet for Dungeons 1, 7 and 13.

**The v2 look.** Both rooms are re-skinned to Tommy's mock-ups (LANGUAGE §6b, kit at 2d79bd7):
- the home and the page grid use portrait cards, 3 across, with a footer holding the count and one deep-red primary (Claim all, Hire);
- the page grid has paper tabs for the wing's five pages;
- the dossier keeps its stats in the riveted detail panel (now, then the next milestone, with the next layer and one primary), and its prose in sheets;
- the ceremony has one deep-red Claim.

`kit/tools/review.cjs` reports 0 fails, 0 banned words and 0 errors on both rooms.

The numbers come from `tests/fixtures/saves` through the extractor. To rebuild, run `python3 docs/proposals/bestiary/tools/build_prototype.py .`; to check the content against the game, run `python3 -I docs/proposals/bestiary/tools/validate.py .`. `bestiary.json` is the source of truth. Values marked **†** are new counters (§4),
estimated from the save's company totals until they exist.

**Live checks: all pass except these:**
- **The word budget on the reading screens** (dossier L2 to L4, poster, biography: 114 to 139 words, against a budget
  of 80). A dossier is a page you open to read, so I'm asking for a word-budget exception for these screens only. C7 passes
  everywhere.
- **The ceremony state's HUD and tomato checks.** The kit applies the room's one type, `list`, to all twelve states.

## 10. Coordination

| With | Sent | About |
|---|---|---|
| Redesign v2 orchestrator (`session_019NhYc7…QF`) | 2026-12-26 | The prototype paths; glossary rows (Bestiary, Dossier, Page); the Case Files move; a request for the intro designer's session id |
| Economy designer (`session_019NhYc4…om`) | 2026-12-26 | The gem table; which dungeon opens each grade |
| Monetization planner (`session_019NhYc6…ab`) | 2026-12-26 | The gem table and the fairness rules (no buy-to-earn loop, Top Floor earnable, nothing sold) |
| Dungeon 1 intro designer | via the orchestrator | The D1 story beat and its place after the walkthrough |

**Replies:**
- **Orchestrator.** Gave the intro designer's id. Added Bestiary, Dossier and Page to LANGUAGE §2. Logged the Case
  Files move as a [Tommy] decision; Lane 5 will design the Memo so it works either way. Asked for the prose in sheets and
  links to the monster file (both done).
- **Monetization.** 610 works only if cycle one is 15 weeks or more (trimmed to 400 after the economy reply); agrees on Emeritus, the Top Floor rule and no shop links.
- **Intro designer.** Sent the b9 and b11 timing (§6), then adopted the beat at `claude/intro-d1` fb778cd. It is now beat b9c (after the clear ceremony and Mosswick Dampwell, before the soft wall and the Ready card; skippable; Continue only). The intro now uses the shipped D1 parties, so no new posters are needed. Their b0 premise is unchanged: whether to add the Chairman line there is for the narrative owner and Tommy.
- **Economy.** Cycle one is about 11 to 14 hours of active play (2 weeks at 1 h a day, 5 to 6 at 20 min a day), so trim to about 400 (done). The crew grades open at uncommon D3, rare D5, epic D7, legendary D9 and mythic D11 (in the table).

Amounts are sized with both money designers and stay "draft" until Tommy approves.

## 11. Build estimate (the lead)

| Burst | Work | Size |
|---|---|---|
| 1 | `engine/bestiary.ts`: layer derivation (pure, from `CompanyState` + `BestiaryState`), page progress, claim (gems + cosmetic), migration backfill; `saveGuard` repair; content loader and a content gate test for `bestiary.json` (ids, art paths, lengths) | M |
| 2 | Counter hooks: hire, merge, KO, posted, downs, gold split, seated wins, champions; tests on the golden saves (backfill reproduces the prototype's 20 h layers) | M |
| 3 | UI: Bestiary home, page grid, dossier (detail), wanted poster, board biography, site report, page-complete ceremony; Crew "File" link and Boardroom link | L |
| 4 | Story beat sheet after the first clear; reread links; cycle-two Board minute; Case Files → Visitors wing (album UI retired, data kept) | M |
| 5 | Art P1 integration (19 files), reduced-motion pass, e2e at 390×844 | S |

That is about 4 to 5 bursts, with no engine rule changes outside new counters. The Case Files move and the gem amounts
need Tommy first.

## 12. Decisions for Tommy

1. **Case Files moves into the Bestiary** as the Visitors wing, keeping every card and claim, instead of into Memo from the Board.
2. **Gem amounts:** 400 new gems across 17 new pages, sized with the economy and monetization designers for an 11 to 14 hour cycle one.
3. **The Emeritus (mythic) page pays no gems**, to avoid a buy-gems-to-earn-gems loop.
4. **Layer 3 needs 10 raids posted**, and migration backfills it for types with one at level 15 or more. Or should the full dossier come at hire?
5. **The story spine canon:** the absent Chairman, "Back in five minutes", clause 401, the Landlord as the cycle-two antagonist, Acting Chairman at D13. Draft for you and the narrative owner.
6. **The seven proposed story parties** from doc 57 get Bestiary entries now and parties later.
7. **The tuning lever:** split Ground Floor into Starters and Ground Floor for an earlier second payout.
8. **Gear wing (Supply Catalogue):** later or never.

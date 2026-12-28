# Three redesigns, one decision

**For:** Tommy · **Date:** 28 Dec 2026 · **Open these side by side:**
- A · Evolve: `team-a-evolve/index.html` (picture: `team-a-evolve/overview.png`)
- B · Rethink: `team-b-rethink/index.html` (picture: `team-b-rethink/overview.png`)
- C · Best of both: `best-of-both/index.html` (picture: `best-of-both/overview.png`)

All three are static mock-ups at phone size (390 × 844, plus 360 × 740 for the busiest screens). They reuse the game's own art, names and numbers, and none of them changes the mechanics or the writing voice.

---

## The three ideas in two sentences each

**A · Evolve, "Paper Trail".** It's the same game with the same buildings and the same Back · GO · Town bar, cleaned up under three rules: one red button, one Pip, one stage. The look is office stationery on a dark desk, with letterhead titles, rubber stamps and Pip's handwriting, and the raid board is redrawn as a tilted printed board game.

**B · Rethink, "One Stamp".** The whole app becomes your clipboard, with five folder tabs at the bottom (Lobby, Floor, Staff, Office, Rivals) and GO as a perforated ticket above them. It's the most beautiful of the three: it keeps the real painted board filling the screen and gives every building a painted interior header, but it replaces the six-building navigation you already approved.

**C · Best of both, "One Desk. One GO. One stage."** It keeps A's structure (your approved six buildings, one Back · GO · Town row, the Today list, letterhead titles) and dresses it in B's world (the real painted board, painted building interiors, the stamp-press button, GO as a ticket). Then it fixes what each team got wrong: B's tall two-row bottom bar and half-empty win screen, A's all-dark screens and spreadsheet-looking board, and one more interruption neither team caught (the "While you were away" pop-up).

---

## Scores (1 to 10)

| | A · Evolve | B · Rethink | C · Best of both |
|---|:-:|:-:|:-:|
| Mobile feel | 8 | 7 | **9** |
| Ease of use | 8 | 7 | **9** |
| Visual appeal | 7 | **9** | **9** |
| Papercraft / identity | 8 | 8 | **9** |
| Cohesion | **9** | 8 | **9** |
| Game feel | 6 | **8** | **8** |
| Covers your complaints | 9 | 9 | **9** |
| Shippability | **8** | 6 | **8** |
| **Total (of 80)** | **63** | **62** | **70** |

**Why each score**

*A · Evolve*
- **Mobile 8:** one-row dock, 44 px targets, everything in thumb reach. The tilted board wastes width at the sides.
- **Ease 8:** keeps the navigation you approved and adds a three-line Today list, so nothing needs relearning.
- **Visual 7:** consistent and tidy, but every screen is dark brown and the tilted tile grid looks generic.
- **Papercraft 8:** letterhead serif, Pip's sticky note and receipts give a strong stationery voice.
- **Cohesion 9:** the most uniform of the three. Every screen clearly comes from one kit.
- **Game feel 6:** the dice tray and counted hops are right, but the board reads like a spreadsheet, so the painted dungeon (the fantasy) is lost.
- **Coverage 9:** answers every complaint and every analyst theme.
- **Shippable 8:** mostly a reskin. The tilted board is the one new renderer risk.

*B · Rethink*
- **Mobile 7:** the ticket plus five tabs take about 150 px at the bottom, which squeezes content.
- **Ease 7:** tabs are a familiar phone pattern, but they replace the approved six buildings, and the Blacksmith hidden under "Staff › Kit" will confuse people.
- **Visual 9:** the real board fills the screen, every building has a painted interior, and the light paper is easy to read.
- **Papercraft 8:** the stamp-press button and GO ticket are lovely. Using one plain font for titles makes it feel a little like an app.
- **Cohesion 8:** consistent, but the win screen is half empty and two rows of bottom chrome feel heavy.
- **Game feel 8:** board stamps, hero speech bubbles, confetti, the loot flip card and the "Your loop" strip all add energy.
- **Coverage 9:** answers every complaint and adds the receipt with Undo.
- **Shippable 6:** a navigation rewrite plus a new street panorama to paint, and Undo on purchases needs engine work.

*C · Best of both*
- **Mobile 9:** one dock row, full-height board, 360 px versions that keep every target.
- **Ease 9:** your approved navigation, one lit thing per screen, and a next step at every end state.
- **Visual 9:** B's painted world with light paper content and A's stamped paperwork moments.
- **Papercraft 9:** painted world, paper interface, sticker characters, with letterhead titles and handwriting only on Pip.
- **Cohesion 9:** one kit across all 16 screens, Competitor Analysis included.
- **Game feel 8:** board theatre (paper die, counted hops, stamps) on the real diorama. Motion still has to be built and felt.
- **Coverage 9:** everything A and B cover, plus the away-report pop-up folded into Town.
- **Shippable 8:** keeps the approved structure and today's board renderer. New work is mostly art and pacing.

---

## Which of your complaints each one fixes, and how

| Your complaint | A · Evolve | B · Rethink | C · Best of both |
|---|---|---|---|
| Too many things lit up | One red dot on the GO target, grey dots elsewhere, "Today" list of 3 | One pin on the GO target, no badges at all | A's rule: one red dot on the GO tab, grey dots elsewhere, Today list. The Dungeons board shows only exceptions (one EMPTY DESK stamp) |
| Raid screen cramped and chaotic | Three zones; nothing over the board | Three zones; board fills the stage | Three zones; the real board fills the stage (also fixes the known empty band); one label at a time |
| Board movement too fast, not exciting | Paper die, counted hops, stamps | Same, plus hero speech bubbles | Paper die in a desk-blotter tray, counted step coins, hop arc, HELD/BREACHED stamps, Pace: Calm/Normal/Fast |
| Couldn't tell how to play | 6 beats taught by doing; GO explains itself | Scripted first raid; "Your loop" strip | Board-first intro with one red "Open the doors"; every result ends on one concrete spend; the loop strip; hold GO for "why" |
| Interruptions and pop-ups | One blocking memo, Pip docked, Inbox | No blocking moment at all; Inbox | No blocking moment (the memo becomes a slim letterhead). Pip docks away from the action. Memos, statements and the "While you were away" report never pop up |
| Dead ends | Best fix with odds + "While you save up" | Same + idle countdown | Both, plus "They come back in 4:00" and the odds after the fix. Retry is only a link |
| Hidden features (Replay) | Replay on cleared cards, in search, on losses | Same, as a permanent chip | A Replay chip with stars on the Dungeons page, on the loss screen and in search ("replay", "farm", "redo") |
| Unlock memos overwhelming | Inbox, "Do it" per row | Inbox, "Show me" per row | Inbox in "Your desk", 2 new, "nothing opens on its own" |
| Layering bugs | Published layer order; one label | Same | Same order, printed on the page; stamps get a paper backing; one toast lane above the dock |
| Felt like a game for kids | Letterhead serif + sober sans, muted red | Sober sans everywhere, stamp buttons | Letterhead titles, sober sans for everything you tap, stamp-press red, handwriting only for Pip, no arcade shouts |
| Multiple red primaries | One red per screen; GO steps aside | Same; GO circles on-screen targets | One red per screen. Pip's pick on the Mixer is circled by hand instead of getting a second red button. Sheets own their red and GO hides |

---

## Risks (for C, inherited from A and B)

1. **"Honest odds" need engine work.** "62%, simulated on this route" only builds trust if the simulation includes traps, campfires and route effects. Wrong numbers would be worse than today's vague labels.
2. **Pacing changes need checking.** Counted hops and 1-second results for hopeless fights change how long a raid takes and how gold feels. The replay and economy simulators should confirm a target of about 30 taps per manual raid.
3. **One red per screen needs policing.** With about 40 screens this drifts unless a simple automated check counts red buttons per screen.
4. **The marker font leaves buttons.** This is a visible identity change. Hand lettering stays on Pip, his margin notes ("Pip's pick ↓") and the painted plaques. If you want more of it, building names are the natural place.
5. **Material onboarding change.** The board-first intro with pre-staffed boss rooms, and folding the Act memo into a header, needs your approval and a narrative pass.
6. **Art dependency.** The paper die, stamp set, GO ticket, Pip poses and loot card are CSS placeholders until ChatGPT delivers (see `chatgpt-art-requests.md`, batches 1 to 3 first).
7. **Undo on purchases** (shown on Head Office) needs engine support. It can ship as a plain receipt first.

## Recommendation

**Approve C as the direction, and build it in this order:**
1. **The rules first, which cost almost no art:** one red per screen, GO hides in takeovers, the attention budget, the Inbox, statements filed after one viewing, and a next step on every end state.
2. **Raid stage:** the full-height board, the dice tray, counted hops, one label, decisions as tags. This is the biggest fix for "not exciting", and it lands on today's board renderer.
3. **Stationery kit and type swap:** stamp button, GO ticket, letterhead titles, paper content areas, painted interior headers.
4. **Reward beats and the art batches** as ChatGPT delivers them.

Choose B's five tabs only if you want a bigger navigation change than the one you approved. C makes that unnecessary, because the buildings stay as places and stay one tap from Town. Choose A only if you prefer the dark desk on every screen. C keeps A's structure, so nothing of A's thinking is lost.

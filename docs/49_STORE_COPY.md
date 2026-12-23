# 49 — v1.0 store copy and screenshot storyboard

Change `20261224-claude-v1-content-001` (Claude, doc 43 W7 "Store blurb and screenshot storyboard"). Draft copy for the
v1.0 listing (web install page, and the stores once the native gate in CLAUDE.md is passed). Claude drafts; the narrative
owner edits; **Tommy approves** before anything is published. Every claim below is something the v1.0 build does today;
nothing promises a feature that is not shipped. No emoji, no prices, no "best" or "number one" claims.

## Name and subtitle

- **Name:** Dungeon Architect
- **Home-screen name:** Architect (already the PWA short name; fits iOS's ~12 characters)
- **Subtitle (30 characters max):** Run hell's least safe dungeon *(29)*

## Short description (80 characters max)

> Design dungeons, hire monsters and send heroes home with a written complaint. *(77)*

Alternates, same length budget:
- Your dungeon, your monsters, your paperwork. The heroes have been warned. *(73)*
- Build the traps. Staff the desks. Defend the loot. File the paperwork. *(70)*

## Long description

> **Congratulations on your promotion. The dungeon is yours now.**
>
> Dungeon Architect is a management game about running the underworld's most bureaucratic dungeon company. You design
> the floor plan, hire the monsters, sign the memos, and defend the loot when hero parties come knocking. Then you file
> an incident report about it.
>
> **Defend it yourself.** Every raid is played on a board. The party rolls; you herd them at every fork, into the spike
> pit and away from the campfire. Bend a bad roll with Red Tape. Pick a stance for each fight. Read the Quarterly
> Statement afterwards and see exactly which of your calls paid off.
>
> **Hire a crew worth keeping.** Goblin grunts, slime interns, skeleton clerks, mimic accountants, HR spiders: every hire
> is a papercraft employee with a name, a desk and a career path. Train them, promote them, merge three into one
> stronger hire, and kit them out from a vault of loot the heroes kindly left behind.
>
> **Build the dungeon you want.** Place traps, staff minion rooms, and once you have the permits, remodel the whole
> floor: furnaces beside the traps, a records room beside the card shrine, a break room the heroes will never stop
> raiding.
>
> **Grow the company.** Open new dungeons, hire supervisors to run the old ones while you are away, seat the Lords you
> defeat on your Board of Directors, open new Divisions, and one day take the Infernal Board's buyout offer and do it all
> again, bigger.
>
> **Short sessions, long careers.** A raid takes a few minutes. Autopilot plays when you are busy; play by hand when you
> want the win. The company keeps earning while you are away, and the Daily Briefing has three small jobs waiting when
> you come back.
>
> - Plays offline once installed; no account needed. Your company is saved on your device, with a save code you can keep.
> - Portrait, one thumb, built for the phone.
> - No ads.
>
> The heroes are customers. Treat them accordingly.

*Before publishing, check the last three bullets against the build being listed: "no ads" and "no account" are true of
the v1.0 web build; the stores' own requirements (privacy labels, ratings) are a separate checklist at the native gate.*

## Screenshot storyboard (8 shots, 390×844 portrait)

Capture each at 390×844 CSS pixels, device scale factor 3 (1170×2532), reduced motion **off** so stamps and confetti
show, using the golden saves in `tests/fixtures/saves/` where named. The caption goes in the store frame above the shot,
not burned into the game screen.

| # | Caption (frame text, ≤ 40 characters) | Screen to capture | How to reach it |
|---|---|---|---|
| 1 | Herd the heroes into your traps | The raid board mid-move: a fork with both corridor buttons and the hope pips showing, a trap tile lit | `raid-fork.json`, playing by hand (Autopilot Off) |
| 2 | Every hit gets a punchline | The narration strip right after a trap hit: the flavour line over "−38 HP each" | `raid-roll.json`, roll until a trap lands (the shot this change took, `narration-strip-390x844.png` in the work log) |
| 3 | Pick the stance, then watch it work | A battle with the stance chips and a Workplace Incident card up | `raid-battle.json`, Autopilot Off so the battle intro shows |
| 4 | Hire monsters with real careers | Hire: the three candidates, one Free, with their papercraft portraits | `3h.json`, Hire room |
| 5 | Remodel the whole floor | The Remodel editor with a special room placed and a synergy thread drawn | `8h.json`, Dungeons › Remodel (opens after 4 wins in Dungeon 5) |
| 6 | Read the Quarterly Statement | The outcome sheet with the APPROVED stamp, the quote, "Your calls" and the loot pour | `state-outcome.json`, or win any raid from `3h.json` |
| 7 | Seat the Lords you beat | The Board of Directors seating chart with three seals pressed | `state-director.json`, HQ › Board of Directors |
| 8 | Get promoted. Do it again, bigger | The promotion letter with the PROMOTED stamp and the unlock notes | `20h.json`, train to the rank cap and promote |

Order rationale: shots 1–3 sell the hands-on raid (the thing players do most and the part Tommy put front and centre),
4–5 the building fantasy, 6–8 the long game. Shot 2 is the tone shot: if only one screenshot is seen in a feed, it should
be a joke landing on a number.

## Feature graphic (1024×500, if a store asks for one)

The basalt desk with a cream raid-board page taped to it, a goblin grunt and a slime intern in the foreground, and the
horned wax seal. Logo type set by the game's display font. This needs art; add it to the ChatGPT queue when the
listing is scheduled (it is not part of doc 48).

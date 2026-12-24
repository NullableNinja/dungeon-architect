// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, gatesFor, layoutOf, newDungeon } from '../src/v04/engine/dungeon';
import { walk } from '../src/v04/engine/board';
import { CONTENT05 } from '../src/v04/engine/content05';
import {
  PIZZA_RED_TAPE, RED_TAPE_MEMOS, abandonRaid, gateAt, buildOptions, chooseBuild, chooseMemo, choosePath, isSkillOffer, memoChoices, nextDie, nudgeChoices,
  pendingDie, pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidState,
} from '../src/v04/engine/raid';
import { RED_TAPE, gainRedTape, nudgesFor, redTapeTokens, type Nudge } from '../src/v04/engine/redTape';
import { bestNudge, nudgeLandings } from '../src/v04/engine/forkChoice';
import { FEATURE_UNLOCKS, RED_TAPE_USED, featureUnlock, isEarned, isUnlocked } from '../src/v04/engine/unlocks';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { playRaid, simulatePacing } from '../src/v04/engine/simulate';
import { autoNudge } from '../src/v04/ui/RaidView';
import { NudgeBar, RedTapeCount, RedTapeIcon, RedTapeSnip, spentRedTape } from '../src/v04/ui/RedTape';
import { RED_TAPE_SNIP_FX, fxUrl, paperEmblemUrl, redTapeIconUrl } from '../src/v04/ui/art05';
import { ART_LIBRARY } from '../src/v04/engine/artLibrary';
import { FX } from '../src/v04/engine/fx';
import type { DungeonState } from '../src/v04/engine/dungeon';
type TileState = DungeonState['tiles'][number];

/**
 * v0.9 WP-02 Red Tape: dice you can bend (designer brief WP-02; lead decision docs/38). Tokens nudge a roll ±1: the die
 * stays random (seeded), only the steps change.
 */
/** A company that has cleared Dungeons 1 and 2 (Red Tape open); raids replay Dungeon 1, which is staffed. */
function opened(seed: string): CompanyState {
  const c = newCompany(seed);
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  return { ...c, dungeons: [{ ...d1, cleared: true }, { ...newDungeon(c.seed, 2, 0), cleared: true }] };
}
const setRaid = (c: CompanyState, patch: Partial<RaidState>): CompanyState => ({ ...c, raid: { ...c.raid!, ...patch } });
const setTiles = (c: CompanyState, tiles: (i: number, t: TileState) => TileState): CompanyState =>
  ({ ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, tiles: d.tiles.map((t, i) => tiles(i, t)) } : d)) });
const CORRIDOR = { kind: 'corridor', level: 1 } as TileState;
const TRAP = { kind: 'trap', trap: 'spikes', level: 1 } as TileState;
/** Where `steps` from `from` lands (a fork takes its first corridor, like `land` below). */
function endOf(c: CompanyState, from: number, steps: number): number {
  const layout = layoutOf(dungeonOf(c, 1)), w = walk(layout, from, steps);
  return (w.stop ? walk(layout, from, steps, w.stop.options[0]) : w).path.at(-1)!;
}
/** Roll (with a nudge) and finish the move at a fork by taking the first corridor. */
function land(c: CompanyState, nudge: Nudge = 0): CompanyState {
  c = rollDie(c, nudge);
  return c.raid?.stage === 'fork' ? choosePath(c, c.raid.fork!.options[0]!) : c;
}
/** First seed whose opening die is 2–5, so both nudges are open. */
function midDie(): CompanyState {
  for (let i = 0; i < 50; i++) {
    const c = startRaid(opened(`rt-${i}`), 1), die = pendingDie(c)!, layout = layoutOf(dungeonOf(c, 1));
    // Park the party on a ring tile with no fork in the next six, so every chip lands on one tile.
    const pos = layout.links.findIndex((_, p) => p > 0 && p < layout.ring && [1, 2, 3, 4, 5, 6].every(n => !walk(layout, p, n).stop && !walk(layout, p, n).path.includes(0)));
    if (die >= 2 && die <= 5 && pos > 0) return setRaid(c, { pos });
  }
  throw new Error('no seed');
}
/** A raid where the +1 landing is a trap and every other tile is a corridor (so +1 is strictly better). */
function trapAhead(): { c: CompanyState; die: number } {
  const c0 = midDie(), die = pendingDie(c0)!, plus = endOf(c0, c0.raid!.pos, die + 1);
  return { c: setTiles(c0, (i, t) => (i === 0 ? t : i === plus ? TRAP : CORRIDOR)), die };
}
/** Play a raid to the end with a policy for nudges; every choice is the first option. Returns each gate's alarm turn. */
function play(c: CompanyState, nudge: (c: CompanyState) => Nudge) {
  const gateTurns: number[] = [];
  for (let g = 0; g < 600 && c.raid; g++) {
    const r = c.raid;
    if (r.stage === 'roll') { if (gateAt(dungeonOf(c, r.dungeon), r.gatesDone, r.turn + 1)) gateTurns.push(r.turn + 1); c = rollDie(c, nudge(c)); }
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
  }
  return { c, gateTurns };
}

describe('v0.9 WP-02: earning Red Tape', () => {
  it('each raid starts with 1 token once Red Tape is open', () => {
    expect(RED_TAPE).toEqual({ start: 1, max: 3, memo: 1, paperwork: 2 });
    expect(startRaid(opened('rt-start'), 1).raid!.redTape).toBe(1);
  });
  it('the pizza memo (shipped as Hero Concession Stand) trades its hero heal for +1 Red Tape', () => {
    const pizza = CONTENT05.memos.find(m => RED_TAPE_MEMOS.includes(m.id))!;
    let c = setRaid(startRaid(opened('rt-memo'), 1), { stage: 'memo', memo: pizza.id });
    const choices = memoChoices(c.raid!, pizza);
    expect(choices.map(ch => ch.effect)).toEqual(pizza.choices.map(ch => (ch.effect === 'party_heal' ? 'red_tape' : ch.effect)));
    expect(pizza.choices[0]!.effect).toBe('party_heal');
    expect(choices[0]).toEqual(PIZZA_RED_TAPE);
    c = chooseMemo(c, 0);
    expect(c.raid!.redTape).toBe(2);
    expect(c.raid!.log.at(-1)!.ev).toMatchObject({ memo: 'red_tape', redTape: 1 });
    // Other memos are untouched.
    const other = CONTENT05.memos.find(m => !RED_TAPE_MEMOS.includes(m.id))!;
    expect(memoChoices(c.raid!, other)).toBe(other.choices);
  });
  it('a build site offers "File paperwork: +2 Red Tape (this raid)" as an extra option', () => {
    let c = startRaid(opened('rt-build'), 1);
    const d = dungeonOf(c, 1);
    const options = buildOptions(d, c.raid!);
    expect(options.at(-1)).toEqual({ kind: 'paperwork' });
    expect(options.slice(0, -1)).toEqual(buildOptions(d, { ...c.raid!, redTape: undefined })); // the rest is unchanged
    c = setRaid(c, { stage: 'build', build: options });
    c = chooseBuild(c, options.length - 1);
    expect(c.raid!.redTape).toBe(3);
    expect(c.raid!.stage).toBe('roll');
    expect(c.raid!.log.at(-1)!.ev?.redTape).toBe(2);
  });
});

describe('v0.9 WP-02: the cap', () => {
  it('holds at most 3: memos and paperwork stop at the cap, and paperwork is not offered at 3', () => {
    let c = setRaid(startRaid(opened('rt-cap'), 1), { redTape: 3, stage: 'memo', memo: CONTENT05.memos.find(m => RED_TAPE_MEMOS.includes(m.id))!.id });
    c = chooseMemo(c, 0);
    expect(c.raid!.redTape).toBe(3);
    expect(buildOptions(dungeonOf(c, 1), c.raid!).some(o => o.kind === 'paperwork')).toBe(false);
    expect(redTapeTokens(gainRedTape({ ...c.raid!, redTape: 2 }, 2))).toBe(3);
    const c2 = setRaid(c, { redTape: 2, stage: 'build', build: [{ kind: 'paperwork' }] });
    expect(chooseBuild(c2, 0).raid!.redTape).toBe(3);
  });
  it('with no token the roll never pauses, and one nudge per roll', () => {
    const c = setRaid(midDie(), { redTape: 0 });
    expect(nudgeChoices(c)).toEqual([]);
    expect(() => rollDie(c, 1)).toThrow(/Red Tape/);
    expect(autoNudge('off', c)).toBe(0); // playing by hand: nothing to pause for
    expect(autoNudge('assist', c)).toBe(0);
    // A nudge is −1 or +1 only, and the result stays within 1–6.
    expect(nudgesFor(1)).toEqual([0, 1]); expect(nudgesFor(6)).toEqual([-1, 0]); expect(nudgesFor(4)).toEqual([-1, 0, 1]);
    expect(() => rollDie(midDie(), 2 as Nudge)).toThrow();
  });
});

describe('v0.9 WP-02: a nudge changes the landing', () => {
  it('rolling a d shows d−1, d and d+1 with their tiles; choosing d+1 moves d+1 and spends the token', () => {
    const { c, die } = trapAhead();
    const options = nudgeLandings(c);
    expect(options.map(o => o.steps)).toEqual([die - 1, die, die + 1]);
    const plus = endOf(c, c.raid!.pos, die + 1);
    expect(options[2]!.landing).toBe(plus);
    const kept = land(c), bent = land(c, 1);
    expect(kept.raid!.pos).toBe(endOf(c, c.raid!.pos, die));
    expect(bent.raid!.pos).toBe(plus);
    expect(dungeonOf(bent, 1).tiles[bent.raid!.pos]!.kind).toBe('trap');
    expect(dungeonOf(kept, 1).tiles[kept.raid!.pos]!.kind).toBe('corridor');
    expect([kept.raid!.redTape, bent.raid!.redTape]).toEqual([1, 0]);
    const entry = bent.raid!.log.find(e => e.bent !== undefined)!;
    expect(entry.bent).toBe(die);
    expect(entry.roll).toBe(die + 1);
    expect(entry.text).toContain(`Red Tape: the ${die} becomes a ${die + 1}.`);
    expect(bent.raid!.turn).toBe(kept.raid!.turn);
  });
  it('Auto-path scores the nudge like its forks: a trap beats an empty corridor', () => {
    const { c } = trapAhead();
    expect(bestNudge(c)).toBe(1);
    // Nothing better than as rolled: keep the token.
    const flat = setTiles(c, (i, t) => (i === 0 ? t : CORRIDOR));
    expect(bestNudge(flat)).toBe(0);
    // A campfire as rolled is worse than an empty tile either side.
    const die = pendingDie(c)!, at = endOf(c, c.raid!.pos, die);
    expect(bestNudge(setTiles(flat, (i, t) => (i === at ? { kind: 'campfire', level: 1 } as TileState : t)))).not.toBe(0);
  });
});

describe('v0.9 WP-02: boss gates', () => {
  it('a boss alarm turn has no die to bend: no chips, a nudge is refused and no token is spent', () => {
    const c0 = startRaid(opened('rt-gate'), 1);
    const gate = gatesFor(dungeonOf(c0, 1))[0];
    const c = setRaid(c0, { turn: gate - 1 });
    expect(pendingDie(c)).toBeNull();
    expect(nudgeChoices(c)).toEqual([]);
    expect(() => rollDie(c, 1)).toThrow(/Red Tape/);
    const rung = rollDie(c);
    expect(rung.raid?.redTape ?? 1).toBe(1);
  });
  it('nudging every roll never skips or moves a boss gate: the alarms ring on the same turns', () => {
    for (const seed of ['rt-g1', 'rt-g2', 'rt-g3']) {
      const base = startRaid(opened(seed), 1);
      const gates = gatesFor(dungeonOf(base, 1));
      const kept = play(base, () => 0), bent = play(setRaid(base, { redTape: 3 }), c => nudgeChoices(c).at(-1) ?? 0);
      // Every gate the raid reached rang on its own turn, in order, nudged or not.
      for (const run of [kept, bent]) { expect(run.gateTurns.length).toBeGreaterThan(0); expect(run.gateTurns).toEqual(gates.slice(0, run.gateTurns.length)); }
    }
  });
});

describe('v0.9 WP-02: autopilot', () => {
  it('Auto-roll never spends; Auto-path and Auto-continue spend by bestNudge; by hand the roll pauses', () => {
    const { c } = trapAhead();
    expect(bestNudge(c)).toBe(1);
    expect(autoNudge('roll', c)).toBe(0);
    expect(autoNudge('path', c)).toBe(1);
    expect(autoNudge('continue', c)).toBe(1);
    expect(autoNudge('off', c)).toBeNull();
    expect(autoNudge('assist', c)).toBeNull();
    expect(land(c, autoNudge('roll', c)!).raid!.redTape).toBe(1);
  });
  it('the simulator only nudges when asked (default off)', () => {
    const base = opened('rt-sim');
    const off = playRaid(base, 1), dflt = playRaid(base, 1, () => {}, 'random', 'off');
    expect(encodeSave(off.company)).toBe(encodeSave(dflt.company));
    const smart = playRaid(base, 1, () => {}, 'random', 'smart');
    expect(smart.company.lastOutcome).toBeTruthy();
    expect(simulatePacing('rt-pace', 0.3).raids).toBe(simulatePacing('rt-pace', 0.3, { nudges: 'off' }).raids);
  });
});

describe('v0.9 WP-02: determinism', () => {
  it('the nudge changes the steps, not the rng stream: later dice are the same', () => {
    const { c } = trapAhead();
    const kept = land(c), bent = land(c, 1);
    expect(nextDie(bent.raid!)).toBe(nextDie(kept.raid!));
  });
  it('same seed and same choices give the same save', () => {
    const run = () => play(startRaid(opened('rt-det'), 1), c => bestNudge(c)).c;
    expect(encodeSave(run())).toBe(encodeSave(run()));
  });
});

describe('v0.9 WP-02: saves', () => {
  it('round-trips a raid holding Red Tape mid-build, and a reload shows the same choice', () => {
    const c0 = midDie();
    const c = setRaid(c0, { redTape: 2 });
    const back = decodeSave(encodeSave(c));
    expect(back.raid!.redTape).toBe(2);
    expect(nudgeLandings(back)).toEqual(nudgeLandings(c)); // a reload mid-nudge resumes the same die and chips
    const building = setRaid(c, { stage: 'build', build: buildOptions(dungeonOf(c, 1), c.raid!) });
    expect(decodeSave(encodeSave(building)).raid!.build).toEqual(building.raid!.build);
  });
  it('repairs the optional field: clamped to 0–3, and junk means no Red Tape', () => {
    const c = midDie();
    const raw = (redTape: unknown) => { const save = JSON.parse(encodeSave(c)); save.company.raid.redTape = redTape; return decodeSave(JSON.stringify(save)).raid!; };
    expect(raw(9).redTape).toBe(3);
    expect(raw(-2).redTape).toBe(0);
    expect(raw(1.7).redTape).toBe(1);
    expect('redTape' in raw('lots')).toBe(false);
    // An older save (no field) loads as a raid without Red Tape.
    const { redTape: _r, ...old } = c.raid!;
    expect(decodeSave(encodeSave({ ...c, raid: old as RaidState })).raid!.redTape).toBeUndefined();
  });
});

describe('v0.9 WP-02: the tiered rollout', () => {
  it('opens after the Dungeon 2 clear with a memo line', () => {
    const f = featureUnlock('red_tape');
    expect(f.rule).toEqual({ kind: 'cleared', dungeon: 2 });
    expect(f.line).toMatch(/Red Tape/);
    expect(FEATURE_UNLOCKS.findIndex(x => x.id === 'red_tape')).toBe(FEATURE_UNLOCKS.findIndex(x => x.id === 'forge') + 2); // v0.10: Workplace Incidents (D1 clear) sit between
    const d1 = newCompany('rt-d1');
    const oneCleared = { ...d1, dungeons: [{ ...d1.dungeons[0]!, cleared: true }] };
    expect(isUnlocked(oneCleared, 'red_tape')).toBe(false);
    expect(isUnlocked(opened('rt-d2'), 'red_tape')).toBe(true);
  });
  it('before it opens a raid has no Red Tape: no field, no paperwork, Pizza Party as written', () => {
    const c = startRaid(newCompany('rt-locked'), 1);
    expect(c.raid!.redTape).toBeUndefined();
    expect(buildOptions(dungeonOf(c, 1), c.raid!).some(o => o.kind === 'paperwork')).toBe(false);
    const pizza = CONTENT05.memos.find(m => RED_TAPE_MEMOS.includes(m.id))!;
    expect(memoChoices(c.raid!, pizza)).toBe(pizza.choices);
    expect(nudgeChoices(c)).toEqual([]);
  });
  it('grandfathers saves that used it: a nudge ever spent, or a raid running with Red Tape', () => {
    const locked = newCompany('rt-gf');
    expect(isEarned(locked, 'red_tape')).toBe(false);
    expect(isEarned({ ...locked, seen: [RED_TAPE_USED] }, 'red_tape')).toBe(true);
    const running = startRaid(locked, 1);
    expect(isEarned(setRaid(running, { redTape: 1 }), 'red_tape')).toBe(true);
    // Spending a nudge writes the mark.
    const { c } = trapAhead();
    expect(land(c, 1).seen).toContain(RED_TAPE_USED);
    expect(land(c).seen ?? []).not.toContain(RED_TAPE_USED);
  });
});

describe('v0.9 WP-02: exploits (docs/34)', () => {
  it('no Leave farming: tokens vanish with the raid and every raid restarts at 1', () => {
    let c = setRaid(startRaid(opened('rt-leave'), 1), { redTape: 3 });
    const gold = c.gold;
    c = abandonRaid(c);
    expect(c.raid).toBeNull();
    expect(JSON.stringify(c.lastOutcome)).not.toMatch(/redTape/i);
    expect(c.gold).toBe(gold);
    for (let i = 0; i < 4; i++) { c = startRaid(c, 1); expect(c.raid!.redTape).toBe(1); c = abandonRaid(c); }
  });
  it('no replay farming: a replay raid starts at 1 whatever the last raid ended with', () => {
    const c = play(setRaid(startRaid(opened('rt-replay'), 1), { redTape: 3 }), () => 0).c;
    expect(c.raid).toBeNull();
    expect(startRaid(c, 1).raid!.redTape).toBe(1);
  });
});

describe('v0.9 WP-02: UI', () => {
  it('the nudge bar shows −1, Keep and +1 with where each lands, and the header counts tokens', () => {
    const { c, die } = trapAhead();
    const html = renderToStaticMarkup(<NudgeBar company={c} die={die} onChoose={() => {}} />);
    expect(html).toContain(`You rolled a ${die}`);
    expect(html).toContain(`Keep ${die}`);
    expect(html).toContain(`−1 → ${die - 1}`);
    expect(html).toContain(`+1 → ${die + 1}`);
    expect(html).toMatch(/Spikes/);
    expect(html.match(/<button/g)?.length).toBe(3);
    expect(renderToStaticMarkup(<RedTapeCount r={c.raid!} />)).toContain('Red Tape: 1 of 3 tokens');
    expect(renderToStaticMarkup(<RedTapeCount r={{ ...c.raid!, redTape: undefined }} />)).toBe('');
  });
  it('a die of 1 offers no −1 chip', () => {
    for (let i = 0; i < 80; i++) {
      const c = startRaid(opened(`rt-one-${i}`), 1);
      if (pendingDie(c) !== 1) continue;
      const html = renderToStaticMarkup(<NudgeBar company={c} die={1} onChoose={() => {}} />);
      expect(html.match(/<button/g)?.length).toBe(2);
      expect(html).toContain('Already a 1');
      return;
    }
    throw new Error('no seed rolled a 1');
  });
  it('styles through custom properties in one :root block, with 44 px tap targets and no emoji', () => {
    const css = readFileSync('src/v04/ui/v09-redtape.css', 'utf8') as string;
    const root = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')) + 1);
    expect(root).toContain('--rt-tap: 44px');
    expect(css.replace(root, '')).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
    expect(css.match(/:root/g)?.length).toBe(1);
    const tsx = readFileSync('src/v04/ui/RedTape.tsx', 'utf8') as string;
    expect(tsx).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe('v0.9 WP-02: art hooks', () => {
  it('the token draws the processed paper-kit emblem, with the SVG ribbon as the fallback', () => {
    expect(ART_LIBRARY.paperKit.emblems).toContain('red_tape');
    const url = redTapeIconUrl();
    expect(url).toBeTruthy();
    expect(url).toBe(paperEmblemUrl('red_tape'));
    const art = renderToStaticMarkup(<RedTapeIcon />);
    expect(art).toContain('<img');
    expect(art).toContain(`src="${url}"`);
    expect(art).not.toContain('<svg');
    const fallback = renderToStaticMarkup(<RedTapeIcon url={null} />);
    expect(fallback).toContain('<svg');
    expect(fallback).toContain('v9-rt-wax');
    expect(paperEmblemUrl('no_such_emblem')).toBeUndefined();
    // The header count and the chips use it too.
    const { c } = trapAhead();
    expect(renderToStaticMarkup(<RedTapeCount r={c.raid!} />)).toContain(`src="${url}"`);
  });
  it('a spent nudge plays red_tape_snip once; a kept roll plays nothing', () => {
    expect(RED_TAPE_SNIP_FX).toBe('red_tape_snip');
    expect(FX.red_tape_snip).toMatchObject({ kind: 'impact', loop: false });
    expect(fxUrl('red_tape_snip')).toBeTruthy();
    const html = renderToStaticMarkup(<RedTapeSnip />);
    expect(html).toContain('data-fx="red_tape_snip"');
    expect(html).toContain('data-play="once"');
    const { c } = trapAhead();
    const bent = land(c, 1).raid!.log.find(e => e.bent !== undefined);
    expect(spentRedTape(bent)).toBe(true);
    expect(spentRedTape(land(c).raid!.log.at(-1))).toBe(false);
    expect(spentRedTape(undefined)).toBe(false);
  });
});

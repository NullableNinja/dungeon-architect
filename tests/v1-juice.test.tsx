// @vitest-environment jsdom
// v1 juice (docs/43 W3, docs/41 R-008/009/014/015/027/028/035/041/067): presentation only. One block per roadmap row.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { reachableTiles } from '../src/v04/engine/board';
import { dungeonOf, layoutOf, type BoardTile } from '../src/v04/engine/dungeon';
import { partiesToClear } from '../src/v04/engine/data05';
import { finishRaid, rollDie, startRaid, type Landing, type RaidState } from '../src/v04/engine/raid';
import { autoMergeMonsters } from '../src/v04/engine/staffing';
import { hopeOf, hopeRead, rollCallout } from '../src/v04/ui/juice/hope';
import { journalStep, resetJournals, feedJournal, journalForOutcome, type RaidJournal } from '../src/v04/ui/juice/journal';
import { comboLine, lossReason, soCloseLine, yourCalls } from '../src/v04/ui/juice/statement';
import { emptyStats, noteActive, noteHidden, noteRaid, raidsPerSession, readStats, writeStats, PLAY_STATS_KEY, SESSION_GAP_MS, durationText } from '../src/v04/ui/juice/playStats';
import { landingCue } from '../src/v04/ui/juice/sfx';
import { tumbleMs, autoBeatMs } from '../src/v04/ui/juice/motion';
import { revealCues } from '../src/v04/ui/juice/revealCues';
import { DiceTumble, ChampionIntro, ChampionIntroCard, championIntroDue } from '../src/v04/ui/juice/RaidJuice';
import { GrandOpening, SoClose, StatementStinger, YourCalls } from '../src/v04/ui/juice/StatementJuice';
import { WelcomeAboard, welcomeFor } from '../src/v04/ui/juice/WelcomeAboard';
import { YourStats } from '../src/v04/ui/juice/YourStats';
import { autoMergerMoment, mergerMoment } from '../src/v04/ui/reward/moments';
import { RewardReveal, timeline } from '../src/v04/ui/reward/RewardReveal';
import { anyDrawerOpenNow } from '../src/v04/ui/paper';
import { onSfx, play, setSoundEnabled, type Sfx } from '../src/v04/ui/sound';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { RaidView } from '../src/v04/ui/RaidView';
import { HiringBoard } from '../src/v04/ui/TavernScreen'; // v1.0 S3: monster hiring is the HiringBoard (the Mixer's Recruit; the Tavern is adventurers)
import type { Act } from '../src/v04/ui/act';
import type { MonsterInstance } from '../src/v04/engine/types';
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // the Quarterly Statement is a lazy chunk (bundle budget)
// v0.36.1 (S3): this file tests the legacy Tavern board; Recruit tiers (live from v0.36.1) are tests/s3-recruit-tiers.test.tsx
import { afterAll as afterAllTiers, beforeAll as pinTiersOff } from 'vitest';
import { setFeature as setTiers } from '../src/v04/engine/features';
pinTiersOff(() => setTiers('recruitTiers', false));
afterAllTiers(() => setTiers('recruitTiers', null));
beforeAll(async () => { await prefetchStatement(); }); // loaded once, it renders synchronously as before

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
let heard: Sfx[] = [], unhear = () => {};
beforeEach(() => {
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
  heard = []; unhear = onSfx(s => heard.push(s)); setSoundEnabled(true); resetJournals(); localStorage.clear();
});
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; unhear(); vi.useRealTimers(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(ui));
const advance = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });
const click = (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); };

/** A company whose dungeon 1 board is all corridor except the tiles given (and its raid at turn 0 on tile 0). */
function board(tiles: Record<number, BoardTile>, seed = 'juice'): CompanyState {
  const c = startRaid(newCompany(seed), 1);
  const d = dungeonOf(c, 1);
  const next = { ...d, tiles: d.tiles.map((t, i) => (i === 0 ? t : tiles[i] ?? { kind: 'corridor' as const, level: 1 })), rooms: {} };
  return { ...c, dungeons: c.dungeons.map(x => (x.n === 1 ? next : x)), raid: { ...c.raid!, pos: 0, turn: 0, stage: 'roll', log: [] } };
}
const trap: BoardTile = { kind: 'trap', trap: 'spikes', level: 1 };
/** The raid after a roll that landed on `tile` (a synthetic engine step: the journal only reads the state). */
function landedOn(c: CompanyState, tile: number, kind: Landing['kind'], extra: Partial<Landing> = {}, turn = (c.raid!.turn + 1)): CompanyState {
  const r = c.raid!;
  const entry: Landing = { turn, roll: 2, tile, kind, text: 'x', path: [tile], move: (r.moves ?? 0) + 1, ...extra };
  return { ...c, raid: { ...r, turn, pos: tile, moves: (r.moves ?? 0) + 1, stage: 'roll', log: [...r.log, entry] } };
}
const feedAll = (states: CompanyState[], level = 0): RaidJournal => states.reduce<RaidJournal | null>((j, c) => journalStep(j, c, level), null)!;

describe('R-009 hope pips, Bullseye and So close (presentation only)', () => {
  it('classifies tiles for you: traps and staffed rooms good, perks bonus, hero aid bad, empty floor none', () => {
    const c = board({ 1: trap, 2: { kind: 'campfire', level: 1 }, 3: { kind: 'card_shrine', level: 1 }, 4: { kind: 'minion_room', level: 1 } });
    const d = dungeonOf(c, 1);
    expect(hopeOf(c, d, 1).hope).toBe('good');
    expect(hopeOf(c, d, 2).hope).toBe('bad');
    expect(hopeOf(c, d, 2, {}, [2]).hope).toBe('none'); // a burnt-out campfire is cold ashes
    expect(hopeOf(c, d, 3).hope).toBe('bonus');
    expect(hopeOf(c, d, 4).hope).toBe('none'); // nobody on shift
    const staffed = { ...d, rooms: { '4': [c.monsters[0]!.uid] } };
    expect(hopeOf(c, staffed, 4).hope).toBe('good');
    expect(hopeOf(c, staffed, 4, { [c.monsters[0]!.uid]: 0 }).hope).toBe('none'); // knocked out
  });
  it('picks the trap in reach as the best tile, calls Bullseye on it and So close one step off', () => {
    const base = board({});
    const reach0 = reachableTiles(layoutOf(dungeonOf(base, 1)), 0);
    const [target] = [...reach0.entries()].find(([, steps]) => steps === 3)!;
    const c = board({ [target]: trap });
    const d = dungeonOf(c, 1), reach = reachableTiles(layoutOf(d), 0), read = hopeRead(c, d, reach);
    expect(read.best).toBe(target);
    expect(read.tiles.get(target)!.hope).toBe('good');
    expect(rollCallout(read, reach, target)).toMatchObject({ kind: 'bullseye', text: 'Bullseye!' });
    const short = [...reach.entries()].find(([, s]) => s === 2)![0], past = [...reach.entries()].find(([, s]) => s === 4)![0];
    expect(rollCallout(read, reach, short)?.text).toMatch(/^So close: one short of the /);
    expect(rollCallout(read, reach, past)?.text).toMatch(/^So close: one past the /);
    const far = [...reach.entries()].find(([, s]) => s === 6)![0];
    expect(rollCallout(read, reach, far)).toBeNull();
  });
  it('the tumble is ~450 ms at 1×, scaled with speed, instant at 4× and under reduced motion', () => {
    expect(tumbleMs(1, false)).toBe(450);
    expect(tumbleMs(2, false)).toBe(225);
    expect(tumbleMs(4, false)).toBe(0);
    expect(tumbleMs(1, true)).toBe(0);
  });
  it('the die flicks, then settles on the seeded value with a rattle and a thunk', () => {
    vi.useFakeTimers();
    mount(<DiceTumble value={5} speed={1} instant={false} />);
    const stage = host.querySelector('.jc-dice')!;
    expect(stage.getAttribute('data-settled')).toBe('false');
    expect(host.querySelector('.v5-dice-result')).toBeNull(); // no spoiler while it tumbles
    expect(heard).toContain('dice_shake');
    advance(460);
    expect(stage.getAttribute('data-settled')).toBe('true');
    expect(host.querySelector('.v5-dice-result')!.textContent).toBe('5');
    expect(host.querySelectorAll('.v5-die i.on')).toHaveLength(5);
    expect(heard).toContain('dice_land');
  });
  it('at 4× (or reduced motion) the value shows at once', () => {
    mount(<DiceTumble value={3} speed={4} />);
    expect(host.querySelector('.v5-dice-result')!.textContent).toBe('3');
    expect(host.querySelector('.jc-dice')!.getAttribute('data-tumble-ms')).toBe('0');
  });
  it('the seeded roll is unchanged: the journal never touches the company', () => {
    const c = startRaid(newCompany('cosmetic'), 1);
    const frozen = JSON.stringify(c);
    feedJournal(c, 0);
    expect(JSON.stringify(c)).toBe(frozen);
    const a = rollDie(c, 0), b = rollDie(JSON.parse(frozen), 0);
    expect(a.raid!.log.at(-1)!.roll).toBe(b.raid!.log.at(-1)!.roll);
  });
});

describe('mount points on the raid screen', () => {
  it('the board shows hope pips on the reachable tiles, the best one marked', () => {
    const base = board({});
    const reach = reachableTiles(layoutOf(dungeonOf(base, 1)), 0);
    const target = [...reach.entries()].find(([, s]) => s === 2)![0];
    const c = board({ [target]: trap });
    const html = renderToStaticMarkup(<RaidView company={{ ...c, raid: { ...c.raid!, turn: 1 } }} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />);
    expect(html).toContain('data-hope="good"');
    expect(html.match(/jc-best/g)).toHaveLength(1);
  });
  it('a champion raid opens on the champion card, an ordinary raid on the Incident Report', () => {
    const c = startRaid(newCompany('mount-champ'), 1);
    const champ = { ...c, raid: { ...c.raid!, seed: 'mount-champ-x', info: { ...c.raid!.info, champion: true } } };
    const html = renderToStaticMarkup(<RaidView company={champ} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />);
    // perf (lead 2026-12-26): the card mounts one frame after the board, so the first render shows neither it nor the
    // Incident Report (the report follows the card); the deferral itself is tested under R-027 below
    expect(html).not.toContain('data-champion-intro');
    expect(html).not.toContain('Incident report: a raiding party arrives');
    const plain = renderToStaticMarkup(<RaidView company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />);
    expect(plain).not.toContain('data-champion-intro');
    expect(plain).toContain('Incident report: a raiding party arrives');
  });
});

describe('R-035 trap combo (display only)', () => {
  it('counts consecutive trap landings, breaks on any other landing and keeps the best', () => {
    const c0 = board({ 1: trap, 2: trap, 3: trap });
    const c1 = landedOn(c0, 1, 'trap'), c2 = landedOn(c1, 2, 'trap'), c3 = landedOn(c2, 3, 'trap'), c4 = landedOn(c3, 5, 'corridor');
    const j3 = feedAll([c0, c1, c2, c3]);
    expect(j3.combo).toBe(3);
    const j4 = journalStep(j3, c4, 0)!;
    expect(j4.combo).toBe(0);
    expect(j4.comboBroke).toBe(true);
    expect(j4.bestCombo).toBe(3);
    expect(comboLine(j4)).toBe('Best trap combo: ×3');
    expect(journalStep(j4, c4, 0)).toBe(j4); // the same state twice (StrictMode) changes nothing
  });
  it('a fork pause is not a landing; a single trap is not a combo', () => {
    const c0 = board({ 1: trap });
    const j = feedAll([c0, landedOn(c0, 1, 'trap')]);
    expect(j.combo).toBe(1);
    expect(comboLine(j)).toBeNull();
  });
});

describe('R-041 Your calls: only what the player chose by hand', () => {
  const forked = (c: CompanyState): CompanyState => {
    const layout = layoutOf(dungeonOf(c, 1));
    const at = layout.links.findIndex(l => l.length > 1);
    return { ...c, raid: { ...c.raid!, stage: 'fork', pos: at, fork: { at, options: layout.links[at]!, steps: 1, die: 1 } } };
  };
  it('credits a hand-herded trap landing and the hero aid it steered clear of', () => {
    const plain = board({});
    const layout = layoutOf(dungeonOf(plain, 1));
    const at = layout.links.findIndex(l => l.length > 1);
    const [a, b] = layout.links[at]!;
    const c0 = board({ [a!]: trap, [b!]: { kind: 'campfire', level: 1 } });
    const f = forked(c0);
    const landed = landedOn(f, a!, 'trap', { ev: { pct: -12 } }, f.raid!.turn);
    const j = feedAll([f, landed], 0);
    expect(yourCalls(j)).toEqual([expect.stringMatching(/^You herded them into the .+ once \(−12% HP\)\.$/), expect.stringMatching(/^You steered them clear of the .+ once\.$/)]);
    // The same fork under Auto-path is the autopilot's call: nothing to credit.
    resetJournals();
    expect(yourCalls(feedAll([f, landed], 2))).toEqual([]);
  });
  it('credits Red Tape nudges by hand, cards and memos picked below Auto-continue', () => {
    const c0 = board({});
    const bent = landedOn(c0, 2, 'corridor', { bent: 3 });
    const pick = { ...bent, raid: { ...bent.raid!, stage: 'pick' as const, offer: ['skill:fireball'] } };
    const picked = { ...pick, raid: { ...pick.raid!, stage: 'roll' as const, offer: null, skills: { fireball: 1 } } };
    const j = feedAll([c0, bent, pick, picked], 0);
    expect(yourCalls(j)).toEqual(['You bent a roll with Red Tape.', expect.stringMatching(/^You picked .+\.$/)]);
    expect(yourCalls(feedAll([c0, bent, pick, picked].map(x => ({ ...x, raid: { ...x.raid!, seed: 'auto' } })), 3))).toEqual([]);
  });
});

describe('R-015 So close and the loss reason', () => {
  const lostRaid = (hpLeft: number) => {
    const c = startRaid(newCompany('close'), 1);
    const r = c.raid!;
    const last: RaidState = { ...r, heroes: r.heroes.map((h, i) => ({ ...h, hp: i === 0 ? Math.round(h.maxHp * hpLeft) : 0 })) };
    const j = journalStep(null, { ...c, raid: last }, 3)!;
    return { c, j, name: r.heroes[0]!.name };
  };
  it('names the hero who limped out at 25% HP or less', () => {
    const { j, name } = lostRaid(0.09);
    expect(soCloseLine({ won: false, abandoned: false }, j)).toBe(`So close: ${name} escaped with 9% HP.`);
  });
  it('says nothing about a comfortable escape, a win or a Leave', () => {
    const { j } = lostRaid(0.6);
    expect(soCloseLine({ won: false, abandoned: false }, j)).toBeNull();
    expect(soCloseLine({ won: true, abandoned: false }, lostRaid(0.05).j)).toBeNull();
    expect(soCloseLine({ won: false, abandoned: true }, lostRaid(0.05).j)).toBeNull();
  });
  it('gives one reason: an unstaffed Heart first, then campfires, then the biggest fix', () => {
    const { c, j } = lostRaid(0.5);
    const d = dungeonOf(c, 1);
    const noHeart = { ...c, dungeons: c.dungeons.map(x => (x.n === 1 ? { ...d, bosses: { ...d.bosses, final: [] } } : x)) };
    expect(lossReason(noHeart, { won: false, abandoned: false, dungeon: 1 }, j)).toMatch(/Dungeon Heart had nobody on duty/);
    const staffed = { ...c, dungeons: c.dungeons.map(x => (x.n === 1 ? { ...d, bosses: { mini: ['a'], mid: ['b'], final: ['c'] } } : x)) };
    expect(lossReason(staffed, { won: false, abandoned: false, dungeon: 1 }, { ...j, campfires: 2, campfirePct: 30 })).toBe('Why: they healed at 2 campfires (+30% HP). Herd them away from the fires.');
    expect(lossReason(staffed, { won: false, abandoned: false, dungeon: 1 }, j)).toMatch(/^Why: the Heart crew was outmatched/);
    expect(lossReason(staffed, { won: true, abandoned: false, dungeon: 1 }, j)).toBeNull();
  });
  it('the statement shows it, and never offers a retry for sale or a faster next raid', () => {
    const c = finishRaid(startRaid(newCompany('stmt'), 1), false);
    const html = renderToStaticMarkup(<DungeonsScreen company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot="continue" />);
    expect(html).toContain('data-loss-reason');
    // Q1-005: a diagnosed fix holds Auto-continue (the fix is the primary); without one, the same 4 s countdown as before
    expect(html.includes('next raid in 4') || (html.includes('data-auto-paused="fix"') && html.includes('pa-fix-primary'))).toBe(true);
    expect(html).not.toMatch(/gems? to retry|buy|watch an ad/i);
  });
});

describe('R-008 the sound pass and the Grand Opening', () => {
  it('play() reports cues only while Sound is on, and paper cues keep their repeat gap', () => {
    play('stamp'); play('stamp');
    expect(heard).toEqual(['stamp']);
    setSoundEnabled(false);
    play('win'); play('dice_land');
    expect(heard).toEqual(['stamp']);
  });
  it('one landing sound per tile family', () => {
    expect(landingCue({ kind: 'trap' })?.sfx).toBe('trap_spring');
    expect(landingCue({ kind: 'vault' })?.sfx).toBe('door_slam');
    expect(landingCue({ kind: 'memo' })?.sfx).toBe('paper_rustle');
    expect(landingCue({ kind: 'build' })?.sfx).toBe('stamp');
    expect(landingCue({ kind: 'card_shrine' })?.sfx).toBe('card_flip');
    expect(landingCue({ kind: 'campfire', ev: { hp: 0 } })).toBeNull(); // cold ashes are silent
    expect(landingCue({ kind: 'corridor' })).toBeNull();
  });
  it('the win and lose stingers play on the statement, once per raid', () => {
    vi.useFakeTimers();
    const won = finishRaid(startRaid(newCompany('sting'), 1), true);
    mount(<StatementStinger company={won} o={won.lastOutcome!} />);
    advance(400);
    expect(heard).toEqual(['win', 'stamp']);
    mount(<StatementStinger company={won} o={{ ...won.lastOutcome! }} />);
    advance(400);
    expect(heard).toEqual(['win', 'stamp']);
    const lost = finishRaid(startRaid(newCompany('sting-l'), 1), false);
    mount(<StatementStinger company={lost} o={lost.lastOutcome!} />);
    advance(500);
    expect(heard.slice(2)).toEqual(['lose', 'stamp']);
  });
  const clearing = (seed: string) => {
    const c = newCompany(seed);
    const d = c.dungeons[0]!;
    const ready = { ...c, dungeons: [{ ...d, raidsWon: partiesToClear(1) - 1 }] };
    const done = finishRaid(startRaid(ready, 1), true);
    expect(done.lastOutcome?.cleared).toBe(true);
    return done;
  };
  it('a clear opens the Grand Opening: seal, name, next dungeon, Continue; it holds Auto-continue like a drawer', () => {
    vi.useFakeTimers();
    const c = clearing('grand');
    mount(<GrandOpening company={c} o={c.lastOutcome!} autopilot="off" />);
    const sheet = document.querySelector('[data-grand-opening]')!;
    expect(sheet).toBeTruthy();
    expect(sheet.querySelector('[aria-label="Cleared"]')).toBeTruthy();
    expect(sheet.querySelector('[data-next-dungeon="2"]')).toBeTruthy();
    expect(sheet.textContent).toMatch(/runs 2 dungeons/);
    expect(anyDrawerOpenNow()).toBe(true);
    advance(1600);
    expect(heard).toEqual(expect.arrayContaining(['rankup', 'stamp', 'coin_shower']));
    advance(10_000);
    expect(document.querySelector('[data-grand-opening]')).toBeTruthy(); // by hand it waits for Continue
    click(document.querySelector('[data-grand-continue]'));
    expect(document.querySelector('[data-grand-opening]')).toBeNull();
    expect(anyDrawerOpenNow()).toBe(false);
  });
  it('v1.0 UX pass 2 (#3): the first clear waits for a tap even under Auto-continue', () => {
    vi.useFakeTimers();
    const c = clearing('grand-first');
    mount(<GrandOpening company={c} o={c.lastOutcome!} autopilot="continue" speed={4} />);
    expect(document.querySelector('[data-grand-hold]')).toBeTruthy();
    advance(30_000);
    expect(document.querySelector('[data-grand-opening]')).toBeTruthy();
    reactAct(() => { document.querySelector<HTMLElement>('[data-grand-continue]')!.click(); });
    expect(document.querySelector('[data-grand-opening]')).toBeNull();
  });
  it('under Auto-continue a later clear files itself after a short beat, and shows once per clear', () => {
    vi.useFakeTimers();
    const one = clearing('grand-auto');
    // a company with an earlier clear already behind it (the auto-file is for clears after the first)
    expect(one.dungeons.length).toBeGreaterThan(1);
    const c = { ...one, dungeons: one.dungeons.map(d => (d.n === 2 ? { ...d, cleared: true } : d)) };
    mount(<GrandOpening company={c} o={c.lastOutcome!} autopilot="continue" speed={2} />);
    expect(document.querySelector('[data-grand-opening]')).toBeTruthy();
    advance(autoBeatMs(2) + 900);
    expect(document.querySelector('[data-grand-opening]')).toBeNull();
    reactAct(() => root.unmount()); root = createRoot(host);
    mount(<GrandOpening company={c} o={c.lastOutcome!} autopilot="continue" />);
    expect(document.querySelector('[data-grand-opening]')).toBeNull();
  });
  it('a raid that is not a clear has no ceremony', () => {
    const c = finishRaid(startRaid(newCompany('no-grand'), 1), true);
    mount(<GrandOpening company={c} o={c.lastOutcome!} autopilot="off" />);
    expect(document.querySelector('[data-grand-opening]')).toBeNull();
  });
  it('the shared reveal makes sound on its beats (flip per card, stamp, coin ticks capped at 8)', () => {
    const m = { key: 'k', kind: 'collect' as const, title: 't', amounts: [{ id: 'gold' as const, label: 'Gold', value: 9 }, { id: 'souls' as const, label: 'Souls', value: 2 }, { id: 'gems' as const, label: 'Gems', value: 1 }], items: [] };
    const plan = revealCues(m, timeline(m), false);
    expect(plan.filter(p => p[1] === 'coin_tick').length).toBeLessThanOrEqual(8);
    expect(plan.some(p => p[1] === 'coin_shower')).toBe(true);
    expect(revealCues(m, timeline(m), true)).toHaveLength(1);
  });
});

describe('R-014 Welcome aboard', () => {
  it('a hire drops a polaroid with the name, employee number, post and a HIRED stamp; a tap files it', () => {
    vi.useFakeTimers();
    let c: CompanyState = { ...newCompany('welcome'), gold: 10_000 };
    const act: Act = fn => { c = fn(c); };
    mount(<HiringBoard company={c} act={act} />);
    click(host.querySelector('[data-candidate] .v4-buy'));
    advance(1);
    mount(<HiringBoard company={c} act={act} />);
    const card = document.querySelector('[data-welcome]')!;
    expect(card).toBeTruthy();
    const m = c.monsters.at(-1)!;
    expect(card.getAttribute('data-welcome')).toBe(m.uid);
    expect(card.textContent).toContain(`Employee #${c.monsters.length}`);
    expect(card.querySelector('[aria-label="Hired"]')).toBeTruthy();
    expect(card.querySelector('[data-welcome-post]')!.textContent).toMatch(/^(Posted|In the break room)/);
    expect(anyDrawerOpenNow()).toBe(true);
    click(card);
    expect(document.querySelector('[data-welcome]')).toBeNull();
  });
  it('marks a new species and an Exit Interview hire', () => {
    const before = newCompany('species');
    const m: MonsterInstance = { ...before.monsters[0]!, uid: 'm:new', type: 'skeleton_clerk' };
    const after = { ...before, monsters: [...before.monsters.filter(x => x.type !== 'skeleton_clerk'), m] };
    const w = welcomeFor({ ...before, monsters: before.monsters.filter(x => x.type !== 'skeleton_clerk') }, after, true)!;
    expect(w).toMatchObject({ uid: 'm:new', newSpecies: true, voucher: true });
    mount(<WelcomeAboard company={after} welcome={w} onDone={() => {}} />);
    expect(document.querySelector('.jc-new-species')).toBeTruthy();
    expect(document.querySelector('[data-welcome]')!.textContent).toMatch(/Exit Interview/);
  });
});

describe('R-028 the merge moment', () => {
  it('a merger reveal carries a before → after stat line and plays the slam', () => {
    const c = { ...newCompany('merge'), gold: 1e6 };
    const t = c.monsters[0]!;
    const trio: MonsterInstance[] = [0, 1, 2].map(i => ({ ...t, uid: `m:t${i}`, level: 5 + i, gear: {}, rarity: 'common' }));
    const before = { ...c, monsters: [...c.monsters, ...trio] };
    const res = autoMergeMonsters(before);
    expect(res.merges.length).toBeGreaterThan(0);
    const m = autoMergerMoment(before, res.company)!;
    expect(m.kind).toBe('merger');
    expect(m.statLine).toMatch(/^Power [\d,]+ → [\d,]+ · HP [\d,]+ → [\d,]+ · (ATK|MAG) [\d,]+ → [\d,]+$/);
    expect(m.donors).toHaveLength(2);
    const keep = res.merges[0]!.keep.uid;
    expect(mergerMoment(before, res.company, keep)!.statLine).toBe(m.statLine);
    mount(<RewardReveal moment={m} onClose={() => {}} instant />);
    expect(host.querySelector('[data-merge-stats]')!.textContent).toBe(m.statLine);
    expect(revealCues(m, timeline(m), false).map(p => p[1])).toContain('merger_slam');
  });
});

describe('R-027 the champion intro', () => {
  const champ = (seed: string) => {
    const c = startRaid(newCompany(seed), 1);
    return { ...c, raid: { ...c.raid!, info: { ...c.raid!.info, champion: true } } };
  };
  it('shows the VS card for a champion raid and holds the raid like a drawer', () => {
    const c = champ('champ-a');
    expect(championIntroDue(c.raid!)).toBe(true);
    const done = vi.fn();
    mount(<ChampionIntroCard company={c} r={c.raid!} auto={false} speed={1} onDone={done} />);
    expect(document.querySelector('[data-champion-intro]')!.textContent).toMatch(/Champion incoming/);
    expect(anyDrawerOpenNow()).toBe(true);
    click(document.querySelector('[data-champion-go]'));
    expect(done).toHaveBeenCalled();
    expect(championIntroDue(c.raid!)).toBe(false); // once per raid
  });
  it('under Auto-continue it files itself after a short beat and offers hand play, never forcing it', () => {
    vi.useFakeTimers();
    const c = champ('champ-b');
    const done = vi.fn(), hand = vi.fn();
    mount(<ChampionIntroCard company={c} r={c.raid!} auto speed={4} onDone={done} onHand={hand} />);
    expect(document.querySelector('[data-champion-intro]')!.textContent).toMatch(/Herd this one by hand/);
    advance(autoBeatMs(4) + 10);
    expect(done).toHaveBeenCalled();
    expect(hand).not.toHaveBeenCalled();
  });
  it('an ordinary raid has no champion card', () => {
    expect(championIntroDue(startRaid(newCompany('plain'), 1).raid!)).toBe(false);
  });
  it('perf: ChampionIntro mounts the card one animation frame after the board, not in the same commit', () => {
    const frames: FrameRequestCallback[] = [];
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { frames.push(cb); return frames.length; });
    const c = champ('champ-defer');
    mount(<ChampionIntro company={c} r={c.raid!} auto={false} speed={1} onDone={() => {}} />);
    expect(document.querySelector('[data-champion-intro]')).toBeNull();
    expect(frames).toHaveLength(1);
    reactAct(() => { frames[0]!(performance.now()); });
    expect(document.querySelector('[data-champion-intro]')!.textContent).toMatch(/Champion incoming/);
    raf.mockRestore();
  });
});

describe('R-067 private local play counters', () => {
  it('counts sessions by a 30-minute gap, raids per session and the first clear in play time', () => {
    let s = noteActive(emptyStats(0), 0);
    expect(s.sessions).toBe(1);
    s = noteRaid(s, 60_000, false);
    s = noteRaid(s, 120_000, true);
    expect(s.firstClearPlayMs).toBe(120_000);
    s = noteHidden(s, 180_000);
    s = noteActive(s, 180_000 + SESSION_GAP_MS);
    expect(s.sessions).toBe(2);
    expect(s.history).toEqual([2]);
    s = noteRaid(s, 181_000 + SESSION_GAP_MS, true);
    expect(s.firstClearPlayMs).toBe(120_000); // the first one sticks
    expect(raidsPerSession(s)).toBe(1.5);
    expect(durationText(s.playMs)).toBe('3 min');
  });
  it('a statement seen again (a reload) is not counted twice, and a raid before the session counter opens one', () => {
    let s = noteRaid(emptyStats(0), 10, false, 'k1');
    expect(s).toMatchObject({ sessions: 1, raids: 1, raidsThisSession: 1 });
    s = noteRaid(s, 20, false, 'k1');
    expect(s.raids).toBe(1);
    s = noteActive(s, 30);
    expect(s).toMatchObject({ sessions: 1, raidsThisSession: 1 });
  });
  it('lives under its own localStorage key and survives garbage', () => {
    writeStats(localStorage, { ...emptyStats(5), sessions: 3 });
    expect(Object.keys(localStorage)).toEqual([PLAY_STATS_KEY]);
    expect(readStats(localStorage, 9).sessions).toBe(3);
    localStorage.setItem(PLAY_STATS_KEY, '{nope');
    expect(readStats(localStorage, 9).sessions).toBe(0);
  });
  it('Settings shows Your stats and can reset them', () => {
    writeStats(localStorage, { ...noteActive(emptyStats(Date.now()), Date.now()), raids: 7, sessions: 4 });
    mount(<YourStats />);
    expect(host.textContent).toMatch(/Kept on this device only\. Never sent anywhere\./);
    expect(host.textContent).toMatch(/Raids played7/);
    click(host.querySelector('[data-stats-reset]'));
    click(host.querySelector('[data-stats-reset-confirm]'));
    expect(host.textContent).toMatch(/Raids played0/);
    expect(readStats(localStorage, Date.now()).sessions).toBe(1);
  });
});

describe('statement mounts', () => {
  it('Your calls appears only with something to credit; So close only on a loss', () => {
    const won = finishRaid(startRaid(newCompany('mounts'), 1), true);
    expect(renderToStaticMarkup(<YourCalls company={won} o={won.lastOutcome!} />)).toBe('');
    expect(renderToStaticMarkup(<SoClose company={won} o={won.lastOutcome!} />)).toBe('');
    expect(journalForOutcome(won.lastOutcome!)).toBeNull();
  });
});

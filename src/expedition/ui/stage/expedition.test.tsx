// @vitest-environment jsdom
// S5, M2 (docs/103): the Expedition's gift cards, road-event cards, trip report and the shared stage (traveler vs monsters),
// on real trips through the production combat adapter, plus the two beats the adapter will add (ultimate) or rarely shows.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expeditionCombat, travelerMaxHp } from '../../combat';
import { MASTERY } from '../../engine/content';
import { choose, fight, leave, newTrip, pick, reroll, resolve, roll } from '../../engine/trip';
import { newExpeditionProfile } from '../../engine/save';
import type { TripState } from '../../engine/types';
import { BattleStage, BuildChip, EventCards, GiftCards, TripReport, beatOf, eventCards, fightIntro, giftCard, giftLines, masteryChange, tripHeadline } from './index';
import { DESTINATIONS } from '../../engine/content';
import { travelerStats } from '../../combat';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); });
afterEach(() => { reactAct(() => root?.unmount()); root = null; document.body.innerHTML = ''; vi.useRealTimers(); });
const render = (el: React.ReactElement) => reactAct(() => { root?.unmount(); root = createRoot(host); root.render(el); });
const run = (ms: number, tick = 50) => { for (let t = 0; t < ms; t += tick) reactAct(() => { vi.advanceTimersByTime(tick); }); };

const start = (job: string, seed: string, rank = 0) =>
  newTrip({ destination: 'road', traveler: { id: 'trav-1', classId: 'mage', level: 1 }, job, rank, seed, maxHpOf: travelerMaxHp });
/** Play a trip to its report (first gift, first event option), keeping the last fight's stage. */
function playTrip(s: TripState, stopAtDay = 99): { s: TripState; lastStage: ReturnType<typeof expeditionCombat.fight>['stage'] | null } {
  let lastStage = null;
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++) {
    const p = s.phase;
    if (p.t === 'ready' && s.day >= stopAtDay) { s = leave(s); break; }
    if (p.t === 'battle') { const f = expeditionCombat.fight(s.traveler, p.foes, p.seed, s.gifts, s.rescues); lastStage = f.stage; s = fight(s, { fight: () => f }); continue; }
    s = p.t === 'ready' ? roll(s) : p.t === 'fork' ? choose(s, 0) : p.t === 'travel' ? resolve(s) : p.t === 'offer' ? pick(s, 0, { maxHpOf: travelerMaxHp }) : s;
  }
  return { s, lastStage };
}

describe('the gift cards', () => {
  it('an upgrade shows its base gift; a fit names what it plays with; otherwise it says it is new', () => {
    const up = giftCard('arc_jump', ['opening_thunder']);
    expect(up.tone).toBe('upgrade');
    expect(up.base).toEqual({ name: 'Opening Thunder', text: expect.stringContaining('lightning') });
    expect(up.build).toBe('Upgrades your Opening Thunder.');
    expect(giftCard('static_charge', ['retribution', 'opening_thunder']).build).toBe('Upgrades your Retribution; also plays with Opening Thunder.');
    expect(giftCard('blade_rhythm', ['four_leaves']).build).toBe('Plays with your Four Leaves (crit).');
    expect(giftCard('vampiric_grip', []).build).toBe('Your first gift this trip.');
    expect(giftCard('vampiric_grip', ['opening_thunder']).build).toBe('A new direction: nothing in your build uses it yet.');
  });
  it('two cards, one tap picks; the reroll says how many are left and is off at none', () => {
    const onPick = vi.fn(), onReroll = vi.fn();
    render(<GiftCards options={['arc_jump', 'vampiric_grip']} owned={['opening_thunder']} onPick={onPick} rerollsLeft={1} onReroll={onReroll} />);
    const cards = host.querySelectorAll<HTMLButtonElement>('.sh-card');
    expect([...cards].map(c => c.dataset.card)).toEqual(['arc_jump', 'vampiric_grip']);
    expect(cards[0]!.querySelector('[data-base]')!.textContent).toContain('Opening Thunder');
    expect(cards[1]!.querySelector('[data-base]')).toBeNull();
    reactAct(() => { cards[1]!.click(); host.querySelector<HTMLButtonElement>('[data-reroll]')!.click(); });
    expect(onPick).toHaveBeenCalledWith(1);
    expect(onReroll).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[data-reroll]')!.textContent).toBe('Reroll both · 1 left this trip');
    render(<GiftCards options={['frost']} owned={[]} onPick={() => {}} rerollsLeft={0} onReroll={onReroll} />);
    const spent = host.querySelector<HTMLButtonElement>('[data-reroll]')!;
    expect(spent.disabled).toBe(true);
    expect(spent.textContent).toBe('No rerolls left this trip');
    render(<GiftCards options={['frost']} owned={[]} onPick={() => {}} />);
    expect(host.querySelector('[data-reroll]')).toBeNull(); // no reroll wired: no button
  });
  it('the design\'s day-12 offer on a real trip reads as the engine deals it', () => {
    let s = start('stormcaller', 'day12');
    for (let i = 0; i < 400 && !(s.phase.t === 'offer' && s.phase.day === 12) && s.phase.t !== 'report'; i++) {
      const p = s.phase;
      s = p.t === 'ready' ? roll(s) : p.t === 'fork' ? choose(s, 0) : p.t === 'travel' ? resolve(s) : p.t === 'offer' ? pick(s, 0, { maxHpOf: travelerMaxHp }) : p.t === 'battle' ? fight(s, expeditionCombat) : s;
    }
    expect(s.phase.t === 'offer' && s.phase.day).toBe(12); // this seed reaches day 12
    if (s.phase.t !== 'offer' || s.phase.offer.kind !== 'gift') throw new Error('not a gift offer');
    render(<GiftCards options={s.phase.offer.options} owned={s.gifts} onPick={() => {}} />);
    expect(host.querySelector('[data-card="arc_jump"] [data-build]')!.textContent).toMatch(/^Upgrades your Opening Thunder/);
  });
});

describe('road events', () => {
  it('each option says what it does for the traveler now', () => {
    const e = eventCards('lunch', { hp: 100, maxHp: 300, energy: 20 });
    expect(e.cards[0]).toMatchObject({ title: 'Feast', rule: 'Heal 40% of max HP.', forYou: 'Restores 120 HP (100/300 now).' });
    expect(e.cards[1]!.rule).toBe('+50% Gold for the rest of the trip.');
    expect(eventCards('broth', { hp: 300, maxHp: 300, energy: 20 }).cards.map(c => c.forYou)).toEqual(['You are already at full HP.', 'Energy 20 → 100: your ultimate fires sooner.']);
    const onPick = vi.fn();
    render(<EventCards id="broth" traveler={{ hp: 10, maxHp: 300, energy: 0 }} onPick={onPick} />);
    reactAct(() => { host.querySelectorAll<HTMLButtonElement>('.sh-card')[1]!.click(); });
    expect(onPick).toHaveBeenCalledWith(1);
  });
});

describe('the stage with a traveler', () => {
  it('a real fight: the traveler on the left and the monsters on the right each face the other side; gifts flash', () => {
    const { lastStage } = playTrip(start('stormcaller', 'stage'), 6);
    expect(lastStage).toBeTruthy();
    vi.useFakeTimers();
    render(<BattleStage battle={lastStage!} kind="battle" title="Day 4 · Ambush" onDone={() => {}} />);
    const trav = host.querySelector('[data-unit="trav-1"]')!;
    expect(trav.getAttribute('data-side')).toBe('crew');
    expect((trav.querySelector('.sh-puppet > *') as HTMLElement).style.transform).toBe('scaleX(-1)');
    const foe = host.querySelector('.sh-fighter[data-side="enemy"]')!;
    expect((foe.querySelector('.sh-puppet > *') as HTMLElement).style.transform).toBe('scaleX(-1)');
    let giftFlashes = 0;
    for (let t = 0; t < 120000 && !host.querySelector('[data-ended]'); t += 50) { reactAct(() => { vi.advanceTimersByTime(50); }); if (host.querySelector('[data-beat="gift"]')) giftFlashes++; }
    expect(giftFlashes).toBeGreaterThan(0); // Opening Thunder's lightning
    expect(host.querySelector('.sh-verdict')!.textContent).toBe(lastStage!.winner === 'crew' ? 'Victory' : 'The road got the last word');
  });
  it('the resurrection plays "Back on your feet!" and the job ultimate its own beat; either outranks a gift in the same beat', () => {
    const units = [{ id: 't', side: 'crew' as const, name: 'Mage', kind: 'mage', maxHp: 200, slot: 0 }, { id: 'm', side: 'enemy' as const, name: 'Ogre', kind: 'ogre_bouncer', maxHp: 300, slot: 0, boss: true }];
    const events = [
      { i: 0, kind: 'start' as const, text: '', hp: [200, 300] },
      { i: 1, kind: 'action' as const, actor: 'm', target: 't', text: '', hp: [200, 300] },
      { i: 2, kind: 'damage' as const, actor: 'm', target: 't', amount: 200, text: '', hp: [0, 300] },
      { i: 3, kind: 'heal' as const, target: 't', amount: 60, special: 'revive', text: '', hp: [60, 300], gift: { id: 'rescue', text: 'Back on your feet · 60 HP' } },
      { i: 4, kind: 'action' as const, actor: 't', target: 'm', text: '', hp: [60, 300] },
      { i: 5, kind: 'damage' as const, actor: 't', target: 'm', amount: 20, text: '', hp: [60, 280], gift: { id: 'opening_thunder', text: 'Opening Thunder −20' } },
      { i: 6, kind: 'damage' as const, actor: 't', target: 'm', amount: 280, text: '', hp: [60, 0], energy: [0, 0], ultimate: { job: 'stormcaller', name: 'Thunderhead', text: 'Thunderhead −280' } },
      { i: 7, kind: 'end' as const, text: '', hp: [60, 0] },
    ];
    expect(beatOf(events[3]!)).toEqual({ tone: 'rescue', id: 'rescue', text: 'Back on your feet!' });
    vi.useFakeTimers();
    render(<BattleStage battle={{ units, events, winner: 'crew' }} kind="boss" title="Day 10 · Guardian" onDone={() => {}} />);
    run(450 + 950); // beat 2: the ogre's blow and the resurrection
    expect(host.querySelector('[data-beat="rescue"]')!.textContent).toBe('Back on your feet!');
    run(950); // beat 3: a gift strike and the ultimate in one beat: the ultimate's banner
    const ult = host.querySelector('[data-beat="ult"]')!;
    expect(ult.textContent).toBe('UltimateThunderhead −280');
    run(3000);
    expect(host.querySelector('.sh-verdict')!.textContent).toBe('Guardian defeated');
  });
});

describe('the trip report', () => {
  it('cleared, fell or went home: days, Gold, discoveries, mastery with rank-ups, and the gifts that expire', () => {
    const before = newExpeditionProfile();
    // home after day 6: no clear reward, the gifts named as expiring
    const { s: home } = playTrip(start('stormcaller', 'home'), 6);
    expect(home.phase).toEqual({ t: 'report', result: 'leave' });
    render(<TripReport state={home} before={before} onAnother={() => {}} onPrep={() => {}} />);
    expect(host.querySelector('.sh-report-title')!.textContent).toBe(`Home on day ${home.day}`);
    expect(host.querySelector('.sh-report-facts')!.textContent).toContain(`Days travelled${home.day}/30`);
    expect(host.querySelector('[data-gold]')!.textContent).toBe(`+${home.earned.gold}`);
    expect(host.querySelector('[data-no-clear]')!.textContent).toMatch(/clear reward stays on the road/);
    expect(host.querySelector('[data-expire]')!.textContent).toContain('Opening Thunder');
    expect(host.querySelector('[data-inspect]')).toBeNull();
    expect(host.querySelector('[data-gear]')!.textContent).toBe(String(home.earned.gear!.length)); // the engine records gear (one per guardian)
    // a full trip (cleared or fell): its headline and mastery row agree with the banked profile
    const { s: full } = playTrip(start('warden', 'full'));
    render(<TripReport state={full} before={before} onAnother={() => {}} onPrep={() => {}} onInspect={() => {}} />);
    expect(host.querySelector('.sh-report-title')!.textContent).toBe(tripHeadline(full));
    const m = masteryChange(full, before);
    expect(host.querySelector('[data-mastery]')!.textContent).toContain(`+${full.earned.xp} XP`);
    expect(!!host.querySelector('[data-mastery][data-level-up]')).toBe(m.to > m.from);
  });
  it('a rank-up that reaches the signature rank names the signature gift', () => {
    const s = { ...start('vanguard', 'sig'), phase: { t: 'report' as const, result: 'clear' as const }, earned: { gold: 300, xp: 4, finds: [], gear: [] }, day: 30 };
    const before = { ...newExpeditionProfile(), mastery: { 'trav-1:vanguard': MASTERY.xpPerRank * MASTERY.signatureAt - 2 } };
    expect(masteryChange(s, before)).toMatchObject({ from: 2, to: 3, signature: 'bubble' });
    render(<TripReport state={s} before={before} onAnother={() => {}} onPrep={() => {}} />);
    expect(host.querySelector('[data-signature]')!.textContent).toContain('Bubble Wrap');
    expect(host.querySelector('.sh-report-title')!.textContent).toBe('Road cleared');
  });
});

describe('the elite and guardian intro', () => {
  const bossDays = DESTINATIONS.road!.bossDays;
  it('a nameplate with the day, the kind and the foes by role; none for an ordinary battle', () => {
    expect(fightIntro({ day: 13, kind: 'elite', foes: [{ kind: 'skeleton_clerk' }, { kind: 'spider_hr' }, { kind: 'skeleton_clerk' }] }, bossDays))
      .toEqual({ kicker: 'Day 13 · Elite', title: 'An elite patrol', sub: '2 × Skeleton Clerk · Spider HR' });
    const first = fightIntro({ day: 10, kind: 'boss', foes: [{ kind: 'ogre_bouncer', boss: true }] }, bossDays)!;
    expect(first.kicker).toBe('Day 10 · Guardian');
    expect(first.title).toBe('The first guardian of the road');
    expect(first.sub).toBe('Ogre Bouncer');
    expect(fightIntro({ day: 30, kind: 'boss', foes: [{ kind: 'dragon_cfo', boss: true }] }, bossDays)!.title).toBe('The last guardian of the road');
    expect(fightIntro({ day: 4, kind: 'battle', foes: [{ kind: 'slime_intern' }] }, bossDays)).toBeNull();
  });
  it('the stage holds the first blow for the nameplate; a tap or Skip passes it', () => {
    const { lastStage } = playTrip(start('warden', 'intro'), 5);
    vi.useFakeTimers();
    const intro = { kicker: 'Day 10 · Guardian', title: 'The first guardian of the road', sub: 'Ogre Bouncer' };
    render(<BattleStage battle={lastStage!} kind="boss" title="Day 10" intro={intro} onDone={() => {}} />);
    expect(host.querySelector('[data-intro]')!.textContent).toBe('Day 10 · Guardian The first guardian of the road Ogre Bouncer');
    run(1000);
    expect(host.querySelector('[data-intro]')).toBeTruthy(); // still held at 1 s (1.8 s at 1×)
    run(900);
    expect(host.querySelector('[data-intro]')).toBeNull();
    render(<BattleStage battle={lastStage!} kind="boss" title="Day 10" intro={intro} onDone={() => {}} />);
    reactAct(() => { host.querySelector<HTMLButtonElement>('[data-intro]')!.click(); });
    expect(host.querySelector('[data-intro]')).toBeNull();
  });
});

describe('the build sheet', () => {
  const t = { ...start('stormcaller', 'build').traveler };
  const gifts = ['opening_thunder', 'overloaded', 'iron_resolve', 'bubble'];
  it('each gift says what it does to this traveler, from the fight\'s own numbers', () => {
    expect(giftLines('opening_thunder', t, gifts)).toEqual(['You act first in every battle', 'Chain Lightning: every 2nd action (from your first), level 3']);
    expect(giftLines('overloaded', t, gifts)).toEqual(['Chain Lightning: +2 levels (now 3)']);
    const a = travelerStats(t, gifts).atk, b = travelerStats(t, gifts.filter(g => g !== 'iron_resolve')).atk;
    const [, was, now] = giftLines('iron_resolve', t, gifts)[0]!.match(/^Attack ([\d.]+) → ([\d.]+)$/)!;
    expect([Number(was), Number(now)]).toEqual([Math.round(b * 10) / 10, Math.round(a * 10) / 10].map(v => (Math.abs(v - Math.round(v)) < 0.05 ? Math.round(v) : v)));
    expect(giftLines('bubble', t, gifts)).toEqual([`Each battle opens behind a ${Math.round(t.maxHp * 0.2)} HP shield`]);
  });
  it('the chip opens a dialog with every gift; Close and Escape shut it and focus returns to the chip', () => {
    render(<BuildChip trip={{ traveler: t, gifts }} />);
    const chip = host.querySelector<HTMLButtonElement>('[data-build-chip]')!;
    expect(chip.textContent).toBe('Build · 4 gifts');
    reactAct(() => { chip.click(); });
    const sheet = document.querySelector('[data-build-sheet]')!;
    expect(sheet.getAttribute('role')).toBe('dialog');
    expect([...sheet.querySelectorAll('[data-gift]')].map(li => li.getAttribute('data-gift'))).toEqual(gifts);
    expect(sheet.querySelector('[data-gift="opening_thunder"]')!.textContent).toContain('job gift');
    expect(sheet.querySelector('[data-gift="overloaded"] em')!.textContent).toBe('Plays with Opening Thunder');
    expect(document.activeElement!.textContent).toBe('Close');
    reactAct(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    expect(document.querySelector('[data-build-sheet]')).toBeNull();
    expect(document.activeElement).toBe(chip);
  });
});

describe('H1\'s M2 engine (fh-h1-014): ultimates and the reroll', () => {
  it('the adapter\'s ultimate events (special "ultimate") play the ultimate beat with its name and effect', () => {
    const e = { i: 0, kind: 'damage' as const, actor: 't', target: 'm', amount: 64, special: 'ultimate', text: 'Thunderhead!', hp: [], gift: { id: 'thunderhead', text: 'Thunderhead −64' } };
    expect(beatOf(e)).toEqual({ tone: 'ult', id: 'thunderhead', text: 'Thunderhead −64' });
    expect(beatOf({ ...e, kind: 'ko', gift: { id: 'thunderhead', text: 'Thunderhead ' } })).toEqual({ tone: 'ult', id: 'thunderhead', text: 'Thunderhead' });
    // a real trip: some fight has the ultimate in it, and the stage reads each of its events as the ultimate beat
    let s = start('stormcaller', 'ult'), seen = 0;
    for (let i = 0; i < 500 && s.phase.t !== 'report' && !seen; i++) {
      const p = s.phase;
      if (p.t === 'battle') { const f = expeditionCombat.fight(s.traveler, p.foes, p.seed, s.gifts, s.rescues); seen = f.stage.events.filter(x => x.special === 'ultimate' && beatOf(x)?.tone === 'ult').length; s = fight(s, { fight: () => f }); continue; }
      s = p.t === 'ready' ? roll(s) : p.t === 'fork' ? choose(s, 0) : p.t === 'travel' ? resolve(s) : p.t === 'offer' ? pick(s, 0, { maxHpOf: travelerMaxHp }) : s;
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('the reroll: the card counts the trip\'s rerolls, and the engine redraws once', () => {
    let s = start('stormcaller', 'reroll');
    for (let i = 0; i < 400 && !(s.phase.t === 'offer' && s.phase.offer.kind === 'gift') && s.phase.t !== 'report'; i++) {
      const p = s.phase;
      s = p.t === 'ready' ? roll(s) : p.t === 'fork' ? choose(s, 0) : p.t === 'travel' ? resolve(s) : p.t === 'offer' ? pick(s, 0, { maxHpOf: travelerMaxHp }) : p.t === 'battle' ? fight(s, expeditionCombat) : s;
    }
    if (s.phase.t !== 'offer' || s.phase.offer.kind !== 'gift') throw new Error('no gift offer');
    expect(s.rerolls).toBe(1);
    const onReroll = vi.fn();
    render(<GiftCards options={s.phase.offer.options} owned={s.gifts} onPick={() => {}} rerollsLeft={s.rerolls} onReroll={onReroll} />);
    expect(host.querySelector('[data-reroll]')!.textContent).toBe('Reroll both · 1 left this trip');
    const after = reroll(s);
    expect(after.rerolls).toBe(0);
    expect(reroll(after)).toBe(after); // none left: nothing changes
    if (after.phase.t !== 'offer' || after.phase.offer.kind !== 'gift') throw new Error('not an offer');
    render(<GiftCards options={after.phase.offer.options} owned={after.gifts} onPick={() => {}} rerollsLeft={after.rerolls} onReroll={onReroll} />);
    expect(host.querySelector<HTMLButtonElement>('[data-reroll]')!.disabled).toBe(true);
  });
});

describe('Expedition fights are paced like invasions (Q3 M2: elites and guardians ran up to 35–38 s at 1×)', () => {
  it('every battle, elite and guardian of real trips plays in about 12 s at 1× (the intro included), same events and HP', async () => {
    const { groupBeats } = await import('../../../v04/ui/beats');
    const { INVASION_CAP_MS, paceBeats, stageDelay } = await import('../../../shift/ui/stage/pace');
    const { INTRO_MS, stageAt } = await import('../../../shift/ui/stage/BattleStage');
    const { JOBS } = await import('../../engine/content');
    type Paced = import('../../../shift/ui/stage/pace').PacedBeat;
    const fights: { kind: string; stage: ReturnType<typeof expeditionCombat.fight>['stage'] }[] = [];
    for (const job of Object.keys(JOBS)) for (let k = 0; k < 3; k++) {
      let s = start(job, `pace-${job}-${k}`);
      for (let i = 0; i < 500 && s.phase.t !== 'report'; i++) {
        const p = s.phase;
        if (p.t === 'battle') { const f = expeditionCombat.fight(s.traveler, p.foes, p.seed, s.gifts, s.rescues); fights.push({ kind: p.kind, stage: f.stage }); s = fight(s, { fight: () => f }); continue; }
        s = p.t === 'ready' ? roll(s) : p.t === 'fork' ? choose(s, 0) : p.t === 'travel' ? resolve(s) : p.t === 'offer' ? pick(s, 0, { maxHpOf: travelerMaxHp }) : s;
      }
    }
    expect(fights.some(f => f.kind === 'elite') && fights.some(f => f.kind === 'boss')).toBe(true);
    let worstRaw = 0;
    for (const { kind, stage } of fights) {
      const first = kind === 'battle' ? 450 : INTRO_MS; // elites and guardians open on the nameplate
      const raw = groupBeats(stage.events) as Paced[], paced = paceBeats(raw, stage.units.length, INVASION_CAP_MS, first);
      worstRaw = Math.max(worstRaw, first + raw.length * stageDelay(1));
      expect(first + paced.length * stageDelay(1)).toBeLessThanOrEqual(INVASION_CAP_MS);
      expect(paced.flatMap(b => b.events)).toEqual(stage.events);
      expect(stageAt(stage, paced.flatMap(b => b.events)).hp).toEqual(stageAt(stage, stage.events).hp);
    }
    expect(worstRaw).toBeGreaterThan(INVASION_CAP_MS); // the finding reproduces unpaced
  });
});

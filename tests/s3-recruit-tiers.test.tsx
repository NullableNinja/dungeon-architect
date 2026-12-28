// @vitest-environment jsdom
// v1.0 S3: Recruit tiers at the Monster Mixer (doc 43, Tommy's model), behind the `recruitTiers` switch (on in preview,
// off live). The tier table is data (engine/recruitTiers.ts); prices start from today's Tavern price, so the switch
// moves nothing until E1/Q2 change a number.
import { act as reactAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { hirePrice, hireUnplaced, tavernOffers } from '../src/v04/engine/actions';
import { hireCostFor, recruitLevel } from '../src/v04/engine/roster';
import { postOf } from '../src/v04/engine/dungeon';
import { monsterLevelCap } from '../src/v04/engine/careers';
import { hireTier, RECRUIT_TIERS, tierQuote } from '../src/v04/engine/recruitTiers';
import type { MonsterRarity } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { HiringBoard } from '../src/v04/ui/TavernScreen';
import { keepTrial, sendHome, startTrial, tickTrials, trialsOf, trialsThisRefresh, TRIAL_MAX } from '../src/v04/engine/trials';
import { staffAll } from '../src/v04/engine/staffing';
import { stationedIn } from '../src/v04/engine/dungeon';
import { equip } from '../src/v04/engine/actions';
import { autoEquip } from '../src/v04/engine/equip';
import { applyHires, cheapestSeat, optimiseFor, planHires } from '../src/v04/engine/bulk';
import { promoteDonors, promotePreview } from '../src/v04/engine/roster';
import { dismissOutcome, finishRaid, startRaid } from '../src/v04/engine/raid';
import { autoMergeMonsters } from '../src/v04/engine/staffing';
import { rarityIndex } from '../src/v04/engine/recruit';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { setFeature('recruitTiers', null); document.body.innerHTML = ''; });

const RARITIES: MonsterRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
/** The 20-hour save with one candidate of each rarity, plenty of gold and souls. */
function board(): CompanyState {
  const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'));
  const type = c.tavern.candidates[0]!;
  const candidates = RARITIES.map(() => type);
  return { ...c, gold: 1e15, souls: 1e6, tavern: { ...c.tavern, candidates, offers: undefined, rarities: [...RARITIES] } };
}

describe('the tier table (data for E1/Q2)', () => {
  it('lists the seven tiers in order, and only common to epic are for sale', () => {
    expect(RECRUIT_TIERS.map(t => t.id)).toEqual(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd']);
    expect(RECRUIT_TIERS.filter(t => t.gold).map(t => t.id)).toEqual(['common', 'uncommon', 'rare', 'epic']);
    expect(RECRUIT_TIERS.find(t => t.id === 'legendary')!.line).toBe('Earned: events, the Store, or merge up');
    expect(RECRUIT_TIERS.filter(t => t.way === 'events').map(t => t.line)).toEqual(['Events only', 'Events only']);
  });
  it('quotes: common keeps for the cheapest hire (1.0×, the lead after Q2) at level 1; uncommon at the common price; rare/epic at today’s price, +2/+4 levels, with souls', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const c = board(), type = c.tavern.candidates[0]!, base = recruitLevel(c, 'tavern');
    expect(tierQuote(c, 0)).toEqual({ tier: 'common', gold: Math.round(hirePrice(c) * 1), souls: 0, level: 1, forSale: true });
    expect(tierQuote(c, 1)).toEqual({ tier: 'uncommon', gold: hireCostFor(c, type, 'common'), souls: 0, level: base, forSale: true });
    expect(tierQuote(c, 2)).toEqual({ tier: 'rare', gold: hireCostFor(c, type, 'rare'), souls: 5, level: base + 2, forSale: true });
    expect(tierQuote(c, 3)).toEqual({ tier: 'epic', gold: hireCostFor(c, type, 'epic'), souls: 15, level: base + 4, forSale: true });
    expect(tierQuote(c, 4).forSale).toBe(false);
    expect(tierQuote(c, 5).forSale).toBe(false);
  });
});

describe('hireTier: today’s hire at the tier’s price and level', () => {
  it('a rare recruit: the seat refills as hireUnplaced does, gold and souls go, the level is the tier’s (never over the cap)', () => {
    const c = board(), q = tierQuote(c, 2);
    const next = hireTier(c, 2);
    const plain = hireUnplaced(c, 2);
    expect(next.tavern).toEqual(plain.tavern);
    expect(next.gold).toBe(c.gold - q.gold);
    expect(next.souls).toBe(c.souls - q.souls);
    const m = next.monsters.at(-1)!;
    expect(m.rarity).toBe('rare');
    expect(m.level).toBe(Math.min(q.level, monsterLevelCap(next, m)));
    expect(postOf(next, m.uid)).toBeNull(); // unplaced unless asked
    expect(postOf(hireTier(c, 2, { place: true }), m.uid)).not.toBeNull();
  });
  it('refuses legendary and mythic, and a short purse', () => {
    const c = board();
    expect(() => hireTier(c, 4)).toThrow(/not for sale\. Earned: events, the Store, or merge up/);
    expect(() => hireTier(c, 5)).toThrow(/Events only/);
    expect(() => hireTier({ ...c, souls: 0 }, 3)).toThrow(/souls/);
  });
});

describe('the Recruit board with the switch', () => {
  it('off (live): no tier strip, today’s prices', () => {
    setFeature('recruitTiers', false);
    expect(renderToStaticMarkup(<HiringBoard company={board()} act={() => {}} />)).not.toContain('data-recruit-tiers');
  });
  it('on: the seven-tier strip, a tier line on each card, legendary locked with Open Mergers, and a hire is hireTier', () => {
    setFeature('recruitTiers', true);
    const start = board();
    const live = { c: start };
    let mergers = 0;
    function Live() {
      const [c, setC] = useState(start);
      const act: Act = fn => setC(cur => { live.c = fn(cur); return live.c; });
      return <HiringBoard company={c} act={act} onMergers={() => { mergers++; }} />;
    }
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<Live />));
    expect([...host.querySelectorAll('[data-recruit-tiers] li')].map(li => li.getAttribute('data-tier'))).toEqual(RECRUIT_TIERS.map(t => t.id));
    expect(host.querySelector('[data-tier-of="rare"]')!.textContent).toContain('souls');
    const legend = host.querySelector('[data-rarity="legendary"]')!;
    expect(legend.querySelector('.v4-buy')).toBeNull();
    reactAct(() => legend.querySelector<HTMLButtonElement>('[data-tier-mergers]')!.click());
    expect(mergers).toBe(1);
    expect(host.querySelector('[data-rarity="mythic"] [data-tier-mergers]')).toBeNull();
    expect(host.querySelector('[data-tier-locked="mythic"]')!.textContent).toBe('Events only');
    reactAct(() => host.querySelector<HTMLButtonElement>('[data-rarity="epic"] .v4-buy')!.click());
    expect(live.c).toEqual(hireTier(start, 3, { place: true }));
    reactAct(() => root.unmount());
  });
});

describe('free trial shifts (commons)', () => {
  it('startTrial: free, level 1, not a hire yet, the fee fixed at the start; only commons; at most TRIAL_MAX', () => {
    const c = board(), fee = tierQuote(c, 0).gold;
    const t = startTrial(c, 0, { place: true });
    const m = t.monsters.at(-1)!;
    expect(m.level).toBe(1);
    expect(t.gold).toBe(c.gold);
    expect(t.stats).toEqual(c.stats); // no hire counted, no daily objective
    // the lead's backstop: the seat stays empty until the normal refresh; the other seats keep their recruits
    expect(t.tavern.candidates).toEqual(c.tavern.candidates.slice(1));
    expect(t.tavern.rarities).toEqual(c.tavern.rarities!.slice(1));
    expect(t.tavern.offers).toEqual(tavernOffers(c).slice(1));
    expect(t.tavern.refresh).toBe(c.tavern.refresh);
    expect(trialsOf(t)).toEqual([{ uid: m.uid, fee, raids: 0 }]);
    expect(postOf(t, m.uid)).not.toBeNull(); // at work
    expect(() => startTrial(c, 2)).toThrow(/Only common/);
    // the same common seat again, after a board refresh (one new trial per refresh)
    const commonAt0 = (x: CompanyState): CompanyState => ({ ...x, tavern: { ...c.tavern, refresh: x.tavern.refresh + 1, offers: undefined } });
    let full = c;
    for (let i = 0; i < TRIAL_MAX; i++) full = startTrial(commonAt0(full), 0);
    expect(trialsOf(full)).toHaveLength(TRIAL_MAX);
    expect(() => startTrial(commonAt0(full), 0)).toThrow(/at most/);
  });
  it('tickTrials ends a trial after one raid (to the break room); no trials: the same object', () => {
    const c = board();
    expect(tickTrials(c)).toBe(c);
    const t = startTrial(c, 0, { place: true }), uid = t.monsters.at(-1)!.uid;
    const after = tickTrials(t);
    expect(trialsOf(after)).toEqual([{ uid, fee: trialsOf(t)[0]!.fee, raids: 1, ended: true }]);
    expect(postOf(after, uid)).toBeNull();
    expect(tickTrials(after).trials).toEqual(after.trials); // ended stays ended
  });
  it('finishRaid ticks the trials (S2’s raid.ts, one line)', () => {
    const t = startTrial(board(), 0, { place: true }), uid = t.monsters.at(-1)!.uid;
    const n = postOf(t, uid)!.n;
    const done = finishRaid(startRaid(dismissOutcome(t), n), true);
    expect(trialsOf(done).find(x => x.uid === uid)?.ended).toBe(true);
  });
  it('keepTrial pays the fee and counts the hire; sendHome lets them go for nothing', () => {
    const t = startTrial(board(), 0, { place: true }), uid = t.monsters.at(-1)!.uid, fee = trialsOf(t)[0]!.fee;
    const kept = keepTrial(t, uid);
    expect(kept.gold).toBe(t.gold - fee);
    expect(kept.stats!.hires).toBe((t.stats?.hires ?? 0) + 1);
    expect(kept.trials).toBeUndefined();
    expect(kept.monsters.some(m => m.uid === uid)).toBe(true);
    const gone = sendHome(t, uid);
    expect(gone.gold).toBe(t.gold);
    expect(gone.monsters.some(m => m.uid === uid)).toBe(false);
    expect(gone.trials).toBeUndefined();
    expect(() => keepTrial({ ...t, gold: fee - 1 }, uid)).toThrow(/Not enough gold/);
  });
  it('Optimise for one monster leaves a trial recruit alone (no throw)', () => {
    const t = startTrial(board(), 0), uid = t.monsters.at(-1)!.uid;
    expect(optimiseFor(t, uid)).toEqual({ company: t, swaps: 0 });
  });
  it('until kept: no gear (by hand or Equip best) and no Mergers', () => {
    const t = startTrial(board(), 0), uid = t.monsters.at(-1)!.uid;
    const item = t.inventory[0];
    if (item) expect(() => equip(t, uid, item.uid)).toThrow(/Keep them first/);
    expect(Object.keys(autoEquip(t).company.monsters.find(m => m.uid === uid)!.gear)).toEqual([]);
    const twin = t.monsters.find(m => m.uid !== uid && m.type === t.monsters.at(-1)!.type && (m.rarity ?? 'common') === 'common');
    if (twin) {
      expect(promoteDonors(t, twin.uid).some(m => m.uid === uid)).toBe(false);
      expect(() => promotePreview(t, uid, [twin.uid, twin.uid])).toThrow();
    }
  });
  it('a malformed or stale trials list repairs on read', () => {
    const c = board();
    const bad = { ...c, trials: [null, { uid: 'm:nobody', fee: 1, raids: 0 }, { uid: c.monsters[0]!.uid, fee: -1, raids: 0 }, { uid: c.monsters[1]!.uid, fee: 5.4, raids: 0 }] } as unknown as CompanyState;
    expect(trialsOf(bad)).toEqual([{ uid: c.monsters[1]!.uid, fee: 5, raids: 0 }]);
  });
  it('the board: a common card says Try free; a trial lists Keep and Send home', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    setFeature('recruitTiers', true);
    const start = board();
    const live = { c: start };
    function Live() {
      const [c, setC] = useState(start);
      const act: Act = fn => setC(cur => { live.c = fn(cur); return live.c; });
      return <HiringBoard company={c} act={act} />;
    }
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<Live />));
    const tryBtn = host.querySelector<HTMLButtonElement>('[data-rarity="common"] [data-trial-start]')!;
    expect(tryBtn.textContent).toBe('Try free · one raid');
    reactAct(() => tryBtn.click());
    expect(live.c).toEqual(startTrial(start, 0, { place: true }));
    const uid = live.c.monsters.at(-1)!.uid;
    expect(host.querySelector(`[data-trial="${uid}"]`)!.textContent).toContain('On shift');
    reactAct(() => host.querySelector<HTMLButtonElement>(`[data-trial-keep="${uid}"]`)!.click());
    expect(live.c.trials).toBeUndefined();
    expect(host.querySelector('[data-on-trial]')).toBeNull();
    reactAct(() => root.unmount());
  });
});

describe('auto-merge and trials; best first (v1.0 S3)', () => {
  it('a trial recruit is never a keeper or a donor, and auto-merge does not throw over one', () => {
    const c = board(), type = c.monsters[0]!.type;
    // three bare commons of one type, one of them on trial
    const extra = [0, 1, 2].map(i => ({ ...c.monsters[0]!, uid: `m:x${i}`, type, rarity: 'common' as const, level: 50 + i, gear: {}, keepLoadout: false, career: undefined, renewals: 0 }));
    const t: CompanyState = { ...c, monsters: [...c.monsters, ...extra], trials: [{ uid: 'm:x2', fee: 1, raids: 0 }] };
    const r = autoMergeMonsters(t);
    expect(r.merges.some(mg => mg.keep.uid === 'm:x2' || mg.donors.some(d => d.uid === 'm:x2'))).toBe(false);
    expect(r.company.monsters.some(m => m.uid === 'm:x2')).toBe(true);
  });
  it("order 'best' runs the rarest group first; the default stays cheapest first", () => {
    const c = board();
    const cheap = autoMergeMonsters(c).merges, best = autoMergeMonsters(c, { order: 'best' }).merges;
    if (cheap.length > 1) {
      expect(rarityIndex(best[0]!.from)).toBeGreaterThanOrEqual(rarityIndex(cheap[0]!.from));
      expect(rarityIndex(cheap[0]!.from)).toBeLessThanOrEqual(Math.min(...cheap.map(m => rarityIndex(m.from))));
    }
  });
});

describe('trial pacing and desks (the lead after Q2’s guard)', () => {
  /** The board with a second common seat, so a second trial is possible in one refresh. */
  const two = (): CompanyState => { const c = board(); return { ...c, tavern: { ...c.tavern, rarities: ['common', 'common', ...c.tavern.rarities!.slice(2)] } }; };
  it('one new trial per board refresh; the next refresh allows another', () => {
    const t = startTrial(two(), 0, { place: true });
    expect(trialsThisRefresh(t)).toBe(1);
    expect(() => startTrial(t, 0)).toThrow(/One trial shift per raid/);
    const later = { ...t, tavern: { ...t.tavern, refresh: t.tavern.refresh + 1 } };
    expect(trialsThisRefresh(later)).toBe(0);
    expect(() => startTrial(later, 0)).not.toThrow();
  });
  /** A trial at work, plus one strong spare in the break room (posted nowhere) to fill the desk it frees. */
  const withSpare = () => {
    const t = startTrial(board(), 0, { place: true }), uid = t.monsters.at(-1)!.uid;
    const spare = { ...t.monsters.find(m => m.uid !== uid)!, uid: 'm:spare', level: 400, gear: {}, keepLoadout: false };
    return { t: { ...t, monsters: [...t.monsters, spare] } as CompanyState, uid, n: postOf(t, uid)!.n };
  };
  it('a trial that ends unkept goes off duty; its desk refills at once from idle crew; Post idle passes it over', () => {
    const { t, uid, n } = withSpare();
    expect(postOf(t, 'm:spare')).toBeNull();
    const after = tickTrials(t);
    expect(postOf(after, uid)).toBeNull();
    expect(postOf(after, 'm:spare')?.n).toBe(n); // the freed desk, refilled from the break room
    expect(postOf(staffAll(after).company, uid)).toBeNull(); // off duty until kept
  });
  it('sending a posted trial home refills their desk from idle crew', () => {
    const { t, uid, n } = withSpare();
    const gone = sendHome(t, uid);
    expect(gone.monsters.some(m => m.uid === uid)).toBe(false);
    expect(postOf(gone, 'm:spare')?.n).toBe(n);
  });
});

describe('v0.36.1: tiers live (vouchers, the walkthrough)', () => {
  afterEach(() => { setFeature('intro', null); });
  it('a voucher never buys a tier that is not for sale (legendary and up show no voucher button)', () => {
    setFeature('recruitTiers', true);
    const html = renderToStaticMarkup(<HiringBoard company={{ ...board(), exitVouchers: 2 }} act={() => {}} />);
    const card = (r: string) => html.split('<article').find(x => x.includes(`data-rarity="${r}" class="v4-candidate`))!.split('</article>')[0]!;
    expect(card('legendary')).not.toContain('data-voucher-hire');
    expect(card('mythic')).not.toContain('data-voucher-hire');
    expect(card('rare')).toContain('data-voucher-hire');
  });
  it('during the Dungeon 1 walkthrough a common is a plain hire (no trial), so b4 stays done', () => {
    setFeature('recruitTiers', true); setFeature('intro', true);
    const start: CompanyState = { ...board(), intro: { beat: 'b4' } as unknown as CompanyState['intro'] };
    const html = renderToStaticMarkup(<HiringBoard company={start} act={() => {}} />);
    expect(html).not.toContain('data-trial-start');
    const live = { c: start };
    function Live() {
      const [c, setC] = useState(start);
      const act: Act = fn => setC(cur => { live.c = fn(cur); return live.c; });
      return <HiringBoard company={c} act={act} />;
    }
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<Live />));
    reactAct(() => host.querySelector<HTMLButtonElement>('[data-rarity="common"] .v4-buy')!.click());
    expect(live.c).toEqual(hireTier(start, 0)); // a real hire, unplaced for the "post X" beat
    expect(trialsOf(live.c)).toEqual([]);
    reactAct(() => root.unmount());
  });
});

describe('bulk hire with tiers live (the lead, after Tommy: "why can\'t I bulk buy anymore?")', () => {
  const save = (name: string): CompanyState => ({ ...decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')), gold: 1e15 });
  const plainOnly = (c: CompanyState, uids: string[]) => uids.every(u => ['common', 'uncommon'].includes(c.monsters.find(m => m.uid === u)!.rarity ?? 'common'));
  for (const name of ['3h', '8h']) for (const size of ['10', 'max'] as const) {
    it(`${name} save, ×${size}: plain hires only (common and uncommon), the existing desk check, all through one order`, () => {
      const c = save(name);
      const p = planHires(c, size, { plain: true });
      const run = applyHires(c, size, { plain: true });
      expect(run.hired.length).toBe(p.n);
      expect(plainOnly(run.company, run.hired.map(m => m.uid))).toBe(true);
      if (size === 'max') expect(run.hired.length).toBeLessThanOrEqual(Math.max(0, p.openDesks - p.idle)); // never over-hires
      expect(trialsOf(run.company)).toEqual([]); // real hires, not trials
    });
  }
  it('the cheapest plain seat skips rare and up; with no plain seat on the board the order is empty', () => {
    const c = board();
    expect(['common', 'uncommon']).toContain(c.tavern.rarities![cheapestSeat(c, true)]);
    const rareOnly = { ...c, tavern: { ...c.tavern, rarities: c.tavern.rarities!.map(() => 'rare' as const) } };
    expect(cheapestSeat(rareOnly, true)).toBe(-1);
    expect(planHires(rareOnly, 'max', { plain: true }).n).toBe(0);
  });
  it('the board shows the ×1 / ×10 / Max control again (plain), with its coach target; a candidate card carries mixer-recruit', () => {
    setFeature('recruitTiers', true);
    const html = renderToStaticMarkup(<HiringBoard company={save('8h')} act={() => {}} />);
    expect(html).toContain('data-intro="mixer-hire"');
    expect(html).toContain('data-bulk-plain="true"');
    expect(html).toContain('Plain hires, common and uncommon.');
    expect((html.match(/data-intro="mixer-recruit"/g) ?? []).length).toBe(1);
  });
});

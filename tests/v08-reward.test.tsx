import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { grantItem } from '../src/v04/engine/actions';
import { CONTENT } from '../src/v04/engine/content';
import { CONTRACT, MYTHIC_CONTRACT } from '../src/v04/engine/data07';
import { claimIncome } from '../src/v04/engine/dungeon';
import { hireContract as signHire, mythicContract as signMythic, promoteMonster } from '../src/v04/engine/roster';
// v0.8 WP-07 gates contracts on finished art; these reveal tests are about the reveal, so every type counts as art-ready.
const artReady = { artReady: () => true };
const hireContract = (c: CompanyState) => signHire(c, artReady);
const mythicContract = (c: CompanyState) => signMythic(c, artReady);
import { openChest } from '../src/v04/engine/treasury';
import type { MonsterInstance } from '../src/v04/engine/types';
import { chestMoment, claimMoment, contractMoment, diffReward, isRareBeat, mergerMoment, postText, rewardItems } from '../src/v04/ui/reward/moments';
import { RewardReveal, timeline } from '../src/v04/ui/reward/RewardReveal';
import { peekRewards, registerHost, resetRewards, showReward, withReward } from '../src/v04/ui/reward/store';
import { HiringContractCard } from '../src/v04/ui/RosterUi';

const close = () => {};
afterEach(() => resetRewards());

const rich = (): CompanyState => ({ ...newCompany('reward-kit'), gems: 5000, gold: 1e7 });
const trio = (): CompanyState => {
  const c = rich();
  const extra: MonsterInstance[] = [
    { uid: 'm:a', type: 'goblin_grunt', level: 7, xp: 0, gear: {}, name: 'Keeper', rarity: 'rare' },
    { uid: 'm:b', type: 'goblin_grunt', level: 12, xp: 0, gear: {}, name: 'Donor B', rarity: 'rare' },
    { uid: 'm:c', type: 'goblin_grunt', level: 3, xp: 0, gear: {}, name: 'Donor C', rarity: 'rare' },
  ];
  return { ...c, monsters: [...c.monsters, ...extra] };
};

describe('v0.8 WP-06 moment builders', () => {
  it('a Hiring Contract reveal names the recruit, its rarity and its post', () => {
    const before = rich(), after = hireContract(before);
    const m = contractMoment(before, after)!;
    const recruit = after.monsters.at(-1)!;
    expect(m.kind).toBe('contract');
    expect(m.rarity).toBe('legendary');
    expect(m.monster!.uid).toBe(recruit.uid);
    expect(m.monster!.name).toBe(recruit.name);
    expect(m.monster!.post).toMatch(/^posted to (the Heart|the Mini-boss room|the Mid-boss room|Minion room \d+) · /);
    expect(m.subtitle).toContain(`${recruit.name} joined`);
    expect(before.gems - after.gems).toBe(CONTRACT.gems);
  });
  it('a Mythic Contract is a mythic beat; an unposted monster is in the break room', () => {
    const before = rich(), after = mythicContract(before);
    const m = contractMoment(before, after)!;
    expect(m.rarity).toBe('mythic');
    expect(m.title).toBe('Mythic Contract signed');
    expect(before.gems - after.gems).toBe(MYTHIC_CONTRACT.gems);
    const benched: CompanyState = { ...after, dungeons: after.dungeons.map(d => ({ ...d, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])), bosses: { mini: [], mid: [], final: [] } })) };
    expect(postText(benched, m.monster!.uid)).toBe('in the break room');
  });
  it('a Merger shows both donors and fills the stars from rare (3) to epic (4)', () => {
    const before = trio(), after = promoteMonster(before, 'm:a', ['m:b', 'm:c']);
    const m = mergerMoment(before, after, 'm:a')!;
    expect(m.kind).toBe('merger');
    expect(m.rarity).toBe('epic');
    expect(m.donors!.map(d => d.name).sort()).toEqual(['Donor B', 'Donor C']);
    expect(m.stars).toEqual({ from: 3, to: 4 });
  });
  it('chest cards are ordered rarest LAST and the beat takes the best rarity', () => {
    const def = CONTENT.gear[0]!.id;
    let c = newCompany('chest-order');
    for (const r of ['legendary', 'common', 'rare', 'uncommon'] as const) c = grantItem(c, def, r);
    const cards = rewardItems(c.inventory);
    expect(cards.map(x => x.rarity)).toEqual(['common', 'uncommon', 'rare', 'legendary']);
    const m = chestMoment('Supply Crate', c.inventory);
    expect(m.rarity).toBe('legendary');
    expect(isRareBeat(m.rarity)).toBe(true);
    expect(isRareBeat('uncommon')).toBe(false);
  });
  it('a claim tallies currency gains and any items from a free chest', () => {
    const before = rich();
    const after = openChest({ ...before, gems: before.gems + 25 }, 'rare', { free: true }).company;
    const m = claimMoment(before, after, { key: 'page:test', title: 'Page complete', stamp: 'CASE CLOSED' })!;
    expect(m.amounts).toEqual([{ id: 'gems', label: 'Gems', value: 25 }]);
    expect(m.items!.length).toBe(diffReward(before, after).items.length);
    expect(m.items!.length).toBeGreaterThan(0);
    expect(m.stamp).toBe('CASE CLOSED');
    expect(claimMoment(before, before, { key: 'nothing', title: 'x' })).toBeNull();
  });
  it('a supervisor Collect is a collect moment with a COLLECTED stamp', () => {
    const c = rich();
    const d = c.dungeons[0]!;
    const managed: CompanyState = { ...c, dungeons: [{ ...d, cleared: true, manager: { level: 3 }, lastClaim: 0, staffAtClaim: 1, bosses: { ...d.bosses, final: [c.monsters[0]!.uid] } }] };
    const after = claimIncome(managed, d.n, 3 * 3600_000, (x) => x);
    const m = claimMoment(managed, after, { kind: 'collect', key: 'collect:t', title: 'Collected' });
    expect(m?.kind).toBe('collect');
    expect(m?.stamp).toBe('COLLECTED');
    expect(m?.amounts?.some(a => a.id === 'gold' && a.value > 0)).toBe(true);
  });
});

describe('v0.8 WP-06 reward queue', () => {
  it('withReward queues one moment even when StrictMode runs the updater twice', () => {
    const off = registerHost();
    const fn = withReward(hireContract, contractMoment);
    const c = rich();
    const a = fn(c), b = fn(c);
    expect(a.monsters.at(-1)!.uid).toBe(b.monsters.at(-1)!.uid);
    expect(peekRewards()).toHaveLength(1);
    expect(peekRewards()[0]!.kind).toBe('contract');
    off();
    expect(peekRewards()).toHaveLength(0);
  });
  it('an action that throws plays no reward', () => {
    const off = registerHost();
    const fn = withReward(hireContract, contractMoment);
    expect(() => fn({ ...rich(), gems: 0 })).toThrow(/gems/);
    expect(peekRewards()).toHaveLength(0);
    off();
  });
  it('with no host mounted the moment is dropped but onClose still runs (the Treasury unlocks)', () => {
    const onClose = vi.fn();
    expect(showReward({ key: 'lonely', kind: 'claim', title: 'x', onClose })).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('v0.8 WP-06 RewardReveal', () => {
  it('the contract reveal shows the portrait, rarity, name and post', () => {
    const before = rich(), after = hireContract(before);
    const m = contractMoment(before, after)!;
    const html = renderToStaticMarkup(<RewardReveal moment={m} onClose={close} instant />);
    expect(html).toContain('data-kind="contract"');
    expect(html).toContain('rw-envelope');
    expect(html).toContain('rw-seal');
    expect(html).toContain('rw-standee');
    expect(html).toMatch(/v5-mon/);
    expect(html).toContain('>Legendary<');
    expect(html).toContain(m.monster!.name);
    expect(html).toMatch(/data-reward-post="true">Lv \d+ · Posted to /);
    expect(html).toContain('Welcome aboard');
  });
  it('instant (reduced motion / skipped) shows the final tally, no confetti and the actions', () => {
    const m = { key: 'k', kind: 'claim' as const, title: 'Objective filed', stamp: 'FILED', rarity: 'legendary' as const, amounts: [{ id: 'gems' as const, label: 'Gems', value: 1234 }] };
    const html = renderToStaticMarkup(<RewardReveal moment={m} onClose={close} instant />);
    expect(html).toContain('data-skip="true"');
    expect(html).toContain('data-done="true"');
    expect(html).toContain('+1.2K');
    expect(html).not.toContain('rw-confetti');
    expect(html).toMatch(/class="rw-stamp"[^>]*data-art="true"><img src="[^"]*stamp-filed/); // the inked FILED stamp (v1-wire)
  });
  it('animated: tally starts at 0, actions wait, rare-and-up throws paper confetti, chest cards flip in order', () => {
    const def = CONTENT.gear[0]!.id;
    let c = newCompany('anim');
    for (const r of ['epic', 'common', 'rare'] as const) c = grantItem(c, def, r);
    const m = { ...chestMoment('Rare Chest', c.inventory), amounts: [{ id: 'gold' as const, label: 'Gold', value: 50 }] };
    const html = renderToStaticMarkup(<RewardReveal moment={m} onClose={close} />);
    expect(html).toContain('data-done="false"');
    expect(html).toContain('+0');
    expect(html).toContain('rw-confetti');
    expect(html.match(/<i style="--dx/g)?.length).toBeLessThanOrEqual(24);
    const order = [...html.matchAll(/class="rw-card" data-rarity="(\w+)"/g)].map(x => x[1]);
    expect(order).toEqual(['common', 'rare', 'epic']);
    const t = timeline(m);
    const delays = [...html.matchAll(/rw-card-inner" style="animation-delay:(\d+)ms/g)].map(x => Number(x[1]));
    expect(delays).toEqual([t.itemsAt, t.itemsAt + t.step, t.itemsAt + 2 * t.step]);
    expect(t.done).toBeGreaterThan(delays.at(-1)!);
  });
  it('the Executive search card still renders its Sign buttons', () => {
    const html = renderToStaticMarkup(<HiringContractCard company={rich()} act={() => {}} />);
    expect(html).toContain(`Sign · ${CONTRACT.gems} gems`);
    expect(html).toContain(`Sign · ${MYTHIC_CONTRACT.gems} gems`);
  });
});

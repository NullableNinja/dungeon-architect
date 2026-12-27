import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { refreshTavern } from '../src/v04/engine/actions';
import { CareerPanel, GradeBadge } from '../src/v04/ui/CareerPanel';
import { HiringContractCard, PromotePanel, RarityBadge, rarityFrameClass } from '../src/v04/ui/RosterUi';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { MonsterSprite } from '../src/v04/ui/art05';
import { V07_MONSTER_IDS, type MonsterInstance } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';

const act: Act = () => {};
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const withMonster = (c: CompanyState, over: Partial<MonsterInstance>): CompanyState => ({ ...c, monsters: c.monsters.map(m => (m.uid === 'm:1' ? { ...m, ...over } : m)) });
const first = (c: CompanyState) => c.monsters[0]!;

describe('v0.7 CareerPanel', () => {
  it('shows the grade and how far away career paths are for an Intern', () => {
    const c = newCompany('ui');
    const html = renderToStaticMarkup(<CareerPanel company={c} monster={first(c)} act={act} />);
    expect(html).toContain('Intern');
    expect(html).toMatch(/Career paths open at Lv 10/);
    expect(html).not.toMatch(EMOJI);
  });
  it('offers the three paths at Associate', () => {
    const c = withMonster(newCompany('ui'), { level: 10 });
    const html = renderToStaticMarkup(<CareerPanel company={c} monster={first(c)} act={act} />);
    expect(html).toContain('Choose your career path');
    expect(html.match(/data-path=/g)).toHaveLength(3);
    expect(html).toContain('Safety Inspector');
    expect(html).toContain('Associate');
  });
  it('shows the current path, stars and a respec list', () => {
    const c = withMonster(newCompany('ui'), { level: 12, career: 'enforcer', renewals: 2 });
    const html = renderToStaticMarkup(<CareerPanel company={c} monster={first(c)} act={act} initialMode="respec" />);
    expect(html).toContain('data-career="enforcer"');
    expect(html).toContain('data-stars="2"');
    expect(html).toContain('data-respec');
    expect(html.match(/data-path=/g)).toHaveLength(2);
  });
  it('offers Career Renewal at the cap with a confirmation of what is kept', () => {
    const c = withMonster({ ...newCompany('ui'), souls: 10, buyouts: 1 }, { level: 25, career: 'enforcer' }); // v0.9 C-3: after the first buyout
    expect(renderToStaticMarkup(<CareerPanel company={c} monster={first(c)} act={act} />)).toMatch(/Career Renewal · 50 souls/);
    const html = renderToStaticMarkup(<CareerPanel company={c} monster={first(c)} act={act} initialMode="renew" />);
    expect(html).toContain('data-renew-confirm');
    expect(html).toMatch(/optional/i);
    expect(html).toMatch(/Kept:.*name, look, personality, gear, career path and loadout pin/);
    expect(html).toMatch(/disabled=""[^>]*>Renew contract/); // 10 of 50 souls
  });
  it('GradeBadge renders a plaque per grade', () => {
    expect(renderToStaticMarkup(<GradeBadge level={100} />)).toContain('Principal');
    expect(renderToStaticMarkup(<GradeBadge level={100} compact />)).toContain('data-grade="5"');
  });
});

describe('v0.7 tavern, contracts and promotion UI', () => {
  it('the Monster Mixer\u2019s Recruit shows a rarity badge and a tiered price on each candidate, and the contracts', () => {
    let c: CompanyState = { ...newCompany('tav'), rank: 6, gold: 1e6, gems: 200, prefs: { autoEquip: true, showAllFeatures: true } }; // v0.8 rollout: contracts open after D3
    c = { ...c, tavern: refreshTavern(c) };
    const html = renderToStaticMarkup(<CrewScreen company={c} act={act} />); // v1.0 S3: hiring and contracts are the Monster Mixer's Recruit section
    expect(html.match(/data-candidate=/g)).toHaveLength(3);
    expect(html.match(/v7-rarity-badge/g)!.length).toBeGreaterThanOrEqual(3);
    expect(html).toContain('data-hiring-contracts');
    expect(html).toContain('Hiring Contract');
    expect(html).toContain('Mythic Contract');
    expect(html).not.toMatch(EMOJI);
  });
  it('contract card disables what you cannot afford and shows pity', () => {
    const html = renderToStaticMarkup(<HiringContractCard company={{ ...newCompany('c'), gems: 200, contractPity: 2 }} act={act} />);
    expect(html).toMatch(/guarantees a type you do not have yet/);
    expect(html).toMatch(/disabled=""[^>]*>Sign · 600 gems/);
  });
  it('PromotePanel lists same-type duplicates and previews the result', () => {
    const c0 = newCompany('promo');
    const dupes: MonsterInstance[] = [{ uid: 'm:a', type: 'goblin_grunt', level: 9, xp: 0, gear: {}, name: 'Ada', rarity: 'common' }, { uid: 'm:b', type: 'goblin_grunt', level: 2, xp: 0, gear: {}, name: 'Bo', rarity: 'common', keepLoadout: true }];
    const c: CompanyState = { ...c0, gold: 1e6, monsters: [...c0.monsters, ...dupes] };
    const html = renderToStaticMarkup(<PromotePanel company={c} monster={first(c)} act={act} initialPick={['m:a', 'm:b']} />);
    expect(html).toContain('data-promote="uncommon"');
    expect(html).toContain('data-donor="m:a"');
    expect(html).toMatch(/Pinned/);
    expect(html).toContain('data-promote-preview');
    expect(html).toMatch(/Lv 9/);
    const epic = withMonster(c, { rarity: 'epic' });
    expect(renderToStaticMarkup(<PromotePanel company={epic} monster={first(epic)} act={act} />)).toMatch(/Epic at most/);
  });
  it('rarity badge and frame class', () => {
    expect(renderToStaticMarkup(<RarityBadge rarity="mythic" />)).toContain('Mythic');
    expect(rarityFrameClass({ type: 'dragon_cfo' })).toBe('v7-rarity-frame rarity-legendary');
  });
  it('every new type renders a placeholder sprite without art', () => {
    for (const type of V07_MONSTER_IDS) {
      const html = renderToStaticMarkup(<MonsterSprite look={type} type={type} />);
      expect(html, type).toContain('v5-mon-fallback');
    }
  });
});

describe('E9 automatic careers: the first change of path is free (S5)', () => {
  it('first change: "Change path · Free", options enabled and marked Free with no gems; later changes cost gems', async () => {
    const { RESPEC_GEMS } = await import('../src/v04/engine/careers');
    const free = withMonster({ ...newCompany('ui'), gems: 0 }, { level: 12, career: 'enforcer', careerChanges: 0 });
    expect(renderToStaticMarkup(<CareerPanel company={free} monster={first(free)} act={act} />)).toContain('Change path · Free');
    const html = renderToStaticMarkup(<CareerPanel company={free} monster={first(free)} act={act} initialMode="respec" />);
    expect(html.match(/data-path="[^"]+"(?![^>]*disabled)/g)).toHaveLength(2);
    expect(html.match(/<em>Free<\/em>/g)).toHaveLength(2);
    const paid = withMonster({ ...newCompany('ui'), gems: 0 }, { level: 12, career: 'enforcer', careerChanges: 1 });
    expect(renderToStaticMarkup(<CareerPanel company={paid} monster={first(paid)} act={act} />)).toContain(`Change path · ${RESPEC_GEMS} gems`);
    const locked = renderToStaticMarkup(<CareerPanel company={paid} monster={first(paid)} act={act} initialMode="respec" />);
    expect(locked.match(/<button[^>]*disabled=""[^>]*data-path=|data-path="[^"]+"[^>]*disabled=""/g)).toHaveLength(2);
  });
});

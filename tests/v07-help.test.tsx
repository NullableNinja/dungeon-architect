import { describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { albumPage } from '../src/v04/engine/album';
import { BUYOUT, buyoutShares } from '../src/v04/engine/buyout';
import { CAREER_UNLOCK_LEVEL, renewalCost } from '../src/v04/engine/careers';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { CONTRACT, MYTHIC_CONTRACT, PROMOTE } from '../src/v04/engine/data07';
import { DAILY_REWARD } from '../src/v04/engine/daily';
import { DIRECTOR_TUNING, directorLevelCost } from '../src/v04/engine/directors';
import { AUDIT, auditEntryFee } from '../src/v04/engine/audit';
import { promoteFee } from '../src/v04/engine/roster';
import { NODES_PER_BRANCH, talentCost } from '../src/v04/engine/talents';
import type { ItemInstance, MonsterInstance } from '../src/v04/engine/types';
import {
  EXPLAINERS, EXPLAINER_IDS, GLOSSARY, GLOSSARY_TERMS, HANDBOOK, LIMITS, PAGE_IDS, PLACEHOLDER, V07_EXPLAINER_IDS, V07_GLOSSARY_TERMS, V07_PAGE_IDS,
  glossaryLine, handbookPage, mergeHandbook, type ExplainerId,
} from '../src/v04/ui/help/handbook';
import { V07_EXPLAINER_THRESHOLDS, V07_SCREEN_EXPLAINERS, explainerDue, markAllSeen, markSeen, v07ExplainerFor, type HelpScreen } from '../src/v04/ui/help/seen';
import { EXPLAINER_PAGE, ScreenExplainer } from '../src/v04/ui/help/Help';
import { V2_ACTIVE } from './econGate';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { partnerRules } from '../src/v04/engine/buyout';

const noop = () => {};
const SCREENS: HelpScreen[] = ['home', 'crew', 'gear', 'hire', 'company'];
/** A company past the guided raid with nothing seen but the orientation. */
const veteran = (patch: Partial<CompanyState> = {}): CompanyState => {
  const c = newCompany('v07-help');
  // v0.8 WP-04: forks and cards now queue on Home too; this fixture has read them.
  // v0.8 rollout: these tests check each trigger with every department open (tests/v08-unlocks covers the gating).
  return { ...c, counters: { ...c.counters, raids: 5 }, seen: ['orientation', 'forks', 'cards'], prefs: { autoEquip: true, showAllFeatures: true }, ...patch };
};
/** A brand-new company: the coach tour is running. */
const rookie = (patch: Partial<CompanyState> = {}): CompanyState => ({ ...newCompany('v07-help'), seen: [], prefs: { autoEquip: true, showAllFeatures: true }, ...patch });
const clone = (m: MonsterInstance, uid: string, patch: Partial<MonsterInstance> = {}): MonsterInstance => ({ ...m, uid, ...patch });
const withCleared = (c: CompanyState, deepest: number): CompanyState =>
  ({ ...c, dungeons: Array.from({ length: deepest }, (_, i) => ({ ...c.dungeons[0]!, n: i + 1, cleared: true })) });
const item = (level: number): ItemInstance => ({ uid: `i:${level}`, defId: 'x', rarity: 'common', level });
const filed = (n: number) => Object.fromEntries(albumPage('knight').cards.slice(0, n).map(id => [id, 1]));
const trio = (c: CompanyState, n = 3, patch: Partial<MonsterInstance> = {}) => {
  const goblin = c.monsters.find(m => m.type === 'goblin_grunt')!;
  return [...c.monsters.filter(m => m.type !== 'goblin_grunt'), ...Array.from({ length: n }, (_, i) => clone(goblin, `g:${i}`, patch))];
};

describe('v0.7 handbook copy', () => {
  it('every new page id is in PAGE_IDS and the Handbook, with copy within the limits', () => {
    expect(V07_PAGE_IDS.length).toBe(9);
    for (const id of V07_PAGE_IDS) {
      expect(PAGE_IDS).toContain(id);
      const p = PLACEHOLDER.pages.find(x => x.id === id);
      expect(p, id).toBeDefined();
      expect(HANDBOOK.some(x => x.id === id), id).toBe(true);
      for (const [field, max] of [['title', LIMITS.pageTitle], ['body', LIMITS.pageBody], ['example', LIMITS.pageExample]] as const) {
        expect(p![field].trim(), `${id}.${field}`).not.toBe('');
        expect(p![field].length, `${id}.${field}`).toBeLessThanOrEqual(max);
      }
    }
    expect(new Set(PAGE_IDS).size).toBe(PAGE_IDS.length);
  });
  it('every new explainer and glossary term has copy within the limits, and every explainer links a real page', () => {
    for (const id of V07_EXPLAINER_IDS) {
      expect(EXPLAINER_IDS).toContain(id);
      expect(PLACEHOLDER.explainers[id].title.trim(), id).toBeTruthy();
      expect(PLACEHOLDER.explainers[id].body.trim(), id).toBeTruthy();
      expect(PLACEHOLDER.explainers[id].title.length, id).toBeLessThanOrEqual(LIMITS.explainerTitle);
      expect(PLACEHOLDER.explainers[id].body.length, id).toBeLessThanOrEqual(LIMITS.explainerBody);
    }
    for (const id of EXPLAINER_IDS) expect(PAGE_IDS, id).toContain(EXPLAINER_PAGE[id]);
    expect([...V07_GLOSSARY_TERMS].sort()).toEqual(['Briefing streak', 'Contract', 'Director', 'Mastery', 'Merger', 'Pity', 'Renewal star', 'Shares', 'Talent', 'Tenure', 'Title']); // v0.8 WP-14 renames
    for (const term of V07_GLOSSARY_TERMS) {
      expect(GLOSSARY_TERMS).toContain(term);
      expect(GLOSSARY[term]?.trim(), term).toBeTruthy();
      expect(PLACEHOLDER.glossary[term].length, term).toBeLessThanOrEqual(LIMITS.glossary);
    }
    expect(glossaryLine('promotion (monster)')).toBe(GLOSSARY.Merger); // v0.8 WP-14: the old word still finds the renamed term
    expect(glossaryLine('briefing streak')).toBe(GLOSSARY['Briefing streak']);
  });
  it.skipIf(V2_ACTIVE)('the numbers in the copy are the engine’s', () => {
    const page = (id: (typeof V07_PAGE_IDS)[number]) => { const p = PLACEHOLDER.pages.find(x => x.id === id)!; return `${p.body} ${p.example}`; };
    expect(page('strategy_board')).toContain(`Nodes cost ${talentCost(0)}, ${talentCost(1)}, then ${talentCost(2)} souls`);
    expect(page('strategy_board')).toContain(`${NODES_PER_BRANCH} nodes`);
    expect(page('case_files')).toContain(`holds ${albumPage('knight').cards.length} cards`);
    expect(page('daily_briefing')).toContain(`pays ${DAILY_REWARD.perObjective} gems`);
    expect(page('daily_briefing')).toContain(`day ${DAILY_REWARD.streakDays} pays ${3 * DAILY_REWARD.perObjective + DAILY_REWARD.streakGems} gems`);
    expect(page('directors')).toContain(`Level 2 costs ${directorLevelCost(1)} souls`);
    expect(page('directors')).toContain(`+${DIRECTOR_TUNING.tenurePct}% stats`);
    expect(page('item_audits')).toContain(`costs ${auditEntryFee({ rarity: 'common', mastery: 0 })} bones`);
    expect(page('item_audits')).toContain(`Up to ${AUDIT.crewMax} monsters`);
    expect(page('ranked_monsters')).toContain(`costs ${promoteFee({ rank: 1 }, 'common')} gold`);
    expect(page('ranked_monsters')).toContain(`up to ${PROMOTE.maxRarity}`);
    expect(page('contracts')).toContain(`${CONTRACT.gems} gems for a legendary`);
    expect(page('contracts')).toContain(`${MYTHIC_CONTRACT.gems} gems for a mythic`);
    expect(page('careers')).toContain(`Renew for ${renewalCost(0)} souls`);
    expect(page('careers')).toContain(`(level ${CAREER_UNLOCK_LEVEL})`);
    const first = buyoutShares(withCleared(newCompany('s'), BUYOUT.unlockDungeon));
    expect(page('buyout')).toContain(`dungeon ${BUYOUT.unlockDungeon}: ${first} shares, +${first * BUYOUT.sharePct}%`);
    expect(GLOSSARY.Contract).toContain(`${CONTRACT.gems} for a legendary, ${MYTHIC_CONTRACT.gems} for a mythic`);
  });
  // Economy v2 twin (lead ruling 2026-12-26, Q2 20261226-claude-v1-q2-033): under v2 the partner copy states v2's partner
  // numbers (partnerRules(): +3% a partner, option D's offers), so today's BUYOUT numbers in the test no longer hold.
  //   The Handbook's words are fixed when its module loads (copyRules), so this twin runs where v2 is in force at load:
  //   the v2 and ship gate runs (tools/sim/vitest.econv2-on.config.ts, vitest.ship.config.ts).
  it.runIf(V2_ACTIVE)('under economy v2 the buyout page states v2\u2019s first offer and partner bonus', () => {
    ECON_V2.enabled = true;
    try {
      const page = (id: (typeof V07_PAGE_IDS)[number]) => { const x = PLACEHOLDER.pages.find(y => y.id === id)!; return `${x.body} ${x.example}`; };
      const p = partnerRules(), first = buyoutShares(withCleared(newCompany('s'), p.unlockDungeon));
      expect(first).toBeGreaterThan(0);
      expect(page('buyout')).toContain(`+${p.sharePct}%`);
      expect(page('buyout')).toContain(`dungeon ${p.unlockDungeon}: ${first} shares, +${first * p.sharePct}%`);
    } finally { resetEconV2Override(); }
  });
  it('no emoji in the new copy', () => {
    const v07 = JSON.stringify({
      pages: PLACEHOLDER.pages.filter(p => (V07_PAGE_IDS as readonly string[]).includes(p.id)),
      explainers: V07_EXPLAINER_IDS.map(id => PLACEHOLDER.explainers[id]),
      glossary: V07_GLOSSARY_TERMS.map(t => PLACEHOLDER.glossary[t]),
    });
    expect(/\p{Extended_Pictographic}/u.test(v07)).toBe(false);
  });
});

describe('handbook.json validation covers the v0.7 ids', () => {
  it('the ChatGPT resource list (docs/25, row B2) names every new id and term', () => {
    const doc: string = readFileSync(new URL('../docs/25_CHATGPT_RESOURCE_LIST.md', import.meta.url), 'utf8');
    const row = doc.split('\n').find(l => l.startsWith('| B2 '))!;
    for (const id of [...V07_PAGE_IDS, ...V07_EXPLAINER_IDS]) expect(row, id).toContain(`\`${id}\``);
    for (const term of V07_GLOSSARY_TERMS) expect(row, term).toContain(term);
  });
  it('accepts new pages, explainers and glossary terms', () => {
    const merged = mergeHandbook({
      pages: V07_PAGE_IDS.map(id => ({ id, title: `T ${id}`, body: `Body for ${id}.`, example: `Example for ${id}.` })),
      explainers: V07_EXPLAINER_IDS.map(id => ({ id, title: `E ${id}`, body: `Explainer for ${id}.` })),
      glossary: Object.fromEntries(V07_GLOSSARY_TERMS.map(t => [t.toLowerCase(), `Means ${t}.`])),
    });
    expect(merged.problems).toEqual([]);
    for (const id of V07_PAGE_IDS) expect(merged.pages.find(p => p.id === id)?.title).toBe(`T ${id}`);
    for (const id of V07_EXPLAINER_IDS) expect(merged.explainers[id].body).toBe(`Explainer for ${id}.`);
    for (const t of V07_GLOSSARY_TERMS) expect(merged.glossary[t]).toBe(`Means ${t}.`);
    expect(merged.pages.map(p => p.id)).toEqual([...PAGE_IDS]);
  });
  it('still rejects over-long v0.7 entries and keeps their placeholders', () => {
    const merged = mergeHandbook({
      pages: [{ id: 'buyout', title: 'Buyout', body: 'x'.repeat(LIMITS.pageBody + 1), example: 'y' }],
      explainers: [{ id: 'careers', title: 'x'.repeat(LIMITS.explainerTitle + 1), body: 'y' }],
      glossary: { Pity: 'z'.repeat(LIMITS.glossary + 1) },
    });
    expect(merged.problems.length).toBe(3);
    expect(merged.pages.find(p => p.id === 'buyout')).toEqual(PLACEHOLDER.pages.find(p => p.id === 'buyout'));
    expect(merged.explainers.careers).toEqual(PLACEHOLDER.explainers.careers);
    expect(merged.glossary.Pity).toBe(PLACEHOLDER.glossary.Pity);
    expect(handbookPage('contracts').title).toBe(PLACEHOLDER.pages.find(p => p.id === 'contracts')!.title);
  });
});

describe('v0.7 explainer triggers', () => {
  const cases: [ExplainerId, Partial<CompanyState> | ((c: CompanyState) => Partial<CompanyState>), Partial<CompanyState> | ((c: CompanyState) => Partial<CompanyState>)][] = [
    ['strategy_board', { souls: talentCost(0) }, { souls: talentCost(0) - 1 }],
    ['case_files', { album: filed(V07_EXPLAINER_THRESHOLDS.caseFilesCards) }, { album: filed(V07_EXPLAINER_THRESHOLDS.caseFilesCards - 1) }],
    ['daily_briefing', { rank: 2 }, { rank: 1 }],
    ['directors', { directors: [{ id: 'basement', level: 1, tenure: 0 }] }, { directors: [] }],
    ['item_audits', { inventory: [item(V07_EXPLAINER_THRESHOLDS.auditItemLevel)] }, { inventory: [item(V07_EXPLAINER_THRESHOLDS.auditItemLevel - 1)] }],
    ['ranked_monsters', c => ({ monsters: trio(c) }), c => ({ monsters: trio(c, 2) })],
    ['careers', c => ({ monsters: c.monsters.map((m, i) => (i ? m : { ...m, level: CAREER_UNLOCK_LEVEL })) }), c => ({ monsters: c.monsters.map(m => ({ ...m, level: CAREER_UNLOCK_LEVEL - 1 })) })],
    ['buyout', c => withCleared(c, BUYOUT.unlockDungeon), c => withCleared(c, BUYOUT.unlockDungeon - 1)],
  ];
  const apply = (c: CompanyState, p: Partial<CompanyState> | ((c: CompanyState) => Partial<CompanyState>)) => ({ ...c, ...(typeof p === 'function' ? p(c) : p) });
  for (const [id, yes, no] of cases) {
    it(`${id}: due when its moment comes, not before, once, and never during the guided raid`, () => {
      expect(explainerDue(apply(veteran(), yes), id)).toBe(true);
      expect(explainerDue(apply(veteran(), no), id)).toBe(false);
      expect(explainerDue(markSeen(apply(veteran(), yes), id), id)).toBe(false);
      expect(explainerDue(apply(rookie(), yes), id)).toBe(false);
    });
  }
  it('the alternate triggers fire too, and the edge cases stay quiet', () => {
    // Case Files: a claimable page; Item Audits: the Blacksmith opening at rank 3.
    expect(explainerDue(veteran({ album: filed(albumPage('knight').cards.length) }), 'case_files')).toBe(true);
    expect(explainerDue(veteran({ rank: 3 }), 'item_audits')).toBe(true);
    // Strategy Board: a full board is never "affordable".
    expect(explainerDue(veteran({ souls: 1e12, talents: { operations: 10, hr: 10, finance: 10, rnd: 10 } }), 'strategy_board')).toBe(false);
    // Ranked monsters: three epics can't merge, and a mixed-rank trio isn't a trio.
    const c = veteran();
    expect(explainerDue({ ...c, monsters: trio(c, 3, { rarity: PROMOTE.maxRarity }) }, 'ranked_monsters')).toBe(false);
    const mixed = trio(c).map((m, i) => (i === c.monsters.length - 1 ? { ...m, rarity: 'uncommon' as const } : m));
    expect(explainerDue({ ...c, monsters: mixed }, 'ranked_monsters')).toBe(false);
  });
});

describe('v07ExplainerFor: one at a time', () => {
  it('shows nothing on any screen during the guided raid', () => {
    const base = rookie({ rank: 3, souls: 1e6, album: filed(10), directors: [{ id: 'basement', level: 1, tenure: 0 }] });
    const due = { ...withCleared(base, BUYOUT.unlockDungeon), monsters: trio(base, 3, { level: CAREER_UNLOCK_LEVEL }) };
    const legacySeen = ['managers', 'blacksmith', 'soul_tuning', 'treasury'];
    expect(SCREENS.map(s => v07ExplainerFor(markAllSeen(due, ['orientation', ...legacySeen]), s)).every(Boolean)).toBe(true);
    for (const s of SCREENS) expect(v07ExplainerFor(markAllSeen(due, legacySeen), s), s).toBeNull();
  });
  it('waits for the screen’s v0.6 explainer, then shows the first due v0.7 one, then the next', () => {
    // Home: dungeon 1 cleared, so `managers` is due first; the Basement Lord has joined and rank is 2.
    let c = veteran({ rank: 2, directors: [{ id: 'basement', level: 1, tenure: 0 }], dungeons: [{ ...newCompany('h').dungeons[0]!, cleared: true }] });
    expect(explainerDue(c, 'managers')).toBe(true);
    expect(v07ExplainerFor(c, 'home')).toBeNull();
    c = markSeen(c, 'managers');
    expect(v07ExplainerFor(c, 'home')).toBe('daily_briefing');
    c = markSeen(c, 'daily_briefing');
    expect(v07ExplainerFor(c, 'home')).toBe('directors');
    c = markSeen(c, 'directors');
    expect(v07ExplainerFor(c, 'home')).toBeNull();
    // A Director already seen on Home is not shown again on Company.
    expect(v07ExplainerFor(c, 'company')).not.toBe('directors');
  });
  it('Gear waits for the Blacksmith card; Company waits for soul tuning and puts the buyout first', () => {
    let gear = veteran({ rank: 3 });
    expect(v07ExplainerFor(gear, 'gear')).toBeNull();
    gear = markSeen(gear, 'blacksmith');
    expect(v07ExplainerFor(gear, 'gear')).toBe('item_audits');
    let co = { ...withCleared(veteran({ rank: 2, souls: talentCost(0) }), BUYOUT.unlockDungeon) };
    expect(v07ExplainerFor(co, 'company')).toBeNull();
    co = markSeen(co, 'soul_tuning');
    expect(v07ExplainerFor(co, 'company')).toBe('buyout');
    expect(v07ExplainerFor(markSeen(co, 'buyout'), 'company')).toBe('strategy_board');
  });
  it('Crew and Hire both teach promotion, once; Crew then teaches careers', () => {
    const base = veteran();
    let c: CompanyState = { ...base, monsters: trio(base, 3, { level: CAREER_UNLOCK_LEVEL }) };
    expect(v07ExplainerFor(c, 'hire')).toBe('ranked_monsters');
    expect(v07ExplainerFor(c, 'crew')).toBe('ranked_monsters');
    c = markSeen(c, 'ranked_monsters');
    expect(v07ExplainerFor(c, 'hire')).toBeNull();
    expect(v07ExplainerFor(c, 'crew')).toBe('careers');
  });
  it('every v0.7 explainer belongs to at least one screen, and a screen never returns another screen’s id', () => {
    const placed = new Set(Object.values(V07_SCREEN_EXPLAINERS).flat());
    for (const id of V07_EXPLAINER_IDS) expect(placed.has(id), id).toBe(true);
    // Everything due at once: each screen returns one of its own ids.
    const base = veteran({ rank: 3, souls: 1e6, album: filed(10), directors: [{ id: 'basement', level: 1, tenure: 0 }] });
    const all = markAllSeen({ ...withCleared(base, BUYOUT.unlockDungeon), monsters: trio(base, 3, { level: CAREER_UNLOCK_LEVEL }) }, ['managers', 'blacksmith', 'soul_tuning', 'treasury']);
    for (const s of SCREENS) {
      const id = v07ExplainerFor(all, s);
      expect(id, s).not.toBeNull();
      expect(V07_SCREEN_EXPLAINERS[s], s).toContain(id);
    }
  });
});

describe('ScreenExplainer', () => {
  it('renders exactly one explainer dialog when one is due, and nothing otherwise', () => {
    const c = veteran({ rank: 2 });
    const html = renderToStaticMarkup(<ScreenExplainer screen="home" company={c} act={noop} />);
    expect(html).toContain(EXPLAINERS.daily_briefing.title);
    expect(html.match(/role="dialog"/g)?.length).toBe(1);
    expect(renderToStaticMarkup(<ScreenExplainer screen="home" company={markSeen(c, 'daily_briefing')} act={noop} />)).toBe('');
    expect(renderToStaticMarkup(<ScreenExplainer screen="hire" company={veteran()} act={noop} />)).toBe('');
  });
});

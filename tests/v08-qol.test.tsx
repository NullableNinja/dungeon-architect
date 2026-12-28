import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { hire, levelItem, grantItem } from '../src/v04/engine/actions';
import { LEGENDARY_IDS, contractArtBlock, contractPool, hasFinishedArt, hireContract, mythicContract, recruitLevel, topFiveAverage, uniqueName } from '../src/v04/engine/roster';
import { MONSTER_LEVEL_CAP, UNLOCKS } from '../src/v04/engine/data';
import { BOSS_GATES, COMMON_MONSTER_IDS, type MonsterInstance } from '../src/v04/engine/types';
import { capacity, dungeonOf, newDungeon, postsOf, stationedIn, tempsAt } from '../src/v04/engine/dungeon';
import { autoContinuePrep, autoStaff, breakRoom, monsterPowerOf, relocateSource, relocateTeam } from '../src/v04/engine/staffing';
import { investorBuyout } from '../src/v04/engine/buyout';
import { announceUnlocks } from '../src/v04/engine/unlocks';
/** v0.8 review I-1: temps need the Temp Agency open (after Dungeon 3); these tests open it with "Show all features". */
// v0.9.2 R-051: "Show all features" no longer opens engine rules, so the agency opens the real way (its unlock memo filed).
const agencyOpen = (c: CompanyState) => announceUnlocks(c, ['temp_agency']);
import { ROOM_NAMES, roomName } from '../src/v04/engine/content07';
import { THEME_IDS } from '../src/v04/engine/types';
import { HiringContractCard } from '../src/v04/ui/RosterUi';
import { ManageDrawer } from '../src/v04/ui/ManageDrawer';
import { FloorPlan } from '../src/v04/ui/FloorPlan';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { CompanyScreen, maxCost } from '../src/v04/ui/CompanyScreen';
import { setBulkMode } from '../src/v04/ui/empire/BulkControl';
import { walletGuide } from '../src/v04/ui/CurrencySheet';
import { CurrencySheet } from '../src/v04/ui/WalletSheet'; // K1: the sheets are a chunk of their own
import { readSettings, SETTINGS_KEY } from '../src/v04/ui/V04App';
import { buildCopy } from '../src/v04/ui/RaidView';
import { fighterLabel } from '../src/v04/ui/BattleView';
import { GLOSSARY, glossaryLine, HANDBOOK } from '../src/v04/ui/help/handbook';
import type { Act } from '../src/v04/ui/act';

const act: Act = () => {};
const ART = { artReady: () => true };
const staffAt = (c: CompanyState, n: number) => stationedIn(dungeonOf(c, n)).filter(uid => c.monsters.some(m => m.uid === uid));
const crew = (c: CompanyState, levels: number[], type: MonsterInstance['type'] = 'goblin_grunt'): CompanyState => ({
  ...c, nextUid: c.nextUid + levels.length,
  monsters: [...c.monsters, ...levels.map((level, i): MonsterInstance => ({ uid: `m:x${i}`, type, level, xp: 0, gear: {}, rarity: 'common', name: `Extra ${i}` }))],
});

// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); tests/currency-merge.test.ts covers the merge.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('v0.8 WP-07: recruits worth having', () => {
  it('contract recruits join at the top-five average level and out-power a common of that level', () => {
    const base = { ...crew(newCompany('wp7'), [40, 40, 40, 40, 40]), rank: 2, gems: 1000 };
    expect(topFiveAverage(base)).toBe(40);
    const c = hireContract(base, ART);
    const recruit = c.monsters.at(-1)!;
    expect(recruit.level).toBe(40);
    const common: MonsterInstance = { ...recruit, uid: 'm:cmp', type: 'goblin_grunt', rarity: 'common' };
    expect(monsterPowerOf(c, recruit)).toBeGreaterThan(monsterPowerOf(c, common));
    expect(mythicContract(base, ART).monsters.at(-1)!.level).toBe(40);
  });
  it('caps at the rank cap and tavern hires join at half the average (at least 1)', () => {
    const high = { ...crew(newCompany('cap'), [200, 200, 200, 200, 200]), rank: 2 };
    expect(recruitLevel(high, 'contract')).toBe(MONSTER_LEVEL_CAP(2));
    expect(recruitLevel(newCompany('fresh'), 'tavern')).toBe(1);
    const mid = { ...crew(newCompany('half'), [21, 21, 21, 21, 21]), rank: 2, gold: 1e9 };
    expect(recruitLevel(mid, 'tavern')).toBe(10);
    expect(hire(mid, 0).monsters.at(-1)!.level).toBe(10);
  });
  it('only types with finished art can be pulled; none of the legendaries has art yet, so contracts are closed with a reason', () => {
    for (const type of contractPool()) expect(hasFinishedArt(type)).toBe(true);
    for (const type of COMMON_MONSTER_IDS) expect(hasFinishedArt(type)).toBe(true);
    const rich = { ...newCompany('art'), gems: 10_000 };
    if (contractPool().length === 0) {
      expect(contractArtBlock()).toMatch(/art department/);
      expect(() => hireContract(rich)).toThrow(/art department/);
      expect(() => mythicContract(rich)).toThrow(/art department/);
      const html = renderToStaticMarkup(<HiringContractCard company={rich} act={act} />);
      expect(html).toContain('data-contract-block');
      expect(html.match(/<button type="button" class="v4-buy" disabled="">Sign/g)).toHaveLength(2);
    }
    // With exactly one art-ready legendary, every contract brings that type.
    const only = LEGENDARY_IDS[2]!;
    for (let i = 0; i < 12; i++) expect(hireContract({ ...rich, nextUid: 50 + i }, { artReady: t => t === only }).monsters.at(-1)!.type).toBe(only);
  });
  it('a legendary rolls a name nobody on staff has', () => {
    const c = { ...newCompany('names'), gems: 10_000 };
    const taken = c.monsters.map(m => m.name!);
    expect(taken).not.toContain(uniqueName(c, taken[0]!));
    for (let i = 0; i < 10; i++) {
      const next = hireContract({ ...c, nextUid: 100 + i }, ART);
      expect(taken).not.toContain(next.monsters.at(-1)!.name);
    }
  });
});

describe('v0.8 WP-09: Auto-continue finishes the job', () => {
  it('takes the free hires, fills the empty desks and never spends gold', () => {
    const c = agencyOpen({ ...newCompany('auto'), gold: 123 });
    expect(c.monsters).toHaveLength(3);
    const next = autoContinuePrep(c, 1);
    expect(next.monsters.length).toBeGreaterThanOrEqual(5);
    expect(next.gold).toBe(123);
    const d = dungeonOf(next, 1);
    // Every desk is now a monster or a temp.
    for (const post of postsOf(d)) {
      const real = post.kind === 'boss' ? d.bosses[post.gate].length : (d.rooms[String(post.tile)] ?? []).length;
      expect(real + tempsAt(d, post, next), JSON.stringify(post)).toBe(capacity(d, post, next));
    }
    expect(breakRoom(next)).toHaveLength(0);
  });
  it('leaves a brand-new, unstaffed dungeon for the player (Relocate team) instead of sending temps alone', () => {
    const c = autoStaff(crew(newCompany('auto2'), [2, 2]), 1); // five monsters: no free hires left, everyone posted in D1
    const two: CompanyState = { ...c, dungeons: [{ ...dungeonOf(c, 1), cleared: true }, newDungeon(c.seed, 2, 0)] };
    const next = autoContinuePrep(two, 2);
    expect(staffAt(next, 2)).toHaveLength(0);
    expect(dungeonOf(next, 2).temps).toBeUndefined();
    expect(relocateSource(next, 2)).toBe(1);
  });
  it('the autopilot mode survives a reload (and a junk value falls back to Off)', () => {
    const storage = (v: unknown) => ({ getItem: (k: string) => (k === SETTINGS_KEY ? JSON.stringify(v) : null) });
    expect(readSettings(storage({ autopilot: 'continue', speed: 2 }))).toMatchObject({ autopilot: 'continue', speed: 2 });
    expect(readSettings(storage({ autopilot: 'continue', speed: 4 }))).toMatchObject({ autopilot: 'continue', speed: 2, battleSpeed: 4 }); // the lead: the board has no 4× (its fights keep it)
    expect(readSettings(storage({ autopilot: 'warp' })).autopilot).toBe('off');
    expect(readSettings(undefined).autopilot).toBe('off');
  });
});

describe('v0.8 WP-10: staffing, names and bug sweep', () => {
  const clearedD1 = (seed = 'reloc'): CompanyState => {
    const c = crew(newCompany(seed), [5, 6, 7, 8]);
    let next = autoStaff(c, 1);
    next = { ...next, dungeons: [{ ...dungeonOf(next, 1), cleared: true }, newDungeon(seed, 2, 0)] };
    return next;
  };
  it('clearing D1 then one tap "Relocate team" staffs D2, Heart first and strongest first; temps backfill D1', () => {
    const c = agencyOpen(clearedD1());
    expect(staffAt(c, 2)).toHaveLength(0);
    expect(relocateSource(c, 2)).toBe(1);
    const moved = relocateTeam(c, 1, 2, 0);
    const d2 = dungeonOf(moved, 2);
    for (const gate of BOSS_GATES) expect(d2.bosses[gate].length, gate).toBeGreaterThan(0);
    const power = (uid: string) => monsterPowerOf(moved, moved.monsters.find(m => m.uid === uid)!);
    const heart = Math.min(...d2.bosses.final.map(power));
    for (const uid of [...d2.bosses.mid, ...d2.bosses.mini]) expect(power(uid)).toBeLessThanOrEqual(heart);
    expect(moved.gold).toBe(c.gold);
    expect(staffAt(moved, 1)).toHaveLength(0);
    expect(Object.values(dungeonOf(moved, 1).temps ?? {}).reduce((t, n) => t + n, 0)).toBeGreaterThan(0);
    expect(relocateSource(moved, 2)).toBeNull();
    expect(() => relocateTeam({ ...c, raid: { dungeon: 2 } as CompanyState['raid'] }, 1, 2, 0)).toThrow(/raid/);
  });
  it('a supervised dungeon banks its income before the team moves', () => {
    const c = clearedD1('bank');
    const managed: CompanyState = { ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, manager: { level: 1 }, lastClaim: 0, staffAtClaim: stationedIn(d).length } : d)) };
    const moved = relocateTeam(managed, 1, 2, 2 * 3_600_000);
    expect(moved.gold).toBeGreaterThan(managed.gold);
    expect(dungeonOf(moved, 1).lastClaim).toBe(2 * 3_600_000);
  });
  it('after a buyout the frontier has every boss post filled', () => {
    const base = crew(newCompany('bo8'), [50, 50, 50, 50, 50, 50, 50]);
    const deep: CompanyState = { ...base, rank: 6, dungeons: Array.from({ length: 6 }, (_, i) => ({ ...(i === 0 ? base.dungeons[0]! : newDungeon('bo8', i + 1, 0)), cleared: true })) };
    const after = investorBuyout(deep, 0);
    const d = dungeonOf(after, 1);
    for (const gate of BOSS_GATES) expect(d.bosses[gate].length, gate).toBe(capacity(d, { kind: 'boss', gate }, after));
  });
  it('rooms have human names per theme, in route order, and no screen names a room by tile number', () => {
    for (const theme of THEME_IDS) expect(new Set(ROOM_NAMES[theme]).size).toBeGreaterThanOrEqual(8); // doc 55: 8 to 12 a theme
    const c = crew(newCompany('names10'), [3, 3, 3, 3]);
    const d = dungeonOf(c, 1);
    const tiles = Object.keys(d.rooms).map(Number).sort((a, b) => a - b);
    expect(roomName(d, tiles[0]!)).toBe('The Copy Room');
    expect(roomName(d, tiles[1]!)).toBe('Lost & Found');
    expect(new Set(tiles.map(t => roomName(d, t))).size).toBe(tiles.length);
    expect(roomName({ theme: 'crypt', rooms: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i), []])) }, 9)).toBe(`${ROOM_NAMES.crypt[9 % ROOM_NAMES.crypt.length]}${ROOM_NAMES.crypt.length > 9 ? '' : ' Annex'}`); // doc 55: crypt has 12 names now
    const staffed = autoStaff(c, 1);
    const html = renderToStaticMarkup(<CrewScreen company={staffed} act={act} />)
      + renderToStaticMarkup(<ManageDrawer company={staffed} act={act} n={1} target={{ tile: tiles[0]! }} onClose={() => {}} />)
      + buildCopy(staffed, 1, { kind: 'upgrade', tile: tiles[0]! }, 0).title;
    expect(html).not.toMatch(/(?<!Break )[Rr]oom \d/); // "Break room 4" is a head count, not a tile
    expect(html).toContain('The Copy Room');
  });
  it('room badges read filled/capacity', () => {
    const c = newCompany('badge');
    const html = renderToStaticMarkup(<FloorPlan company={c} d={dungeonOf(c, 1)} follow={false} />);
    expect(html).toMatch(/class="v5-tile-staff empty"[^>]*data-badge="0\/1"/); // v1.0 W5: drawn from data-badge (the tile's name says it)
    const full = autoContinuePrep(agencyOpen(c), 1);
    expect(renderToStaticMarkup(<FloorPlan company={full} d={dungeonOf(full, 1)} follow={false} />)).toMatch(/v5-tile-staff full[^>]*data-badge="1\/1"/);
  });
  it('bug sweep: long hero names are shortened in battle; the training counter says what it counts', () => {
    expect(fighterLabel('Bartholomew the Unbearable')).toBe('Bartholomew');
    expect(fighterLabel('Ann Lee')).toBe('Ann Lee');
    const html = renderToStaticMarkup(<CompanyScreen company={newCompany('train')} act={act} />);
    expect(html).toMatch(/<span>Upgrades this rank<\/span><span>0 of 50<\/span>/); // S5: the labelled meter (Lane 4 glossary: Upgrade)
    expect(html).toContain('every attribute to Lv 10');
  });
});

describe('v0.8 WP-14: currency and naming clarity', () => {
  it('bones have a rank-1 sink: Forge Upgrade works at rank 1', () => {
    expect(UNLOCKS.forgeUpgrade).toBe(1);
    const c = { ...grantItem(newCompany('bones'), 'placeholder_wooden_sword', 'common'), bones: 500, gold: 500 };
    const up = levelItem(c, c.inventory[0]!.uid);
    expect(up.inventory[0]!.level).toBe(2);
    expect(up.bones).toBeLessThan(500);
  });
  it('no button says FREE while it costs anything: MAX shows its real total', () => {
    const c = { ...newCompany('max'), gold: 10_000 };
    const max = maxCost(c, 'might');
    expect(max.levels).toBeGreaterThan(1);
    expect(max.gold).toBeGreaterThan(0);
    setBulkMode('training', 'max'); // Package C: the training tiles follow the bulk chip (×1 by default)
    const html = renderToStaticMarkup(<CompanyScreen company={c} act={act} />);
    setBulkMode('training', 'x1');
    expect(html).toMatch(/Max \+\d+<\/span><span class="k-btn-sub"><span class="k-n">[^<]+<\/span> gold/); // S5/H1: levels, then the real price on its own line
    expect(html).not.toMatch(/v4-buy-max[^>]*>[^<]*Free/i);
  });
  it('each currency has an Earn here / Spend here sheet', () => {
    const c = newCompany('wallet');
    for (const kind of ['gold', 'souls', 'bones', 'gems'] as const) {
      const g = walletGuide(c, kind);
      expect(g.earn.length, kind).toBeGreaterThan(0);
      expect(g.spend.length, kind).toBeGreaterThan(0);
      const html = renderToStaticMarkup(<CurrencySheet company={c} kind={kind} onClose={() => {}} onGo={() => {}} />);
      expect(html).toContain('Earn here');
      expect(html).toContain('Spend here');
    }
    // Bones can be spent at rank 1 (the upgrade row is not locked).
    expect(walletGuide(c, 'bones').spend[0]!.note).toBeUndefined();
  });
  it('renames: rarity merge is a Merger and career grade is a Title; "promotion" is only for company rank', () => {
    expect(glossaryLine('Merger')).toBe(GLOSSARY.Merger);
    expect(glossaryLine('Title')).toBe(GLOSSARY.Title);
    expect(glossaryLine('career grade')).toBe(GLOSSARY.Title);
    const c = crew(newCompany('rename'), [10, 10]);
    const crewHtml = renderToStaticMarkup(<CrewScreen company={c} act={act} />);
    expect(crewHtml).not.toMatch(/Promot/);
    for (const p of HANDBOOK.filter(x => x.id !== 'promotion' && x.id !== 'treasury')) expect(`${p.title} ${p.body}`, p.id).not.toMatch(/\bpromot/i);
  });
});

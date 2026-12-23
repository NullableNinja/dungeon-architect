// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { DIVISION_IDS, divisionDungeons } from '../src/v04/engine/divisions';
import { capacity, postKey, postsOf, tempCount } from '../src/v04/engine/dungeon';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, type RaidStage } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { arrange, playRaid } from '../src/v04/engine/simulate';

const DIRECTORY = 'tests/fixtures/saves';
const STAGES: readonly RaidStage[] = ['roll', 'fork', 'battle', 'pick', 'build', 'memo'];
const FIXTURES = (readdirSync(DIRECTORY) as string[]).filter(name => name.endsWith('.json')).sort();

function checkNumbers(value: unknown, path: string): void {
  if (typeof value === 'number') expect(Number.isNaN(value), `${path} must not be NaN`).toBe(false);
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) checkNumbers(child, `${path}.${key}`);
  }
}

function checkCompany(company: CompanyState, filename: string): void {
  for (const currency of ['gold', 'souls', 'gems', 'bones'] as const) {
    expect(Number.isFinite(company[currency]) && company[currency] >= 0, `${filename}: invalid ${currency}`).toBe(true);
  }
  const posted = new Set<string>();
  for (const division of DIVISION_IDS) for (const dungeon of divisionDungeons(company, division)) {
    for (const post of postsOf(dungeon)) {
      const key = postKey(post);
      const where = `${filename}: ${division}/${dungeon.n}/${key}`;
      const real = post.kind === 'boss' ? dungeon.bosses[post.gate] : dungeon.rooms[String(post.tile)] ?? [];
      const temps = dungeon.temps?.[key] ?? 0;
      expect(real.length + temps, `${where}: too many workers`).toBeLessThanOrEqual(capacity(dungeon, post, company));
      for (const uid of real) {
        expect(posted.has(uid), `${where}: ${uid} has multiple posts`).toBe(false);
        posted.add(uid);
      }
    }
  }
  checkNumbers(company, filename);
  if (company.raid) {
    expect(STAGES, `${filename}: unsupported raid stage ${company.raid.stage}`).toContain(company.raid.stage);
    for (const hero of company.raid.heroes) expect(Number.isFinite(hero.hp), `${filename}: invalid HP for ${hero.id}`).toBe(true);
  }
}

function checkCapturedState(company: CompanyState, filename: string): void {
  if (filename.startsWith('raid-')) expect(company.raid?.stage, filename).toBe(filename.slice(5, -5));
  else if (filename === 'state-outcome.json') expect(company.lastOutcome, filename).toBeTruthy();
  else if (filename === 'state-item-audit.json') expect(company.audit?.stage, filename).toBe('ready');
  else if (filename === 'state-temps.json') expect(company.dungeons.some(d => tempCount(d, company) > 0), filename).toBe(true);
  else if (filename === 'state-director.json') expect(company.dungeons.some(d => d.director), filename).toBe(true);
  else if (filename === 'state-buyout.json') {
    expect(company.buyouts, filename).toBeGreaterThan(0);
    expect(company.shares, filename).toBeGreaterThan(0);
  } else if (filename === 'state-division.json') {
    expect(company.raid?.division, filename).toBe('postal');
  }
}

function finishSavedRaid(company: CompanyState, filename: string): CompanyState {
  for (let step = 0; step < 600 && company.raid; step++) {
    const raid = company.raid;
    switch (raid.stage) {
      case 'roll': company = rollDie(company); break;
      case 'fork': company = choosePath(company, raid.fork!.options[0]!); break;
      case 'battle': company = resolveRaidBattle(company); break;
      case 'pick': company = pickOffer(company, raid.offer![0]!); break;
      case 'build': company = chooseBuild(company, 0); break;
      case 'memo': company = chooseMemo(company, 0); break;
      default: throw new Error(`${filename}: unhandled raid stage ${raid.stage}`);
    }
  }
  return company;
}

describe('frozen golden company saves', () => {
  it('includes the fresh, pacing, and special-state anchors', () => {
    expect(FIXTURES).toEqual(expect.arrayContaining([
      'fresh.json', '0.5h.json', '1h.json', '3h.json', '8h.json', '20h.json',
      'raid-roll.json', 'raid-fork.json', 'raid-battle.json', 'raid-pick.json', 'raid-build.json', 'raid-memo.json',
      'state-outcome.json', 'state-item-audit.json', 'state-temps.json', 'state-director.json', 'state-buyout.json', 'state-division.json',
    ]));
  });

  it.each(FIXTURES)('%s loads, keeps its state and can finish play', filename => {
    try {
      const company = decodeSave(readFileSync(`${DIRECTORY}/${filename}`, 'utf8'));
      checkCompany(company, filename);
      checkCapturedState(company, filename);
      expect(decodeSave(encodeSave(company)), `${filename}: round-trip changed the company`).toStrictEqual(company);
      const target = company.dungeons.find(d => !d.cleared) ?? company.dungeons.at(-1)!;
      const finished = company.raid
        ? finishSavedRaid(company, filename)
        : playRaid(arrange(company, target.n), target.n).company;
      expect(finished.raid, `${filename}: raid did not finish within 600 steps`).toBeNull();
      expect(finished.lastOutcome, `${filename}: no resulting outcome`).toBeTruthy();
    } catch (cause) {
      throw new Error(`${filename}: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    }
  });
});

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../../src/v04/engine/company';
import { assignDirector, directorsOf } from '../../src/v04/engine/directors';
import { hireTemps } from '../../src/v04/engine/dungeon';
import { auditEntryFee, defaultAuditCrew, startAudit } from '../../src/v04/engine/audit';
import { buyoutBlock, investorBuyout } from '../../src/v04/engine/buyout';
import { switchDivision } from '../../src/v04/engine/divisions';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidStage } from '../../src/v04/engine/raid';
import { encodeSave } from '../../src/v04/engine/save';
import { arrange, playRaid, simulatePacing } from '../../src/v04/engine/simulate';

const DIRECTORY = resolve('tests/fixtures/saves');
const SEED = 'golden-a';
const HOURS = [0.5, 1, 3, 8, 20] as const;
const STAGES: readonly RaidStage[] = ['roll', 'fork', 'battle', 'pick', 'build', 'memo'];

function frontier(company: CompanyState): number {
  const dungeon = company.dungeons.find(dungeon => !dungeon.cleared) ?? company.dungeons.at(-1);
  if (!dungeon) throw new Error('Golden company has no dungeon.');
  return dungeon.n;
}

function step(company: CompanyState): CompanyState {
  const raid = company.raid;
  if (!raid) throw new Error('No raid to step.');
  switch (raid.stage) {
    case 'roll': return rollDie(company);
    case 'fork': return choosePath(company, raid.fork!.options[0]!);
    case 'battle': return resolveRaidBattle(company);
    case 'pick': return pickOffer(company, raid.offer![0]!);
    case 'build': return chooseBuild(company, 0);
    case 'memo': return chooseMemo(company, 0);
    default: throw new Error(`Unsupported golden raid stage: ${raid.stage}`);
  }
}

it('writes frozen company saves with provenance and no overwrites', () => {
  mkdirSync(DIRECTORY, { recursive: true });
  let count = 0;
  const capture = (filename: string, company: CompanyState, provenance: string) => {
    const path = resolve(DIRECTORY, filename);
    if (existsSync(path)) {
      console.log(`PRESERVED ${filename}`);
    } else {
      const text = encodeSave(company);
      writeFileSync(path, text, { flag: 'wx' });
      console.log(`WROTE ${filename} (${Buffer.byteLength(text)} B) — ${provenance}`);
    }
    count++;
  };

  const fresh = newCompany(SEED);
  capture('fresh.json', fresh, 'newCompany(golden-a)');
  const checkpoints = HOURS.map(hours => {
    const report = simulatePacing(SEED, hours);
    capture(`${hours}h.json`, report.company, `simulatePacing(golden-a, ${hours})`);
    return { hours, company: report.company };
  });

  const missing = new Set(STAGES);
  for (const { hours, company } of checkpoints) {
    const dungeon = frontier(company);
    const staffed = arrange(company, dungeon);
    for (let offset = 0; offset < 12 && missing.size; offset++) {
      let current = startRaid({ ...staffed, counters: { ...staffed.counters, raids: staffed.counters.raids + offset } }, dungeon);
      for (let iteration = 0; iteration < 600 && current.raid; iteration++) {
        const { stage, turn } = current.raid;
        if (missing.delete(stage)) {
          capture(`raid-${stage}.json`, current, `${hours}h, dungeon ${dungeon}, raid-counter offset ${offset}, turn ${turn}`);
        }
        current = step(current);
      }
      expect(current.raid, `0-choice path did not finish (${hours}h, offset ${offset})`).toBeNull();
    }
    if (!missing.size) break;
  }
  if (missing.size) console.log(`SKIPPED unreachable stages: ${[...missing].join(', ')}`);

  const early = checkpoints[0]!;
  const dungeon = frontier(early.company);
  const outcome = playRaid(arrange(early.company, dungeon), dungeon).company;
  expect(outcome.lastOutcome).toBeTruthy();
  capture('state-outcome.json', outcome, `${early.hours}h then simulate.playRaid on dungeon ${dungeon}`);

  const auditCandidate = checkpoints.flatMap(({ hours, company }) => {
    const item = company.inventory.find(item => auditEntryFee(item) <= company.bones);
    return item ? [{ hours, company, item }] : [];
  })[0];
  if (auditCandidate) {
    const { company, hours, item } = auditCandidate;
    capture('state-item-audit.json', startAudit(company, item.uid, defaultAuditCrew(company, item.uid)), `${hours}h then startAudit(${item.uid})`);
  } else {
    console.log('SKIPPED Item Audit: no affordable item in the checkpoints.');
  }

  capture('state-temps.json', hireTemps(fresh, 1), 'fresh company then hireTemps for dungeon 1');
  const directorCandidate = checkpoints.find(({ company }) => directorsOf(company).length > 0);
  if (!directorCandidate) throw new Error('No simulation checkpoint unlocked a Director.');
  const director = directorsOf(directorCandidate.company)[0]!;
  const chair = frontier(directorCandidate.company);
  capture('state-director.json', assignDirector(directorCandidate.company, chair, director.id), `${directorCandidate.hours}h then assignDirector(${chair}, ${director.id})`);

  let buyoutCompany = checkpoints.at(-1)!.company;
  let buyoutHours = 20;
  for (const hours of [30, 40, 60]) {
    if (!buyoutBlock(buyoutCompany)) break;
    buyoutCompany = simulatePacing(SEED, hours).company;
    buyoutHours = hours;
  }
  expect(buyoutBlock(buyoutCompany), 'Investor Buyout must be available to capture.').toBeNull();
  const purchased = investorBuyout(buyoutCompany, buyoutHours * 3_600_000);
  capture('state-buyout.json', purchased, `${buyoutHours}h then investorBuyout`);
  const postal = switchDivision(purchased, 'postal', buyoutHours * 3_600_000);
  capture('state-division.json', startRaid(arrange(postal, 1), 1), 'buyout fixture then switchDivision(postal), arrange and startRaid');
  expect(count).toBeGreaterThanOrEqual(12);
}, 600_000);

// @ts-ignore -- Node built-in
import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { simulatePacing } from '../../src/v04/engine/simulate';
import { investorBuyout } from '../../src/v04/engine/buyout';
import { badNumbers } from './rex-helpers';
import { generateRaidParty } from '../../src/v04/engine/heroes';
import { partiesToClear } from '../../src/v04/engine/data05';
import { dismissOutcome, startRaid } from '../../src/v04/engine/raid';
import { relocateTeam } from '../../src/v04/engine/staffing';
import { stationedIn } from '../../src/v04/engine/dungeon';

declare const process: { env: Record<string, string | undefined> };
const out = (...a: unknown[]) => appendFileSync(process.env.REX_OUT ?? '/tmp/rex-deep.out', JSON.stringify(a) + '\n');

describe.skipIf(!process.env.REX_PROBES)('Rex late-game probes', () => {
  it('D0 write the Dungeon 1 replay-farm save used by the 200-raid browser session (/tmp/rex-d1-replay.json)', () => {
    let c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'));
    if (c.raid) c = { ...c, raid: null };
    if (c.lastOutcome) c = dismissOutcome(c);
    c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, lastClaim: Date.now() })) };
    const from = [...c.dungeons].reverse().find(d => stationedIn(d).length)!.n;
    c = startRaid(relocateTeam(c, from, 1, Date.now()), 1);
    writeFileSync('/tmp/rex-d1-replay.json', encodeSave(c));
  });
  it('D1 hero numbers by depth (A-12 follow-up)', () => {
    for (const n of [20, 40, 60, 80, 90, 95, 97, 98, 100, 120]) {
      const total = partiesToClear(n);
      try {
        const p = generateRaidParty(`rex:d${n}`, n, total, total, false, `rex:d${n}:g`);
        out('D1', n, { pot: p.pot, hp: p.heroes[0]?.maxHp, atk: p.heroes[0]?.stats.atk, bad: badNumbers(p).slice(0, 3) });
      } catch (e) { out('D1 throw', n, (e as Error).message); }
    }
  });
  it('D2 keep buying out: how deep does a run get, and do numbers stay finite?', () => {
    const file = '/tmp/rex-buyout-save.json';
    if (!existsSync(file)) return;
    let c = decodeSave(readFileSync(file, 'utf8'));
    for (let loop = 6; loop <= Number(process.env.REX_LOOPS ?? 10); loop++) {
      c = investorBuyout(c, 0);
      c = simulatePacing('rex-buy', 14, { start: c } as never).company;
      const text = encodeSave(c);
      out('D2', loop, { shares: c.shares, dungeons: c.dungeons.length, gold: c.gold, saveKB: Math.round(text.length / 1024), bad: badNumbers(c).slice(0, 5), reload: (() => { try { decodeSave(text); return 'ok'; } catch (e) { return (e as Error).message; } })() });
      writeFileSync('/tmp/rex-deep-save.json', text);
    }
  }, 3_000_000);
});

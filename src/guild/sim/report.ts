/**
 * H1 fh-h1-019 (M4, for tuning): the Guild sim. The starting party (level 1, Balanced) pushes the endless dungeon and
 * runs the grotto, over many Guild seeds, through the production adapter. Pure and deterministic.
 * Runner: report.test.ts (`npm run sim:guild`).
 */
import { GUILD, ROUTES } from '../engine/content';
import { dispatch, newGuild, settle, setParty } from '../engine/guild';
import type { GuildState, RouteRef } from '../engine/types';
import { guildCombatPort, heroMaxHp } from '../combat';

const party = (seed: string, level = 1): GuildState => {
  const g0 = setParty(newGuild(0, seed), ['r0', 'r1', 'r2', 'r3']);
  const g = { ...g0, records: { ...g0.records, firstClears: ['mushroom_grotto:clear'] } }; // the endless column measures depth, so it is open
  return { ...g, roster: g.roster.map(r => ({ ...r, level })) };
};
/** One sortie with `once` from the start: the report. */
export function sortie(seed: string, route: RouteRef, level = 1) {
  let g = dispatch(party(seed, level), route, 'once', 0, undefined, { maxHpOf: heroMaxHp });
  g = settle(g, GUILD.floorMs * 200, guildCombatPort).state;
  return g.lastReport!;
}
export function guildTable(seeds = 50, levels = [1, 3, 5, 8]): string {
  const rows = levels.map(level => {
    const endless = Array.from({ length: seeds }, (_, k) => sortie(`sim-${k}`, { kind: 'endless', start: 1 }, level).deepest).sort((a, b) => a - b);
    const grotto = Array.from({ length: seeds }, (_, k) => sortie(`sim-${k}`, { kind: 'regional', id: 'mushroom_grotto' }, level));
    const cleared = grotto.filter(r => r.stop === 'done').length;
    const med = endless[Math.floor(endless.length / 2)]!;
    return `| ${level} | ${Math.round((100 * cleared) / seeds)}% | ${med} | ${endless[0]} – ${endless.at(-1)} |`;
  });
  return ['| party level | grotto cleared (10 floors) | endless deepest (median) | endless deepest (range) |', '|---|---|---|---|', ...rows].join('\n')
    + `\n\nGrotto: ${ROUTES.mushroom_grotto!.floors} floors; a floor takes ${GUILD.floorMs / 1000} s.`;
}

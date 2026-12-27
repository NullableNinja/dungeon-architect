// Look presentation (Tommy, 2026-12-27; A1): every hero look, monster look and office-staff look says how its art reads,
// f / m / n, so names and titles can match the art (content/looks/presentation.json).
import { describe, expect, it } from 'vitest';
import presentation from '../src/v04/content/looks/presentation.json';
import appearances from '../src/v04/engine/appearances.json';
import monsterLooks from '../src/v04/engine/monsterLooks.json';

const looks = presentation.looks as Record<string, string>;
const heroLooks = Object.values(appearances as Record<string, string[]>).flat();
const monster = Object.values(monsterLooks.monsters as Record<string, string[]>).flat();
const staff = monsterLooks.staff.map(s => s.id);

describe('look presentation', () => {
  it('tags every hero look', () => {
    expect(heroLooks.length).toBe(216);
    for (const look of heroLooks) expect(looks[look], look).toBeDefined();
  });
  it('tags every monster and office-staff look too, and nothing else', () => {
    for (const look of [...monster, ...staff]) expect(looks[look], look).toBeDefined();
    expect(Object.keys(looks).sort()).toEqual([...new Set([...heroLooks, ...monster, ...staff])].sort());
  });
  it('uses only f, m and n', () => {
    for (const [look, p] of Object.entries(looks)) expect(['f', 'm', 'n'], look).toContain(p);
  });
  it('keeps beasts, slimes and constructs neutral', () => {
    for (const type of ['slime_intern', 'mimic_accountant', 'spider_hr', 'hellhound_courier', 'brimstone_golem_doorman', 'hydra_board_member', 'kraken_logistics_chief'])
      for (const look of (monsterLooks.monsters as Record<string, string[]>)[type]!) expect(looks[look], look).toBe('n');
  });
});

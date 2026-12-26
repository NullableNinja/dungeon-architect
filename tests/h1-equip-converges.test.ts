// H1 (20261226-claude-h1-009): the Menu's "Equip N upgrades · Go" equipped, and the row came straight back ("Equip 4"):
// auto-equip walked the break room strongest first by power WITH the gear it wore, so equipping reordered it and the
// next press reshuffled. One press must leave nothing to equip.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { autoEquip } from '../src/v04/engine/equip';
import { decodeSave } from '../src/v04/engine/save';

const saves = (readdirSync('tests/fixtures/saves') as string[]).filter(f => f.endsWith('.json'));
describe('auto-equip converges', () => {
  it.each(saves)('%s: a second Equip best finds nothing to change', (f: string) => {
    const c = decodeSave(readFileSync(`tests/fixtures/saves/${f}`, 'utf8'));
    if (!c || c.raid) return; // Equip best is paused during a raid
    const once = autoEquip(c).company;
    expect(autoEquip(once).changes).toEqual([]);
  });
});

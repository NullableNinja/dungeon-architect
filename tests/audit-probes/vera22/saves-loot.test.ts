// @ts-ignore -- Node built-in
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { CONTENT } from '../../../src/v04/engine/content';
import { dropPool, lootTheme } from '../../../src/v04/engine/heroes';
import { legacyThemeFor } from '../../../src/v04/engine/data05';
import { startRaid } from '../../../src/v04/engine/raid';
import { openChest } from '../../../src/v04/engine/treasury';
import { badNumbers } from '../rex-helpers';

/**
 * Vera v0.22 exploit/economy audit: the doc 57 loot pools on every golden save (and the same saves with no stored theme).
 *   VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/saves-loot.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const DIR = 'tests/fixtures/saves';
const FILES = (readdirSync(DIR) as string[]).filter(f => f.endsWith('.json'));
const KNOWN = new Set(CONTENT.gear.map(g => g.id));
const raw = (f: string) => readFileSync(`${DIR}/${f}`, 'utf8') as string;
const itemsOf = (c: CompanyState) => JSON.stringify(c.inventory.map(i => [i.uid, i.defId, i.rarity, i.level]));
const heroGear = (c: CompanyState) => (c.raid?.heroes ?? []).flatMap(h => h.gear.map(g => g.defId));
const noTheme = (text: string) => { const j = JSON.parse(text); for (const d of j.company.dungeons) delete d.theme; for (const t of Object.values(j.company.divisions ?? {}) as { theme?: string }[][]) for (const d of t ?? []) delete d.theme; return JSON.stringify(j); };

describe.skipIf(!ON)('vera22 loot pools on golden saves', () => {
  it('SL1 every fixture (and its theme-less twin): themes legacy, items and raid unchanged, round trip stable, next raid and chest from valid pools', () => {
    const rows: Record<string, unknown> = {};
    for (const f of FILES) for (const variant of ['as-is', 'no-theme'] as const) {
      const text = variant === 'as-is' ? raw(f) : noTheme(raw(f));
      const c = decodeSave(text);
      const enc1 = encodeSave(c), c2 = decodeSave(enc1), enc2 = encodeSave(c2);
      const themesOk = c.dungeons.every(d => d.theme === legacyThemeFor(d.n) && lootTheme(d.n, d.theme) === legacyThemeFor(d.n));
      const sameItems = itemsOf(c) === itemsOf(decodeSave(raw(f)));
      const sameRaid = JSON.stringify(c.raid) === JSON.stringify(decodeSave(raw(f)).raid);
      let next: string[] = [], nextOk = true, chest: string[] = [];
      if (!c.raid) {
        const front = [...c.dungeons].reverse().find(d => d.bosses.final.length || d.bosses.mini.length || d.bosses.mid.length);
        if (front) { try { const r = startRaid(c, front.n); next = heroGear(r); const pool = new Set(dropPool(front.n, front.theme).map(p => p.id)); nextOk = next.every(id => KNOWN.has(id) && pool.has(id)) && badNumbers(r.raid).length === 0; } catch (e) { next = [`(start: ${(e as Error).message})`]; } }
      } else nextOk = heroGear(c).every(id => KNOWN.has(id));
      try { chest = openChest(c, 'rare', { free: true }).items.map(i => i.defId); } catch (e) { chest = [`(${(e as Error).message})`]; }
      const chestOk = chest.every(id => KNOWN.has(id));
      const rawIdentical = variant === 'as-is' ? enc1 === text.trim() : null;
      rows[`${f}:${variant}`] = { themesOk, sameItems, sameRaid, roundTrip: enc1 === enc2, rawIdentical, next: next.length, nextOk, chestOk, bad: badNumbers(c).length };
      expect(themesOk).toBe(true);
      expect(sameItems).toBe(true);
      expect(sameRaid).toBe(true);
      expect(enc1).toBe(enc2);
      expect(nextOk && chestOk).toBe(true);
      expect(badNumbers(c)).toEqual([]);
    }
    log('SL1', rows);
  });
});

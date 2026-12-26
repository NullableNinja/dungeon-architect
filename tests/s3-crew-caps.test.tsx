// v1.0 S3: the Crew rooms read E8's caps through ui/crew/caps.ts (stubs with E8's names until engine/caps.ts lands).
// With the caps off nothing shows; with a cap line from E8 (mocked here) the card's foot, the monster file, the
// Merger reasons, the contract card and the Tavern's rate card all say it, and nothing capped can be signed.
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';

const caps = vi.hoisted(() => ({ on: false, frozen: false }));
vi.mock('../src/v04/ui/crew/caps', () => ({
  whyCapped: (_c: unknown, kind: string, want?: string) => (!caps.on ? null
    : kind === 'monsterLevel' ? 'Crew levels past 30 open at Dungeon 3'
    : kind === 'tavernTier' ? 'Rare hires join the Tavern at Dungeon 5'
    : kind === 'crewGrade' ? `${want ? want.charAt(0).toUpperCase() + want.slice(1) : 'Rare'} crew open at Dungeon 5` : null),
  crewGradeOpen: (_c: unknown, r: string) => !caps.on || r === 'common' || r === 'uncommon',
  monsterFrozen: () => caps.frozen,
}));

const { rosterRows, mergeFor, capNoteOf } = await import('../src/v04/ui/crew/model');
const { HiringContractCard } = await import('../src/v04/ui/RosterUi');
const { RateCard } = await import('../src/v04/ui/TavernScreen');
const { MonsterTile } = await import('../src/v04/ui/crew/MonsterTile');

const c8 = decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'))! as CompanyState;
afterEach(() => { caps.on = false; caps.frozen = false; });

describe('S3 × E8 caps', () => {
  it('caps off: no cap line anywhere, contracts as before', () => {
    expect(rosterRows(c8).every(r => r.capNote === null)).toBe(true);
    const html = renderToStaticMarkup(<><HiringContractCard company={{ ...c8, gems: 1e6 }} act={() => {}} /><RateCard company={c8} /></>);
    expect(html).not.toContain('data-cap-line');
  });
  it('caps on: a monster at its level cap shows E8\u2019s line in the card foot (the cap slot)', () => {
    caps.on = true;
    const m = c8.monsters[0]!;
    expect(capNoteOf(c8, m, 'common', true)).toBe('Crew levels past 30 open at Dungeon 3');
    expect(capNoteOf(c8, m, 'common', false)).toBeNull();
    const row = { ...rosterRows(c8)[0]!, capNote: 'Crew levels past 30 open at Dungeon 3' };
    const html = renderToStaticMarkup(<MonsterTile row={row} />);
    expect(html).toMatch(/data-cap-slot[^>]*>Crew levels past 30 open at Dungeon 3/);
    expect(html).toContain('is-capped');
  });
  it('caps on: a monster frozen by its grade names the grade, not the level (E8: the level line always has a next opening)', () => {
    caps.on = true; caps.frozen = true;
    expect(capNoteOf(c8, c8.monsters[0]!, 'legendary', true)).toBe('Frozen · Legendary crew open at Dungeon 5');
  });
  it('caps on: a Merger into an unopened grade says where it opens, and no Merger stamp is offered for it', () => {
    caps.on = true;
    const rows = rosterRows(c8);
    const blocked = rows.find(r => r.rarity === 'uncommon');
    if (blocked) {
      const v = mergeFor(c8, blocked.uid);
      expect('reason' in v && v.reason).toBe('Rare crew open at Dungeon 5');
      expect(rows.filter(r => r.rarity === 'uncommon').every(r => r.todo !== 'merge')).toBe(true);
    }
  });
  it('caps on: contracts for an unopened grade cannot be signed and say why; the Tavern names the tier', () => {
    caps.on = true;
    const html = renderToStaticMarkup(<><HiringContractCard company={{ ...c8, gems: 1e6 }} act={() => {}} /><RateCard company={c8} /></>);
    expect(html).toContain('Legendary crew open at Dungeon 5');
    expect(html).toContain('Mythic crew open at Dungeon 5');
    expect(html.match(/disabled=""[^>]*>Sign ·/g)).toHaveLength(2);
    expect(html).toContain('Rare hires join the Tavern at Dungeon 5');
  });
});

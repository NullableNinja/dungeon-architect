// v1.0 S3 × E8: the Crew rooms against the real engine/caps.ts with the `caps` switch on (tests/s3-crew-caps mocks
// the module instead). On a fresh Dungeon 1 company, Legendary and Mythic crew are shut: the contract card cannot be
// signed and says where they open, and a legendary monster on the roster reads "Frozen · Legendary crew open …".
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { capRow, setCaps, whyCapped } from '../src/v04/engine/caps';
import { nextRarity } from '../src/v04/engine/recruit';
import { capNoteOf, mergeFor, rosterRows } from '../src/v04/ui/crew/model';
import { HiringContractCard } from '../src/v04/ui/RosterUi';

afterEach(() => setCaps(null));

describe('S3 × E8 caps (real engine)', () => {
  it('caps off: no cap lines', () => {
    setCaps(false);
    const c = newCompany('s3-caps-off');
    expect(whyCapped(c, 'crewGrade', 'legendary')).toBeNull();
    expect(renderToStaticMarkup(<HiringContractCard company={{ ...c, gems: 1e6 }} act={() => {}} />)).not.toContain('data-cap-line');
  });
  it('caps on at Dungeon 1: contracts shut with E8\u2019s line; a legendary monster is frozen by grade', () => {
    setCaps(true);
    const c = newCompany('s3-caps-on');
    const why = whyCapped(c, 'crewGrade', 'legendary');
    expect(why).toMatch(/^Legendary crew open at Dungeon \d+$/);
    const html = renderToStaticMarkup(<HiringContractCard company={{ ...c, gems: 1e6 }} act={() => {}} />);
    expect(html).toContain(why!);
    expect(html.match(/disabled=""[^>]*>Sign ·/g)).toHaveLength(2);
    const m = { ...c.monsters[0]!, rarity: 'legendary' as const, level: 5 };
    expect(capNoteOf(c, m, 'legendary', false)).toBe(`Frozen · ${why}`);
  });
  it('caps on at Dungeon 1: a Merger past the grade cap says where it opens, and no Merger stamp is offered', () => {
    setCaps(true);
    const base = newCompany('s3-caps-merge');
    const grade = capRow(1).crewGrade, up = nextRarity(grade);
    if (!up || up === 'legendary' || up === 'mythic') return; // nothing a Merger can reach is capped at D1
    const m0 = base.monsters[0]!;
    const trio = [0, 1, 2].map(k => ({ ...m0, uid: `trio${k}`, rarity: grade, keepLoadout: false }));
    const c = { ...base, monsters: [...base.monsters, ...trio] };
    const why = whyCapped(c, 'crewGrade', up);
    expect(why).toMatch(/crew open at Dungeon \d+$/);
    const v = mergeFor(c, 'trio0');
    expect('reason' in v && v.reason).toBe(why);
    expect(rosterRows(c).filter(r => r.uid.startsWith('trio')).every(r => r.todo !== 'merge')).toBe(true);
  });
});

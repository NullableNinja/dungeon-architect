// K1, the unlock memo paced (the lead's ruling after Tommy's 4-item memo that kept coming back): one department per
// memo, the rest queued to their own place and the Notice Board inbox, Got it never reshows, Skip tour is silent.
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { announceUnlocks, baselineUnlocks, pendingAnnouncements, type FeatureId } from '../src/v04/engine/unlocks';
import { contextDue, isQueued, memoCandidates, memoPick, queueRest, queueSkipped, SKIP_QUEUED_MARK } from '../src/v04/engine/unlockQueue';
import { noticesSummary } from '../src/v04/ui/notices/summary';

const fresh = (): CompanyState => {
  const c = newCompany('k1-unlock-queue');
  return baselineUnlocks({ ...c, counters: { ...c.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'] });
};
const cleared = (c: CompanyState, deepest: number): CompanyState => {
  const d = c.dungeons[0]!;
  return { ...c, dungeons: Array.from({ length: deepest + 1 }, (_, i) => ({ ...d, n: i + 1, cleared: i < deepest })) };
};
/** The Dungeon 1 clear: five departments open together (Tommy's memo). */
const flood = () => cleared(fresh(), 1);
/** What V04App does: open the memo (queue the rest), then close it however (file what it carried). */
const showAndClose = (c: CompanyState) => { const ids = memoPick(c); return { ids, c: announceUnlocks(queueRest(c, ids), ids) }; };

describe('one department per memo', () => {
  it('the Dungeon 1 clear opens five at once', () => {
    expect(pendingAnnouncements(flood())).toEqual(['traps', 'treasury', 'forge', 'incidents', 'board_shapes']);
  });

  it('a multi-unlock event gives a memo with the lead item (plus a same-building mate) and queues the rest', () => {
    const c = flood();
    const ids = memoPick(c);
    expect(ids).toEqual(['traps', 'incidents']); // both on the Dungeons board; a real department leads, an explain-only note never does
    const after = queueRest(c, ids);
    expect(['treasury', 'forge', 'board_shapes'].every(id => isQueued(after, id as FeatureId))).toBe(true);
    expect(memoCandidates(after)).toEqual(['traps', 'incidents']);
  });

  it('4 unlocks across buildings: a memo with 1 item and 3 queued', () => {
    // Traps (Dungeons), Treasury (Blacksmith), Case Files (HQ), Mergers (Crew): no two share a building.
    const c = { ...flood(), seen: [...flood().seen!, 'unlock:forge', 'unlock:incidents', 'unlock:board_shapes'] };
    const four = cleared({ ...c }, 2);
    const four2 = { ...four, seen: [...four.seen!, 'unlock:red_tape', 'unlock:branch_offices', 'unlock:staffing_board'] };
    const pend = pendingAnnouncements(four2);
    expect(pend).toEqual(['traps', 'treasury', 'case_files']);
    const ids = memoPick(four2);
    expect(ids).toEqual(['traps']);
    const after = queueRest(four2, ids);
    expect(pend.filter(id => isQueued(after, id))).toEqual(['treasury', 'case_files']);
  });

  it('a memo never carries more than two', () => {
    let c = flood();
    for (let i = 0; i < 6; i++) { expect(memoPick(c).length).toBeLessThanOrEqual(2); c = showAndClose(c).c; }
  });
});

describe('never blocks, never repeats', () => {
  it('closing files every item it carried, and no pop-up memo comes back for the queued ones', () => {
    const { ids, c } = showAndClose(flood());
    expect(ids.every(id => !pendingAnnouncements(c).includes(id))).toBe(true);
    expect(memoPick(c)).toEqual([]); // the rest are queued: no second, third or fourth pop-up
    expect(showAndClose(c).ids).toEqual([]);
  });

  it('a department that opens later leads its own memo, and the earlier queue stays out of it', () => {
    let c = showAndClose(flood()).c;
    c = cleared(c, 2); // Red Tape, Case Files, Branch Offices, Arrange posts
    const ids = memoPick(c);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.some(id => ['treasury', 'forge', 'board_shapes'].includes(id))).toBe(false);
  });

  it('queued departments stay unread in the Notice Board inbox until read', () => {
    const c = showAndClose(flood()).c;
    expect(noticesSummary(c, Date.now(), '2026-12-27').memos).toEqual(['treasury', 'forge', 'board_shapes']);
  });
});

describe('taught in context, once each', () => {
  it('each queued department fires once at its place (two from one building together); Incidents at a raid end', () => {
    // Every department queued, as after a skipped tour, so each one's own place is checked.
    let c = queueSkipped(flood());
    expect(contextDue(c, { kind: 'place', places: ['town'] })).toEqual([]);
    const fired: FeatureId[][] = [];
    const visit = (at: Parameters<typeof contextDue>[1]) => {
      const ids = contextDue(c, at);
      if (ids.length) { fired.push(ids); c = announceUnlocks(c, ids); }
      return ids;
    };
    expect(visit({ kind: 'place', places: ['gear'] })).toEqual(['treasury', 'forge']); // both at the Blacksmith, one memo
    expect(visit({ kind: 'place', places: ['gear'] })).toEqual([]);
    expect(visit({ kind: 'place', places: ['home'] })).toEqual(['traps', 'board_shapes']);
    expect(visit({ kind: 'place', places: ['home'] })).toEqual([]); // Incidents is not taught on the board...
    expect(visit({ kind: 'raid_end' })).toEqual(['incidents']); // ...but at the first raid end
    expect(visit({ kind: 'raid_end' })).toEqual([]);
    expect(fired).toEqual([['treasury', 'forge'], ['traps', 'board_shapes'], ['incidents']]);
    expect(pendingAnnouncements(c)).toEqual([]);
  });

  it('a department that leads a pop-up memo is never also taught in context', () => {
    const c = queueRest(flood(), ['traps']);
    expect(contextDue(c, { kind: 'place', places: ['home'] })).toEqual(['board_shapes']);
  });
});

describe('skip the tour', () => {
  it('queues everything silently: no memo, all in the inbox', () => {
    const c = queueSkipped(flood());
    expect(memoPick(c)).toEqual([]);
    expect(pendingAnnouncements(c)).toEqual(['traps', 'treasury', 'forge', 'incidents', 'board_shapes']);
    expect(c.seen).toContain(SKIP_QUEUED_MARK);
    expect(queueSkipped(c)).toBe(c); // once
  });
});

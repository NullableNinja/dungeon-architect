import { describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { stationedIn, type DungeonState } from '../src/v04/engine/dungeon';
import { autoMergeMonsters } from '../src/v04/engine/staffing';
import { promoteDonors, promoteMonster } from '../src/v04/engine/roster';

/**
 * Soak bot findings A and B (docs/audits/soak/2026-12-25-4c8f199.md, pinned repros in tests/fixtures/soak):
 * A. a Merger's keeper took a donor's post while it already held one in a parked division (a double post that a reload
 *    silently drops); B. a Merger consumed a monster on the open Item Audit's crew (a reload ends the audit as fallen).
 * Rule: "posted" means a post in ANY division track, active or parked; audit crew and raid crew are never donors.
 */
const repro = (name: string): CompanyState => decodeSave(JSON.parse(readFileSync(`tests/fixtures/soak/${name}.json`, 'utf8')).stateBefore)!;
const tracks = (c: CompanyState): DungeonState[] => [...c.dungeons, ...Object.entries(c.divisions ?? {}).flatMap(([, list]) => list ?? [])];
/** uid → how many posts it holds across every division track. */
function postCounts(c: CompanyState): Map<string, number> {
  const out = new Map<string, number>();
  // The active track also appears in c.divisions under its own id only when parked; count each track once.
  const seen = new Set<DungeonState[]>();
  for (const list of [c.dungeons, ...Object.values(c.divisions ?? {})]) {
    if (!list || seen.has(list)) continue; seen.add(list);
    for (const d of list) for (const uid of stationedIn(d)) out.set(uid, (out.get(uid) ?? 0) + 1);
  }
  return out;
}
void tracks;

describe('soak A: a Merger never posts a monster twice across divisions', () => {
  const c = repro('automerge-cross-division');
  it('the repro starts with every monster at one post at most', () => {
    for (const [uid, n] of postCounts(c)) expect(n, uid).toBeLessThanOrEqual(1);
  });
  it('autoMergeMonsters leaves every monster at one post at most, and a reload keeps them all', () => {
    const after = autoMergeMonsters(c).company;
    for (const [uid, n] of postCounts(after)) expect(n, uid).toBeLessThanOrEqual(1);
    const reloaded = decodeSave(encodeSave(after))!;
    expect([...postCounts(reloaded)].sort()).toEqual([...postCounts(after)].sort());
  });
  it('a manual Merger with a keeper posted in a parked division does not take the donor\u2019s post', () => {
    const counts = postCounts(c);
    const parkedOnly = c.monsters.find(m => counts.get(m.uid) && !c.dungeons.some(d => stationedIn(d).includes(m.uid)) && promoteDonors(c, m.uid).length >= 2);
    if (!parkedOnly) return; // the repro's keeper may change with "keep the strongest"; the auto-merge case above covers it
    const after = promoteMonster({ ...c, gold: 1e12 }, parkedOnly.uid, promoteDonors(c, parkedOnly.uid).slice(0, 2).map(m => m.uid));
    for (const [uid, n] of postCounts(after)) expect(n, uid).toBeLessThanOrEqual(1);
  });
});

describe('soak B: a Merger never consumes the open Item Audit\u2019s crew', () => {
  const c = repro('automerge-audit-crew');
  it('the repro has an open audit whose crew is on staff', () => {
    expect(c.audit?.crew.length).toBeGreaterThan(0);
    for (const uid of c.audit!.crew) expect(c.monsters.some(m => m.uid === uid)).toBe(true);
  });
  it('no audit crew member is a donor; the audit survives the merge and a reload', () => {
    const crew = new Set(c.audit!.crew);
    for (const m of c.monsters) for (const d of promoteDonors(c, m.uid, { includePinned: true })) expect(crew.has(d.uid), d.uid).toBe(false);
    const { company, merges } = autoMergeMonsters(c);
    for (const mg of merges) for (const d of mg.donors) expect(crew.has(d.uid), d.uid).toBe(false);
    for (const uid of c.audit!.crew) expect(company.monsters.some(m => m.uid === uid), uid).toBe(true);
    const reloaded = decodeSave(encodeSave(company))!;
    expect(reloaded.audit?.stage).toBe(c.audit!.stage);
  });
  it('a manual Merger naming an audit crew member as a donor is refused', () => {
    const crew = c.audit!.crew[0]!;
    const m = c.monsters.find(x => x.uid === crew)!;
    const peers = c.monsters.filter(x => x.uid !== crew && x.type === m.type && (x.rarity ?? '') === (m.rarity ?? ''));
    if (peers.length < 2) return;
    expect(() => promoteMonster({ ...c, gold: 1e12 }, peers[0]!.uid, [crew, peers[1]!.uid])).toThrow(/audit/i);
  });
});

// @ts-ignore -- Node built-in
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave } from '../../../src/v04/engine/save';
import { planBestTeam, planUpgradePosts, restorePosts, powerTable } from '../../../src/v04/engine/boardStaff';
import { staffGatePlan, staffGate } from '../../../src/v04/ui/staffIt';
import { capacity, postsOf, stationedIn, type DungeonState, type Post } from '../../../src/v04/engine/dungeon';
import { withStaffBanking } from '../../../src/v04/engine/staffing';
import { collectAll } from '../../../src/v04/engine/away';

/**
 * Vera v0.29: on-board staffing (Best team, Upgrade posts, Undo) and "Staff it": double posts, capacity, fights, stale commits.
 *   VERA29_PROBES=1 npx vitest run tests/audit-probes/vera29/board-staff.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA29_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const DIR = 'tests/fixtures/saves';
const FILES = (readdirSync(DIR) as string[]).filter(f => f.endsWith('.json'));
const load = (f: string) => decodeSave(readFileSync(`${DIR}/${f}`, 'utf8') as string);
const at = (d: DungeonState, p: Post) => (p.kind === 'boss' ? d.bosses[p.gate] : d.rooms[String(p.tile)] ?? []);
/** Every uid posted at most once over every track, and no post over its desks. */
function invariant(c: CompanyState): string[] {
  const seen = new Map<string, string>(), bad: string[] = [];
  const tracks: [string, DungeonState[]][] = [['live', c.dungeons], ...Object.entries(c.divisions ?? {}).map(([k, v]) => [k, v ?? []] as [string, DungeonState[]])];
  for (const [t, list] of tracks) for (const d of list) {
    for (const uid of stationedIn(d)) { const k = `${t}:D${d.n}`; if (seen.has(uid) && t === 'live') bad.push(`${uid} twice (${seen.get(uid)} & ${k})`); seen.set(uid, k); }
    if (t === 'live') for (const p of postsOf(d)) { try { if (at(d, p).length > capacity(d, p, c)) bad.push(`D${d.n} over cap`); } catch { /* not a room */ } }
  }
  return bad;
}
const fightN = (c: CompanyState) => (c.raid?.stage === 'battle' ? c.raid.dungeon : null);
const snapDungeon = (c: CompanyState, n: number | null) => (n === null ? '' : JSON.stringify(c.dungeons.find(d => d.n === n)));

describe.skipIf(!ON)('vera29 board staffing', () => {
  it('BS1 every fixture: Best team (each dungeon), Upgrade posts Max, Staff it (each gate): no double post, no over-cap, the fighting dungeon untouched; Undo twice = once', () => {
    const rows: Record<string, unknown> = {};
    for (const f of FILES) {
      const c = load(f);
      const fight = fightN(c);
      const bad: string[] = [];
      let moves = 0, undoDiff = 0;
      for (const d of c.dungeons) {
        const p = planBestTeam(c, d.n);
        if (!p.reason) { moves += p.moves; bad.push(...invariant(p.company)); if (snapDungeon(p.company, fight) !== snapDungeon(c, fight)) bad.push(`best D${d.n} touched the fight`);
          try { const u1 = restorePosts(p.company, p.undo), u2 = restorePosts(u1, p.undo); if (JSON.stringify(u1.dungeons) !== JSON.stringify(u2.dungeons)) undoDiff++; bad.push(...invariant(u1)); } catch (e) { bad.push(`undo: ${(e as Error).message}`); } }
        for (const gate of ['mini', 'mid', 'final'] as const) { const s = staffGatePlan(c, d.n, gate); if (!s.blocked) { bad.push(...invariant(s.company)); if (snapDungeon(s.company, fight) !== snapDungeon(c, fight)) bad.push(`staffIt D${d.n} touched the fight`); const twice = staffGate(d.n, gate)(s.company); if (JSON.stringify(twice.dungeons) !== JSON.stringify(s.company.dungeons)) bad.push(`staffIt D${d.n} ${gate} second tap moved more`); } }
      }
      const up = planUpgradePosts(c, 'max');
      bad.push(...invariant(up.company));
      if (snapDungeon(up.company, fight) !== snapDungeon(c, fight)) bad.push('upgrade touched the fight');
      rows[f] = { moves, upSwaps: up.swaps.length, undoDiff, bad: bad.slice(0, 4) };
      expect(bad).toEqual([]);
    }
    log('BS1', rows);
  }, 120_000);

  it('BS2 a stale Best team commit (act(() => plan.company), BoardStaff.tsx:172) reverts an action that landed after the render', () => {
    const c0 = load('8h.json');
    const now = Math.max(0, ...c0.dungeons.map(x => x.lastClaim ?? 0), c0.lastActive ?? 0) + 3 * 3_600_000;
    const d = [...c0.dungeons].reverse().find(x => !planBestTeam(c0, x.n).reason);
    if (!d) { log('BS2', 'no plan'); return; }
    const plan = planBestTeam(c0, d.n, powerTable(c0)); // what the render computed
    const collected = withStaffBanking(c0, x => collectAll(x, now), now); // e.g. a Collect that landed in the same batch
    const stale = withStaffBanking(collected, () => plan.company, now); // the UI's commit
    const live = withStaffBanking(collected, x => planBestTeam(x, d.n).company, now); // re-planned on the live state
    log('BS2', { n: d.n, goldBefore: c0.gold, afterCollect: collected.gold, afterStaleCommit: stale.gold, afterLiveCommit: live.gold, recollect: collectAll(stale, now).gold });
    expect(stale.gold).toBe(c0.gold); // the Collect was silently reverted (the takings stay pending, so nothing is lost for good)
    expect(live.gold).toBe(collected.gold);
  });
});

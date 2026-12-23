import type { CompanyState } from '../../src/v04/engine/company';
import { capacity, postsOf, postKey } from '../../src/v04/engine/dungeon';
import { DIVISION_IDS, divisionDungeons } from '../../src/v04/engine/divisions';

/** Every non-finite number, and every negative currency, anywhere in the state (path list). */
export function badNumbers(value: unknown, path = '$', out: string[] = []): string[] {
  if (typeof value === 'number') { if (!Number.isFinite(value)) out.push(`${path}=${value}`); }
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) badNumbers(v, `${path}.${k}`, out);
  return out;
}
export function invariants(c: CompanyState): string[] {
  const out: string[] = [];
  for (const k of ['gold', 'souls', 'gems', 'bones'] as const) if (!(Number.isFinite(c[k]) && c[k] >= 0)) out.push(`${k}=${c[k]}`);
  const posted = new Set<string>();
  const owned = new Set(c.monsters.map(m => m.uid));
  for (const division of DIVISION_IDS) for (const d of divisionDungeons(c, division)) for (const post of postsOf(d)) {
    const real = post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? [];
    if (real.length + (d.temps?.[postKey(post)] ?? 0) > capacity(d, post, c) + 0) out.push(`over capacity ${division}/${d.n}/${postKey(post)}`);
    for (const uid of real) { if (posted.has(uid)) out.push(`double post ${uid}`); posted.add(uid); if (!owned.has(uid)) out.push(`ghost ${uid}`); }
  }
  const items = new Set<string>();
  for (const i of c.inventory) { if (items.has(i.uid)) out.push(`dup item ${i.uid}`); items.add(i.uid); }
  const worn = new Map<string, string>();
  for (const m of c.monsters) for (const uid of Object.values(m.gear ?? {})) { if (!uid) continue; if (!items.has(uid)) out.push(`worn missing ${uid}`); if (worn.has(uid)) out.push(`worn twice ${uid}`); worn.set(uid, m.uid); }
  return [...out, ...badNumbers(c).slice(0, 5)];
}

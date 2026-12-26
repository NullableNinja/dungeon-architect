import { CONTENT } from '../content';
import type { CompanyState } from '../company';
import type { RaidState } from '../raid';
import type { BattleResult } from '../battle';
import { dungeonOf, stationedIn } from '../dungeon';
import { CHAMPION_IDS, CLASS_IDS, THEME_IDS, type ChampionId, type MonsterId, type ThemeId } from '../types';
import { newCounters, syncBestiary, type BestiaryState, type EntryId, type Layer, type TypeCounters } from './bestiary';

/**
 * E4 burst 2 (docs/75 §4): the counter hooks. Each is one call from existing engine code and does nothing at all while
 * the company has no `bestiary` slice (the switch is off, or the save predates it), so shipped play is unchanged.
 */
type Patch = (s: BestiaryState) => BestiaryState;
const touch = (c: CompanyState, patch: Patch): CompanyState => (c.bestiary ? syncBestiary({ ...c, bestiary: patch(c.bestiary) }) : c);
const addType = (s: BestiaryState, type: MonsterId, add: Partial<Record<keyof Omit<TypeCounters, 'bestGrade'>, number>>): BestiaryState => {
  const t = { ...(s.types[type] ?? newCounters(type)) };
  for (const [k, v] of Object.entries(add) as [keyof typeof add, number][]) t[k] = (t[k] ?? 0) + v;
  return { ...s, types: { ...s.types, [type]: t } };
};
const raise = (s: BestiaryState, id: EntryId, to: Layer): BestiaryState =>
  (s.best[id] ?? 0) >= to ? s : { ...s, best: { ...s.best, [id]: to }, fresh: [...new Set([...s.fresh, id])] };

/** A monster joined (tavern hire, contract or grant): `hired` +1. Best level and grade follow from the crew in sync. */
export const bestiaryOnHire = (c: CompanyState, type: MonsterId): CompanyState => touch(c, s => addType(s, type, { hired: 1 }));
/** A promotion by merge: `merged` +1 on the type of the result. */
export const bestiaryOnMerge = (c: CompanyState, type: MonsterId): CompanyState => touch(c, s => addType(s, type, { merged: 1 }));

/** A resolved battle: KOs ("sick days") per crew type, killing blows per striker's type, and the classes it met. */
export function bestiaryAfterBattle(c: CompanyState, result: Pick<BattleResult, 'events' | 'units'>): CompanyState {
  if (!c.bestiary) return c;
  const typeOf = new Map(c.monsters.map(m => [m.uid, m.type]));
  const side = new Map(result.units.map(u => [u.id, u.side]));
  return touch(c, s0 => {
    let s = s0;
    for (const e of result.events) {
      if (e.kind !== 'ko' || !e.target) continue;
      const hit = typeOf.get(e.target);
      if (hit && side.get(e.target) === 'crew') s = addType(s, hit, { kos: 1 });
      const by = e.actor ? typeOf.get(e.actor) : undefined;
      if (by && side.get(e.target) === 'enemy' && side.get(e.actor!) === 'crew') s = addType(s, by, { downs: 1 });
    }
    for (const u of result.units) {
      if (u.side !== 'enemy') continue;
      if ((CLASS_IDS as readonly string[]).includes(u.kind)) s = raise(s, `class:${u.kind as (typeof CLASS_IDS)[number]}`, 1);
      if ((CHAMPION_IDS as readonly string[]).includes(u.kind)) s = raise(s, `champion:${u.kind as ChampionId}`, 1);
    }
    return s;
  });
}

/** The champion a champion raid at dungeon `n` brings (the Special Cases rule in `album.ts`). */
const championAt = (n: number): ChampionId | null => {
  const list = CONTENT.adventurers.champions;
  const id = list[(n - 1) % list.length]?.id;
  return id && (CHAMPION_IDS as readonly string[]).includes(id) ? id as ChampionId : null;
};

/**
 * A finished raid (`c` settled, `before` the company finishRaid was given). On a repelled raid: `posted` +1 per type
 * posted in that dungeon, the takings split evenly over the posted crew and credited by type, `seatedWins` for the
 * seated Director, a champion defeat (clean when no monster was knocked out), and what beat the Nemesis.
 */
export function bestiaryAfterRaid(c: CompanyState, r: RaidState, before: CompanyState): CompanyState {
  if (!c.bestiary) return c;
  const won = !!c.lastOutcome?.won && !c.lastOutcome.abandoned;
  return touch(c, s0 => {
    let s = s0;
    for (const h of r.heroes) if ((CLASS_IDS as readonly string[]).includes(h.classId)) s = raise(s, `class:${h.classId}`, 1);
    const champ = r.info.champion ? championAt(r.dungeon) : null;
    if (champ) s = raise(s, `champion:${champ}`, 1);
    if (!won) return s;
    const d = before.dungeons.find(x => x.n === r.dungeon) ?? dungeonOf(c, r.dungeon);
    const typeOf = new Map(before.monsters.map(m => [m.uid, m.type]));
    const posted = stationedIn(d).filter(uid => typeOf.has(uid));
    const gold = Math.max(0, c.lastOutcome?.gold ?? 0);
    const share = posted.length ? gold / posted.length : 0;
    const byType = new Map<MonsterId, number>();
    for (const uid of posted) byType.set(typeOf.get(uid)!, (byType.get(typeOf.get(uid)!) ?? 0) + 1);
    for (const [type, n] of byType) s = addType(s, type, { posted: 1, gold: Math.round(share * n) });
    const seat = d.director;
    if (seat && (THEME_IDS as readonly string[]).includes(seat)) {
      const id = seat as ThemeId;
      s = { ...s, lords: { ...s.lords, [id]: { seatedWins: (s.lords[id]?.seatedWins ?? 0) + 1 } } };
    }
    if (champ) {
      const clean = Object.values(r.monsterHp ?? {}).every(hp => hp > 0);
      const prev = s.champions[champ];
      s = { ...s, champions: { ...s.champions, [champ]: { beaten: (prev?.beaten ?? 0) + 1, clean: !!prev?.clean || clean } } };
    }
    const by = r.nemesis && c.nemesis?.last?.won ? c.nemesis.last.by : undefined;
    if (by) {
      const key = by.kind === 'trap' ? `trap:${by.trap}` : `stance:${by.stance}`;
      if (!s.nemesisBy.includes(key)) s = { ...s, nemesisBy: [...s.nemesisBy, key] };
    }
    return s;
  });
}

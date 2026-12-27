// v1.0 names2 (lead, from Tommy 2026-12-27: "redo the name pools, at least +50%, creative, and fix the gender weirdness").
// Behind the `names2` switch. Content: src/v04/content/names2/pools.json (draft copy for the narrative owner, DEC-026).
//  - Hero first names carry a presentation tag (f / m / n); class titles come in f / m / n sets, and the title always
//    agrees with the name ("Dame Kevin" can't happen). When a look has a presentation tag (A1's lookPresentation.json,
//    look id → f/m/n), the name and title follow the look; an untagged look takes anything.
//  - Monsters draw from a pool that fits their species (goblins clipped, slimes wet, constructs model numbers…), with
//    today's names.json as the `classic` pool, and an office epithet now and then ("Grik from Accounts").
// Pure: every pick takes its own seeded stream from a key, so a caller's other rolls (stats, gear, looks) never move.
// Nothing renames an existing save: callers use this only for new recruits, heroes and parties.
import { createRng } from '../../engine/rng';
import { parseContentFile } from './content';
import type { ClassId, MonsterId } from './types';

export type Presentation = 'f' | 'm' | 'n';
export const PRESENTATIONS: readonly Presentation[] = ['f', 'm', 'n'];
export interface HeroFirstName { n: string; p: Presentation }
export interface Names2Content {
  heroFirst: HeroFirstName[];
  surnames: Record<string, string[]>;
  titles: Record<string, Record<Presentation, string[]>>;
  monsterPools: Record<string, string[]>;
  species: Record<string, string>;
  epithets: string[];
  mix: { classicPct: number; epithetPct: number; epithetMaxLen: number };
}

// names2's own pools live in content/names2/ so content.ts's eager `../content/*.json` glob leaves them off the entry chunk.
const files = import.meta.glob(['../content/names2/pools.json', '../content/names.json', '../content/looks/presentation.json'], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
export const NAMES2 = parseContentFile(files['../content/names2/pools.json']) as Names2Content;
/** Today's employee names (names.json), the `classic` monster pool. */
export const CLASSIC_POOL: string[] = (() => {
  const data = parseContentFile(files['../content/names.json']) as { monsterFirstNames?: unknown } | undefined;
  const list = Array.isArray(data?.monsterFirstNames) ? (data!.monsterFirstNames as unknown[]).filter((n): n is string => typeof n === 'string' && n.length > 0 && n.length <= 16) : [];
  return [...new Set(list)];
})();
/**
 * A1's look → presentation tags (`content/looks/presentation.json`, outside the eager content glob; `{ schemaVersion, note, looks: { [lookId]: f|m|n } }`;
 * a flat `{ [lookId]: f|m|n }` is read too). Absent file or untagged look: anything goes.
 */
export function parseLookPresentation(data: unknown): Record<string, Presentation> {
  const out: Record<string, Presentation> = {};
  if (!data || typeof data !== 'object') return out;
  const looks = (data as { looks?: unknown }).looks;
  const table = looks && typeof looks === 'object' ? looks as Record<string, unknown> : data as Record<string, unknown>;
  for (const [look, p] of Object.entries(table)) if (PRESENTATIONS.includes(p as Presentation)) out[look] = p as Presentation;
  return out;
}
export const LOOK_PRESENTATION: Record<string, Presentation> = (() => {
  const raw = files['../content/looks/presentation.json'];
  return parseLookPresentation(raw ? parseContentFile(raw) : undefined);
})();
export const lookPresentation = (look: string | undefined): Presentation | undefined => (look ? LOOK_PRESENTATION[look] : undefined);

/** Titles a name of presentation `p` may take for `classId`: its own set plus the neutral one; a neutral name takes any. */
export function titlesFor(classId: ClassId | string, p: Presentation): string[] {
  const t = NAMES2.titles[classId];
  if (!t) return [];
  return p === 'n' ? [...t.n, ...t.f, ...t.m] : [...t[p], ...t.n];
}
/** First names that fit a look of presentation `look` (f → f or n, m → m or n, n → n; untagged → all). */
export function firstNamesFor(look: Presentation | undefined): HeroFirstName[] {
  if (!look) return NAMES2.heroFirst;
  return NAMES2.heroFirst.filter(h => h.p === look || (look !== 'n' && h.p === 'n'));
}

export interface HeroName2 { first: string; p: Presentation; title: string; surname: string }
/**
 * A hero's name from its own stream (`key`). `lookFor(full)` returns the look the caller will give a hero of that full
 * name (heroes' looks are keyed by name): when the look has a presentation tag, the name is redrawn (up to 12 times)
 * until name and title agree with it. Without a tagged look, the title only has to agree with the name.
 */
export function heroName2(key: string, classId: ClassId | string, personalityId: string, lookFor?: (full: string) => string | undefined): HeroName2 & { full: string; short: string } {
  const rng = createRng(key, 'names2-hero');
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rng.nextFloat() * list.length)]!;
  const surnames = NAMES2.surnames[personalityId] ?? Object.values(NAMES2.surnames).flat();
  let best: HeroName2 & { full: string; short: string } | null = null;
  for (let tries = 0; tries < 12; tries++) {
    const first = pick(NAMES2.heroFirst);
    const titles = titlesFor(classId, first.p);
    const title = titles.length ? pick(titles) : '';
    const surname = pick(surnames);
    const full = `${title} ${first.n}`.trim();
    const out = { first: first.n, p: first.p, title, surname, full, short: first.n };
    best ??= out;
    const look = lookFor ? lookPresentation(lookFor(full)) : undefined;
    if (!look || fits(look, first.p, classId, title)) return out;
  }
  // No agreeing draw in 12 tries. The look is keyed by the name, so a new name can bring a new look: a neutral name with a
  // neutral title fits every look, whatever it turns out to be (every class has neutral titles).
  if (!lookFor) return best!;
  const first = pick(NAMES2.heroFirst.filter(h => h.p === 'n'));
  const neutral = NAMES2.titles[classId]?.n ?? [];
  const title = neutral.length ? pick(neutral) : '';
  return { first: first.n, p: 'n', title, surname: best!.surname, full: `${title} ${first.n}`.trim(), short: first.n };
}
/** Whether a name of presentation `p` with `title` fits a look tagged `look`. */
export function fits(look: Presentation, p: Presentation, classId: ClassId | string, title: string): boolean {
  const t = NAMES2.titles[classId];
  const nameOk = look === 'n' ? p === 'n' : p === look || p === 'n';
  const titleOk = !t || !title || (look === 'n' ? t.n.includes(title) : t[look].includes(title) || t.n.includes(title));
  return nameOk && titleOk;
}

/** The species pool a monster type draws from (unknown types: classic). */
export const speciesPool = (type: MonsterId | string): string => NAMES2.species[type] ?? 'classic';
const poolList = (pool: string): string[] => (pool === 'classic' ? CLASSIC_POOL : NAMES2.monsterPools[pool] ?? CLASSIC_POOL);
/**
 * A new employee's name from its own stream (`key`): its species pool most of the time, the classic pool
 * `mix.classicPct`% of the time, and an office epithet `mix.epithetPct`% of the time when the whole name stays short.
 */
export function monsterName2(type: MonsterId | string, key: string): string {
  const rng = createRng(key, 'names2-monster');
  const { classicPct, epithetPct, epithetMaxLen } = NAMES2.mix;
  const species = speciesPool(type);
  const list = rng.nextFloat() * 100 < classicPct ? CLASSIC_POOL : poolList(species);
  const name = list[Math.floor(rng.nextFloat() * list.length)]!;
  if (rng.nextFloat() * 100 < epithetPct) {
    const epithet = NAMES2.epithets[Math.floor(rng.nextFloat() * NAMES2.epithets.length)]!;
    const withEpithet = `${name} ${epithet}`;
    if (withEpithet.length <= epithetMaxLen) return withEpithet;
  }
  return name;
}

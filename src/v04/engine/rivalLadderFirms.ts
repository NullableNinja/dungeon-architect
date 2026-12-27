/**
 * The rival ladder's firms (ChatGPT's C2 catalog, the lead's ruling 2026-12-27): 10 classifications × 10 firms, each with a
 * CEO (name, title, intro / defeat / victory lines), premises, signs and a milestone line. Lazy: only the rival ladder and
 * the Site Visit chunk import this module (and so content/rivalLadder/firms.json); never the entry bundle.
 *
 * - **Which firm a level plays:** firm ⌊((level − 1) mod 100) / 10⌋ of the level's classification, so each firm holds ten
 *   levels and its CEO trip is the 10th (the ladder's CEO spike), where its milestone line shows. Levels 1–100 cover the
 *   class's ten firms in order.
 * - **What the firm brings:** the name, short name, premises (the visit's two biomes), signs and the CEO's name, title and
 *   lines. The fight itself (tune, elites, events, CEO phases and stats) stays the ladder's Site Visit chapter's, so the
 *   ladder's balance (Q2's guards) is unchanged: copy only.
 */
import classes from '../content/rivalLadder/classes.json';
import firms from '../content/rivalLadder/firms.json';
import type { Rival } from './siteVisitRivals';

export interface LadderFirm {
  id: string; class: string; name: string; short: string; premises: string[]; signs: string[]; milestone: string;
  ceo: { name: string; title: string; intro: string; defeat: string; victory: string };
}
export interface LadderClass { id: string; name: string; tagline: string; promotion: string; art_theme: string }
export const LADDER_FIRMS = firms as LadderFirm[];
export const LADDER_CLASSES = classes as LadderClass[];
const whole = (level: number) => Math.max(1, Math.min(1000, Math.floor(Number.isFinite(level) ? level : 1)));
/** The firm a ladder level plays: firm ⌊((L − 1) mod 100) / 10⌋ of class ⌊(L − 1) / 100⌋. */
export function ladderFirm(level: number): LadderFirm {
  const l = whole(level) - 1;
  return LADDER_FIRMS[Math.floor(l / 100) * 10 + Math.floor((l % 100) / 10)]!;
}
/** The classification's copy (tagline, promotion line, art theme). */
export const ladderClassInfo = (level: number): LadderClass => LADDER_CLASSES[Math.floor((whole(level) - 1) / 100)]!;
/** The firm's milestone line, on its CEO trip (every 10th level); null on other levels. */
export const ladderMilestoneLine = (level: number): string | null => (whole(level) % 10 === 0 ? ladderFirm(level).milestone : null);

/** Replace the chapter firm's names with the ladder firm's in a piece of copy (so no line names the wrong company). */
function renamed<T>(copy: T, from: Rival, to: LadderFirm): T {
  if (copy === undefined) return copy;
  const text = JSON.stringify(copy).split(from.name).join(to.name).split(from.short).join(to.short);
  return JSON.parse(text) as T;
}
const cache = new Map<string, Rival>();
/** The Site Visit rival a ladder level plays: the chapter's fight with the C2 firm's name, premises, signs and CEO. */
export function ladderRival(level: number, base: Rival): Rival {
  const f = ladderFirm(level), key = `${f.id}:${base.id}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const premises: readonly [string, string] = [f.premises[0] ?? base.premises[0], f.premises[1] ?? f.premises[0] ?? base.premises[1]];
  const r: Rival = {
    ...base,
    name: f.name, short: f.short, premises, signs: f.signs.length ? f.signs : base.signs,
    trade: renamed(base.trade, base, f), line: renamed(base.line, base, f), personality: renamed(base.personality, base, f),
    ...(base.dossier ? { dossier: renamed(base.dossier, base, f) } : {}),
    story: renamed(base.story, base, f), gossip: renamed(base.gossip, base, f),
    ceo: { ...base.ceo, name: f.ceo.name, title: f.ceo.title, quote: f.ceo.intro, exit: f.ceo.defeat, lines: { ...base.ceo.lines, victory: f.ceo.victory } },
  };
  cache.set(key, r);
  return r;
}

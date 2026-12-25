/**
 * Competitor Analysis v2, P6 (docs/58 §14.3 #3): the event library's expected values on the SHIPPED engine. For every
 * choice of every event: paired visits on the same seeds, played under Auto to the Field Report, where on one day the
 * event is put on the table and that choice taken (its outcome drawn from the visit's own stream) or the walk past
 * taken. The difference in the paid expense claim (min(1.25, RE)) is the choice's expected value in RE. The guard
 * (docs/58 §14.3): every choice within ±0.03 RE of walking past, except pacts and the Petty Cash prize games (whose RE is
 * the prize itself and is reported). Deterministic.
 */
import { newCompany, type CompanyState } from '../../src/v04/engine/company';
import { newDungeon } from '../../src/v04/engine/dungeon';
import { VISIT, autoStep, beginVisit, chooseEvent, eventChoiceOk, playOut, type SiteVisitState } from '../../src/v04/engine/siteVisit';
import { EVENTS, eventById } from '../../src/v04/engine/siteVisitEvents';
import { RIVALS } from '../../src/v04/engine/siteVisitRivals';
import { pickAppearance } from '../../src/v04/engine/appearances';
import { CLASS_IDS, type ClassId } from '../../src/v04/engine/types';

const company = (seed: string): CompanyState => {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  return { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }],
    siteVisits: { vouchers: 3, nextAt: null, started: 0, filed: 0, chapters: 8, best: {}, agents: {}, intel: 0 } };
};
const paid = (v: SiteVisitState) => Math.min(VISIT.reCap, v.tally.re);
/** Play to the morning of `day` under Auto (null when the visit ended first). */
export function reach(seed: string, cls: ClassId, chapter: number, day: number): CompanyState | null {
  let c = beginVisit(company(seed), { card: `card-${cls}`, cls, name: 'Agent', look: pickAppearance(cls, seed) }, 0, { chapter });
  for (let i = 0; i < 20_000 && c.siteVisit!.stage !== 'over' && !(c.siteVisit!.stage === 'morning' && c.siteVisit!.day === day); i++) c = autoStep(c);
  return c.siteVisit!.stage === 'morning' && c.siteVisit!.day === day ? c : null;
}
/** Put event `id` on the table this morning (the day reads as its kind) and take `choice`; then Auto to the end. */
export function playWith(c: CompanyState, id: string, choice: number): number | null {
  const v = c.siteVisit!;
  const e = eventById(id)!;
  const kind = e.kind === 'rare' || e.kind === 'secret' ? 'mystery' : e.kind;
  let x: CompanyState = { ...c, siteVisit: { ...v, stage: 'event', event: { id }, kinds: [...v.kinds.slice(0, v.day - 1), kind], last: { day: v.day, kind, event: { id } } } };
  if (!eventChoiceOk(x.siteVisit!, choice)) return null;
  x = chooseEvent(x, choice);
  // A counter: walk past after the one purchase.
  for (let i = 0; i < 50 && x.siteVisit!.stage !== 'over' && x.siteVisit!.stage !== 'dusk'; i++) {
    const s = x.siteVisit!;
    if (s.stage === 'event' && s.event?.id === id && e.multi) x = chooseEvent(x, e.choices.findIndex(ch => ch.walk));
    else x = autoStep(x);
  }
  return paid(playOut(x).siteVisit!);
}
export interface ChoiceEV { id: string; choice: number; label: string; pact: boolean; prize: boolean; n: number; ev: number; se: number }
export function eventStudy(seeds: number, days: readonly number[] = [5, 12, 23], ids: readonly string[] = EVENTS.filter(e => e.kind !== 'secret').map(e => e.id)): ChoiceEV[] {
  const out: ChoiceEV[] = [];
  // The morning states are shared by every event: reach them once.
  const starts: { c: CompanyState; key: string }[] = [];
  const chapterOf = (id: string) => { const r = eventById(id)!.rival; return r ? RIVALS.find(x => x.id === r)!.chapter : 0; };
  const cache = new Map<string, CompanyState | null>();
  const at = (seed: string, cls: ClassId, ch: number, day: number) => { const k = `${seed}:${cls}:${ch}:${day}`; if (!cache.has(k)) cache.set(k, reach(seed, cls, ch, day)); return cache.get(k)!; };
  void starts;
  for (const id of ids) {
    const e = eventById(id)!;
    const walk = e.choices.findIndex(ch => ch.walk);
    const diffs: number[][] = e.choices.map(() => []);
    for (const cls of CLASS_IDS) for (let s = 0; s < seeds; s++) for (const day of days) {
      const ch = chapterOf(id) || 1 + (s % 8);
      const c = at(`ev-${s}`, cls, ch, day);
      if (!c) continue;
      const base = playWith(c, id, walk);
      if (base === null) continue;
      e.choices.forEach((_, i) => { if (i === walk) return; const r = playWith(c, id, i); if (r !== null) diffs[i]!.push(r - base); });
    }
    e.choices.forEach((ch, i) => {
      if (i === walk) return;
      const d = diffs[i]!, n = d.length, m = n ? d.reduce((t, x) => t + x, 0) / n : 0;
      const sd = n > 1 ? Math.sqrt(d.reduce((t, x) => t + (x - m) ** 2, 0) / (n - 1)) : 0;
      out.push({ id, choice: i, label: ch.label, pact: !!ch.pact, prize: !!e.prize, n, ev: Math.round(m * 1e4) / 1e4, se: Math.round((sd / Math.sqrt(Math.max(1, n))) * 1e4) / 1e4 });
    });
  }
  return out;
}

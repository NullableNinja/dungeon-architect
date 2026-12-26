// E4b (docs/75 §4, bestiary.json liveStats): the live statistics a dossier shows, read from the player's own save. The
// new per-type counters live in E4's `bestiary` slice; everything else is derived from today's save. Display only.
import type { CompanyState } from '../../../engine/company';
import type { ClassId, MonsterId, ThemeId } from '../../../engine/types';
import { albumPage, copies } from '../../../engine/album';
import { abbreviate } from '../../../engine/format';
import { causeName, type NemesisCause } from '../../../engine/nemesis';
import { BESTIARY } from './content';

export interface LiveStat { key: string; label: string; value: string; /** 0 or an empty value: shown quieter. */ quiet?: boolean }

interface TypeCounters { hired?: number; merged?: number; kos?: number; posted?: number; downs?: number; gold?: number; bestLevel?: number; bestGrade?: string }
interface SliceView {
  types?: Partial<Record<MonsterId, TypeCounters>>;
  lords?: Partial<Record<ThemeId, { seatedWins?: number }>>;
  champions?: Partial<Record<string, { beaten?: number; clean?: boolean }>>;
}
const slice = (c: CompanyState): SliceView => ((c as { bestiary?: SliceView }).bestiary ?? {});
const whole = (n: number | undefined) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
const num = (n: number) => abbreviate(n);
const stat = (key: string, label: string, n: number, fmt: (n: number) => string = num): LiveStat => ({ key, label, value: fmt(n), quiet: n === 0 });
export const gradeTitle = (id: string | undefined) => BESTIARY.grades.find(g => g.id === id)?.title ?? '—';

export function monsterStats(c: CompanyState, type: MonsterId): LiveStat[] {
  const t = slice(c).types?.[type] ?? {};
  const staff = c.monsters.filter(m => m.type === type);
  const bestLevel = Math.max(whole(t.bestLevel), ...staff.map(m => whole(m.level)));
  const order = BESTIARY.grades.map(g => g.id);
  const bestGrade = [t.bestGrade, ...staff.map(m => m.rarity)].filter((g): g is string => !!g).sort((a, b) => order.indexOf(b) - order.indexOf(a))[0];
  return [
    stat('onStaff', 'In crew now', staff.length),
    stat('hired', 'Hired', Math.max(whole(t.hired), staff.length)),
    stat('posted', 'Raids on duty', whole(t.posted)),
    stat('downs', 'Heroes downed', whole(t.downs)),
    stat('gold', 'Gold earned', whole(t.gold)),
    stat('kos', 'Sick days', whole(t.kos)),
    stat('merged', 'Merged', whole(t.merged)),
    stat('bestLevel', 'Best level', bestLevel),
    { key: 'bestGrade', label: 'Best grade', value: gradeTitle(bestGrade), quiet: !bestGrade },
  ];
}

export function classStats(c: CompanyState, cls: ClassId): LiveStat[] {
  const page = albumPage(cls);
  const filed = page.cards.filter(card => copies(c, card) > 0).length;
  return [
    stat('downed', 'Downed', whole(c.stats?.heroesDownedByClass?.[cls])),
    { key: 'mugshots', label: 'Mugshots filed', value: `${filed} of ${page.cards.length}`, quiet: filed === 0 },
  ];
}

export function championStats(c: CompanyState, id: string): LiveStat[] {
  const ch = slice(c).champions?.[id] ?? {};
  return [stat('beaten', 'Times beaten', whole(ch.beaten)), { key: 'clean', label: 'Clean sheet', value: ch.clean ? 'Yes' : 'Not yet', quiet: !ch.clean }];
}

const cause = (x?: NemesisCause) => { try { return x ? causeName(x) : '—'; } catch { return '—'; } };
export function nemesisStats(c: CompanyState): LiveStat[] {
  const n = c.nemesis;
  return [
    stat('met', 'Times met', whole(n?.met)),
    stat('beaten', 'Times beaten', whole(n?.beaten)),
    { key: 'grudge', label: 'Their current grudge', value: cause(n?.counter), quiet: !n?.counter },
    { key: 'last', label: 'What beat them last', value: cause(n?.last?.won ? n.last.by : undefined), quiet: !n?.last?.by },
  ];
}

export function lordStats(c: CompanyState, theme: ThemeId): LiveStat[] {
  const d = c.directors?.find(x => x.id === theme);
  return [
    stat('level', 'Director level', whole(d?.level)),
    stat('tenure', 'Tenure', whole(d?.tenure)),
    stat('seatedWins', 'Raids repelled seated', whole(slice(c).lords?.[theme]?.seatedWins)),
  ];
}

/** Every visit of the theme on the HQ track (Basement, Basement II, …) summed. */
export function siteStats(c: CompanyState, theme: ThemeId): LiveStat[] {
  const track = (c.division ?? 'hq') === 'hq' ? c.dungeons : (c.divisions?.hq ?? []);
  const mine = track.filter(d => d.theme === theme);
  return [
    stat('repelled', 'Raids repelled', mine.reduce((t, d) => t + whole(d.raidsWon), 0)),
    stat('escaped', 'Parties escaped', mine.reduce((t, d) => t + whole(d.raidsLost), 0)),
    stat('visits', 'Buildings opened', mine.length),
  ];
}

/**
 * Which of a type's five field notes are open (bestiary.json fieldNoteUnlocks): hired, 10 raids posted, level 25, 50
 * heroes downed, promoted above its starting grade (the type's tier; legendary types: at mythic).
 */
export function fieldNotesOpen(c: CompanyState, type: MonsterId, tier: string): Record<string, boolean> {
  const t = slice(c).types?.[type] ?? {};
  const staff = c.monsters.filter(m => m.type === type);
  const order = BESTIARY.grades.map(g => g.id);
  const best = Math.max(order.indexOf(t.bestGrade ?? ''), ...staff.map(m => order.indexOf(m.rarity ?? 'common')));
  const start = order.indexOf(tier);
  return {
    hired: staff.length > 0 || whole(t.hired) > 0,
    posted10: whole(t.posted) >= 10,
    level25: Math.max(whole(t.bestLevel), ...staff.map(m => whole(m.level))) >= 25,
    downs50: whole(t.downs) >= 50,
    promoted: start >= 0 && best > start,
  };
}

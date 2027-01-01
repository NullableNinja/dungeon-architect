/**
 * S5, M2 (docs/103): the words on Expedition cards and the trip report. Every line is read from the engine's data (GIFTS,
 * interactsWith, EVENTS, JOBS, MASTERY), so a card never promises what the trip does not do.
 */
import { EVENTS, JOBS, MASTERY } from '../../engine/content';
import { GIFTS, interactsWith } from '../../engine/gifts';
import type { TravelerState } from '../../engine/types';
import { kindName } from '../../../shift/ui/names';

/** A job's display name (ids are roles: vanguard → Vanguard). */
export const jobName = (job: string): string => job.charAt(0).toUpperCase() + job.slice(1);
export const giftName = (id: string): string => GIFTS[id]?.name ?? id.replace(/_/g, ' ');

export interface GiftCardText { key: string; title: string; rule: string; tags: string[]; build: string; tone: 'upgrade' | 'fits' | 'new'; base?: { name: string; text: string } }
/** One gift card: its rule, and what it adds to this build (the upgrade's base gift, or the gifts it plays with). */
export function giftCard(id: string, owned: readonly string[]): GiftCardText {
  const g = GIFTS[id];
  if (!g) return { key: id, title: giftName(id), rule: '', tags: [], build: '', tone: 'new' };
  const plays = interactsWith(id, owned);
  const baseId = g.requires?.find(r => owned.includes(r));
  const shared = (o: string) => (GIFTS[o]?.tags ?? []).filter(t => g.tags.includes(t));
  const others = plays.filter(o => o !== baseId);
  const build = baseId
    ? `Upgrades your ${giftName(baseId)}${others.length ? `; also plays with ${others.map(giftName).join(', ')}` : ''}.`
    : others.length ? `Plays with your ${others.map(o => `${giftName(o)} (${shared(o).join(', ')})`).join(', ')}.`
    : owned.length ? 'A new direction: nothing in your build uses it yet.' : 'Your first gift this trip.';
  return { key: id, title: g.name, rule: g.text, tags: g.tags, build, tone: baseId ? 'upgrade' : others.length ? 'fits' : 'new',
    ...(baseId ? { base: { name: giftName(baseId), text: GIFTS[baseId]!.text } } : {}) };
}

/** A road event option's words, against the traveler as they stand. */
const EVENT_TITLE: Record<string, string> = { lunch: 'A traveller shares lunch', broth: 'A pot of broth by the road' };
const OPTION_TITLE: Record<string, string> = { feast: 'Feast', share: 'Share it out', rest: 'Rest a while', spice: 'Add the spice' };
export function eventCards(id: string, t: Pick<TravelerState, 'hp' | 'maxHp' | 'energy'>): { title: string; cards: { key: string; title: string; rule: string; forYou: string }[] } {
  const ev = EVENTS[id];
  return { title: EVENT_TITLE[id] ?? 'Someone on the road', cards: (ev?.options ?? []).map(o => {
    const heal = o.heal ? Math.min(t.maxHp - t.hp, Math.round(t.maxHp * o.heal)) : 0;
    const rule = o.heal ? `Heal ${Math.round(o.heal * 100)}% of max HP.` : o.goldPct ? `+${o.goldPct}% Gold for the rest of the trip.` : o.energy ? `+${o.energy} energy now.` : '';
    const forYou = o.heal ? (heal > 0 ? `Restores ${heal} HP (${t.hp}/${t.maxHp} now).` : 'You are already at full HP.')
      : o.energy ? (t.energy >= 100 ? 'Your energy is already full.' : `Energy ${t.energy} → ${Math.min(100, t.energy + o.energy)}: your ultimate fires sooner.`)
      : o.goldPct ? 'Every fight, treasure and discovery from here pays more.' : '';
    return { key: o.id, title: OPTION_TITLE[o.id] ?? o.id, rule, forYou };
  }) };
}

/** The job's signature gift (unlocked at MASTERY.signatureAt) and whether a rank change crosses it. */
export const signatureOf = (job: string): string | null => JOBS[job]?.signature ?? null;
export const unlocksSignature = (from: number, to: number): boolean => from < MASTERY.signatureAt && to >= MASTERY.signatureAt;

/**
 * The intro nameplate for an elite or guardian fight (null for an ordinary battle): the day and kind, a role title and
 * the foes by role ("Ogre Bouncer"): production monster types are roles, never names (docs/103 decision 11).
 */
export function fightIntro(p: { day: number; kind: 'battle' | 'elite' | 'boss'; foes: { kind: string; boss?: boolean }[] }, bossDays: readonly number[]): { kicker: string; title: string; sub?: string } | null {
  if (p.kind === 'battle') return null;
  const roles = (foes: { kind: string }[]) => { const count = new Map<string, number>(); for (const f of foes) count.set(f.kind, (count.get(f.kind) ?? 0) + 1); return [...count].map(([k, n]) => (n > 1 ? `${n} × ${kindName(k)}` : kindName(k))).join(' · '); };
  if (p.kind === 'elite') return { kicker: `Day ${p.day} · Elite`, title: 'An elite patrol', sub: roles(p.foes) };
  const i = bossDays.indexOf(p.day), nth = i < 0 ? 'A' : i === bossDays.length - 1 ? 'The last' : ['The first', 'The second', 'The third'][i] ?? 'A';
  return { kicker: `Day ${p.day} · Guardian`, title: `${nth} guardian of the road`, sub: roles(p.foes) };
}

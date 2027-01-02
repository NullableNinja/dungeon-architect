/**
 * S5, M8 (the lead 2027-01-02): the Welcome-back summary across modes: what the card says. S7's map owns when it shows
 * (presence timing, once per return, time inside a mode excluded); this module owns what. Facts only (DA-056). The card
 * only reads: each mode's own return collects (its sheet, its wallet), so earnings read as waiting there.
 * - `awayFromSaves(kv, now, facts?)`: the lines, from each mode's save read through its own reader and its own pure
 *   settle (the Guild's `settle`, the Enterprise's `awayFromEngine`; runs in progress from `readFacts` or the map's
 *   `facts`). It never writes: each mode settles again, identically, when opened.
 * - `awayLines(input)`: the same lines from explicit settle results (tests, or a host with its own).
 */
import { GUILD_KEY, readGuild } from '../guild/engine/save';
import { settle as settleGuild } from '../guild/engine/guild';
import { guildCombatPort } from '../guild/combat';
import type { GuildState } from '../guild/engine/types';
import { ENTERPRISE_KEY, readEnterprise } from '../enterprise/engine/save';
import { awayFromEngine } from '../enterprise/ui/engineModel';
import { formatRevenue, formatRevenueShort } from '../enterprise/sim/economy';
import { readFacts, type Reader, type WorldFacts } from '../world/engine/world';

export type AwayMode = 'guild' | 'enterprise' | 'defense' | 'expedition';
/** `full`: the same line with long names spelled out (the title and screen-reader text) when `text` uses a short form. */
export interface AwayLine { mode: AwayMode; label: string; text: string; full?: string }

export interface AwayInput {
  /** Defense: the shift in progress (1-based lap), or none; null when there is no Defense save. */
  defense: { inProgress: { lap: number; laps: number } | null } | null;
  expedition: { inProgress: { day: number; days: number } | null } | null;
  /** The Guild before and after its own `settle` over the time away. */
  guild: { before: GuildState; after: GuildState } | null;
  /** The Enterprise's `awayFromEngine` view: what was earned over the counted time. */
  enterprise: { earned: number; capped: boolean; capHours: number } | null;
}

const LABEL: Record<AwayMode, string> = { guild: 'Guild', enterprise: 'District', defense: 'Defense', expedition: 'Expedition' };
const materials = (m: Record<string, number>) => Object.entries(m).filter(([, n]) => n > 0).map(([k, n]) => `+${n} ${k.replace(/_/g, ' ')}`);

/** One line per mode the player has a save for, in map order (Guild, District, Defense, Expedition). */
export function awayLines(a: AwayInput): AwayLine[] {
  const out: AwayLine[] = [];
  const line = (mode: AwayMode, text: string, full?: string) => out.push({ mode, label: LABEL[mode], text, ...(full && full !== text ? { full } : {}) });
  if (a.guild) {
    const { before, after } = a.guild, r = after.lastReport;
    if (before.sortie && !after.sortie && r) {
      const loot = [...(r.loot.gold > 0 ? [`+${r.loot.gold.toLocaleString('en-US')} Gold`] : []), ...materials(r.loot.materials)];
      // The lead (Q3's pass): the card reads and never banks; each mode's own return collects. So: "waiting".
      line('guild', loot.length ? `party home · ${loot.join(', ')} waiting at the Guild Hall` : 'party home, nothing found');
    } else if (after.sortie) line('guild', `party still out, on floor ${after.sortie.floor}`);
    else line('guild', 'party at the hall');
  }
  if (a.enterprise) {
    const e = a.enterprise, cap = e.capped ? ` (the first ${e.capHours} h counted)` : '';
    if (e.earned > 0) line('enterprise', `+${formatRevenueShort(e.earned)} Revenue waiting${cap}`, `+${formatRevenue(e.earned)} Revenue waiting${cap}`);
    else line('enterprise', 'nothing earned while away');
  }
  if (a.defense) line('defense', a.defense.inProgress ? `a shift waits at lap ${a.defense.inProgress.lap} of ${a.defense.inProgress.laps}` : 'nothing running');
  if (a.expedition) line('expedition', a.expedition.inProgress ? `a trip waits on day ${a.expedition.inProgress.day} of ${a.expedition.inProgress.days}` : 'no one on the road');
  return out;
}

const safe = <T>(f: () => T): T | null => { try { return f() ?? null; } catch { return null; } };
/** Each mode's own settle over the saves, without writing anything: the settle results. */
export function awayInputFromSaves(kv: Reader, now: number, given?: WorldFacts): AwayInput {
  const facts = given ?? readFacts(kv);
  const g = safe(() => readGuild(kv.getItem(GUILD_KEY)).state), e = safe(() => readEnterprise(kv.getItem(ENTERPRISE_KEY)).state);
  const gs = g ? safe(() => settleGuild(g, now, guildCombatPort).state) : null;
  const ev = e ? safe(() => awayFromEngine(e, now).view) : null;
  return {
    defense: facts.defense.exists ? { inProgress: facts.defense.inProgress } : null,
    expedition: facts.expedition.exists ? { inProgress: facts.expedition.inProgress } : null,
    guild: g && gs ? { before: g, after: gs } : null,
    enterprise: ev ? { earned: ev.earned, capped: ev.capped, capHours: ev.capHours } : null,
  };
}

/** The card's lines for a return at `now` (S7's slot: `<AwayCard awayMs={…} lines={awayFromSaves(kv, now, facts)} … />`). */
export const awayFromSaves = (kv: Reader, now: number, facts?: WorldFacts): AwayLine[] => awayLines(awayInputFromSaves(kv, now, facts));

/**
 * S5, M3 (placeholder-first, the lead 2027-01-01): the district's typed view and actions. The UI reads only these, so
 * H1's Enterprise engine replaces `fromSim` / `simActions` (today a stub over Q2's pure model, src/enterprise/sim) without
 * touching a component. Everything here is Revenue (DA-058, DA-063): no Gold, no combat, no other mode.
 */
import { v05File } from '../../v04/ui/artFiles';
import { ENTERPRISE, advance, batchPay, businessIds, businessName, buyLevels, cycleAt, def, hireSupervisor, investorMult, investorOffer, levelsPrice, maxAffordable,
  restartWithInvestors, runRate, settleAway, startBatch, autoRate, type EnterpriseState } from '../sim/economy';

export type BuyMode = 1 | 10 | 'max';
export interface BusinessView {
  id: string; name: string; level: number; opened: boolean;
  /** The façade image (production town art as placeholder; an empty lot while unopened), or undefined. */
  facade: string | undefined;
  batch: { running: boolean; progress: number; seconds: number; pay: number };
  /** Revenue per second while it runs without a break. */
  rate: number;
  /** The purchase the current buy mode makes: levels, price, affordable; 0 levels when Max affords none. */
  buy: { levels: number; price: number; affordable: boolean };
  supervisor: { hired: boolean; price: number; affordable: boolean };
  partner: { name: string; active: boolean; bonusPct: number };
  /** The next production milestone (payout ×2) or speed-up (batch ½) and the levels to go. */
  next: { level: number; effect: string } | null;
}
export interface InvestorView {
  held: number; multNow: number;
  offer: { gain: number; multAfter: number };
  /** The player-facing rule (Q2): worth restarting when the offer at least doubles profits. */
  worthIt: boolean;
  /** Revenue earned this run, and the amount at which the offer would double profits. */
  earned: number; doublesAt: number;
  /** The lead (Q3's Enterprise pass): how fast the offer grows at the current pace, in new investors a minute (0 before
   *  the first offer). No time estimate: the pace compounds, so a straight line from now would overstate the wait. */
  perMinute: number;
}
export interface DistrictView { revenue: number; perSecond: number; supervisedPerSecond: number; businesses: BusinessView[]; investors: InvestorView; restarts: number }
export interface DistrictActions { buy(id: string, mode: BuyMode): void; run(id: string): void; hire(id: string): void; restart(): void }

/** Placeholder façades: production town buildings until the Enterprise art batch lands (an art request, not a claim). */
export const FACADE: Record<string, string> = {
  biz1: 'mixer-base', biz2: 'store-base', biz3: 'clinic-base', biz4: 'mergers-base', biz5: 'forge-l3-base', biz6: 'forge-l5-base',
  biz7: 'training-base', biz8: 'treasury-base', biz9: 'archive-base', biz10: 'tavern-base', biz11: 'events-base', biz12: 'elevator-base',
};
const facadeFor = (id: string, opened: boolean) => v05File('town', opened ? FACADE[id] ?? 'lot-base' : 'lot-base');

function nextStep(level: number): { level: number; effect: string } | null {
  const m = ENTERPRISE.milestones.find(x => x > level), sp = ENTERPRISE.speedups.find(x => x > level);
  if (m === undefined && sp === undefined) return null;
  if (sp !== undefined && (m === undefined || sp <= m)) return { level: sp, effect: sp === m ? 'payout ×2 and batches twice as fast' : 'batches twice as fast' };
  return { level: m!, effect: `payout ×${ENTERPRISE.milestoneMult}` };
}
function buyFor(s: EnterpriseState, id: string, mode: BuyMode) {
  const lv = s.ops[id]!.level;
  if (mode === 'max') { const m = maxAffordable(s, id); return m.levels > 0 ? { levels: m.levels, price: m.price, affordable: true } : { levels: 1, price: levelsPrice(id, lv, lv + 1), affordable: false }; }
  const n = Math.min(mode, ENTERPRISE.maxLevel - lv), price = levelsPrice(id, lv, lv + n);
  return { levels: n, price, affordable: n > 0 && s.cash >= price };
}

/** The view of Q2's model state (the stub; H1's engine provides its own). */
export function fromSim(s: EnterpriseState, mode: BuyMode): DistrictView {
  const businesses = businessIds().map((id): BusinessView => {
    const d = def(id), o = s.ops[id]!, opened = o.level > 0, partner = def(d.partner);
    return {
      id, name: businessName(id), level: o.level, opened, facade: facadeFor(id, opened),
      batch: { running: o.running, progress: o.progress, seconds: opened ? cycleAt(id, o.level) : d.cycle, pay: opened ? batchPay(s, id) : 0 },
      rate: runRate(s, id), buy: buyFor(s, id, mode),
      supervisor: { hired: o.auto, price: d.supervisor, affordable: s.cash >= d.supervisor },
      partner: { name: businessName(partner.id), active: (s.ops[d.partner]?.level ?? 0) > 0, bonusPct: Math.round(ENTERPRISE.partnerBonus * 100) },
      next: opened ? nextStep(o.level) : null,
    };
  });
  const offer = investorOffer(s), multNow = investorMult(s);
  // Doubling needs multAfter ≥ 2 × multNow: gain ≥ (1 + held × pct%) / pct%; the offer reaches `gain` at at × gain².
  const pct = ENTERPRISE.investorPct / 100, need = Math.ceil(multNow / pct - 1e-9);
  const at = ENTERPRISE.investorAt * multNow ** ENTERPRISE.offerScale;
  const doublesAt = at * (need / ENTERPRISE.investorScale) ** (1 / ENTERPRISE.investorPower);
  const worthIt = offer.gain > 0 && offer.multAfter >= 2 * multNow;
  const perSecond = businesses.reduce((t, b) => t + (b.opened && (b.batch.running || b.supervisor.hired) ? b.rate : 0), 0);
  return {
    revenue: s.cash, perSecond, supervisedPerSecond: autoRate(s), businesses, restarts: s.restarts,
    investors: { held: s.investors, multNow, offer: { gain: offer.gain, multAfter: offer.multAfter }, worthIt, earned: s.earned, doublesAt,
      perMinute: offer.gain > 0 ? investorOffer({ ...s, earned: s.earned + perSecond * 60 }).gain - offer.gain : 0 },
  };
}
/** Actions over Q2's model (the stub): each returns the next state, or the same one when the engine refuses. */
export function simActions(get: () => EnterpriseState, set: (s: EnterpriseState) => void): DistrictActions {
  const apply = (r: { ok: true; state: EnterpriseState } | { ok: false }) => { if (r.ok) set(r.state); };
  return {
    buy: (id, mode) => { const s = get(), b = buyFor(s, id, mode); if (b.affordable && b.levels > 0) apply(buyLevels(s, id, b.levels)); },
    run: id => apply(startBatch(get(), id)),
    hire: id => apply(hireSupervisor(get(), id)),
    restart: () => apply(restartWithInvestors(get())),
  };
}

/** What the Welcome-back sheet shows: the time away, what counted (capped), and who earned what. */
export interface AwayView {
  awaySeconds: number; countedSeconds: number; capped: boolean; capHours: number; earned: number;
  /** Supervised businesses (their rate × the counted time) and manual batches that finished once. */
  lines: { id: string; name: string; earned: number; how: 'supervised' | 'finished' }[];
}
/**
 * Settle time away over Q2's model (the stub) and describe it. Each line is what that business earned on its own over
 * the counted time (`advance` with only it running), so the lines add up exactly to what `settleAway` paid.
 */
export function awayFromSim(s0: EnterpriseState, secondsAway: number): { state: EnterpriseState; view: AwayView } {
  const r = settleAway(s0, secondsAway);
  const lines: AwayView['lines'] = [];
  for (const id of businessIds()) {
    const o = s0.ops[id]!;
    if (o.level <= 0 || !o.running) continue;
    const alone = { ...s0, ops: Object.fromEntries(Object.entries(s0.ops).map(([k, v]) => [k, k === id ? { ...v } : { ...v, running: false }])) };
    lines.push({ id, name: businessName(id), earned: advance(alone, r.countedSeconds).earned, how: o.auto ? 'supervised' : 'finished' });
  }
  return { state: r.state, view: { awaySeconds: secondsAway, countedSeconds: r.countedSeconds, capped: r.capped, capHours: ENTERPRISE.offlineCapHours, earned: r.earned, lines: lines.filter(l => l.earned > 0).sort((a, b) => b.earned - a.earned) } };
}

/** The milestones and speed-ups a purchase crosses (from → to levels): what the façade's beat announces. */
export function milestonesCrossed(from: number, to: number): { level: number; text: string }[] {
  const out: { level: number; text: string }[] = [];
  const levels = [...new Set([...ENTERPRISE.milestones, ...ENTERPRISE.speedups])].filter(l => l > from && l <= to).sort((a, b) => a - b);
  for (const l of levels) {
    const m = ENTERPRISE.milestones.includes(l), sp = ENTERPRISE.speedups.includes(l);
    out.push({ level: l, text: [m ? `payout ×${ENTERPRISE.milestoneMult}` : '', sp ? 'batches twice as fast' : ''].filter(Boolean).join(' · ') });
  }
  return out;
}

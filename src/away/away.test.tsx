// @vitest-environment jsdom
// S5, M8: the Welcome-back summary across modes, from each mode's own settle over real saves; once per return.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dispatch, newGuild, setParty, settle } from '../guild/engine/guild';
import { guildCombatPort } from '../guild/combat';
import { GUILD_KEY, serializeGuild } from '../guild/engine/save';
import { ENTERPRISE_KEY, serializeEnterprise } from '../enterprise/engine/save';
import { buy, hire, newEnterprise } from '../enterprise/engine/enterprise';
import { awayFromEngine } from '../enterprise/ui/engineModel';
import { formatRevenue } from '../enterprise/sim/economy';
import { AWAY_KEY, AWAY_MIN_MS, AwayOnce, awayFromSaves, awayLines, awaySince, markVisit } from './index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); });
afterEach(() => { reactAct(() => root?.unmount()); root = null; document.body.innerHTML = ''; });
const mem = () => { const map = new Map<string, string>(); return { map, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, v); } }; };
const T0 = 50_000_000, H = 3600_000;

/** Saves for a player who sent the party out and left a supervised business running, then came back 2 h later. */
function saves() {
  const kv = mem();
  const g = dispatch(setParty(newGuild(T0), ['r0', 'r1', 'r2', 'r3']), { kind: 'regional', id: 'mushroom_grotto' }, 'push', T0);
  kv.setItem(GUILD_KEY, serializeGuild(g));
  let e = newEnterprise(T0);
  const must = (r: { ok: boolean; state?: typeof e }) => { if (!r.ok || !r.state) throw new Error('refused'); return r.state; };
  e = { ...e, econ: { ...e.econ, cash: 1e6 } };
  e = must(buy(e, 'biz1', 20, T0) as never); e = must(hire(e, 'biz1', T0) as never);
  kv.setItem(ENTERPRISE_KEY, serializeEnterprise(e));
  return { kv, g, e };
}

describe('the lines come from each mode\'s own settle', () => {
  it('Guild home with its loot and the District\'s Revenue, exactly what their settles give; modes with no save are left out', () => {
    const { kv, g, e } = saves(), now = T0 + 2 * H;
    const lines = awayLines(awayFromSaves(kv, now));
    const gs = settle(g, now, guildCombatPort).state, ev = awayFromEngine(e, now).view;
    expect(lines.map(l => l.mode)).toEqual(['guild', 'enterprise']);
    const r = gs.lastReport!;
    expect(gs.sortie).toBeNull(); // within the hour the party is home (L-07)
    expect(lines[0]!.text).toBe(`party home, +${r.loot.gold.toLocaleString('en-US')} Gold${Object.entries(r.loot.materials).filter(([, n]) => n > 0).map(([k, n]) => `, +${n} ${k}`).join('')}`);
    expect(lines[1]!.text).toBe(`+${formatRevenue(ev.earned)} Revenue`);
    expect(ev.earned).toBeGreaterThan(0);
    expect(kv.map.get(GUILD_KEY)).toBe(serializeGuild(g)); // nothing written: each mode settles again when opened
  });
  it('Defense and the road: a run in progress waits, else nothing running; the District with no supervisor earned nothing', () => {
    expect(awayLines({ defense: { inProgress: { lap: 3, laps: 5 } }, expedition: { inProgress: null }, guild: null, enterprise: { earned: 0, capped: false, capHours: 8 } }).map(l => `${l.label}: ${l.text}`)).toEqual([
      'District: nothing earned while away', 'Defense: a shift waits at lap 3 of 5', 'Expedition: no one on the road']);
    expect(awayLines({ defense: { inProgress: null }, expedition: { inProgress: { day: 12, days: 30 } }, guild: null, enterprise: { earned: 5e9, capped: true, capHours: 8 } }).map(l => l.text)).toEqual([
      `+${formatRevenue(5e9)} Revenue (the first 8 h counted)`, 'nothing running', 'a trip waits on day 12 of 30']);
  });
  it('facts only: no "go", "collect", "claim" or "hurry" wording', () => {
    const { kv } = saves();
    const words = awayLines(awayFromSaves(kv, T0 + 2 * H)).map(l => l.text).join(' ');
    expect(words).not.toMatch(/\b(go|collect|claim|hurry|tap|don't miss)\b/i);
  });
});

describe('once per return, after an hour away', () => {
  it('a first visit shows nothing; an hour away shows the card; a reload right after does not', () => {
    const { kv } = saves();
    reactAct(() => { root = createRoot(host); root.render(<AwayOnce kv={kv} now={T0} />); });
    expect(host.querySelector('[data-away-card]')).toBeNull(); // never seen before
    expect(awaySince(kv, T0)).toBe(0);
    reactAct(() => root!.unmount());
    reactAct(() => { root = createRoot(host); root.render(<AwayOnce kv={kv} now={T0 + 2 * H} />); });
    expect(host.querySelector('[data-away-card] h2')!.textContent).toBe('While you were away');
    expect(host.querySelector('[data-away-time]')!.textContent).toBe('2 h away');
    expect(host.querySelector('[data-away-line="guild"]')!.textContent).toMatch(/^Guild: party home/);
    reactAct(() => { host.querySelector<HTMLButtonElement>('[data-away-close]')!.click(); });
    expect(host.querySelector('[data-away-card]')).toBeNull();
    reactAct(() => root!.unmount());
    reactAct(() => { root = createRoot(host); root.render(<AwayOnce kv={kv} now={T0 + 2 * H + 60_000} />); });
    expect(host.querySelector('[data-away-card]')).toBeNull(); // the same return: once
  });
  it('under an hour: no card; the visit is recorded under da:away:1', () => {
    const kv = mem(); markVisit(kv, T0);
    reactAct(() => { root = createRoot(host); root.render(<AwayOnce kv={kv} now={T0 + AWAY_MIN_MS - 1} input={{ defense: { inProgress: null }, expedition: null, guild: null, enterprise: null }} />); });
    expect(host.querySelector('[data-away-card]')).toBeNull();
    expect(JSON.parse(kv.map.get(AWAY_KEY)!)).toEqual({ seen: T0 + AWAY_MIN_MS - 1 });
  });
});

describe('the card in S7\'s Welcome slot (WelcomeProps { awayMs, facts, onClose })', () => {
  it('runs in progress from the map\'s facts, the Guild and District from their own settles; long Revenue short with the full in title', async () => {
    const { WelcomeBackCard } = await import('../world/ui/WelcomeBackCard');
    const { readFacts } = await import('../world/engine/world');
    const { formatRevenueShort } = await import('../enterprise/sim/economy');
    const { kv } = saves(), now = T0 + 2 * H;
    const facts = { ...readFacts(kv, { now }), defense: { exists: true, clears: 1, threat: 0, inProgress: { lap: 2, laps: 5 } } };
    const closed: string[] = [];
    reactAct(() => { root = createRoot(host); root.render(<WelcomeBackCard awayMs={2 * H} facts={facts} onClose={() => closed.push('x')} kv={kv} />); });
    expect(host.querySelector('h2')!.textContent).toBe('Welcome back · away 2 h');
    expect([...host.querySelectorAll('[data-away-line]')].map(li => li.getAttribute('data-away-line'))).toEqual(['guild', 'enterprise', 'defense']);
    expect(host.querySelector('[data-away-line="defense"]')!.textContent).toBe('Defense: a shift waits at lap 2 of 5');
    expect(host.querySelector('[aria-live]')).toBeNull();
    expect(host.querySelectorAll('a')).toHaveLength(0);
    reactAct(() => { host.querySelector<HTMLButtonElement>('[data-away-close]')!.click(); });
    expect(closed).toEqual(['x']);
    // A long Revenue name: short on screen, the full one in the title and for screen readers.
    reactAct(() => { root!.render(<WelcomeBackCard awayMs={2 * H} facts={facts} onClose={() => {}} input={{ defense: null, expedition: null, guild: null, enterprise: { earned: 2.7e27, capped: false, capHours: 8 } }} />); });
    const li = host.querySelector('[data-away-line="enterprise"]')!;
    expect(li.getAttribute('title')).toBe(`+${formatRevenue(2.7e27)} Revenue`);
    expect(li.querySelector('[aria-hidden="true"]')!.textContent).toBe(`+${formatRevenueShort(2.7e27)} Revenue`);
  });
});

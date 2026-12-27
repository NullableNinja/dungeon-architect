/**
 * The Tavern's Heroes (Tommy's "two sides", 2026-12-27; E9's engine/heroRoster.ts, behind `rivalLadder`): your roster of
 * heroes with their level and power, Train on Max affordable, and one sheet per hero with every action inside it (train,
 * and the three hero-gear slots: equip from the hero gear you hold, or take it off). Forging hero gear is the Blacksmith's.
 */
import { useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { classText, gearDef } from '../../engine/content';
import { abbreviate } from '../../engine/format';
import { equipHero, heroGear, heroItemPct, heroLevel, heroOf, heroPowerMult, heroTrainCost, trainHero, wornByHero } from '../../engine/heroRoster';
import { deptAt } from '../../engine/siteVisitSave';
import { rosterOf } from '../../engine/siteVisitAgents';
import { SLOTS, type ClassId, type ItemInstance, type Slot } from '../../engine/types';
import type { Act } from '../act';
import { ClassGlyph } from '../art05';
import { KitButton } from '../kit';
import { Drawer } from '../paper';
import { etaText } from './eta';

export interface HeroRow { card: string; name: string; cls: ClassId; level: number; mult: number; away: boolean }
export function heroRows(c: CompanyState, now: number): HeroRow[] {
  const away = c.siteVisit?.agent.card;
  return rosterOf(deptAt(c, now)).map(a => ({ card: a.card, name: a.name, cls: a.cls, level: heroLevel(c, a.card), mult: heroPowerMult(c, a.card), away: a.card === away }))
    .sort((x, y) => Number(y.away) - Number(x.away) || y.level - x.level);
}
/** Max affordable training for one hero: how many levels the wallet buys now, and their price (at most 50 a tap). */
export function heroTrainPlan(c: CompanyState, card: string): { count: number; cost: number; next: number } {
  let x = c, count = 0, cost = 0;
  const next = heroTrainCost(c, card);
  for (let i = 0; i < 50; i++) {
    const price = heroTrainCost(x, card);
    if (x.gold < price) break;
    try { x = trainHero(x, card); } catch { break; }
    count++; cost += price;
  }
  return { count, cost, next };
}
const trainMany = (c: CompanyState, card: string, n: number) => { let x = c; for (let i = 0; i < n; i++) x = trainHero(x, card); return x; };
const SLOT_NAME: Record<Slot, string> = { weapon: 'Weapon', armor: 'Armour', trinket: 'Trinket' };
const multText = (m: number) => `×${m.toFixed(2)}`;

function TrainButton({ c, act, card }: { c: CompanyState; act: Act; card: string }) {
  const p = heroTrainPlan(c, card);
  const wait = p.count ? null : etaText(c, p.next);
  return <KitButton className="tv-train" data-hero-train={card} reason={p.count ? undefined : wait ? `Affordable ${wait}` : 'Not enough gold'}
    sub={<>{abbreviate(p.count ? p.cost : p.next)} gold</>} onClick={() => act(x => trainMany(x, card, p.count), 'coin')}>{p.count ? `Train +${p.count}` : 'Train +1'}</KitButton>;
}

export function HeroesSection({ company: c, act, now }: { company: CompanyState; act: Act; now: number }) {
  const [open, setOpen] = useState<string | null>(null);
  const rows = heroRows(c, now);
  const hero = rows.find(r => r.card === open);
  if (!rows.length) return <p className="hq-note" data-no-adventurers>No heroes signed yet. Start a Site Visit and sign the hero you send: they join your roster.</p>;
  return <>
    <ul className="tv-team" aria-label="Your heroes">{rows.map(r => <li key={r.card} className="tv-hero" data-hero={r.card} data-away={r.away || undefined}>
      <ClassGlyph classId={r.cls} />
      <button type="button" className="tv-hero-open" onClick={() => setOpen(r.card)} aria-haspopup="dialog">
        <b>{r.name}</b><small>{classText(r.cls).name} · Lv {r.level} · power {multText(r.mult)}{r.away ? ' · on a Site Visit' : ''}</small></button>
      <TrainButton c={c} act={act} card={r.card} />
    </li>)}</ul>
    <Drawer open={!!hero} onClose={() => setOpen(null)} title={hero ? hero.name : 'Hero'}>
      {hero && <HeroSheet c={c} act={act} hero={hero} />}
    </Drawer>
  </>;
}

/** One hero's sheet: who they are, Train, and the three gear slots (every action here; nothing opens another sheet). */
export function HeroSheet({ c, act, hero }: { c: CompanyState; act: Act; hero: HeroRow }) {
  const worn = heroOf(c, hero.card).gear ?? {};
  const all = heroGear(c);
  const byUid = (uid?: string) => all.find(i => i.uid === uid);
  return <section className="tv-sheet" data-hero-sheet={hero.card} aria-label={`${hero.name}'s file`}>
    <p className="tv-sheet-head"><ClassGlyph classId={hero.cls} /><span><b>{classText(hero.cls).name} · Lv {hero.level}</b><small>Power on the rival ladder {multText(hero.mult)}</small></span></p>
    <TrainButton c={c} act={act} card={hero.card} />
    <h3 className="ho-h tv-sheet-h">Hero gear</h3>
    <ul className="tv-slots">{SLOTS.map(slot => {
      const item = byUid(worn[slot]);
      const spare = all.filter(i => gearDef(i.defId).slot === slot && i.uid !== worn[slot]);
      return <li key={slot} className="tv-slot" data-slot={slot}>
        <span><b>{SLOT_NAME[slot]}</b><small>{item ? `${gearDef(item.defId).name} · ${item.rarity} · +${Math.round(heroItemPct(item))}%` : 'Empty'}</small></span>
        {item && <button type="button" className="ho-link" data-unequip={slot} onClick={() => act(x => equipHero(x, hero.card, slot, null), 'tap')}>Take off</button>}
        {spare.length > 0 && <ul className="tv-spares">{spare.map(i => <SpareItem key={i.uid} c={c} act={act} card={hero.card} slot={slot} item={i} />)}</ul>}
      </li>;
    })}</ul>
    {!all.length && <p className="hq-note" data-no-hero-gear>No hero gear yet. The Blacksmith forges it.</p>}
  </section>;
}

function SpareItem({ c, act, card, slot, item }: { c: CompanyState; act: Act; card: string; slot: Slot; item: ItemInstance }) {
  const on = wornByHero(c, item.uid);
  return <li><button type="button" className="tv-spare ds-press" data-equip={item.uid} onClick={() => act(x => equipHero(x, card, slot, item.uid), 'tap')}>
    <b>Equip {gearDef(item.defId).name}</b><small>{item.rarity} · Lv {item.level} · +{Math.round(heroItemPct(item))}%{on ? ' · moves off another hero' : ''}</small></button></li>;
}

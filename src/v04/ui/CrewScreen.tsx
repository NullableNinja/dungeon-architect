import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { equip, unequip, xpToNext } from '../engine/actions';
import { dungeonOf, postOf, unstation } from '../engine/dungeon';
import { dungeonName } from '../engine/data05';
import { themeText } from '../engine/content05';
import { gearDef, monsterText } from '../engine/content';
import { MONSTERS, MONSTER_LEVEL_CAP, RARITY_MULT } from '../engine/data';
import { abbreviate } from '../engine/format';
import { monsterStats } from '../engine/stats';
import { SLOTS, type MonsterInstance } from '../engine/types';
import { GearIcon } from './art';
import { MonsterSprite } from './art05';
import { CONTENT } from '../engine/content';
import { ROLE_NAMES } from './describe';
import { statLine } from './BlacksmithScreen';
import type { Act } from './act';
import { autoEquip } from '../engine/equip';

function where(company: CompanyState, uid: string): string {
  const at = postOf(company, uid);
  if (!at) return 'Break room (not stationed)';
  const d = dungeonOf(company, at.n);
  const place = at.post.kind === 'boss' ? { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' }[at.post.gate] : `Minion room ${at.post.tile}`;
  return `${dungeonName(d.n, themeText(d.theme).name)} · ${place}`;
}

const personalityName = (id?: string) => CONTENT.adventurers.personalities.find(p => p.id === id)?.name ?? '';
function MonsterCard({ company, monster, selected, onSelect }: { company: CompanyState; monster: MonsterInstance; selected: boolean; onSelect: () => void }) {
  const stats = monsterStats(company, monster), spec = MONSTERS[monster.type];
  const atCap = monster.level >= MONSTER_LEVEL_CAP(company.rank);
  return <button type="button" className={`v4-monster-card ${selected ? 'selected' : ''}`} onClick={onSelect}>
    <span className="v5-portrait"><MonsterSprite look={monster.look} type={monster.type} /></span>
    <span className="v4-monster-copy">
      <strong>{monster.name ?? monsterText(monster.type).name} <small className="v5-type-tag">{monsterText(monster.type).name}{monster.personality ? ` · ${personalityName(monster.personality)}` : ''}</small></strong>
      <small>{ROLE_NAMES[spec.role]} · Lv {monster.level}{atCap ? ' (max for rank)' : ''} · {where(company, monster.uid)}</small>
      <span className="v4-meter thin"><i style={{ width: `${atCap ? 100 : (monster.xp / xpToNext(monster.level)) * 100}%` }} /></span>
      <small className="v4-stat-line">HP {abbreviate(stats.hp)} · {spec.attack === 'magic' ? `MAG ${abbreviate(stats.mag)}` : `ATK ${abbreviate(stats.atk)}`} · DEF {abbreviate(stats.def)} · SPD {Math.round(stats.spd)}</small>
    </span>
    <span className="v4-gear-mini">{SLOTS.map(slot => { const uid = monster.gear[slot]; const item = uid && company.inventory.find(i => i.uid === uid);
      return item ? <GearIcon key={slot} defId={item.defId} rarity={item.rarity} /> : <i key={slot} className="v4-empty-slot" aria-label={`No ${slot}`} />; })}</span>
  </button>;
}

export function CrewScreen({ company, act, onNotice = () => {} }: { company: CompanyState; act: Act; onNotice?: (message: string) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [picking, setPicking] = useState<(typeof SLOTS)[number] | null>(null);
  const monster = company.monsters.find(m => m.uid === selected);
  const posted = monster ? postOf(company, monster.uid) : null;
  const score = (uid: string) => { const i = company.inventory.find(x => x.uid === uid)!; return RARITY_MULT[i.rarity] * (1 + 0.1 * (i.level - 1)); };
  const order = [...company.monsters].sort((a, b) => (postOf(company, a.uid) ? 0 : 1) - (postOf(company, b.uid) ? 0 : 1) || b.level - a.level);
  return <div className="v4-screen v4-crew">
    <div className="v6-crew-tools">
      <button type="button" className="v4-primary" disabled={!!company.raid} onClick={() => { let n = 0; try { n = autoEquip(company).changes.length; } catch { /* paused */ } act(c => autoEquip(c).company, 'level'); onNotice(n ? `Auto-equip: ${n} upgrade${n === 1 ? '' : 's'} issued.` : 'Everyone already has their best gear.'); }}>{company.raid ? 'Auto-equip paused during a raid' : 'Auto-equip best gear'}</button>
      <label className="v4-toggle"><input type="checkbox" checked={company.prefs.autoEquip} onChange={e => { const on = e.target.checked; act(c => ({ ...c, prefs: { ...c.prefs, autoEquip: on } })); }} /> Auto-equip after each raid</label>
    </div>
    <h3 className="v4-section-title">Personnel <small>{company.monsters.length} on payroll · station them by tapping rooms on Home</small></h3>
    <div className="v4-monster-list">{order.map(m => <MonsterCard key={m.uid} company={company} monster={m} selected={selected === m.uid} onSelect={() => { setSelected(selected === m.uid ? null : m.uid); setPicking(null); }} />)}</div>
    {monster && <section className="v4-monster-detail">
      <p className="v4-muted">{monsterText(monster.type).description}</p>
      <div className="v4-detail-actions">
        <button type="button" className="v4-secondary" disabled={!posted || (company.raid?.dungeon === posted.n && company.raid.stage === 'battle')} onClick={() => act(c => unstation(c, monster.uid), 'tap')}>Send to break room</button>
        <label className="v4-toggle"><input type="checkbox" checked={!!monster.keepLoadout} onChange={e => { const on = e.target.checked; act(c => ({ ...c, monsters: c.monsters.map(m => (m.uid === monster.uid ? { ...m, keepLoadout: on } : m)) })); }} /> Keep my loadout (auto-equip skips this monster)</label>
      </div>
      <div className="v4-gear-slots">{SLOTS.map(slot => {
        const uid = monster.gear[slot]; const item = uid && company.inventory.find(i => i.uid === uid);
        return <button type="button" key={slot} className={`v4-gear-slot ${picking === slot ? 'selected' : ''}`} onClick={() => setPicking(picking === slot ? null : slot)}>
          {item ? <GearIcon defId={item.defId} rarity={item.rarity} /> : <i className="v4-empty-slot" />}
          <span><small>{slot}</small><b>{item ? gearDef(item.defId).name : 'Empty'}</b>{item && <small>Lv {item.level} · {statLine(item)}</small>}</span>
        </button>;
      })}</div>
      {picking && <div className="v4-gear-picker" role="list">
        {monster.gear[picking] && <button type="button" className="v4-secondary" onClick={() => { act(c => unequip(c, monster.uid, picking), 'tap'); setPicking(null); }}>Unequip</button>}
        {(() => {
          const holderOf = (uid: string) => company.monsters.find(m => Object.values(m.gear).includes(uid));
          const options = company.inventory.filter(i => gearDef(i.defId).slot === picking && i.uid !== monster.gear[picking]).sort((a, b) => score(b.uid) - score(a.uid));
          const free = options.filter(i => !holderOf(i.uid)).slice(0, 30);
          const worn = options.filter(i => holderOf(i.uid)).slice(0, 30);
          const row = (i: typeof options[number]) => {
            const holder = holderOf(i.uid);
            const holderName = holder ? holder.name ?? monsterText(holder.type).name : '';
            return <button type="button" role="listitem" key={i.uid} className={`v4-pick-item rarity-${i.rarity} ${holder ? 'v5-worn' : ''}`}
              onClick={() => { act(c => equip(c, monster.uid, i.uid), 'tap'); if (holder) onNotice(`${gearDef(i.defId).name} moved from ${holderName} to ${monster.name ?? monsterText(monster.type).name}.`); setPicking(null); }}>
              <GearIcon defId={i.defId} rarity={i.rarity} />
              <span><b>{gearDef(i.defId).name}</b><small>{i.rarity} · Lv {i.level} · {statLine(i)}</small></span>
              {holder && <span className="v5-worn-by"><span className="v5-portrait tiny"><MonsterSprite look={holder.look} type={holder.type} /></span><small>Take from {holderName}</small></span>}
            </button>;
          };
          return <>
            <h4 className="v5-pick-head">Available <small>{free.length}</small></h4>
            {free.length ? free.map(row) : <p className="v4-muted">No spare {picking}s — everything is being worn.</p>}
            {worn.length > 0 && <><h4 className="v5-pick-head">Worn by other monsters <small>equipping takes it off them</small></h4>{worn.map(row)}</>}
          </>;
        })()}
        {!company.inventory.some(i => gearDef(i.defId).slot === picking) && <p className="v4-muted">No {picking}s yet — defeat adventurers to loot some.</p>}
      </div>}
    </section>}
  </div>;
}

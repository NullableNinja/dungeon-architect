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
import { GearIcon, Sprite } from './art';
import { ROLE_NAMES } from './describe';
import { statLine } from './BlacksmithScreen';
import type { Act } from './act';

function where(company: CompanyState, uid: string): string {
  const at = postOf(company, uid);
  if (!at) return 'Break room (not stationed)';
  const d = dungeonOf(company, at.n);
  const place = at.post.kind === 'boss' ? { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' }[at.post.gate] : `Minion room ${at.post.tile}`;
  return `${dungeonName(d.n, themeText(d.theme).name)} · ${place}`;
}

function MonsterCard({ company, monster, selected, onSelect }: { company: CompanyState; monster: MonsterInstance; selected: boolean; onSelect: () => void }) {
  const stats = monsterStats(company, monster), spec = MONSTERS[monster.type];
  const atCap = monster.level >= MONSTER_LEVEL_CAP(company.rank);
  return <button type="button" className={`v4-monster-card ${selected ? 'selected' : ''}`} onClick={onSelect}>
    <Sprite kind="monster" id={monster.type} />
    <span className="v4-monster-copy">
      <strong>{monsterText(monster.type).name}</strong>
      <small>{ROLE_NAMES[spec.role]} · Lv {monster.level}{atCap ? ' (max for rank)' : ''} · {where(company, monster.uid)}</small>
      <span className="v4-meter thin"><i style={{ width: `${atCap ? 100 : (monster.xp / xpToNext(monster.level)) * 100}%` }} /></span>
      <small className="v4-stat-line">HP {abbreviate(stats.hp)} · {spec.attack === 'magic' ? `MAG ${abbreviate(stats.mag)}` : `ATK ${abbreviate(stats.atk)}`} · DEF {abbreviate(stats.def)} · SPD {Math.round(stats.spd)}</small>
    </span>
    <span className="v4-gear-mini">{SLOTS.map(slot => { const uid = monster.gear[slot]; const item = uid && company.inventory.find(i => i.uid === uid);
      return item ? <GearIcon key={slot} defId={item.defId} rarity={item.rarity} /> : <i key={slot} className="v4-empty-slot" aria-label={`No ${slot}`} />; })}</span>
  </button>;
}

export function CrewScreen({ company, act }: { company: CompanyState; act: Act }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [picking, setPicking] = useState<(typeof SLOTS)[number] | null>(null);
  const monster = company.monsters.find(m => m.uid === selected);
  const posted = monster ? postOf(company, monster.uid) : null;
  const score = (uid: string) => { const i = company.inventory.find(x => x.uid === uid)!; return RARITY_MULT[i.rarity] * (1 + 0.1 * (i.level - 1)); };
  const order = [...company.monsters].sort((a, b) => (postOf(company, a.uid) ? 0 : 1) - (postOf(company, b.uid) ? 0 : 1) || b.level - a.level);
  return <div className="v4-screen v4-crew">
    <h3 className="v4-section-title">Monsters <small>{company.monsters.length} on payroll · station them from a dungeon’s Stations screen</small></h3>
    <div className="v4-monster-list">{order.map(m => <MonsterCard key={m.uid} company={company} monster={m} selected={selected === m.uid} onSelect={() => { setSelected(selected === m.uid ? null : m.uid); setPicking(null); }} />)}</div>
    {monster && <section className="v4-monster-detail">
      <p className="v4-muted">{monsterText(monster.type).description}</p>
      <div className="v4-detail-actions">
        <button type="button" className="v4-secondary" disabled={!posted || (company.raid?.dungeon === posted.n)} onClick={() => act(c => unstation(c, monster.uid), 'tap')}>Send to break room</button>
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
        {company.inventory.filter(i => gearDef(i.defId).slot === picking && i.uid !== monster.gear[picking]).sort((a, b) => score(b.uid) - score(a.uid)).slice(0, 30).map(i => {
          const holder = company.monsters.find(m => Object.values(m.gear).includes(i.uid));
          return <button type="button" role="listitem" key={i.uid} className={`v4-pick-item rarity-${i.rarity}`} onClick={() => { act(c => equip(c, monster.uid, i.uid), 'tap'); setPicking(null); }}>
            <GearIcon defId={i.defId} rarity={i.rarity} /><span><b>{gearDef(i.defId).name}</b><small>{i.rarity} · Lv {i.level} · {statLine(i)}{holder ? ` · on ${monsterText(holder.type).name}` : ''}</small></span>
          </button>;
        })}
        {!company.inventory.some(i => gearDef(i.defId).slot === picking) && <p className="v4-muted">No {picking}s yet — defeat adventurers to loot some.</p>}
      </div>}
    </section>}
  </div>;
}

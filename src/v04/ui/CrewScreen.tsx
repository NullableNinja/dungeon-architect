import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { equip, setLineup, unequip, xpToNext } from '../engine/actions';
import { gearDef, monsterText } from '../engine/content';
import { CREW_SLOTS, MONSTERS, MONSTER_LEVEL_CAP, RARITY_MULT } from '../engine/data';
import { abbreviate } from '../engine/format';
import { monsterStats } from '../engine/stats';
import { SLOTS, type MonsterInstance } from '../engine/types';
import { GearIcon, Sprite } from './art';
import { ROLE_NAMES } from './describe';
import { statLine } from './BlacksmithScreen';
import type { Act } from './FloorScreen';

function MonsterCard({ company, monster, selected, onSelect }: { company: CompanyState; monster: MonsterInstance; selected: boolean; onSelect: () => void }) {
  const stats = monsterStats(company, monster), spec = MONSTERS[monster.type];
  const atCap = monster.level >= MONSTER_LEVEL_CAP(company.rank);
  return <button type="button" className={`v4-monster-card ${selected ? 'selected' : ''}`} onClick={onSelect}>
    <Sprite kind="monster" id={monster.type} />
    <span className="v4-monster-copy">
      <strong>{monsterText(monster.type).name}</strong>
      <small>{ROLE_NAMES[spec.role]} · Lv {monster.level}{atCap ? ' (max for rank)' : ''}</small>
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
  const slots = CREW_SLOTS(company.rank);
  const bench = company.monsters.filter(m => !company.lineup.includes(m.uid));
  const monster = company.monsters.find(m => m.uid === selected);
  const inCrew = monster ? company.lineup.includes(monster.uid) : false;
  const score = (uid: string) => { const i = company.inventory.find(x => x.uid === uid)!; return RARITY_MULT[i.rarity] * (1 + 0.1 * (i.level - 1)); };
  return <div className="v4-screen v4-crew">
    <h3 className="v4-section-title">Crew <small>{company.lineup.length}/{slots} · front of the list fights first</small></h3>
    <div className="v4-monster-list">{company.lineup.map(uid => {
      const m = company.monsters.find(x => x.uid === uid)!;
      return <MonsterCard key={uid} company={company} monster={m} selected={selected === uid} onSelect={() => { setSelected(selected === uid ? null : uid); setPicking(null); }} />;
    })}</div>
    {monster && <section className="v4-monster-detail">
      <p className="v4-muted">{monsterText(monster.type).description}</p>
      <div className="v4-detail-actions">
        {inCrew ? <>
          <button type="button" className="v4-secondary" disabled={company.lineup[0] === monster.uid} onClick={() => act(c => setLineup(c, [monster.uid, ...c.lineup.filter(u => u !== monster.uid)]), 'tap')}>Move to front</button>
          <button type="button" className="v4-secondary" disabled={company.lineup.length <= 1} onClick={() => act(c => setLineup(c, c.lineup.filter(u => u !== monster.uid)), 'tap')}>Bench</button>
        </> : <button type="button" className="v4-primary" disabled={company.lineup.length >= slots} onClick={() => act(c => setLineup(c, [...c.lineup, monster.uid]), 'tap')}>{company.lineup.length >= slots ? 'Crew is full' : 'Add to crew'}</button>}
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
    {bench.length > 0 && <><h3 className="v4-section-title">Bench <small>{bench.length}</small></h3>
      <div className="v4-monster-list">{bench.map(m => <MonsterCard key={m.uid} company={company} monster={m} selected={selected === m.uid} onSelect={() => { setSelected(selected === m.uid ? null : m.uid); setPicking(null); }} />)}</div></>}
  </div>;
}

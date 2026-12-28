import { FIRE_CODE_TEXT, trapBreaksFireCode } from '../engine/franchise'; // v0.10 R-025
import { fatigueText } from '../engine/data05'; // v0.10 R-006
import { useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { monsterText } from '../engine/content';
import { tileText, trapText } from '../engine/content05';
import { RAID, trapDamagePct } from '../engine/data05';
import { talentBonus } from '../engine/talents';
import { addTrap, addTrapPrice, capacity, dungeonOf, postOf, station, upgradePrice, upgradeTile, type Post } from '../engine/dungeon';
import { endlessHolds } from '../engine/endless/hold'; // E2
import { abbreviate } from '../engine/format';
import { bossMoveCandidate, monsterPower } from '../engine/staffing';
import { TRAP_IDS, type BossGate } from '../engine/types';
import { UiIcon } from './art';
import { BoardTileIcon, MonsterSprite, TrapIcon } from './art05';
import type { Act } from './act';
import { Drawer } from './paper';
import { roomName } from '../engine/content07'; // v0.8 WP-10
import { isUnlocked } from '../engine/unlocks'; // v0.8 rollout
import { LockedChip, Preview } from './Unlocks';
import { StanceRow } from './BattleControls'; // v0.10 battle stances
import { FILL_BEST_REASON, needMore } from '../engine/whyNot'; // v1.0 W4 R-018
import { WhyNot } from './guide/Cues';

export type ManageTarget = { tile: number } | { gate: BossGate };
const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' };
/** The Crew screen's PWR (v0.7.2: computed in the engine, so the Staffing plan ranks monsters the same way). */
export { monsterPower };

/** Manage one room, trap, corridor or boss room — on the home screen or between rolls mid-raid (design §14). */
export function ManageDrawer({ company, act, n, target, onClose }: { company: CompanyState; act: Act; n: number; target: ManageTarget | null; onClose: () => void }) {
  if (!target) return null;
  const d = dungeonOf(company, n);
  if ('gate' in target) return <Drawer open onClose={onClose} title={GATE_NAME[target.gate]}>
    <p className="v4-muted">Boss rooms fight every raid when the alarm pulls the party in. Put your strongest here.</p>
    <StaffPicker company={company} act={act} n={n} post={{ kind: 'boss', gate: target.gate }} onDone={onClose} />
  </Drawer>;
  const tile = d.tiles[target.tile];
  if (!tile) return null;
  if (tile.kind === 'minion_room') {
    const cost = upgradePrice(company, n, target.tile);
    const slots = capacity(d, { kind: 'room', tile: target.tile }, company);
    return <Drawer open onClose={onClose} title={`${roomName(d, target.tile)} · Minion room Lv ${tile.level}`}>{/* v0.8 WP-10 */}
      <div className="v6-manage-row"><BoardTileIcon id="minion_room" /><span><b>{slots} guard slot{slots > 1 ? 's' : ''}</b>{/* v0.8 rollout: the room-level pitch waits for Remodelling (after Dungeon 4) */}{isUnlocked(company, 'room_levels') ? <small>+{(RAID.roomLevelBonusPct + talentBonus(company).roomLevelBonusPct) * (tile.level - 1)}% monster stats here · a 2nd desk at Lv 15</small> : <small>Upgrades make this room a little tougher</small>}</span>
        <button type="button" className="v4-buy" disabled={company.gold < cost} onClick={() => act(c => upgradeTile(c, n, target.tile), 'level')}>Lv {tile.level + 1} <UiIcon name="gold" />{abbreviate(cost)}<WhyNot reason={needMore(company.gold, cost, 'gold')} /></button></div>
      <StaffPicker company={company} act={act} n={n} post={{ kind: 'room', tile: target.tile }} onDone={onClose} />
    </Drawer>;
  }
  if (tile.kind === 'trap') {
    const trap = tile.trap ?? 'spikes';
    const cost = upgradePrice(company, n, target.tile);
    return <Drawer open onClose={onClose} title={`${trapText(trap).name} · Lv ${tile.level}`}>
      <div className="v6-manage-row"><TrapIcon trap={trap} level={tile.level} /><span><b>{trapText(trap).description}</b><small>Hits each hero for {(trapDamagePct(trap, tile.level) * talentBonus(company).trapDamageMult).toFixed(1)}% of max HP → {(trapDamagePct(trap, tile.level + 1) * talentBonus(company).trapDamageMult).toFixed(1)}% at Lv {tile.level + 1}</small></span></div>
      <p className="v4-muted small" data-fatigue>{fatigueText(n)}</p>{/* v0.10 R-006 */}
      <button type="button" className="v4-buy" disabled={company.gold < cost} onClick={() => act(c => upgradeTile(c, n, target.tile), 'level')}>Upgrade to Lv {tile.level + 1} · <UiIcon name="gold" />{abbreviate(cost)}<WhyNot reason={needMore(company.gold, cost, 'gold')} /></button>
    </Drawer>;
  }
  if (tile.kind === 'corridor') {
    const cost = addTrapPrice(company, n);
    if (!isUnlocked(company, 'traps')) return <Drawer open onClose={onClose} title="Empty corridor">
      <p className="v4-muted">A quiet stretch of hallway. Parties walk straight through.</p>
      <LockedChip company={company} ids={['traps']} />
    </Drawer>; // v0.8 rollout
    return <Drawer open onClose={onClose} title="Empty corridor">
      <p className="v4-muted">Build a trap here. Every trap built raises the price of the next. Cost: <UiIcon name="gold" />{abbreviate(cost)}<WhyNot reason={needMore(company.gold, cost, 'gold')} /></p>
      <p className="v4-muted small" data-fatigue>{fatigueText(n)}</p>{/* v0.10 R-006 */}
      {trapBreaksFireCode(dungeonOf(company, n), target.tile) && <p className="v5-warning" data-fire-code>{FIRE_CODE_TEXT} This corridor sits between two traps.</p>}{/* v0.10 R-025 */}
      <Preview company={company} id="traps"><div className="v5-options">{TRAP_IDS.map(trap => <button key={trap} type="button" className="v5-option" disabled={company.gold < cost || trapBreaksFireCode(dungeonOf(company, n), target.tile)} onClick={() => { act(c => addTrap(c, n, target.tile, trap), 'level'); onClose(); }}>
        <TrapIcon trap={trap} /><span><b>{trapText(trap).name}</b><small>{trapText(trap).description}</small></span></button>)}</div></Preview>{/* v0.9.2 R-051 */}
    </Drawer>;
  }
  return <Drawer open onClose={onClose} title={tileText(tile.kind).name}><p>{tileText(tile.kind).description}</p></Drawer>;
}

function postName(c: CompanyState, uid: string): string {
  const at = postOf(c, uid);
  if (!at) return 'Break room';
  return at.post.kind === 'boss' ? `D${at.n} ${GATE_NAME[at.post.gate]}` : `D${at.n} ${roomName(dungeonOf(c, at.n), at.post.tile)}`; // v0.8 WP-10
}

/** Pick who guards a post. Available monsters first; others only on request; knocked-out monsters can't be picked. */
export function StaffPicker({ company, act, n, post, onDone }: { company: CompanyState; act: Act; n: number; post: Post; onDone: () => void }) {
  const d = dungeonOf(company, n);
  const current = post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? [];
  const cap = capacity(d, post, company);
  const [picked, setPicked] = useState<string[]>(current);
  const [showAll, setShowAll] = useState(false);
  const [showOther, setShowOther] = useState(false); // H1 h1-046: crew of other dungeons, collapsed by default
  const raidHp = company.raid?.dungeon === n ? company.raid.monsterHp : {};
  const fighting = company.raid?.dungeon === n && company.raid.stage === 'battle';
  const rows = useMemo(() => company.monsters
    .filter(m => !endlessHolds(company, m.uid)) // E2: monsters held by the Endless Dungeon can't be posted here
    .map(m => {
      const at = postOf(company, m.uid);
      // H1 h1-046: posted in another dungeon (a supervised branch's crew included), and whether moving it empties its post.
      const other = !!at && at.n !== n;
      const left = at ? (at.post.kind === 'boss' ? dungeonOf(company, at.n).bosses[at.post.gate] : dungeonOf(company, at.n).rooms[String(at.post.tile)] ?? []).length : 0;
      return { m, power: monsterPower(company, m), here: current.includes(m.uid), free: !at, down: (raidHp[m.uid] ?? 1) <= 0, other, last: left === 1 };
    })
    .sort((a, b) => Number(b.here) - Number(a.here) || Number(b.free) - Number(a.free) || b.power - a.power), [company, current, raidHp]);
  // H1 h1-046 (the lead's ruling): idle and unassigned first; this dungeon's other posts on request; crew posted in other
  // dungeons only under the collapsed "Move from another dungeon" group, each with what moving it leaves behind.
  const listed = (r: (typeof rows)[number]) => r.here || r.free || picked.includes(r.m.uid);
  const visible = rows.filter(r => listed(r) || (showAll && !r.other));
  const hidden = showAll ? 0 : rows.filter(r => !listed(r) && !r.other).length;
  const others = rows.filter(r => !listed(r) && r.other);
  const toggle = (uid: string) => setPicked(p => (p.includes(uid) ? p.filter(x => x !== uid) : p.length < cap ? [...p, uid] : p));
  const fillBest = () => setPicked(p => {
    const next = [...p];
    for (const r of rows) if (next.length < cap && !next.includes(r.m.uid) && (r.free || r.here) && !r.down) next.push(r.m.uid);
    return next;
  });
  // v1.0 UX pass 2 (readiness #7): an empty boss room with nobody idle gets a one-tap "Move X here" (a minion-room guard,
  // strongest first; else the weakest of a boss room that has company), so the first tip is never a dead end.
  const mover = post.kind === 'boss' && current.length === 0 && !rows.some(r => r.free && !r.down) && !fighting ? moveCandidate(company, n, raidHp) : null;
  return <div className="v6-staff-picker">
    {mover && <div className="ux2-move" data-move-in={mover.uid}>
      <button type="button" className="v4-primary" onClick={() => { act(c => station(c, n, post, [mover.uid]), 'tap'); onDone(); }}>Move {mover.name} here<small>from {mover.from}</small></button>
      <small className="v4-muted">Nobody is idle, so one of your guards changes desks. You can move them back any time.</small>
    </div>}
    <div className="v6-picker-head"><span className="v6-label">{picked.length}/{cap} assigned</span>
      <button type="button" className="v4-secondary" onClick={fillBest} disabled={picked.length >= cap || !rows.some(r => !picked.includes(r.m.uid) && (r.free || r.here) && !r.down)}>{picked.length >= cap ? 'All desks filled' : 'Fill with best available'}<WhyNot reason={picked.length < cap && !rows.some(r => !picked.includes(r.m.uid) && (r.free || r.here) && !r.down) ? FILL_BEST_REASON : null} /></button></div>
    {fighting && <p className="v5-warning">Stations are locked during a fight. Change them after the battle.</p>}
    {/* v0.10 */}<StanceRow company={company} act={act} n={n} post={post} />
    <div className="v5-roster">
      {visible.map(({ m, power, here, free, down }) => {
        const on = picked.includes(m.uid);
        return <button key={m.uid} type="button" className={`v5-roster-row ${on ? 'on' : ''} ${down ? 'down' : ''}`} aria-pressed={on} disabled={down && !on} onClick={() => toggle(m.uid)}>
          <span className="v5-portrait"><MonsterSprite look={m.look} type={m.type} /></span>
          <span><b>{m.name ?? monsterText(m.type).name}</b> <small>{monsterText(m.type).name} · Lv {m.level}</small><br />
            <small>{down ? 'Knocked out this raid' : on ? (here ? 'On duty here' : free ? 'Assigning from the break room' : `Move from ${postName(company, m.uid)}`) : free ? 'Break room · available' : `On ${postName(company, m.uid)}`}</small></span>
          <small className="v5-roster-stats">PWR {abbreviate(power)}</small>
        </button>;
      })}
    </div>
    {hidden > 0 && <button type="button" className="v4-secondary" onClick={() => setShowAll(true)}>Show {hidden} monster{hidden === 1 ? '' : 's'} on other posts here</button>}
    {others.length > 0 && <div className="v5-roster-group" data-move-other>
      <button type="button" className="v4-secondary" aria-expanded={showOther} onClick={() => setShowOther(o => !o)}>Move from another dungeon ({others.length})</button>
      {showOther && <div className="v5-roster">{others.map(({ m, power, down, last }) => {
        const on = picked.includes(m.uid);
        const from = postName(company, m.uid);
        return <button key={m.uid} type="button" className={`v5-roster-row ${on ? 'on' : ''} ${down ? 'down' : ''}`} aria-pressed={on} disabled={down && !on} onClick={() => toggle(m.uid)}>
          <span className="v5-portrait"><MonsterSprite look={m.look} type={m.type} /></span>
          <span><b>{m.name ?? monsterText(m.type).name}</b> <small>{monsterText(m.type).name} · Lv {m.level}</small><br />
            <small data-leaves>{last ? `Leaves ${from} empty` : `From ${from}`}</small></span>
          <small className="v5-roster-stats">PWR {abbreviate(power)}</small>
        </button>;
      })}</div>}
    </div>}
    {!rows.some(r => r.free) && !showAll && <p className="v4-muted">Everyone is posted somewhere. Hire more at the Tavern (Hire), or show monsters on other posts to move them.</p>}
    <button type="button" className="v4-primary" disabled={fighting} onClick={() => { act(c => station(c, n, post, picked), 'tap'); onDone(); }}>Save assignments</button>
  </div>;
}

/** v1.0 UX pass 2 (#7): who to move into an empty boss room when the break room is empty, or null. H1 h1-046: the
 *  engine's `bossMoveCandidate`, which never takes from a supervised branch (the lead's ruling). */
export function moveCandidate(c: CompanyState, n: number, raidHp: Record<string, number> = {}): { uid: string; name: string; from: string } | null {
  const uid = bossMoveCandidate(c, n, raidHp);
  if (!uid) return null;
  const m = c.monsters.find(x => x.uid === uid)!;
  return { uid, name: m.name ?? monsterText(m.type).name, from: postName(c, uid) };
}

import { useEffect, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { monsterText } from '../engine/content';
import { themeText, trapText } from '../engine/content05';
import { addTrapCost, bossSlots, dungeonName, managerCost, partiesToClear, upgradeCost, roomSlots } from '../engine/data05';
import { addTrap, capacity, claimIncome, dungeonOf, hireManager, pendingIncome, postOf, station, stationedIn, trapCount, upgradeTile, type DungeonState, type Post } from '../engine/dungeon';
import { addXp } from '../engine/actions';
import { abbreviate } from '../engine/format';
import { dismissOutcome, startRaid } from '../engine/raid';
import { monsterStats } from '../engine/stats';
import { TRAP_IDS, type BossGate, type TrapId } from '../engine/types';
import { reviewRaids } from '../engine/data05';
import { GearIcon, UiIcon } from './art';
import { BoardTileIcon, MonsterSprite, TrapIcon, companyMapUrl } from './art05';
import type { Act } from './act';
import { RaidView, type Autopilot } from './RaidView';
import { StaffCameo } from './StaffCameo';


const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart (final boss)' };
const name = (d: DungeonState) => dungeonName(d.n, themeText(d.theme).name);

export function DungeonsScreen({ company, act, speed, onSpeed, autopilot = 'off', onAutopilot = () => {}, showRaid = true, onRaidOpen = () => {} }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void; autopilot?: Autopilot; onAutopilot?: (a: Autopilot) => void; showRaid?: boolean; onRaidOpen?: (open: boolean) => void }) {
  const [view, setView] = useState<{ kind: 'map' } | { kind: 'stations' | 'build'; n: number }>({ kind: 'map' });
  if (company.raid && showRaid) return <RaidView company={company} act={act} speed={speed} onSpeed={onSpeed} autopilot={autopilot} onAutopilot={onAutopilot} onHQ={() => onRaidOpen(false)} />;
  if (company.lastOutcome) return <Outcome company={company} act={act} autopilot={autopilot} onAutopilot={onAutopilot} openStations={n => { act(dismissOutcome); setView({ kind: 'stations', n }); }} />;
  if (view.kind === 'stations') return <Stations company={company} act={act} n={view.n} onBack={() => setView({ kind: 'map' })} />;
  if (view.kind === 'build') return <Build company={company} act={act} n={view.n} onBack={() => setView({ kind: 'map' })} />;
  return <CompanyMap company={company} act={act} open={(kind, n) => setView({ kind, n })} />;
}

function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(t); }, [ms]);
  return now;
}

function CompanyMap({ company, act, open }: { company: CompanyState; act: Act; open: (kind: 'stations' | 'build', n: number) => void }) {
  const now = useNow();
  const map = companyMapUrl();
  const review = reviewRaids(company.rank);
  const dungeons = [...company.dungeons].reverse();
  return <div className="v4-screen v5-map">
    {map && <img className="v5-map-bg" src={map} alt="" aria-hidden="true" draggable={false} />}
    <header className="v5-map-head">
      <h2>Dungeon portfolio</h2>
      <p>{company.counters.raidsWon} raids repelled · performance review: {company.counters.raidsWon >= review ? 'passed ✓' : `${company.counters.raidsWon}/${review} raids`}</p>
    </header>
    {company.counters.raidsWon === 0 && <section className="v5-welcome">
      <StaffCameo roles={['executive assistant']} staffKey="promo-a" fallbackLine="Welcome aboard, Intern. Adventurers are queuing at the door." className="compact" />
      <ol>
        <li><b>Station</b> your monsters: boss rooms fight every raid, minion rooms fight when the party lands there.</li>
        <li><b>Open for raids</b> and roll the party around the board. The boss alarm drags them to your bosses.</li>
        <li><b>Spend the loot</b>: Company training, Tavern hires, and Build upgrades. Then do it again, bigger.</li>
      </ol>
    </section>}
    <div className="v5-dungeon-list">
      {dungeons.map(d => {
        const needed = partiesToClear(d.n);
        const staff = stationedIn(d).length;
        const income = pendingIncome(company, d, now);
        const frontier = !d.cleared;
        return <article key={d.n} className={`v5-dungeon-card ${d.cleared ? 'cleared' : 'frontier'}`} data-theme={d.theme}>
          <header>
            <span className="v5-dungeon-num">#{d.n}</span>
            <div><h3>{name(d)}</h3><small>{themeText(d.theme).description}</small></div>
            {d.cleared && <span className="v5-cleared-badge">Cleared</span>}
          </header>
          <div className="v5-raid-pips" aria-label={`${Math.min(d.raidsWon, needed)} of ${needed} raids won`}>
            {Array.from({ length: Math.min(needed, 30) }, (_, i) => <i key={i} className={i < d.raidsWon ? 'won' : i === d.raidsWon && frontier ? 'next' : ''} data-champion={i === needed - 1 ? '' : undefined} />)}
          </div>
          <p className="v5-dungeon-meta">{frontier ? `Raid ${Math.min(needed, d.raidsWon + 1)} of ${needed}${d.raidsWon + 1 >= needed ? ' — the champion party!' : ''}` : `${d.raidsWon} raids repelled`} · {staff} monster{staff === 1 ? '' : 's'} on staff{d.raidsLost ? ` · ${d.raidsLost} lost` : ''}</p>
          {frontier && staff < 3 && <p className="v5-warning">{staff === 0 ? 'Nobody is stationed here — the heroes would walk straight in.' : `Only ${staff} monster${staff === 1 ? '' : 's'} on duty. Station more (or hire at the Tavern) before opening.`}</p>}
          {d.cleared && (d.manager
            ? <div className="v5-manager"><StaffCameo roles={['manager', 'executive', 'archivist', 'inspector', 'finance']} staffKey={`manager:${d.n}`} className="compact v5-manager-cameo" /><span><b>{themeText(d.theme).managerName}</b> <small>{themeText(d.theme).managerTitle}</small></span>
              <button type="button" className="v4-secondary" disabled={income.gold <= 0 && income.souls <= 0 && d.lastClaim <= now} onClick={() => act(c => claimIncome(c, d.n, Date.now(), addXp), 'coin')}>
                Collect <UiIcon name="gold" />{abbreviate(income.gold)}{income.souls > 0 && <> <UiIcon name="soul" />{abbreviate(income.souls)}</>}
              </button></div>
            : <div className="v5-manager hire"><span>Hire <b>{themeText(d.theme).managerName}</b> to run this dungeon for passive income.</span>
              <button type="button" className="v4-secondary" disabled={company.gold < managerCost(d.n)} onClick={() => act(c => hireManager(c, d.n, Date.now()), 'coin')}>Hire <UiIcon name="gold" />{abbreviate(managerCost(d.n))}</button></div>)}
          <div className="v5-dungeon-actions">
            <button type="button" className="v4-secondary" onClick={() => open('stations', d.n)}>Stations</button>
            <button type="button" className="v4-secondary" onClick={() => open('build', d.n)}>Build</button>
            <button type="button" className={frontier ? 'v4-primary' : 'v4-secondary'} disabled={!staff} onClick={() => act(c => startRaid(c, d.n), 'card')}>{frontier ? 'Open for raids' : 'Replay raid'}</button>
          </div>
        </article>;
      })}
    </div>
  </div>;
}

function postLabel(company: CompanyState, uid: string): string {
  const at = postOf(company, uid);
  if (!at) return 'Break room';
  const d = dungeonOf(company, at.n);
  return `${name(d)} · ${at.post.kind === 'boss' ? GATE_NAME[at.post.gate].split(' (')[0] : `room ${at.post.tile}`}`;
}

function Stations({ company, act, n, onBack }: { company: CompanyState; act: Act; n: number; onBack: () => void }) {
  const d = dungeonOf(company, n);
  const [editing, setEditing] = useState<Post | null>(null);
  const posts: Post[] = [{ kind: 'boss', gate: 'final' }, { kind: 'boss', gate: 'mid' }, { kind: 'boss', gate: 'mini' },
    ...Object.keys(d.rooms).map(k => ({ kind: 'room' as const, tile: Number(k) })).sort((a, b) => a.tile - b.tile)];
  const uidsAt = (p: Post) => (p.kind === 'boss' ? d.bosses[p.gate] : d.rooms[String(p.tile)] ?? []);
  return <div className="v4-screen v5-stations">
    <header className="v5-sub-head"><button type="button" className="v4-secondary" onClick={onBack}>‹ Map</button><h2>{name(d)} · Stations</h2></header>
    <StaffCameo roles={['security']} staffKey="stations" fallbackLine="Rotas are posted. Nobody guards two doors at once." className="compact" />
    <p className="v4-muted">Each monster guards one post in one dungeon. Boss rooms fight every raid; minion rooms fight when the party lands on them. Knocked-out monsters stay down until the raid ends.</p>
    <div className="v5-post-list">
      {posts.map(p => {
        const uids = uidsAt(p);
        const cap = capacity(d, p, company.rank);
        const key = p.kind === 'boss' ? p.gate : `room-${p.tile}`;
        return <button key={key} type="button" className={`v5-post ${p.kind}`} onClick={() => setEditing(p)}>
          <BoardTileIcon id={p.kind === 'boss' ? p.gate : 'minion_room'} />
          <span className="v5-post-name">{p.kind === 'boss' ? GATE_NAME[p.gate] : `Minion room · tile ${p.tile} · Lv ${d.tiles[p.tile]?.level ?? 1}`}</span>
          <span className="v5-post-slots">{Array.from({ length: cap }, (_, i) => {
            const m = company.monsters.find(x => x.uid === uids[i]);
            return <span key={i} className="v5-slot">{m ? <MonsterSprite look={m.look} type={m.type} /> : <i>+</i>}</span>;
          })}</span>
        </button>;
      })}
    </div>
    {editing && <PostEditor company={company} act={act} d={d} post={editing} onClose={() => setEditing(null)} current={uidsAt(editing)} />}
  </div>;
}

function PostEditor({ company, act, d, post, current, onClose }: { company: CompanyState; act: Act; d: DungeonState; post: Post; current: string[]; onClose: () => void }) {
  const cap = capacity(d, post, company.rank);
  const [picked, setPicked] = useState<string[]>(current);
  const toggle = (uid: string) => setPicked(p => (p.includes(uid) ? p.filter(x => x !== uid) : p.length < cap ? [...p, uid] : p));
  const roster = [...company.monsters].sort((a, b) => monsterStats(company, b).atk + monsterStats(company, b).mag - (monsterStats(company, a).atk + monsterStats(company, a).mag));
  return <div className="v4-sheet-backdrop" onClick={onClose}>
    <div className="v4-sheet v5-post-editor" role="dialog" aria-label="Assign monsters" onClick={e => e.stopPropagation()}>
      <h2>{post.kind === 'boss' ? GATE_NAME[post.gate] : `Minion room (tile ${post.tile})`}</h2>
      <p className="v4-muted">{picked.length}/{cap} slots. Picking a monster moves it here from its current post.</p>
      <div className="v5-roster">
        {roster.map(m => {
          const on = picked.includes(m.uid);
          const s = monsterStats(company, m);
          return <button key={m.uid} type="button" className={`v5-roster-row ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggle(m.uid)}>
            <span className="v5-portrait"><MonsterSprite look={m.look} type={m.type} /></span><span><b>{m.name ?? monsterText(m.type).name}</b> <small>{monsterText(m.type).name} · Lv {m.level}</small><br /><small>{on ? 'Assigned here' : postLabel(company, m.uid)}</small></span>
            <small className="v5-roster-stats">❤ {abbreviate(s.hp)} ⚔ {abbreviate(Math.max(s.atk, s.mag))}</small>
            {Object.values(m.gear).length > 0 && <span className="v5-roster-gear">{Object.values(m.gear).map(uid => { const it = company.inventory.find(i => i.uid === uid); return it ? <GearIcon key={uid} defId={it.defId} rarity={it.rarity} /> : null; })}</span>}
          </button>;
        })}
      </div>
      <button type="button" className="v4-primary" onClick={() => { act(c => station(c, d.n, post, picked), 'tap'); onClose(); }}>Save stations</button>
    </div>
  </div>;
}

function Build({ company, act, n, onBack }: { company: CompanyState; act: Act; n: number; onBack: () => void }) {
  const d = dungeonOf(company, n);
  const [trapFor, setTrapFor] = useState<number | null>(null);
  const rows = d.tiles.map((t, i) => ({ t, i })).filter(({ t }) => t.kind === 'minion_room' || t.kind === 'trap' || t.kind === 'corridor');
  return <div className="v4-screen v5-build">
    <header className="v5-sub-head"><button type="button" className="v4-secondary" onClick={onBack}>‹ Map</button><h2>{name(d)} · Build</h2></header>
    <StaffCameo roles={['maintenance']} staffKey="build" fallbackLine="Point me at a corridor and I’ll make it dangerous." className="compact" />
    <p className="v4-muted">Upgrades are permanent for this dungeon. Rooms gain +4% monster stats per level and extra guard slots at Lv 5 and 15; traps hit harder. Higher levels also raise a manager’s income.</p>
    <div className="v5-build-list">
      {rows.map(({ t, i }) => {
        if (t.kind === 'corridor') {
          const cost = addTrapCost(n, trapCount(d));
          return <div key={i} className="v5-build-row corridor"><BoardTileIcon id="corridor" /><span><b>Empty corridor</b><small>Tile {i}</small></span>
            <button type="button" className="v4-secondary" disabled={company.gold < cost} onClick={() => setTrapFor(i)}>Build trap <UiIcon name="gold" />{abbreviate(cost)}</button></div>;
        }
        const cost = upgradeCost(t.kind as 'minion_room' | 'trap', t.level, n);
        const label = t.kind === 'trap' ? trapText(t.trap ?? 'spikes').name : `Minion room (${roomSlots(t.level)} slot${roomSlots(t.level) > 1 ? 's' : ''})`;
        return <div key={i} className={`v5-build-row ${t.kind}`}>
          {t.kind === 'trap' ? <TrapIcon trap={t.trap ?? 'spikes'} /> : <BoardTileIcon id="minion_room" />}
          <span><b>{label}</b><small>Tile {i} · Lv {t.level}</small></span>
          <button type="button" className="v4-secondary" disabled={company.gold < cost} onClick={() => act(c => upgradeTile(c, n, i), 'level')}>Lv {t.level + 1} <UiIcon name="gold" />{abbreviate(cost)}</button>
        </div>;
      })}
    </div>
    <p className="v4-muted">Boss rooms hold {bossSlots('mini', company.rank)}/{bossSlots('mid', company.rank)}/{bossSlots('final', company.rank)} monsters at your rank; promotions add more.</p>
    {trapFor !== null && <div className="v4-sheet-backdrop" onClick={() => setTrapFor(null)}>
      <div className="v4-sheet" role="dialog" aria-label="Choose a trap" onClick={e => e.stopPropagation()}>
        <h2>Choose a trap</h2>
        <div className="v5-options">{TRAP_IDS.map((trap: TrapId) => <button key={trap} type="button" className="v5-option" onClick={() => { act(c => addTrap(c, n, trapFor, trap), 'level'); setTrapFor(null); }}>
          <TrapIcon trap={trap} /><span><b>{trapText(trap).name}</b><small>{trapText(trap).description}</small></span></button>)}</div>
      </div>
    </div>}
  </div>;
}

function Outcome({ company, act, openStations, autopilot, onAutopilot }: { company: CompanyState; act: Act; openStations: (n: number) => void; autopilot: Autopilot; onAutopilot: (a: Autopilot) => void }) {
  const o = company.lastOutcome!;
  const d = dungeonOf(company, o.dungeon);
  const nextN = o.newDungeon ?? o.dungeon;
  const nextStaffed = stationedIn(dungeonOf(company, nextN)).length > 0;
  // Auto-continue keeps the company working: the next raid opens by itself (a new, unstaffed dungeon stops it).
  const [countdown, setCountdown] = useState(autopilot === 'continue' && nextStaffed ? 4 : 0);
  useEffect(() => {
    if (autopilot !== 'continue' || !nextStaffed) { setCountdown(0); return; }
    if (countdown <= 0) return;
    const t = window.setTimeout(() => { if (countdown === 1) act(c => (c.lastOutcome ? startRaid(dismissOutcome(c), nextN) : c), 'card'); setCountdown(countdown - 1); }, 1000);
    return () => window.clearTimeout(t);
  }, [autopilot, countdown, nextStaffed, nextN, act]);
  return <div className={`v4-screen v5-outcome ${o.won ? 'won' : 'lost'}`}>
    <div className="v5-outcome-card">
      <small>{name(d)} · {o.partyName}</small>
      <h2>{o.won ? 'Raid repelled!' : o.abandoned ? 'Raid abandoned' : 'The heroes got away with it'}</h2>
      <blockquote>“{o.line}”</blockquote>
      {o.won ? <>
        <dl className="v4-earned">
          <div><dt><UiIcon name="gold" /> Gold</dt><dd>+{abbreviate(o.gold)}</dd></div>
          <div><dt><UiIcon name="soul" /> Souls</dt><dd>+{abbreviate(o.souls)}</dd></div>
          <div><dt>XP</dt><dd>+{abbreviate(o.xp)}</dd></div>
        </dl>
        {o.items.length > 0 && <div className="v5-loot-pour" aria-label="Looted gear">{o.items.map((it, i) => <span key={i} style={{ animationDelay: `${i * 110}ms` }}><GearIcon defId={it.defId} rarity={it.rarity} /></span>)}</div>}
      </> : <>
        {o.items.length > 0 && <><p className="v4-muted">But the heroes your monsters downed dropped their gear (and their souls: +{abbreviate(o.souls)}):</p><div className="v5-loot-pour" aria-label="Dropped gear">{o.items.map((it, i) => <span key={i} style={{ animationDelay: `${i * 110}ms` }}><GearIcon defId={it.defId} rarity={it.rarity} /></span>)}</div></>}
        {!o.abandoned && <p className="v5-theft">They stole <UiIcon name="gold" />{abbreviate(o.stolenGold)}{o.stolenItem && <> and your <GearIcon defId={o.stolenItem.defId} rarity={o.stolenItem.rarity} /> {o.stolenItem.rarity} treasure</>}.</p>}
        <p className="v4-muted">Your monsters kept {abbreviate(o.xp)} XP. Same party next time — upgrade, restation, and try again.</p>
      </>}
      {o.won && o.items.length > 0 && <StaffCameo roles={['appraiser']} staffKey="appraiser" line={`${o.items.length} piece${o.items.length === 1 ? '' : 's'} of gear logged into the vault.`} className="compact" />}
      {!o.won && !o.abandoned && <StaffCameo roles={['security']} staffKey="stations" fallbackLine="In my defence, they had a very convincing clipboard." className="compact" />}
      {o.cleared && <p className="v4-unlock">Dungeon cleared! {o.newDungeon ? `${name(dungeonOf(company, o.newDungeon))} is now open, and` : ''} you can hire a manager to run {name(d)} for passive income.</p>}
      {countdown > 0 && <p className="v5-autonext">Auto-continue: next raid in {countdown}… <button type="button" className="v4-secondary" onClick={() => onAutopilot('path')}>Stop</button></p>}
      {autopilot === 'continue' && !nextStaffed && <p className="v5-warning">Auto-continue paused: staff the new dungeon first.</p>}
      <div className="v5-outcome-actions">
        <button type="button" className="v4-secondary" onClick={() => act(dismissOutcome, 'tap')}>Back to the map</button>
        {nextStaffed
          ? <button type="button" className="v4-primary" onClick={() => act(c => startRaid(dismissOutcome(c), nextN), 'card')}>{o.newDungeon ? 'Next dungeon' : 'Next raid'}</button>
          : <button type="button" className="v4-primary" onClick={() => openStations(nextN)}>Staff the new dungeon</button>}
      </div>
    </div>
  </div>;
}

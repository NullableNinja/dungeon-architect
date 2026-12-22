import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT } from '../engine/content';
import { CONTENT05, skillText, themeText, tileText, trapText } from '../engine/content05';
import { dungeonOf, gatesFor, layoutOf } from '../engine/dungeon';
import { BOARD_ASPECT, reachableTiles } from '../engine/board';
import { partiesToClear } from '../engine/data05';
import { abbreviate } from '../engine/format';
import { abandonRaid, chooseBuild, chooseMemo, choosePath, heroesAlive, isSkillOffer, offerSkill, pickOffer, resolveRaidBattle, rollDie, type BuildOption, type RaidState } from '../engine/raid';
import { SKILL_MAX_LEVEL } from '../engine/skills';
import type { BossGate, SkillId } from '../engine/types';
import { BattleView } from './BattleView';
import { UiIcon } from './art';
import { StaffCameo } from './StaffCameo';

import { BoardTileIcon, CharacterSprite, EffectSprite, StatusIcon, TrapIcon, boardBackgroundUrl, bossBackgroundUrl, preloadLooks } from './art05';

import { cardText } from './describe';
import type { Act } from './act';
import { buzz, play } from './sound';

const NODE = 46;
const GATE_LABEL: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
const battleTheme = (theme: string) => (['basement', 'crypt', 'vault'].includes(theme) ? theme : theme === 'sewer' ? 'basement' : theme === 'foundry' ? 'crypt' : 'vault');
export type Autopilot = 'off' | 'roll' | 'path' | 'continue';
export const AUTOPILOT: { id: Autopilot; label: string; hint: string }[] = [
  { id: 'off', label: 'Off', hint: 'You roll and choose every move.' },
  { id: 'roll', label: 'Auto-roll', hint: 'Rolls for you; you pick forks and cards.' },
  { id: 'path', label: 'Auto-path', hint: 'Rolls and herds the party at forks; you pick cards.' },
  { id: 'continue', label: 'Auto-continue', hint: 'Plays on by itself: rolls, forks, picks and the next raid.' },
];
const autoLevel = (a: Autopilot) => ({ off: 0, roll: 1, path: 2, continue: 3 })[a];

type Phase = { kind: 'settled' } | { kind: 'dice'; value: number } | { kind: 'hop'; path: number[]; step: number } | { kind: 'pause' };
const entryKey = (e: { turn: number; move?: number; kind: string } | undefined) => (e ? `${e.turn}:${e.move ?? '-'}:${e.kind}` : '');

/** Which way to herd the party at a fork: towards your staffed rooms and traps, away from their campfires and loot. */
export function bestBranch(company: CompanyState, r: RaidState): number {
  const d = dungeonOf(company, r.dungeon), layout = layoutOf(d);
  const score = (start: number) => {
    let at = start, total = 0;
    for (let i = 0; i < 5; i++) {
      const tile = d.tiles[at]!;
      if (tile.kind === 'trap') total += 2;
      if (tile.kind === 'minion_room') total += (d.rooms[String(at)] ?? []).filter(uid => (r.monsterHp[uid] ?? 1) > 0).length * 2;
      if (tile.kind === 'campfire' || tile.kind === 'shrine' || tile.kind === 'vault') total -= 2;
      at = layout.links[at]?.[0] ?? at;
    }
    return total;
  };
  const options = r.fork?.options ?? [];
  return options.reduce((best, o) => (score(o) > score(best) ? o : best), options[0] ?? 0);
}

export function RaidView({ company, act, speed, onSpeed, autopilot, onAutopilot, onHQ = () => {} }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void; autopilot: Autopilot; onAutopilot: (a: Autopilot) => void; onHQ?: () => void }) {
  const r = company.raid!;
  const d = dungeonOf(company, r.dungeon);
  const layout = layoutOf(d);
  const [shown, setShown] = useState(r.pos);
  const [phase, setPhase] = useState<Phase>({ kind: 'settled' });
  const [popup, setPopup] = useState<{ key: string; text: string; kind: string } | null>(null);
  const [showIntro, setShowIntro] = useState(r.turn === 0);
  const lastEntry = useRef(entryKey(r.log.at(-1)));
  const diceTurn = useRef(r.turn);
  const settled = phase.kind === 'settled';
  const speedRef = useRef(speed); speedRef.current = speed;
  const level = autoLevel(autopilot);

  useEffect(() => { preloadLooks(r.heroes.map(h => h.look)); }, [r.heroes]);

  // A new log entry from the engine: tumble the die (first segment of a turn), then walk the token along its path.
  useEffect(() => {
    const entry = r.log.at(-1);
    const key = entryKey(entry);
    if (!entry || key === lastEntry.current) return;
    lastEntry.current = key;
    if (entry.path?.length) {
      const path = entry.path;
      if (entry.roll && diceTurn.current !== entry.turn) {
        diceTurn.current = entry.turn;
        setPhase({ kind: 'dice', value: entry.roll });
        play('card');
        // No cleanup on purpose: a speed change mid-tumble must never strand the die.
        window.setTimeout(() => setPhase(p => (p.kind === 'dice' ? { kind: 'hop', path, step: 0 } : p)), Math.max(650, Math.round(1150 / speedRef.current)));
      } else setPhase({ kind: 'hop', path, step: 0 });
      return;
    }
    setShown(r.pos);
    setPopup({ key, text: entry.text, kind: entry.kind });
    if (entry.kind === 'boss') { play('crit'); buzz(30); }
    setPhase({ kind: 'pause' });
  }, [r.log, r.pos]);

  const hopMs = Math.max(110, Math.round(260 / speed));
  useEffect(() => {
    if (phase.kind !== 'hop') return;
    if (phase.step >= phase.path.length) {
      const entry = r.log.at(-1);
      setPhase(r.stage === 'roll' || r.stage === 'fork' ? { kind: 'settled' } : { kind: 'pause' });
      if (entry) { setPopup({ key: entryKey(entry), text: entry.text, kind: entry.kind }); if (entry.lap) play('coin'); if (r.stage === 'battle') play('crit'); }
      return;
    }
    const t = window.setTimeout(() => { setShown(phase.path[phase.step]!); play('tap'); setPhase({ ...phase, step: phase.step + 1 }); }, hopMs);
    return () => window.clearTimeout(t);
  }, [phase, hopMs, r.log, r.stage]);

  useEffect(() => {
    if (phase.kind !== 'pause') return;
    const t = window.setTimeout(() => setPhase({ kind: 'settled' }), Math.max(550, Math.round(1100 / speed)));
    return () => window.clearTimeout(t);
  }, [phase, speed]);
  useEffect(() => { if (!popup) return; const t = window.setTimeout(() => setPopup(null), Math.max(1400, 2600 / speed)); return () => window.clearTimeout(t); }, [popup, speed]);

  const roll = useCallback(() => { setShowIntro(false); act(c => (c.raid?.stage === 'roll' ? rollDie(c) : c)); }, [act]);
  const goTo = useCallback((option: number) => act(c => (c.raid?.stage === 'fork' ? choosePath(c, option) : c), 'tap'), [act]);

  // Autopilot: roll, herd at forks, and (Auto-continue) take the picks too — the raid plays on by itself.
  useEffect(() => {
    if (level === 0 || !settled || showIntro) return;
    const wait = Math.max(450, 1000 / speed);
    let run: (() => void) | null = null;
    if (r.stage === 'roll' && level >= 1) run = roll;
    else if (r.stage === 'fork' && level >= 2) run = () => goTo(bestBranch(company, r));
    else if (level >= 3 && r.stage === 'pick' && r.offer?.length) { const id = r.offer.find(isSkillOffer) ?? r.offer[0]!; run = () => act(c => pickOffer(c, id), 'card'); }
    else if (level >= 3 && r.stage === 'build' && r.build?.length) run = () => act(c => chooseBuild(c, 0), 'level');
    else if (level >= 3 && r.stage === 'memo') run = () => act(c => chooseMemo(c, 0), 'card');
    if (!run) return;
    const t = window.setTimeout(run, wait);
    return () => window.clearTimeout(t);
  }, [level, settled, showIntro, r.stage, r.turn, r.moves, roll, goTo, speed, act, company, r]);

  const resolve = useCallback(() => act(c => (c.raid?.stage === 'battle' ? resolveRaidBattle(c) : c), 'tap'), [act]);
  const gates = gatesFor(d);
  const nextGate = r.gatesDone < 3 ? gates[r.gatesDone]! : null;
  const bossNext = nextGate !== null && r.turn + 1 >= nextGate;
  const reach = settled && r.stage === 'roll' && !r.netted && !bossNext ? reachableTiles(layout, r.pos) : new Map<number, number>();
  const forkOptions = settled && r.stage === 'fork' ? r.fork?.options ?? [] : [];
  const here = d.tiles[shown];

  return <div className="v5-raid">
    <div className="v6-raid-top"><button type="button" className="v4-secondary v6-hq" onClick={onHQ}>‹ HQ</button><span className="v6-label">{r.info.champion ? 'Champion raid' : r.replay ? 'Replay raid' : `Raid ${r.raidNo}`} · Dungeon {r.dungeon}</span><span className="v6-raid-wallet"><UiIcon name="gold" />{abbreviate(company.gold)} <UiIcon name="soul" />{abbreviate(company.souls)}</span></div>
    <PartyPanel r={r} />
    <AlarmMeter r={r} gates={gates} />
    <div className="v5-board-wrap">
      <p className="v5-here"><b>Here</b> {here ? (here.kind === 'trap' ? trapText(here.trap ?? 'spikes').name : tileText(here.kind).name) : '—'}
        <span><b>Ahead</b> {nextGate !== null ? `${CONTENT05.board.bosses[(['mini', 'mid', 'final'] as const)[r.gatesDone]!]} in ${Math.max(0, nextGate - r.turn)} turn${nextGate - r.turn === 1 ? '' : 's'}` : 'The Dungeon Heart'}</span></p>
      <Board company={company} r={r} shown={shown} reach={reach} forkOptions={forkOptions} onChoose={goTo} hopping={phase.kind === 'hop'} />
      {phase.kind === 'dice' && <div className="v5-dice-stage" aria-live="polite"><Die value={phase.value} rolling big /><b key={phase.value} className="v5-dice-result">{phase.value}</b></div>}
      {forkOptions.length > 0 && <div className="v5-fork-bar" role="group" aria-label="Choose a corridor">
        <small>The corridor forks — herd them:</small>
        {forkOptions.map(o => {
          const tile = d.tiles[o]!;
          const shortcut = layout.chords.some(ch => ch.nodes[0] === o);
          return <button key={o} type="button" className="v4-secondary" onClick={() => goTo(o)}>{shortcut ? 'Shortcut' : 'Outer corridor'} <small>→ {tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').name : tileText(tile.kind).name}</small></button>;
        })}
      </div>}
    </div>
    {popup && <div key={popup.key} className={`v5-landing v5-landing-${popup.kind}`} role="status">{popup.text}</div>}
    <div className="v5-autopilot" role="group" aria-label="Autopilot">
      <small>Autopilot</small>
      {AUTOPILOT.map(a => <button key={a.id} type="button" aria-pressed={autopilot === a.id} onClick={() => onAutopilot(a.id)}>{a.label}</button>)}
      <p>{AUTOPILOT.find(a => a.id === autopilot)!.hint}</p>
    </div>
    <div className="v5-raid-controls">
      <button type="button" className="v4-secondary" onClick={() => { if (window.confirm('Leave this raid? It counts as a loss; the party leaves with its loot (minus one item each), but nothing is stolen.')) act(abandonRaid); }}>Leave</button>
      <button type="button" className={`v5-roll ${phase.kind === 'dice' ? 'rolling' : ''}`} disabled={!settled || r.stage !== 'roll'} onClick={roll} aria-label="Roll the die">
        <Die value={phase.kind === 'dice' ? phase.value : r.log.at(-1)?.roll ?? 1} rolling={false} />
        <span>{bossNext ? 'Boss!' : 'Roll dice'}</span>
      </button>
      <div className="v4-speed" role="group" aria-label="Speed">{[1, 2, 4].map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => onSpeed(v)}>{v}×</button>)}</div>
    </div>
    {showIntro && r.turn === 0 && <PartyIntro r={r} onGo={() => { setShowIntro(false); play('card'); }} />}
    {settled && r.stage === 'battle' && r.battle && <div className="v5-overlay v5-battle-overlay">
      <header className="v5-battle-head"><b>{r.context?.kind === 'boss' ? CONTENT05.board.bosses[r.context.gate] : tileText('minion_room').name}</b><span>{r.info.name}</span></header>
      <BattleView battle={r.battle} speed={speed} onDone={resolve} theme={battleTheme(d.theme)} bossGate={r.context?.kind === 'boss' ? r.context.gate : undefined} evolved={new Set((Object.entries(r.skills) as [SkillId, number][]).filter(([, l]) => l >= SKILL_MAX_LEVEL).map(([id]) => id))} />
      <div className="v4-battle-controls">
        <div className="v4-speed" role="group" aria-label="Battle speed">{[1, 2, 4].map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => onSpeed(v)}>{v}×</button>)}</div>
        <button type="button" className="v4-secondary" onClick={resolve}>Skip ›</button>
      </div>
    </div>}
    {settled && r.stage === 'pick' && level < 3 && <PickOverlay r={r} act={act} />}
    {settled && r.stage === 'build' && level < 3 && <BuildOverlay company={company} r={r} act={act} />}
    {settled && r.stage === 'memo' && level < 3 && <MemoOverlay r={r} act={act} />}
  </div>;
}

function Die({ value, rolling, big = false }: { value: number; rolling: boolean; big?: boolean }) {
  const pips: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return <span className={`v5-die ${big ? 'big' : ''} ${rolling ? 'tumble' : ''}`} aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => <i key={i} className={pips[value]?.includes(i) ? 'on' : ''} />)}
  </span>;
}

function PartyPanel({ r }: { r: RaidState }) {
  return <section className="v5-party" aria-label="Raiding party">
    <div className="v5-party-name"><b>{r.info.name}</b><small>{r.info.goal}</small></div>
    <div className="v5-party-heroes">
      {r.heroes.map(h => <div key={h.id} className={`v5-hero-chip ${h.hp <= 0 ? 'down' : ''}`}>
        <div className="v5-hero-portrait"><CharacterSprite look={h.look} classId={h.classId} pose="idle" />{h.hp <= 0 && <span className="v5-soul small" aria-label="Soul collected"><UiIcon name="soul" /></span>}</div>
        <span className="v5-hero-name">{h.name}</span>
        <div className="v4-hpbar"><i style={{ width: `${Math.max(0, Math.min(100, (h.hp / h.maxHp) * 100))}%` }} /></div>
        <span className="v5-hero-status">{h.pending.map(s => <StatusIcon key={s} status={s} />)}</span>
      </div>)}
    </div>
    <div className="v5-party-meta">
      <span title="Loot sack"><BoardTileIcon id="sack" /> {abbreviate(r.sack)}</span>
      <span title="Laps">Lap {r.laps + 1}</span>
      {Object.entries(r.skills).map(([id, level]) => <span key={id} className="v5-skill-chip" title={skillText(id as never).name}><EffectSprite skill={id as never} /> {level}</span>)}
    </div>
  </section>;
}

function AlarmMeter({ r, gates }: { r: RaidState; gates: [number, number, number] }) {
  const final = gates[2];
  const pct = Math.min(100, (r.turn / final) * 100);
  return <div className="v5-alarm" aria-label={`Boss alarm: turn ${r.turn} of ${final}`}>
    <BoardTileIcon id="alarm" className="v5-alarm-bell" />
    <div className="v5-alarm-track"><i style={{ width: `${pct}%` }} />
      {(['mini', 'mid', 'final'] as const).map((g, i) => <span key={g} className={`v5-alarm-gate ${r.gatesDone > i ? 'done' : ''}`} style={{ left: `${(gates[i]! / final) * 100}%` }} title={`${GATE_LABEL[g]} at turn ${gates[i]}`}>
        <BoardTileIcon id={g} />
      </span>)}
    </div>
    <small>{r.turn}/{final}</small>
  </div>;
}

function Board({ company, r, shown, reach, forkOptions, onChoose, hopping }: { company: CompanyState; r: RaidState; shown: number; reach: Map<number, number>; forkOptions: number[]; onChoose: (n: number) => void; hopping: boolean }) {
  const d = dungeonOf(company, r.dungeon);
  const layout = layoutOf(d);
  const viewport = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 360, h: 420 });
  useLayoutEffect(() => {
    const el = viewport.current; if (!el) return;
    const measure = () => setView({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const W = Math.max(280, view.w), H = W * BOARD_ASPECT;
  const at = (i: number) => { const p = layout.pos[i] ?? layout.pos[0]!; return { x: p.x * W, y: p.y * W }; };
  const token = at(shown);
  // Camera: follow the party down the floor plan, clamped to the room.
  const camY = Math.min(0, Math.max(view.h - H, view.h / 2 - token.y));
  const lead = r.heroes.find(h => h.hp > 0) ?? r.heroes[0]!;
  const bg = boardBackgroundUrl(d.theme as never);
  // Boss rooms drawn inside the floor plan, between the corridors.
  const ys = layout.chords.map(c => c.y * W).sort((a, b) => a - b);
  const bands = ys.length === 2 ? [[0.11 * W, ys[0]!], [ys[0]!, ys[1]!], [ys[1]!, H - 0.11 * W]] : [[0, H / 3], [H / 3, (2 * H) / 3], [(2 * H) / 3, H]];
  const rooms: { gate: BossGate; band: number[] }[] = [{ gate: 'final', band: bands[0]! }, { gate: 'mid', band: bands[1]! }, { gate: 'mini', band: bands[2]! }];
  const gateIndex: Record<BossGate, number> = { mini: 0, mid: 1, final: 2 };
  return <div className="v5-board-viewport" ref={viewport}>
    <div className="v5-board v5-plan" style={{ width: W, height: H, transform: `translateY(${camY}px)` } as CSSProperties}>
      {bg ? <img className="v5-plan-bg" src={bg} alt="" aria-hidden="true" draggable={false} /> : <div className="v5-plan-bg v5-plan-fallback" />}
      {rooms.map(({ gate, band }) => {
        const staff = d.bosses[gate].length;
        const done = r.gatesDone > gateIndex[gate], next = r.gatesDone === gateIndex[gate];
        const url = bossBackgroundUrl(gate);
        return <div key={gate} className={`v5-plan-room ${done ? 'done' : ''} ${next ? 'next' : ''}`} style={{ left: W * 0.25, width: W * 0.5, top: (band[0]! + band[1]!) / 2 - W * 0.13, height: W * 0.26 }}>
          {url && <img src={url} alt="" aria-hidden="true" draggable={false} />}
          <span><b>{CONTENT05.board.bosses[gate]}</b><small>{GATE_LABEL[gate]} · {staff} on duty{done ? ' · cleared' : next ? ' · next' : ''}</small></span>
        </div>;
      })}
      <svg className="v5-plan-paths" width={W} height={H} aria-hidden="true">
        {layout.links.flatMap((next, i) => next.map(j => { const a = at(i), b = at(j); return <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={layout.chords.some(c => c.nodes.includes(j) || c.nodes.includes(i)) ? 'shortcut' : ''} />; }))}
      </svg>
      {d.tiles.map((tile, i) => {
        const p = at(i);
        const staff = tile.kind === 'minion_room' ? (d.rooms[String(i)] ?? []) : [];
        const alive = staff.filter(uid => (r.monsterHp[uid] ?? 1) > 0).length;
        const step = reach.get(i);
        const fork = forkOptions.includes(i);
        const label = tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').name : tileText(tile.kind).name;
        const Tag = fork ? 'button' : 'div';
        return <Tag key={i} {...(fork ? { type: 'button' as const, onClick: () => onChoose(i), 'aria-label': `Send them this way: ${label}` } : { title: label })}
          className={`v5-node v5-tile-${tile.kind} ${step ? 'reach' : ''} ${fork ? 'fork-option' : ''} ${i === shown ? 'here' : ''}`}
          style={{ left: p.x - NODE / 2, top: p.y - NODE / 2, width: NODE, height: NODE }}>
          {tile.kind === 'trap' ? <TrapIcon trap={tile.trap ?? 'spikes'} /> : <BoardTileIcon id={tile.kind} />}
          {(tile.kind === 'trap' || tile.kind === 'minion_room') && tile.level > 1 && <span className="v5-tile-level">{tile.level}</span>}
          {tile.kind === 'minion_room' && <span className={`v5-tile-staff ${staff.length && !alive ? 'empty' : ''}`}>{alive}/{staff.length}</span>}
          {step && <span className="v5-tile-step">{step}</span>}
        </Tag>;
      })}
      <div className={`v5-token ${hopping ? 'hop' : ''}`} style={{ transform: `translate(${token.x - 29}px, ${token.y - 46}px)` }}>
        <CharacterSprite look={lead.look} classId={lead.classId} pose="idle" />
        <span className="v5-token-count">{heroesAlive(r).length}</span>
      </div>
    </div>
  </div>;
}

function PartyIntro({ r, onGo }: { r: RaidState; onGo: () => void }) {
  return <div className="v5-overlay v5-intro" role="dialog" aria-label="A raiding party arrives">
    <small>{r.info.champion ? 'Champion party' : r.info.story ? 'Story party' : 'Raiding party'}</small>
    <h2>{r.info.name}</h2>
    <p className="v5-intro-goal">{r.info.goal}</p>
    <div className="v5-intro-heroes">
      {r.heroes.map((h, i) => <figure key={h.id} style={{ animationDelay: `${i * 120}ms` }}>
        <CharacterSprite look={h.look} classId={h.classId} pose="action" />
        <figcaption><b>{h.name}</b><small>Lv {h.level} {CONTENT.adventurers.classes.find(c => c.id === h.classId)?.name ?? h.classId}</small><q>{h.line}</q></figcaption>
      </figure>)}
    </div>
    <blockquote>{r.info.intro}</blockquote>
    <button type="button" className="v4-primary v4-big" onClick={onGo}>Open the doors</button>
  </div>;
}

function PickOverlay({ r, act }: { r: RaidState; act: Act }) {
  return <div className="v5-overlay v5-sheet-overlay"><div className="v5-sheet">
    <h3>Card shrine — teach your monsters a trick</h3>
    <div className="v4-cards">
      {(r.offer ?? []).flatMap((id, i) => {
        if (isSkillOffer(id)) {
          const skill = offerSkill(id), have = r.skills[skill] ?? 0, text = skillText(skill);
          const evolve = have + 1 >= SKILL_MAX_LEVEL;
          return [<button type="button" key={id} className={`v4-card v5-skill-card ${evolve ? 'evolve' : ''}`} style={{ animationDelay: `${i * 90}ms` }} onClick={() => act(c => pickOffer(c, id), 'card')}>
            <EffectSprite skill={skill} className="v5-card-art" />
            <span className="v4-card-rarity">{have ? (evolve ? 'Evolve!' : `Lv ${have} → ${have + 1}`) : 'New skill'}</span>
            <strong>{evolve ? text.evolvedName : text.name}</strong>
            <small>{evolve ? text.evolvedFlavor : text.flavor}</small>
          </button>];
        }
        const card = CONTENT.cards.find(c => c.id === id);
        if (!card) return [];
        return [<button type="button" key={id} className={`v4-card rarity-card-${card.rarity}`} style={{ animationDelay: `${i * 90}ms` }} onClick={() => act(c => pickOffer(c, id), 'card')}>
          <span className="v4-card-rarity">{card.rarity}</span><strong>{card.name}</strong><span className="v4-card-effect">{cardText(card.effect)}</span><small>{card.flavor}</small>
        </button>];
      })}
    </div>
  </div></div>;
}

export function buildLabel(company: CompanyState, n: number, o: BuildOption): string {
  const d = dungeonOf(company, n);
  if (o.kind === 'fortify') return `Fortify the ${GATE_LABEL[o.gate].toLowerCase()} room: +25% stats this raid`;
  const tile = d.tiles[o.tile];
  if (o.kind === 'add_trap') return `Build: ${trapText(o.trap).name} in the corridor (tile ${o.tile})`;
  return tile?.kind === 'trap' ? `Upgrade ${trapText(tile.trap ?? 'spikes').name} (tile ${o.tile}) to Lv ${(tile.level ?? 1) + 1}` : `Upgrade minion room (tile ${o.tile}) to Lv ${(tile?.level ?? 1) + 1}`;
}
function BuildOverlay({ company, r, act }: { company: CompanyState; r: RaidState; act: Act }) {
  return <div className="v5-overlay v5-sheet-overlay"><div className="v5-sheet">
    <h3><BoardTileIcon id="build" /> Build site — free upgrade</h3>
    <div className="v5-options">
      {(r.build ?? []).map((o, i) => <button key={i} type="button" className="v5-option" onClick={() => act(c => chooseBuild(c, i), 'level')}>
        {o.kind === 'add_trap' ? <TrapIcon trap={o.trap} /> : o.kind === 'fortify' ? <BoardTileIcon id={o.gate} /> : <BoardTileIcon id={dungeonOf(company, r.dungeon).tiles[o.tile]?.kind ?? 'build'} />}
        <span>{buildLabel(company, r.dungeon, o)}</span>
      </button>)}
    </div>
  </div></div>;
}
const EFFECT_HINT: Record<string, string> = {
  gold_gain: 'Gain gold', gold_loss: 'Lose gold', party_heal: 'Heroes heal', party_damage: 'Heroes take damage', party_buff: 'Heroes get stronger',
  monster_heal: 'Monsters heal', trap_upgrade: 'Traps level up', card_draw: 'Draw a card', soul_gain: 'Gain souls', nothing: 'Nothing happens',
};
function MemoOverlay({ r, act }: { r: RaidState; act: Act }) {
  const memo = CONTENT05.memos.find(m => m.id === r.memo) ?? CONTENT05.memos[0]!;
  return <div className="v5-overlay v5-sheet-overlay"><div className="v5-sheet v5-memo">
    <StaffCameo roles={['mailroom', 'courier']} staffKey={`memo:${r.turn}`} fallbackLine="Memo for management. Sign here, please." className="compact" />
    <h3>{memo.title}</h3>
    <p>{memo.text}</p>
    <div className="v5-options">
      {memo.choices.map((ch, i) => <button key={i} type="button" className="v5-option" onClick={() => act(c => chooseMemo(c, i), 'card')}>
        <b>{ch.label}</b><small>{EFFECT_HINT[ch.effect]}{ch.effect !== 'nothing' && ch.effect !== 'card_draw' ? ` (${ch.value})` : ''}</small>
      </button>)}
    </div>
  </div></div>;
}

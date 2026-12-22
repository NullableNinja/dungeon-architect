import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT } from '../engine/content';
import { CONTENT05, skillText, themeText, tileText, trapText } from '../engine/content05';
import { dungeonOf, gatesFor } from '../engine/dungeon';
import { partiesToClear } from '../engine/data05';
import { abbreviate } from '../engine/format';
import { abandonRaid, chooseBuild, chooseMemo, heroesAlive, isSkillOffer, offerSkill, pickOffer, resolveRaidBattle, rollDie, type BuildOption, type RaidState } from '../engine/raid';
import { SKILL_MAX_LEVEL } from '../engine/skills';
import type { BossGate, SkillId } from '../engine/types';
import { BattleView } from './BattleView';
import { UiIcon } from './art';
import { StaffCameo } from './StaffCameo';

import { BoardTileIcon, CharacterSprite, EffectSprite, StatusIcon, TrapIcon, boardBackgroundUrl, preloadLooks } from './art05';
import { boardGrid, hopPath } from './boardLayout';
import { cardText } from './describe';
import type { Act } from './act';
import { buzz, play } from './sound';

const TILE = 66;
const GATE_LABEL: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
const battleTheme = (theme: string) => (['basement', 'crypt', 'vault'].includes(theme) ? theme : theme === 'sewer' ? 'basement' : theme === 'foundry' ? 'crypt' : 'vault');

type Phase = { kind: 'settled' } | { kind: 'dice'; value: number } | { kind: 'hop'; path: number[]; step: number } | { kind: 'pause' };

export function RaidView({ company, act, speed, onSpeed }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void }) {
  const r = company.raid!;
  const d = dungeonOf(company, r.dungeon);
  const size = d.tiles.length;
  const grid = useMemo(() => boardGrid(size), [size]);
  const [shown, setShown] = useState(r.pos);
  const [phase, setPhase] = useState<Phase>({ kind: 'settled' });
  const [popup, setPopup] = useState<{ key: number; text: string; kind: string } | null>(null);
  const [auto, setAuto] = useState(false);
  const [showIntro, setShowIntro] = useState(r.turn === 0);
  const lastTurn = useRef(r.turn);
  const lastPos = useRef(r.pos);
  const settled = phase.kind === 'settled';
  const hopMs = Math.max(90, Math.round(210 / speed));

  useEffect(() => { preloadLooks(r.heroes.map(h => h.look)); }, [r.heroes]);

  // A new turn arrived from the engine: tumble the die, then hop the token tile by tile.
  const speedRef = useRef(speed); speedRef.current = speed;
  useEffect(() => {
    if (r.turn === lastTurn.current) return;
    lastTurn.current = r.turn;
    const entry = r.log.filter(l => l.turn === r.turn).at(-1);
    const from = lastPos.current;
    lastPos.current = r.pos;
    if (entry?.roll) {
      setPhase({ kind: 'dice', value: entry.roll });
      play('card');
      // No cleanup on purpose: changing speed (or any re-render) mid-tumble must never strand the die (review finding).
      const path = hopPath(from, entry.roll!, size);
      window.setTimeout(() => setPhase(p => (p.kind === 'dice' ? { kind: 'hop', path, step: 0 } : p)), Math.max(380, Math.round(700 / speedRef.current)));
      return;
    }
    setShown(r.pos);
    if (entry) { setPopup({ key: r.turn, text: entry.text, kind: entry.kind }); if (entry.kind === 'boss') { play('crit'); buzz(30); } }
    // Let the boss alarm (or the net) land before the battle overlay covers it.
    setPhase({ kind: 'pause' });
  }, [r.turn, r.pos, r.log, size]);

  useEffect(() => {
    if (phase.kind !== 'hop') return;
    if (phase.step >= phase.path.length) {
      const entry = r.log.filter(l => l.turn === r.turn).at(-1);
      setPhase(r.stage === 'roll' ? { kind: 'settled' } : { kind: 'pause' });
      if (entry) { setPopup({ key: r.turn, text: entry.text, kind: entry.kind }); if (entry.lap) play('coin'); if (entry.kind === 'minion_room' && r.stage === 'battle') play('crit'); }
      return;
    }
    const t = window.setTimeout(() => { setShown(phase.path[phase.step]!); play('tap'); setPhase({ ...phase, step: phase.step + 1 }); }, hopMs);
    return () => window.clearTimeout(t);
  }, [phase, hopMs, r.log, r.turn, r.stage]);

  useEffect(() => {
    if (phase.kind !== 'pause') return;
    const t = window.setTimeout(() => setPhase({ kind: 'settled' }), Math.max(550, Math.round(1100 / speed)));
    return () => window.clearTimeout(t);
  }, [phase, speed]);
  useEffect(() => { if (!popup) return; const t = window.setTimeout(() => setPopup(null), Math.max(1400, 2600 / speed)); return () => window.clearTimeout(t); }, [popup, speed]);

  const roll = useCallback(() => { setShowIntro(false); act(c => (c.raid?.stage === 'roll' ? rollDie(c) : c)); }, [act]);
  useEffect(() => {
    if (!auto || !settled || r.stage !== 'roll' || showIntro) return;
    const t = window.setTimeout(roll, Math.max(450, 1100 / speed));
    return () => window.clearTimeout(t);
  }, [auto, settled, r.stage, r.turn, roll, speed, showIntro]);

  const resolve = useCallback(() => act(c => (c.raid?.stage === 'battle' ? resolveRaidBattle(c) : c), 'tap'), [act]);
  const gates = gatesFor(d);
  const nextGate = r.gatesDone < 3 ? gates[r.gatesDone]! : null;
  const reach = settled && r.stage === 'roll' && !r.netted && !(nextGate !== null && r.turn + 1 >= nextGate) ? new Set([1, 2, 3, 4, 5, 6].map(s => (r.pos + s) % size)) : new Set<number>();

  return <div className="v5-raid">
    <PartyPanel r={r} />
    <AlarmMeter r={r} gates={gates} />
    <Board company={company} r={r} grid={grid} shown={shown} reach={reach} theme={d.theme} hopping={phase.kind === 'hop'} />
    {popup && <div key={popup.key} className={`v5-landing v5-landing-${popup.kind}`} role="status">{popup.text}</div>}
    <div className="v5-raid-controls">
      <button type="button" className="v4-secondary" onClick={() => { if (window.confirm('Leave this raid? It counts as a loss, but nothing is stolen.')) act(abandonRaid); }}>Leave</button>
      <button type="button" className={`v5-roll ${phase.kind === 'dice' ? 'rolling' : ''}`} disabled={!settled || r.stage !== 'roll'} onClick={roll} aria-label="Roll the die">
        <Die value={phase.kind === 'dice' ? phase.value : r.log.at(-1)?.roll ?? 1} rolling={phase.kind === 'dice'} />
        <span>{nextGate !== null && r.turn + 1 >= nextGate ? 'Boss!' : 'Roll'}</span>
      </button>
      <div className="v5-raid-toggles">
        <label className="v5-auto"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> Auto</label>
        <div className="v4-speed" role="group" aria-label="Speed">{[1, 2, 4].map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => onSpeed(v)}>{v}×</button>)}</div>
      </div>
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
    {settled && r.stage === 'pick' && <PickOverlay r={r} act={act} />}
    {settled && r.stage === 'build' && <BuildOverlay company={company} r={r} act={act} />}
    {settled && r.stage === 'memo' && <MemoOverlay r={r} act={act} />}
  </div>;
}

function Die({ value, rolling }: { value: number; rolling: boolean }) {
  const pips: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return <span className={`v5-die ${rolling ? 'tumble' : ''}`} aria-hidden="true">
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

function Board({ company, r, grid, shown, reach, theme, hopping }: { company: CompanyState; r: RaidState; grid: ReturnType<typeof boardGrid>; shown: number; reach: Set<number>; theme: string; hopping: boolean }) {
  const d = dungeonOf(company, r.dungeon);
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
  const width = grid.cols * TILE, height = grid.rows * TILE;
  const cell = grid.cells[shown] ?? grid.cells[0]!;
  // Camera: keep the party token centred, clamped to the board edges.
  const clamp = (v: number, min: number, max: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v)));
  const camX = clamp(view.w / 2 - (cell.x + 0.5) * TILE, view.w - width, 0);
  const camY = clamp(view.h / 2 - (cell.y + 0.5) * TILE, view.h - height, 0);
  const lead = r.heroes.find(h => h.hp > 0) ?? r.heroes[0]!;
  const bg = boardBackgroundUrl(theme as never);
  return <div className="v5-board-viewport" ref={viewport}>
    <div className="v5-board" style={{ width, height, transform: `translate(${camX}px, ${camY}px)` } as CSSProperties}>
      {bg && <img className="v5-board-bg" src={bg} alt="" aria-hidden="true" draggable={false} style={{ left: TILE * 0.5, top: TILE * 0.5, width: width - TILE, height: height - TILE }} />}
      <div className="v5-board-center" style={{ left: TILE, top: TILE, width: width - 2 * TILE, height: height - 2 * TILE }}>
        <b>{themeText(d.theme).name}</b>
        <small>{r.replay ? 'Replay raid' : `Raid ${r.raidNo} of ${partiesToClear(r.dungeon)}`}</small>
      </div>
      {d.tiles.map((tile, i) => {
        const c = grid.cells[i]!;
        const staff = tile.kind === 'minion_room' ? (d.rooms[String(i)] ?? []) : [];
        const alive = staff.filter(uid => (r.monsterHp[uid] ?? 1) > 0).length;
        const step = (i - r.pos + d.tiles.length) % d.tiles.length;
        return <div key={i} className={`v5-tile v5-tile-${tile.kind} ${reach.has(i) ? 'reach' : ''} ${i === shown ? 'here' : ''}`}
          style={{ left: c.x * TILE, top: c.y * TILE, width: TILE, height: TILE }} title={tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').name : tileText(tile.kind).name}>
          {tile.kind === 'trap' ? <TrapIcon trap={tile.trap ?? 'spikes'} /> : <BoardTileIcon id={tile.kind} />}
          {(tile.kind === 'trap' || tile.kind === 'minion_room') && tile.level > 1 && <span className="v5-tile-level">{tile.level}</span>}
          {tile.kind === 'minion_room' && <span className={`v5-tile-staff ${staff.length && !alive ? 'empty' : ''}`}>{alive}/{staff.length}</span>}
          {reach.has(i) && <span className="v5-tile-step">{step}</span>}
        </div>;
      })}
      <div className={`v5-token ${hopping ? 'hop' : ''}`} style={{ transform: `translate(${cell.x * TILE + 4}px, ${cell.y * TILE - 10}px)` }}>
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

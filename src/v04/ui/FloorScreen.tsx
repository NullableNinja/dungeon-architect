import { useCallback, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { endShift, pickCard, resolveBattle, startShift } from '../engine/actions';
import { CONTENT, monsterText } from '../engine/content';
import { promotionFloor } from '../engine/economy';
import { abbreviate } from '../engine/format';
import { BattleView } from './BattleView';
import { GearIcon, Sprite, UiIcon } from './art';
import { cardText } from './describe';
import { play } from './sound';

export type Act = (fn: (c: CompanyState) => CompanyState, sfx?: Parameters<typeof play>[0]) => void;
export const themeFor = (floor: number) => CONTENT.floors.themes[Math.floor((floor - 1) / 10) % CONTENT.floors.themes.length]!;

export function FloorScreen({ company, act, speed, onSpeed }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void }) {
  return company.shift ? <ShiftView company={company} act={act} speed={speed} onSpeed={onSpeed} /> : <FloorLobby company={company} act={act} />;
}

function FloorLobby({ company, act }: { company: CompanyState; act: Act }) {
  const [floor, setFloor] = useState(company.floor.unlocked);
  const chosen = Math.min(Math.max(1, floor), company.floor.unlocked);
  const theme = themeFor(chosen);
  const review = promotionFloor(company.rank);
  return <div className="v4-screen v4-floor-lobby">
    <div className="v4-floor-card" data-theme={theme.id}>
      <div className="v4-floor-picker">
        <button type="button" aria-label="Previous floor" disabled={chosen <= 1} onClick={() => setFloor(chosen - 1)}>‹</button>
        <div><small>{theme.name}</small><h2>Floor {chosen}</h2><p>{theme.description}</p></div>
        <button type="button" aria-label="Next floor" disabled={chosen >= company.floor.unlocked} onClick={() => setFloor(chosen + 1)}>›</button>
      </div>
      <p className="v4-floor-meta">10 waves · elite at 5 · champion at 10 · best cleared: {company.floor.bestCleared || '—'}</p>
      {company.floor.bestCleared < review && <p className="v4-floor-goal"><UiIcon name="promotion" /> Performance review: clear floor {review} to be eligible for promotion.</p>}
    </div>
    <div className="v4-crew-strip" aria-label="Your crew">
      {company.lineup.map(uid => {
        const m = company.monsters.find(x => x.uid === uid)!;
        return <div className="v4-crew-chip" key={uid}><Sprite kind="monster" id={m.type} /><b>{monsterText(m.type).name}</b><small>Lv {m.level}</small></div>;
      })}
    </div>
    <button type="button" className="v4-primary v4-big" onClick={() => act(c => startShift(c, chosen), 'card')}>Start shift <small>Floor {chosen}</small></button>
  </div>;
}

function ShiftView({ company, act, speed, onSpeed }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void }) {
  const s = company.shift!;
  const resolve = useCallback(() => act(c => (c.shift?.stage === 'battle' ? resolveBattle(c) : c)), [act]);
  return <div className="v4-screen v4-shift">
    <header className="v4-shift-head">
      <div><small>{themeFor(s.floor).name}</small><strong>Floor {s.floor}</strong></div>
      <ol className="v4-wave-pips" aria-label={`Wave ${s.wave} of 10`}>
        {Array.from({ length: 10 }, (_, i) => <li key={i} className={i + 1 < s.wave || (i + 1 === s.wave && s.stage !== 'battle' && s.stage !== 'lost') ? 'done' : i + 1 === s.wave ? 'now' : ''} data-kind={i === 4 ? 'elite' : i === 9 ? 'champion' : 'normal'} />)}
      </ol>
      <div className="v4-shift-cards" title="Cards this shift"><UiIcon name="card" /> {s.cardIds.length}</div>
    </header>
    {s.stage === 'battle' && s.battle && <>
      <BattleView battle={s.battle} speed={speed} onDone={resolve} theme={themeFor(s.floor).id} />
      <div className="v4-battle-controls">
        <div className="v4-speed" role="group" aria-label="Battle speed">
          {[1, 2, 4].map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => onSpeed(v)}>{v}×</button>)}
        </div>
        <button type="button" className="v4-secondary" onClick={resolve}>Skip ›</button>
      </div>
    </>}
    {s.stage === 'pick' && <CardPick company={company} act={act} />}
    {(s.stage === 'won' || s.stage === 'lost') && <ShiftResult company={company} act={act} />}
  </div>;
}

function RewardStrip({ company }: { company: CompanyState }) {
  const r = company.shift?.lastReward;
  if (!r) return null;
  const item = r.item ? company.inventory.find(i => i.uid === r.item) : undefined;
  return <div className="v4-reward-strip" role="status">
    <span><UiIcon name="gold" /> +{abbreviate(r.gold)}</span><span><UiIcon name="soul" /> +{abbreviate(r.souls)}</span><span>XP +{abbreviate(r.xp)}</span>
    {item && <span className="v4-loot-pop"><GearIcon defId={item.defId} rarity={item.rarity} /> Loot!</span>}
  </div>;
}

function CardPick({ company, act }: { company: CompanyState; act: Act }) {
  const s = company.shift!;
  return <div className="v4-card-pick">
    <RewardStrip company={company} />
    <h3>Wave {s.wave} cleared! Pick a perk</h3>
    <div className="v4-cards">
      {(s.offer ?? []).flatMap((id, i) => {
        const card = CONTENT.cards.find(c => c.id === id);
        if (!card) return [];
        return <button type="button" key={id} className={`v4-card rarity-card-${card.rarity}`} style={{ animationDelay: `${i * 90}ms` }} onClick={() => act(c => pickCard(c, id), 'card')}>
          <span className="v4-card-rarity">{card.rarity}</span>
          <strong>{card.name}</strong>
          <span className="v4-card-effect">{cardText(card.effect)}</span>
          <small>{card.flavor}</small>
        </button>;
      })}
    </div>
  </div>;
}

function ShiftResult({ company, act }: { company: CompanyState; act: Act }) {
  const s = company.shift!;
  const won = s.stage === 'won';
  return <div className={`v4-shift-result ${won ? 'won' : 'lost'}`}>
    <RewardStrip company={company} />
    <h2>{won ? `Floor ${s.floor} secured!` : 'Clocked out'}</h2>
    <p>{won ? `Floor ${s.floor + 1} is open. The adventurers will be tougher.` : `Your crew held ${s.earned.waves} wave${s.earned.waves === 1 ? '' : 's'}. Everything earned is yours to keep — spend it and come back stronger.`}</p>
    <dl className="v4-earned">
      <div><dt><UiIcon name="gold" /> Gold</dt><dd>{abbreviate(s.earned.gold)}</dd></div>
      <div><dt><UiIcon name="soul" /> Souls</dt><dd>{abbreviate(s.earned.souls)}</dd></div>
      <div><dt><UiIcon name="chest" /> Loot</dt><dd>{s.earned.items.length}</dd></div>
      <div><dt>Adventurers</dt><dd>{s.earned.kills}</dd></div>
    </dl>
    <button type="button" className="v4-primary v4-big" onClick={() => act(endShift, won ? 'win' : 'tap')}>Back to the office</button>
  </div>;
}

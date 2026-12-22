import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { BattleResult } from '../engine/battle';
import { abbreviate } from '../engine/format';
import { Background, Sprite } from './art';
import { beatDelay, EFFECT_MS, groupBeats } from './beats';
import { buzz, play } from './sound';

interface Float { key: string; unit: number; text: string; kind: 'damage' | 'crit' | 'heal' | 'miss' | 'status' }

/** Fixed fighter slot (percent of the arena): crew on the left, adventurers on the right, never moving. */
function slotPosition(side: 'crew' | 'enemy', index: number, count: number): CSSProperties {
  const top = count <= 1 ? 28 : 3 + (index * 54) / (count - 1);
  const inset = 4 + (index % 2) * 11;
  return side === 'crew' ? { top: `${top}%`, left: `${inset}%`, zIndex: 10 + index } : { top: `${top}%`, right: `${inset}%`, zIndex: 10 + index };
}

export function BattleView({ battle, speed, onDone, theme = 'basement' }: { battle: BattleResult; speed: number; onDone: () => void; theme?: string }) {
  const beats = useMemo(() => groupBeats(battle.events), [battle]);
  const [beat, setBeat] = useState(0);
  const [floats, setFloats] = useState<Float[]>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const done = useRef(false);
  const unitIndex = useMemo(() => new Map(battle.units.map((u, i) => [u.id, i])), [battle]);

  useEffect(() => { setBeat(0); setFloats([]); setBanner(null); done.current = false; }, [battle]);
  useEffect(() => {
    if (beat >= beats.length - 1) {
      const t = window.setTimeout(() => { if (!done.current) { done.current = true; onDone(); } }, EFFECT_MS + 250);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setBeat(b => b + 1), beatDelay(speed));
    return () => window.clearTimeout(t);
  }, [beat, beats.length, speed, onDone]);

  // Effects live on their own timer (EFFECT_MS), so fast beats never cut a number or flash short.
  useEffect(() => {
    const current = beats[beat];
    if (!current) return;
    const added: Float[] = [];
    let sound: Parameters<typeof play>[0] | null = null;
    for (const e of current.events) {
      const unit = e.target ? unitIndex.get(e.target) : undefined;
      if (unit === undefined) continue;
      if (e.kind === 'damage') { added.push({ key: `${beat}:${e.i}`, unit, text: `−${abbreviate(e.amount ?? 0)}`, kind: e.crit ? 'crit' : 'damage' }); sound = e.crit ? 'crit' : sound ?? 'hit'; }
      else if (e.kind === 'heal') { added.push({ key: `${beat}:${e.i}`, unit, text: `+${abbreviate(e.amount ?? 0)}`, kind: 'heal' }); sound = sound ?? 'heal'; }
      else if (e.kind === 'miss') { added.push({ key: `${beat}:${e.i}`, unit, text: 'Dodged!', kind: 'miss' }); sound = sound ?? 'miss'; }
      else if (e.kind === 'status' && e.special && e.special !== 'haste_party') added.push({ key: `${beat}:${e.i}`, unit, text: e.special === 'stun' || e.special === 'stunned' ? 'Stunned!' : e.special === 'weaken' ? 'ATK ↓' : e.special === 'execute' ? 'Laid off!' : '', kind: 'status' });
      else if (e.kind === 'ko') sound = 'ko';
    }
    if (sound) { play(sound); if (sound === 'crit' || sound === 'ko') buzz(sound === 'ko' ? 25 : 12); }
    if (current.events[0]?.special) setBanner(`b${beat}`);
    // Each float removes itself when its own animation ends (EFFECT_MS), never when the next beat starts.
    if (added.length) setFloats(f => [...f, ...added.filter(a => a.text)]);
  }, [beat, beats, unitIndex]);
  // The special banner also runs on its own clock, so a fast next beat can't cut it short.
  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), EFFECT_MS);
    return () => window.clearTimeout(t);
  }, [banner]);

  const current = beats[beat];
  const hp = current?.events.at(-1)?.hp ?? battle.events[0]!.hp;
  const actor = current?.events[0]?.kind === 'action' ? current.events[0].actor : undefined;
  const hitTargets = new Set(current?.events.filter(e => e.kind === 'damage' && (e.amount ?? 0) > 0).map(e => e.target));
  const caption = current?.events.find(e => e.kind === 'damage' || e.kind === 'heal' || e.kind === 'ko' || e.kind === 'status')?.text ?? current?.events[0]?.text ?? '';
  const crewCount = battle.units.filter(u => u.side === 'crew').length;
  const enemyCount = battle.units.length - crewCount;

  return <section className="v4-battle" aria-label="Auto battle">
    <div className="v4-arena" data-speed={speed}>
      <Background id={`battle_${theme}`} />
      {battle.units.map((u, i) => {
        const alive = (hp[i] ?? 0) > 0;
        const classes = ['v4-fighter', `v4-${u.side}`, u.boss ? 'v4-boss' : '', !alive ? 'v4-ko' : '', actor === u.id ? 'v4-acting' : '', hitTargets.has(u.id) ? 'v4-hit' : ''].filter(Boolean).join(' ');
        return <div key={u.id} data-fighter={u.id} className={classes} style={slotPosition(u.side, u.slot, u.side === 'crew' ? crewCount : enemyCount)}>
          <div key={actor === u.id || hitTargets.has(u.id) ? `b${beat}` : 'idle'} className="v4-fighter-body">
            <Sprite kind={u.side === 'crew' ? 'monster' : 'adventurer'} id={u.kind} />
          </div>
          <div className="v4-hpbar" aria-label={`${u.name} HP`}><i style={{ width: `${Math.max(0, Math.min(100, ((hp[i] ?? 0) / u.maxHp) * 100))}%` }} /></div>
          <span className="v4-fighter-name">{u.name}</span>
          {floats.filter(f => f.unit === i).map(f => <span key={f.key} className={`v4-float v4-float-${f.kind}`} style={{ animationDuration: `${EFFECT_MS}ms` }}
            onAnimationEnd={() => setFloats(list => list.filter(x => x.key !== f.key))}>{f.text}</span>)}
        </div>;
      })}
      {banner && <div key={banner} className="v4-special-banner" style={{ animationDuration: `${EFFECT_MS}ms` }}>Special!</div>}
    </div>
    <p className="v4-battle-caption" aria-live="polite">{caption}</p>
    <div className="v4-battle-progress"><i style={{ width: `${(beat / Math.max(1, beats.length - 1)) * 100}%` }} /></div>
  </section>;
}

/**
 * v1 juice on the raid board: the die's tumble-then-settle (R-009), the Bullseye / So close chip (R-009), the trap
 * combo counter (R-035) and the champion intro card (R-027). Presentation only: the seeded die, the rules and the
 * autopilot are untouched. Each piece has a reduced-motion fallback and goes quiet with the Sound setting.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../../engine/company';
import { CONTENT } from '../../engine/content';
import { CONTENT05 } from '../../engine/content05';
import { dungeonOf } from '../../engine/dungeon';
import type { RaidState } from '../../engine/raid';
import { HeroFace, MonsterSprite, championIdOf } from '../art05';
import { Takeover } from '../shell/Popup'; // Package D prototype 07
import { announce } from '../a11y/announce'; // v1.0 W5 R-087
import { play } from '../sound';
import type { RaidJournal } from './journal';
import { autoBeatMs, prefersReducedMotion, tumbleMs } from './motion';
import { counterText, nemesisIdentity } from '../../engine/nemesis'; // v1.0 docs/50: the Nemesis intro is this card's variant
import './juice.css';
import '../special/special.css'; // v1.0 docs/50: the Nemesis variant's styles

const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function DieFace({ value, tumbling }: { value: number; tumbling: boolean }) {
  return <span className={`v5-die big ${tumbling ? 'tumble jc-tumbling' : 'jc-settle'}`} aria-hidden="true" data-face={value}>
    {Array.from({ length: 9 }, (_, i) => <i key={i} className={PIPS[value]?.includes(i) ? 'on' : ''} />)}
  </span>;
}
/** Another face than `face` (cosmetic flicker; the result is the seeded `value`). */
const otherFace = (face: number) => 1 + ((face + Math.floor(Math.random() * 5)) % 6);

/**
 * R-009: the die flicks through faces for ~450 ms at 1× (scaled with speed), then lands on the seeded value with a
 * thunk and settles; the number shows only once it has landed. Instant at 4× and under reduced motion.
 */
export function DiceTumble({ value, speed, instant }: { value: number; speed: number; instant?: boolean }) {
  const ms = useRef(tumbleMs(speed, instant ?? prefersReducedMotion())).current;
  const [face, setFace] = useState(() => (ms ? otherFace(value) : value));
  const [settled, setSettled] = useState(ms === 0);
  useEffect(() => {
    if (!ms) { play('dice_land'); return; }
    play('dice_shake');
    const flick = window.setInterval(() => setFace(otherFace), 70);
    const land = window.setTimeout(() => { window.clearInterval(flick); setFace(value); setSettled(true); play('dice_land'); }, ms);
    return () => { window.clearInterval(flick); window.clearTimeout(land); };
  }, [ms, value]);
  return <div className="v5-dice-stage jc-dice" data-settled={settled} data-tumble-ms={ms}>
    <DieFace value={settled ? value : face} tumbling={!settled} />
    {settled ? <b className="v5-dice-result">{value}</b> : <span className="jc-sr">Rolling</span>}
  </div>;
}

/**
 * The log entry the token has finished walking to: a key counts as landed once the board was busy with it (die or
 * hop) and is calm again. A brand-new entry seen on a still-calm frame does not count yet, so nothing pops early.
 */
export function useLandedKey(lastKey: string, ready: boolean): string {
  const busy = useRef('');
  const [landed, setLanded] = useState('');
  useEffect(() => {
    if (!ready) { busy.current = lastKey; return; }
    if (busy.current === lastKey && landed !== lastKey) setLanded(lastKey);
  }, [ready, lastKey, landed]);
  return landed;
}

export type ShownCallout = { kind: 'bullseye' | 'close'; tile: number; text: string; key: string };
/** R-009: the Bullseye! or So close chip for the landing just made, shown for about a second (scaled with speed). */
export function useRollCallout(j: RaidJournal | null, landed: string, speed: number): ShownCallout | null {
  const [shown, setShown] = useState<ShownCallout | null>(null);
  const done = useRef('');
  useEffect(() => {
    const call = j?.callout;
    if (!call || call.key !== landed || done.current === landed) return;
    done.current = landed;
    setShown({ ...call });
    play(call.kind === 'bullseye' ? 'foil_flash' : 'paper_rustle', call.kind === 'bullseye' ? { rarity: 'rare', volume: 0.8 } : { volume: 0.5 });
  }, [j, landed]);
  useEffect(() => {
    if (!shown) return;
    const t = window.setTimeout(() => setShown(null), Math.max(900, Math.round(1400 / Math.max(1, speed))));
    return () => window.clearTimeout(t);
  }, [shown, speed]);
  return shown;
}

/** R-035: "Combo ×3" on consecutive trap landings, a rising tick per step, a soft fizzle when it breaks. Display only. */
export function TrapCombo({ j, landed }: { j: RaidJournal | null; landed: string }) {
  const [shown, setShown] = useState<{ combo: number; broke: boolean; key: string }>({ combo: 0, broke: false, key: '' });
  useEffect(() => {
    if (!j || j.comboKey !== landed || shown.key === landed) return;
    setShown({ combo: j.combo, broke: j.comboBroke, key: landed });
    if (j.combo >= 2) { play('xp_tick', { pitch: Math.min(12, (j.combo - 2) * 2) }); announce(`Trap combo times ${j.combo}`, { priority: 0 }); }
    else if (j.comboBroke) play('paper_rustle', { volume: 0.4, pitch: -6 });
  }, [j, landed, shown.key]);
  useEffect(() => {
    if (!shown.broke) return;
    const t = window.setTimeout(() => setShown(s => ({ ...s, broke: false })), 900);
    return () => window.clearTimeout(t);
  }, [shown.broke, shown.key]);
  if (shown.combo < 2 && !shown.broke) return null;
  const n = shown.combo;
  return <div className={`jc-combo ${shown.broke ? 'broke' : ''}`} key={shown.key} data-combo={n} role="img"
    aria-label={shown.broke ? 'Trap combo over' : `Trap combo times ${n}`} style={{ '--combo': Math.min(n, 6) } as CSSProperties}>
    {shown.broke ? <span>Combo over</span> : <><small>Combo</small><b>×{n}</b></>}
  </div>;
}

const seenChampions = new Set<string>();
/** Whether raid `seed` still owes its champion intro (once per raid in this tab). v1.0 docs/50: a Nemesis visit too. */
export const championIntroDue = (r: RaidState) => (!!r.info.champion || !!r.nemesis) && r.turn === 0 && !seenChampions.has(r.seed);
/**
 * The champion card, mounted one frame after the raid board (perf, lead 2026-12-26: S2's profile put ~60 ms of the 20 h
 * Defend tap in this card). The board paints first; the card follows on the next animation frame. The raid still waits
 * for it: RaidView's autopilot holds while `showIntro` is up, and the card's drawer holds everything once it mounts.
 */
export function ChampionIntro(props: ChampionIntroProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => { const f = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(f); }, []);
  return ready ? <ChampionIntroCard {...props} /> : null;
}
type ChampionIntroProps = { company: CompanyState; r: RaidState; auto: boolean; speed: number; onDone: () => void; onHand?: () => void };
/**
 * R-027 (DANA-06, PRIYA-11): a champion arrives with build-up. Your Heart's boss on the left, the champion on the right,
 * a VS stamp and the party's opening line. It holds the raid like a drawer, so autopilot waits; under Auto-continue it
 * files itself after a short beat, and it offers to herd this one by hand (never forced).
 */
export function ChampionIntroCard({ company, r, auto, speed, onDone, onHand }: ChampionIntroProps) {
  const go = useRef<HTMLButtonElement>(null); // v1.0 W5 R-033: take, trap, return focus (the Takeover does it, and holds the raid)
  const reduced = useRef(prefersReducedMotion()).current;
  const close = useRef(onDone); close.current = onDone;
  const finish = () => { seenChampions.add(r.seed); close.current(); };
  useEffect(() => { play('alarm_bell', { volume: 0.7 }); const t = window.setTimeout(() => play('stamp'), reduced ? 0 : 520); return () => window.clearTimeout(t); }, [reduced]);
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(finish, autoBeatMs(speed));
    return () => window.clearTimeout(t);
  }, [auto, speed]); // eslint-disable-line react-hooks/exhaustive-deps
  const d = dungeonOf(company, r.dungeon);
  const bossUid = d.bosses.final[0], boss = bossUid ? company.monsters.find(m => m.uid === bossUid) : undefined;
  const nem = r.nemesis; // v1.0 docs/50: the Nemesis variant (its leader, its memory, the counter it brought)
  // Item 16: the champion leads the card (its bust), not whoever is highest level (a knight could outrank the Archmage).
  const lead = nem ? r.heroes.find(h => h.name === nemesisIdentity(company.seed).leader) ?? r.heroes[0]! : r.heroes.find(h => championIdOf(r, h)) ?? [...r.heroes].sort((a, b) => b.level - a.level)[0]!;
  const cls = CONTENT.adventurers.classes.find(c => c.id === lead.classId)?.name ?? lead.classId;
  const counter = nem?.counter ? counterText(nem.counter) : null;
  const record = company.nemesis;
  // Package D prototype 07: a takeover of the one queue (the Defend tap asked for the raid, so it shows at once); no Back: it is answered.
  return <Takeover id={`champion:${r.seed}`} open origin="player" initial={go} label={nem ? `Nemesis raid: ${r.info.name}` : `Champion raid: ${r.info.name}`} className={`jc-champ ${reduced ? 'jc-still' : ''}`} data-champion-intro {...(nem ? { 'data-nemesis-intro': nem.visit } : {})}>
    <div className="jc-champ-card">
      <small className="jc-kicker">{nem ? (nem.visit === 1 ? 'A rival party' : 'Old business') : 'Management escalation'}</small>
      <h2 className="jc-champ-title">{nem ? (nem.visit === 1 ? 'Meet your Nemesis' : nem.retry ? 'Your Nemesis, again' : 'Your Nemesis returns') : 'Champion incoming'}</h2>
      <div className="jc-vs-row">
        <figure className="jc-polaroid jc-from-left">{boss ? <MonsterSprite look={boss.look} type={boss.type} pose="action" /> : <span className="jc-empty-desk">Empty desk</span>}
          <figcaption>{boss ? (boss.name ?? 'Your boss') : 'Nobody at the Heart'}<small>{CONTENT05.board.bosses.final}</small></figcaption></figure>
        <span className="jc-vs" aria-hidden="true">VS</span>
        <figure className="jc-polaroid jc-from-right"><HeroFace raid={r} hero={lead} pose="action" />
          <figcaption>{lead.name}<small>Lv {lead.level} {cls}</small></figcaption></figure>
      </div>
      <p className="jc-champ-party"><b>{r.info.name}</b> · {r.heroes.length} hero{r.heroes.length === 1 ? '' : 'es'}</p>
      <blockquote className="jc-champ-quote">“{r.info.intro || lead.line}”</blockquote>{/* v1.0 UX pass 2 (#13): the champion's own intro, not a personality bark ("Already done!") */}
      {counter && <p className="sp-counter-chip" data-nemesis-counter>They brought {counter.item}. {counter.effect}</p>}
      {nem && record && record.met > 1 && <p className="sp-record">Your record: beaten {record.beaten} · got away {record.escaped}</p>}
      {auto && <p className="v5-autonext">Auto-continue opens the doors in a moment.</p>}
      <div className="jc-actions">
        {auto && onHand && <button type="button" className="v4-secondary" onClick={() => { onHand(); finish(); }}>Herd this one by hand</button>}
        <button type="button" ref={go} className="v4-primary" onClick={finish} data-champion-go>{auto ? 'Keep autopilot' : 'Bring it on'}</button>
      </div>
    </div>
  </Takeover>;
}

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { careerGrade, renewalStars } from '../engine/careers';
import { FX } from '../engine/fx';
import { monsterRarity, rarityIndex } from '../engine/recruit';
import type { MonsterInstance } from '../engine/types';
import { FxSprite, fxUrl } from './art05';

/**
 * v0.7 career moments (doc 29 §7.2): a monster reaching a new career grade, a rarity promotion by merge, and a Career
 * Renewal. Each plays its fx-library batch-2 effect (`grade_up`, `rarity_promotion`, `career_renewal`) once that art is
 * processed into fx.json; until then the existing cut-paper confetti burst (v06.css `.v61-promo`) plays instead.
 */
export const CAREER_MOMENTS = ['grade_up', 'rarity_promotion', 'career_renewal'] as const;
export type CareerMoment = typeof CAREER_MOMENTS[number];
export const CAREER_MOMENT_LABEL: Record<CareerMoment, string> = { grade_up: 'New title', rarity_promotion: 'Merged', career_renewal: 'Renewed' }; // v0.8 WP-14

export interface CareerSnapshot { uid: string; grade: number; rarity: number; renewals: number }
export const careerSnapshot = (m: Pick<MonsterInstance, 'uid' | 'type' | 'rarity' | 'level' | 'renewals'>): CareerSnapshot =>
  ({ uid: m.uid, grade: careerGrade(m.level).index, rarity: rarityIndex(monsterRarity(m)), renewals: renewalStars(m) });
/** The moment between two snapshots of the same monster (renewal first, then promotion, then a grade up), or null. */
export function careerMomentBetween(before: CareerSnapshot, after: CareerSnapshot): CareerMoment | null {
  if (before.uid !== after.uid) return null;
  if (after.renewals > before.renewals) return 'career_renewal';
  if (after.rarity > before.rarity) return 'rarity_promotion';
  if (after.grade > before.grade) return 'grade_up';
  return null;
}
/** True once the effect's art is in fx.json and processed. */
export const hasCareerFx = (kind: CareerMoment) => !!FX[kind] && !!fxUrl(kind);

/** Watches one monster across renders and reports a new career moment (with a fresh key each time). */
export function useCareerMoment(m: Pick<MonsterInstance, 'uid' | 'type' | 'rarity' | 'level' | 'renewals'>): { kind: CareerMoment; key: number } | null {
  const now = careerSnapshot(m);
  const prev = useRef(now);
  const count = useRef(0);
  const [moment, setMoment] = useState<{ kind: CareerMoment; key: number } | null>(null);
  useEffect(() => {
    const kind = careerMomentBetween(prev.current, now);
    prev.current = now;
    if (kind) { count.current += 1; setMoment({ kind, key: count.current }); }
  }, [now.uid, now.grade, now.rarity, now.renewals]);
  return moment;
}

const CONFETTI = ['var(--gold6)', 'var(--hot)', 'var(--crimson)', '#fff3c4'];
/** One career moment: the fx-library effect when it exists, else the cut-paper confetti burst with a stamp label. */
export function CareerBurst({ kind, label = CAREER_MOMENT_LABEL[kind], onDone }: { kind: CareerMoment; label?: string; onDone?: () => void }) {
  if (hasCareerFx(kind)) {
    return <span className="v7-career-fx" data-career-fx={kind} data-art="true" aria-live="polite" aria-label={label}
      style={{ position: 'absolute', left: '50%', top: 0, width: 160, transform: 'translate(-50%, -40%)', pointerEvents: 'none', zIndex: 8 }}
      onAnimationEnd={e => { if (e.target !== e.currentTarget) onDone?.(); }}>
      <FxSprite id={kind} play="once" />
    </span>;
  }
  return <div className="v61-promo v7-career-fx" data-career-fx={kind} aria-live="polite" style={{ left: '50%', top: 24 }}
    onAnimationEnd={e => { if ((e.target as HTMLElement).tagName === 'B') onDone?.(); }}>
    {Array.from({ length: 18 }, (_, k) => <i key={k} style={{ '--a': `${k * 20}deg`, '--d': `${40 + (k % 3) * 18}px`, '--c': CONFETTI[k % 4] } as CSSProperties} />)}
    <b>{label}</b>
  </div>;
}

/** Plays a burst whenever the watched monster has a career moment; renders nothing otherwise. */
export function CareerMoments({ monster }: { monster: Pick<MonsterInstance, 'uid' | 'type' | 'rarity' | 'level' | 'renewals'> }) {
  const moment = useCareerMoment(monster);
  const [done, setDone] = useState(0);
  if (!moment || done === moment.key) return null;
  return <CareerBurst key={moment.key} kind={moment.kind} onDone={() => setDone(moment.key)} />;
}

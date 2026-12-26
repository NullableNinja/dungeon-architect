// v1.0 W4: small guidance pieces mounted inside other screens with one line each, so the screens' owners keep their
// layout: choice cues (R-019), the why-can't-I line (R-018) and the first-session package (R-007). Presentation only.
import type { ReactNode } from 'react';
import type { ChoiceCue } from '../../engine/choiceCues';
import type { CompanyState } from '../../engine/company';
import { dungeonOf, tempsAt } from '../../engine/dungeon';
import { hasSeen } from '../help/seen';
import { BOSS_GATES, type BossGate } from '../../engine/types';
import type { RaidState } from '../../engine/raid';
import { startTour } from './Spotlight';
import { bossRoomTarget } from './tours';
import './guide.css';

/** The reason line inside a disabled button (the Treasury's "Need 11 more gems"). Renders nothing without a reason. */
export function WhyNot({ reason }: { reason: string | null | undefined }) {
  return reason ? <small className="vg-why" data-why>{reason}</small> : null;
}

/** A tick (good for you) or a cross (helps them), drawn, not an emoji. */
function CueGlyph({ tone }: { tone: ChoiceCue['tone'] }) {
  if (tone === 'none') return null;
  return <svg viewBox="0 0 16 16" aria-hidden="true">{tone === 'good'
    ? <path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    : <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}</svg>;
}
const TONE_TEXT = { good: 'Good for you', bad: 'Helps them', none: '' } as const;
/** One option's cue row: tick or cross with its words, the HP share, and the autopilot's pick sticker. */
export function ChoiceCueRow({ cue, autoLabel = 'Autopilot’s pick' /* H1: not "Auto-path" (LANGUAGE, audit F-09) */ }: { cue: ChoiceCue | undefined; autoLabel?: string }) {
  if (!cue || (cue.tone === 'none' && !cue.share && !cue.autoPick)) return null;
  return <span className="vg-cues" data-cue={cue.tone}>
    {cue.tone !== 'none' && <span className="vg-cue" data-tone={cue.tone}><CueGlyph tone={cue.tone} />{TONE_TEXT[cue.tone]}</span>}
    {cue.share && <span className="vg-share">{cue.share}</span>}
    {cue.autoPick && <span className="vg-auto-pick">{autoLabel}</span>}
  </span>;
}

// ---------- R-007: the first session ----------
/** Whether this raid is the company's very first (Dungeon 1, raid 1, nothing run before it). */
export const firstRaidEver = (c: CompanyState, r: RaidState) => r.dungeon === 1 && r.raidNo === 1 && !r.replay && c.counters.raids === 1;
/** The premise, on top of the first Incident Report (DANA-01): who you are, what they want, what Defend means. */
export function Premise({ company, raid }: { company: CompanyState; raid: RaidState }) {
  if (!firstRaidEver(company, raid)) return null;
  return <p className="vg-premise" data-premise><b>Welcome aboard.</b> You run this dungeon for the Infernal Board, and heroes are here for your gold. <b>Defend it</b> by sending them through traps and staffed rooms until every hero is down.</p>;
}

/** The first boss room of dungeon `n` with nobody in it (no monster, no temp), or null. */
export function emptyBossDesk(c: CompanyState, n: number): BossGate | null {
  const d = dungeonOf(c, n);
  return BOSS_GATES.find(g => d.bosses[g].length === 0 && tempsAt(d, { kind: 'boss', gate: g }, c) === 0) ?? null;
}
const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' };
/**
 * The first loss points at the empty boss desk (PRIYA-26, JUN-04): one line and a button that returns to the dungeon
 * with a Spotlight on that room. Only on the company's first lost raid, and only while a boss room there is empty.
 */
export function FirstLossPointer({ company, onBack }: { company: CompanyState; onBack: () => void }) {
  const o = company.lastOutcome;
  if (!o || o.won || o.abandoned || company.counters.raidsLost !== 1) return null;
  const gate = emptyBossDesk(company, o.dungeon);
  if (!gate) return null;
  return <div className="vg-callout" role="note" data-first-loss={gate}>
    <p>The party passed your empty {GATE_NAME[gate]}. Post a guard so the next party has to fight.</p>
    <button type="button" onClick={() => { onBack(); startTour({ id: 'first-loss', steps: [{ target: bossRoomTarget(gate), line: `Tap the ${GATE_NAME[gate]} to post a guard. If nobody is idle, move a monster from another room.` }] }); }}>
      Staff the {GATE_NAME[gate]}</button>
  </div>;
}

/**
 * Autopilot teaches passivity (DANA-02): an invitation to play by hand, with one line on herding. `onHand` turns the
 * autopilot off (and may start the raid); the player can turn it back on any time.
 */
export function HandPlayInvite({ line, action, onHand }: { line: ReactNode; action: string; onHand: () => void }) {
  return <div className="vg-callout" role="note" data-hand-play>
    <p>{line}</p>
    <button type="button" className="secondary" onClick={onHand}>{action}</button>
  </div>;
}
/** The first raid of a dungeon not cleared yet (a new floor plan to learn), run by an autopilot. */
export const newDungeonFirstRaid = (r: RaidState) => r.raidNo === 1 && !r.replay && !r.info.champion;
/** Seen mark for the first-Home Spotlight on the empty boss room. */
export const FIRST_HOME_MARK = 'spot:first-home';
export const firstHomeDue = (c: CompanyState) => c.counters.raids === 0 && !c.raid && !c.lastOutcome && !hasSeen(c, FIRST_HOME_MARK) && emptyBossDesk(c, c.dungeons[0]!.n) !== null;

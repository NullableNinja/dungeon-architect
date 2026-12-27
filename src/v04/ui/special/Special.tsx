/**
 * v1.0 "make it special" (docs/50_RIVALS_AND_BOARD_MEETINGS.md): the Board Meeting desk on HQ › Company (R-061), the
 * Nemesis wall beside it, and the Nemesis stamp on the Quarterly Statement. Presentation over the engine's rules
 * (boardMeeting.ts, nemesis.ts). Nothing here pauses Auto-continue, sells anything or counts down to a loss: an envelope
 * waits on the desk until the player opens it. Copy is the lead developer's draft for the narrative owner.
 */
import { useEffect, useRef, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import {
  BOARD_MEETING, DIRECTIVES, activeDirective, boardAt, chooseDirective, openBlock, openEnvelope, type Directive,
} from '../../engine/boardMeeting';
import { causeName, counterText, nemesisCardId, nemesisIdentity, type NemesisOutcome } from '../../engine/nemesis';
import type { RaidOutcome } from '../../engine/raid';
import type { ClassId } from '../../engine/types';
import { isUnlocked } from '../../engine/unlocks';
import { CharacterSprite, FxSprite, v1ArtUrl } from '../art05';
import { stampArtUrl } from '../art';
import { Drawer } from '../paper';
import { pickAppearance } from '../../engine/appearances';
import { play } from '../sound';
import { announce } from '../a11y/announce';
import { prefersReducedMotion } from '../juice/motion';
import type { Act } from '../act';
import './special.css';
import { useEnvelopeCrack } from '../hq/envelope'; // Package D §10: the envelope cracks open

const HOUR = 3_600_000;
/** "7 h", "40 min", "a moment". */
export function waitText(ms: number): string {
  if (ms >= 2 * HOUR) return `${Math.round(ms / HOUR)} h`;
  if (ms >= 60_000) return `${Math.max(1, Math.round(ms / 60_000))} min`;
  return 'a moment';
}
/** The desk row's one-line status (HQ › Company and the HQ directory badge). */
export function deskLine(c: CompanyState, now: number): string {
  const s = boardAt(c, now);
  const a = activeDirective(c);
  if (s?.offer) return 'An open letter is on your desk';
  if (a) return `${a.raidsLeft} raid${a.raidsLeft === 1 ? '' : 's'} left · ${a.directive.name}${s && s.held ? ` · ${s.held} sealed` : ''}`;
  if (s && s.held > 0) return `${s.held} sealed envelope${s.held === 1 ? '' : 's'} on your desk`;
  return s?.nextAt != null ? `Next envelope in ${waitText(s.nextAt - now)}` : 'The Board is meeting';
}

/** HQ › Company: the desk row (opens the Board Meeting drawer). Visible once Board Meetings open in the rollout. */
export function BoardMeetingDesk({ company, act, defaultOpen = false, onClosed }: { company: CompanyState; act: Act; defaultOpen?: boolean; onClosed?: () => void }) {
  const [open, setOpen] = useState(defaultOpen);
  const now = Date.now();
  const held = boardAt(company, now)?.held ?? 0;
  if (!isUnlocked(company, 'board_meetings')) return null;
  return <>
    <button type="button" className="v6-handbook-row sp-desk-row" data-spot="board-meeting" data-envelopes={held} onClick={() => setOpen(true)}>
      <span className="v6-label">Board Meeting</span>
      <span className="sp-desk-line">
        {held > 0 && <span className="sp-mini-envelope" aria-hidden="true">{held > 1 && <i />}</span>}
        <b>{deskLine(company, now)}</b>
      </span>
    </button>
    <Drawer open={open} onClose={() => { setOpen(false); onClosed?.(); }} title="Board Meeting"><BoardMeetingPanel company={company} act={act} /></Drawer>
  </>;
}

function DirectiveCard({ d, onAdopt }: { d: Directive; onAdopt?: () => void }) {
  return <li className="sp-directive" data-directive={d.id}>
    <b className="sp-directive-name">{d.name}</b>
    <span className="sp-up"><small>Benefit</small> {d.up}</span>
    <span className="sp-down"><small>Trade-off</small> {d.down}</span>
    {onAdopt && <button type="button" className="v4-primary sp-adopt" onClick={onAdopt} aria-label={`Adopt ${d.name}: ${d.up}; ${d.down}`}>Adopt</button>}
  </li>;
}

/**
 * The drawer: a sealed envelope (tap to break the horned wax seal, the seal_break fx), then the minutes with two or
 * three directives to choose from; or the directive in force; or when the next envelope comes. Reduced motion skips
 * the seal animation and shows the letter at once.
 */
export function BoardMeetingPanel({ company, act }: { company: CompanyState; act: Act }) {
  const now = Date.now();
  const s = boardAt(company, now);
  const a = activeDirective(company);
  const block = openBlock(company, now);
  const reduced = useRef(prefersReducedMotion()).current;
  // Package D §10 (prototype 08): the envelope cracks open in beats (hq/envelope.ts), then the minutes open.
  const crack = useEnvelopeCrack(() => { act(c => openEnvelope(c, Date.now()), 'card'); announce('Envelope opened. Choose a Board directive.', { priority: 1 }); });
  const breaking = crack.phase !== 'sealed';
  const breakSeal = (e: { currentTarget: Element }) => crack.open(e.currentTarget);
  const adopt = (i: number, d: Directive) => { act(c => chooseDirective(c, i), 'stamp'); announce(`${d.name} applies for your next ${BOARD_MEETING.raids} raids.`, { priority: 1 }); };
  if (!s) return <p className="v4-muted">Clear Dungeon 3 to open Board Meetings.</p>;
  if (s.offer) return <section className="sp-letter" data-board-letter aria-label="The Board's minutes">
    <header className="sp-letter-head">
      <small>Minutes of the Infernal Board</small>
      <h3>Choose one directive for your next {BOARD_MEETING.raids} raids.</h3>
    </header>
    <ul className="sp-directives">{s.offer.map((id, i) => <DirectiveCard key={id} d={DIRECTIVES[id]} onAdopt={() => adopt(i, DIRECTIVES[id])} />)}</ul>
    <button type="button" className="v4-secondary sp-table" onClick={() => act(c => chooseDirective(c, null), 'tap')}>Decline all directives</button>
    <p className="v4-muted small">The letter stays on your desk if you close it. Only raids you finish count toward the directive.</p>
  </section>;
  return <section className="sp-desk" data-board-desk>
    {a && <div className="sp-sticky" data-active-directive={a.directive.id}>
      <small>In force</small>
      <b>{a.directive.name}</b>
      <span>{a.directive.up} · {a.directive.down}</span>
      <em>{a.raidsLeft} raid{a.raidsLeft === 1 ? '' : 's'} left</em>
    </div>}
    {s.held > 0
      ? <div className="sp-envelope-stage">
          <button type="button" className={`sp-envelope ds-env ${breaking ? 'breaking' : ''} ${reduced ? 'sp-still' : ''}`} data-envelope data-phase={crack.phase} disabled={!!block || breaking} onClick={breakSeal}
            >{/* S5: the name is the words on the envelope, then the action (WCAG 2.5.3) */}
            <span className="ds-env-letter">Minutes of the Infernal Board</span>{' '}
            <span className="sp-flap" aria-hidden="true" />
            <span className="sp-seal" aria-hidden="true" />
            {(crack.phase === 'crack' || crack.phase === 'flap') && !reduced && <span className="sp-seal-fx" aria-hidden="true"><FxSprite id="seal_break" play="once" durationMs={600} /></span>}
            <span className="sp-addressed">For Management{' '}<small>Seal intact</small></span>
            <span className="ds-sr">. {block ?? 'Break the seal'}</span>
          </button>
          {s.held > 1 && <span className="sp-second" aria-hidden="true" />}
          <p className="sp-held">{s.held} of {BOARD_MEETING.hold} envelopes on your desk{block ? '' : '. Tap one to open it'}.</p>
          {block && <p className="v4-muted small" data-envelope-wait>{block}</p>}
        </div>
      : <p className="sp-held" data-envelope-none>Your desk is clear.</p>}
    <p className="v4-muted small">{s.nextAt != null ? `Next envelope in ${waitText(s.nextAt - now)}. ` : 'The desk holds 2 envelopes. Open one and the next arrives in 12 h. '}Envelopes are free and stay until opened.</p>
  </section>;
}

/**
 * Doc 52 B7: the Nemesis's leader framed in the wanted-poster trophy (its window is 12.5% in from the sides and top, 65.6%
 * tall); the name goes under it. Without the art, the leader stays a plain photo.
 */
function TrophyPhoto({ lead, leader }: { lead: { classId: ClassId; key: string }; leader: string }) {
  const frame = v1ArtUrl('nemesis_trophy');
  const sprite = <CharacterSprite look={pickAppearance(lead.classId, lead.key)} classId={lead.classId} style={frame ? { width: '100%', height: '100%' } : undefined} />;
  return <figure className="sp-wall-photo" data-art={frame ? 'true' : undefined}>
    {frame ? <span style={{ position: 'relative', display: 'block', background: `url("${frame}") center / contain no-repeat` }}>
      <span style={{ position: 'absolute', left: '12.5%', top: '12.5%', width: '75%', height: '65.6%', overflow: 'hidden' }}>{sprite}</span></span> : sprite}
    <figcaption>{leader}</figcaption></figure>;
}

/** Doc 52 B8: the plum NEMESIS DEFEATED stamp on the raid statement; without the art, the words in a ruled box. */
function DefeatedStamp() {
  const art = stampArtUrl('nemesis_defeated');
  return <span className="sp-stamp" role="img" aria-label="Nemesis defeated" data-art={art ? 'true' : undefined}>
    {art ? <img src={art} alt="" draggable={false} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} /> : <>Nemesis<br />defeated</>}</span>;
}

/** HQ › Company: the Nemesis on the wall (who, the record, the counter it carries now). Absent until you meet it. */
export function NemesisWall({ company }: { company: CompanyState }) {
  const s = company.nemesis;
  if (!s) return null;
  const id = nemesisIdentity(company.seed);
  const lead = id.members[0]!;
  const counter = s.counter ? counterText(s.counter) : null;
  return <section className="sp-wall" data-nemesis-wall aria-label={`Nemesis: ${id.name}`}>
    <TrophyPhoto lead={lead} leader={id.leader} />
    <div className="sp-wall-copy">
      <small>Nemesis</small>
      <b>{id.name}</b>
      <span data-nemesis-record>{s.beaten} defeat{s.beaten === 1 ? '' : 's'} · {s.escaped} escape{s.escaped === 1 ? '' : 's'} · {s.met} dungeon{s.met === 1 ? '' : 's'} visited</span>
      {counter && <span className="sp-wall-counter">Their next counter: {counter.item}. {counter.effect}</span>}
      {s.beaten > 0 && <span className="sp-trophy" data-nemesis-trophy>{s.beaten === 1 ? 'First defeat' : `${s.beaten} defeats`} · Trophy in Case Files</span>}
    </div>
  </section>;
}

/** Case Files: the Nemesis's own file, filed the first time you beat it (it sits on no page, so it never counts to one). */
export function RivalryFile({ company }: { company: CompanyState }) {
  const s = company.nemesis;
  if (!s || !company.album?.[nemesisCardId(company.seed)]) return null;
  const id = nemesisIdentity(company.seed), lead = id.members[0]!;
  return <section className="sp-wall sp-rivalry" data-rivalry-file aria-label={`Rivalry file: ${id.name}`}>
    <TrophyPhoto lead={lead} leader={id.leader} />
    <div className="sp-wall-copy">
      <small>Rivalry file</small>
      <b>{id.name}</b>
      <span>{s.beaten} defeat{s.beaten === 1 ? '' : 's'} · {s.escaped} escape{s.escaped === 1 ? '' : 's'}{s.last?.by ? ` · last beaten by ${s.last.by.kind === 'trap' ? 'the ' : ''}${causeName(s.last.by)}` : ''}</span>
    </div>
  </section>;
}

/** The statement of a Nemesis raid: a "Nemesis defeated" stamp and what beat them, or the note that they got away. */
export function NemesisStatement({ company, o }: { company: CompanyState; o: RaidOutcome }) {
  const n: NemesisOutcome | undefined = o.nemesis;
  if (!n || typeof n !== 'object') return null;
  const id = nemesisIdentity(company.seed);
  if (!n.defeated) return <p className="sp-nem-line lost" data-nemesis-statement="escaped"><b>{id.name}</b> escaped. They return in raid 3 of the next dungeon.</p>;
  return <div className="sp-nem-stamp" data-nemesis-statement="defeated">
    <DefeatedStamp />
    <p className="sp-nem-line"><b>{id.name}</b> {n.beaten === 1 ? 'defeated for the first time' : `defeated ${n.beaten} times`}{n.by ? `. Their last defeat came from ${n.by.kind === 'trap' ? `the ${causeName(n.by)}` : `the ${causeName(n.by)} stance`}` : ''}.
      {n.filed ? ' Filed in Case Files.' : ''} Their next counter: {n.by ? counterText(n.by).item : 'under review'}.</p>
  </div>;
}

/** The statement's ledger row for a Board Meeting directive. */
export function directiveRow(o: RaidOutcome): { label: string; value: string } | null {
  const d = o.directive;
  if (!d || !DIRECTIVES[d.id]) return null;
  return { label: `Board directive: ${DIRECTIVES[d.id].name}`, value: d.raidsLeft > 0 ? `${d.raidsLeft} raid${d.raidsLeft === 1 ? '' : 's'} left` : 'Complete' };
}

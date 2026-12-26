// E4b (docs/75 §6): the story beat. After a dungeon's first clear, one memo sheet: the absent Chairman's scheduled
// memo, the beaten Lord's lines, and why the next floor matters. Skippable from frame one; its one primary is the next
// step (C2). Later cycles get a one-line Board minute instead, so nothing repeats; each cycle's top floor gets its
// full beat again. Rereadable from the Lord's biography and the site report.
import { useEffect, useMemo, type ReactNode } from 'react';
import type { ThemeId } from '../../../engine/types';
import { themeText } from '../../../engine/content05';
import { dungeonName } from '../../../engine/data05';
import type { StoryMoment } from '../../../engine/bestiary/story';
import { directorPortraitUrl } from '../../art05';
import { v05File } from '../../artFiles';
import { Drawer } from '../../paper';
import { beatFor, lordBio, type MemoLine } from './content';
import { cue } from './cues';
import './dossier.css';

const CHAIRMAN = 'Office of the Chairman';
/** Speakers who are not a floor's Lord. */
const SPEAKER_ART: Record<string, () => string | undefined> = {
  [CHAIRMAN]: () => v05File('ui', 'stamp-confidential'),
  'Ms Pennywhistle Sharpe': () => v05File('directors', 'supervisor_executive'),
};
const portraitFor = (speaker: string, theme: ThemeId) => SPEAKER_ART[speaker]?.() ?? directorPortraitUrl(theme);
const siteName = (n: number, theme: ThemeId) => dungeonName(n, themeText(theme)?.name ?? theme, theme);

/**
 * The lines of a moment. A cycle-one memo is the drafted beat; a later top floor reuses its floor's beat with the
 * Chairman's memo only (the full later-cycle beats are pending the designer); a minute is one line, marked draft.
 */
export function momentLines(m: StoryMoment): { lines: MemoLine[]; next?: string; draft: boolean } {
  const beat = beatFor(m.theme);
  const lord = lordBio(m.theme)?.name ?? 'The Board';
  if (m.kind === 'memo' && m.cycle === 1 && beat) return { lines: beat.memo, next: beat.next, draft: false };
  if (m.kind === 'memo' && beat) return { lines: beat.memo.filter(l => l.speaker === CHAIRMAN).concat(minute(m, lord)), draft: true };
  // Placeholder minute (neutral, no new canon) until the designer's cycle-two minutes land.
  return { lines: [minute(m, lord)], draft: true };
}
const minute = (m: StoryMoment, lord: string): MemoLine => ({ speaker: lord, line: `Board minute: ${siteName(m.n, m.theme)} cleared. Noted.` });

export interface StoryBeatSheetProps {
  moment: StoryMoment | null;
  /** Opened from the Bestiary to reread: no next-step button, a Close instead. */
  reread?: boolean;
  onClose: () => void;
  /** The beat's one primary (e.g. "Go to Dungeon 2"), shown on a first read. */
  next?: { label: string; onGo: () => void } | null;
  /** Shown under the next step on a first read: open the Bestiary. */
  onBestiary?: () => void;
  inline?: boolean;
}

/** The memo sheet. Null moment: closed. */
export function StoryBeatSheet(props: StoryBeatSheetProps) {
  const { moment, reread = false, onClose, inline } = props;
  useEffect(() => { if (moment && !reread) cue('memo_open'); }, [moment, reread]);
  const title = moment ? (moment.kind === 'memo' ? `Memo · Dungeon ${moment.n} cleared` : `Board minute · Dungeon ${moment.n}`) : 'Memo';
  return <Drawer open={!!moment} onClose={onClose} title={title} inline={inline} className="bd-memo-sheet">
    {moment && <StoryMemo {...props} moment={moment} />}
  </Drawer>;
}

/** The memo itself (the sheet's body). */
export function StoryMemo({ moment, reread = false, onClose, next, onBestiary }: StoryBeatSheetProps & { moment: StoryMoment }) {
  const body = useMemo(() => momentLines(moment), [moment]);
  useLineTicks(body.lines.length, moment.n);
  return <div className={`bd-memo${moment.kind === 'minute' ? ' is-minute' : ''}`} data-story={moment.n} data-kind={moment.kind}>
    <p className="bd-letter"><b>{moment.kind === 'memo' ? CHAIRMAN : 'Minutes of the Board'}</b>
      <span>{moment.kind === 'memo' ? 'Scheduled, not sent' : siteName(moment.n, moment.theme)}{body.draft ? ' · draft' : ''}</span></p>
    <ol className="bd-lines">{body.lines.map((l, i) => <Line key={i} line={l} theme={moment.theme} i={i} />)}</ol>
    {body.next && <p className="bd-next-floor"><span className="bd-cap">Next</span>{body.next}</p>}
    {!reread && next && <button type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press" onClick={next.onGo}>{next.label}</button>}
    <div className="bd-memo-row">
      {!reread && onBestiary && <button type="button" className="ds-btn ds-btn--ghost ds-press" onClick={onBestiary}>Reread later in the Bestiary</button>}
      <button type="button" className="ds-btn ds-btn--ghost ds-press" onClick={onClose}>{reread ? 'Close' : 'Skip'}</button>
    </div>
  </div>;
}

/** One typewriter tick as each memo line lands (the CSS stagger: lead + i × step). None with reduced motion. */
const LINE_LEAD_MS = 120, LINE_STEP_MS = 260;
function useLineTicks(lines: number, key: number): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = document.documentElement.dataset.motion === 'reduced' || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduced) return;
    const timers = Array.from({ length: lines }, (_, i) => window.setTimeout(() => cue('memo_line'), LINE_LEAD_MS + i * LINE_STEP_MS));
    return () => timers.forEach(t => window.clearTimeout(t));
  }, [lines, key]);
}

function Line({ line, theme, i }: { line: MemoLine; theme: ThemeId; i: number }): ReactNode {
  const art = portraitFor(line.speaker, theme);
  return <li className="bd-memo-line" style={{ ['--i' as string]: i }} data-speaker={line.speaker === CHAIRMAN ? 'chairman' : undefined}>
    {art ? <img src={art} alt="" draggable={false} /> : <span className="bd-noart" aria-hidden="true" />}
    <div><b>{line.speaker}</b><p>{line.line}</p></div>
  </li>;
}

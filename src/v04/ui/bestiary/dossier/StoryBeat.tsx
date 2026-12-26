// E4b (docs/75 §6): the story beat. After a dungeon's first clear, one memo sheet: the absent Chairman's scheduled
// memo, the beaten Lord's lines, and why the next floor matters. Skippable from frame one; its one primary is the next
// step (C2). Later cycles get a one-line Board minute instead, so nothing repeats; each cycle's top floor gets its
// full beat again. Rereadable from the Lord's biography and the site report.
import { useEffect, useMemo, type ReactNode } from 'react';
import type { ThemeId } from '../../../engine/types';
import { themeText } from '../../../engine/content05';
import { dungeonName } from '../../../engine/data05';
import type { StoryMoment } from '../../../engine/bestiary/story';
import { TOP_FLOOR_AGAIN, minuteFor } from '../../../engine/bestiary/storyMinutes';
import { directorPortraitUrl } from '../../art05';
import { v05File } from '../../artFiles';
import { Drawer } from '../../paper';
import { KitButton } from '../../kit';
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
 * The lines of a moment: the drafted beat for a theme's first building; the second-and-later top-floor beat; one line
 * of Board minutes for any other later floor (engine/bestiary/storyMinutes.ts). `draft` marks the neutral fallback only.
 */
export function momentLines(m: StoryMoment): { lines: MemoLine[]; next?: string; draft: boolean } {
  const beat = beatFor(m.theme);
  if (m.kind === 'memo' && m.cycle === 1 && beat) return { lines: beat.memo, next: beat.next, draft: false };
  if (m.kind === 'memo') return { lines: TOP_FLOOR_AGAIN.memo, next: TOP_FLOOR_AGAIN.next, draft: false };
  const written = minuteFor(m.theme, m.cycle);
  if (written) return { lines: [written], draft: false };
  return { lines: [{ speaker: lordBio(m.theme)?.name ?? 'The Board', line: `Board minute: ${siteName(m.n, m.theme)} cleared. Noted.` }], draft: true };
}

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
    {!reread && next && <KitButton variant="primary" wide onClick={next.onGo}>{next.label}</KitButton>}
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

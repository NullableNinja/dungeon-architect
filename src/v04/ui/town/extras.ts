// Tommy (2026-12-26): "I don't want to have to hunt for the features. That's the entire point of Town." The lead's
// ruling: every feature is reachable from the Town in two taps. The places on the street cover the old departments;
// these rows cover the rest, in the Directory, each with a truthful badge (only when something is waiting).
// - `entry`: a v1.0 feature behind its switch (engine/features.ts), opened full screen inside the Town from its
//   "New in preview" entry (doc 78 §6), so the switch, the screen and its back button stay the feature stream's;
// - `nav`: an existing room, with an optional `prepare` that asks it to open a sheet first (Remodel).
import type { CompanyState } from '../../engine/company';
import { featureOn, type FeatureId } from '../../engine/features';
import { isUnlocked, previewOnly } from '../../engine/unlocks';
import { claimablePages } from '../../engine/album';
import { envelopesHeld } from '../../engine/boardMeeting';
import { eventsSummary } from '../../engine/liveEvents/summary';
import { claimableBestiaryPages } from '../../engine/bestiary/bestiary';
import type { NavTarget } from '../rooms';
import { requestRemodel } from './requests';
import { openEvents } from '../liveEvents/store';

export interface TownExtra {
  id: string;
  name: string;
  /** One line: what it is, or what is waiting there. */
  line: (c: CompanyState) => string;
  /** Something waiting there (a count), or 0. */
  todo: (c: CompanyState) => number;
  /** Whether the row shows at all (its switch is on, or its department is open). */
  shown: (c: CompanyState) => boolean;
  open: { kind: 'entry'; feature: FeatureId; label: string } | { kind: 'nav'; target: NavTarget; prepare?: () => void } | { kind: 'call'; run: () => void };
}

const safe = (f: () => number) => { try { return f(); } catch { return 0; } };
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const TOWN_EXTRAS: readonly TownExtra[] = [
  { id: 'events', name: 'Events',
    line: c => { const s = eventsSummary(c); return s.ready ? `${s.status} · ${s.ready} to claim` : s.status; },
    todo: c => safe(() => eventsSummary(c).ready), shown: c => featureOn('liveEvents') && eventsSummary(c).open,
    open: { kind: 'call', run: () => openEvents('week', 'Town') } }, // E3's hub, its back reads "Back to Town"
  { id: 'bestiary', name: 'Bestiary',
    line: c => { const n = safe(() => claimableBestiaryPages(c).length); return n ? `${plural(n, 'page')} to claim` : 'Every monster, hero and Lord you have met'; },
    todo: c => safe(() => claimableBestiaryPages(c).length), shown: () => featureOn('bestiary'),
    open: { kind: 'entry', feature: 'bestiary', label: 'Bestiary' } },
  { id: 'endless', name: 'Endless Dungeon', line: () => 'Build your own showcase dungeon and farm it', todo: () => 0, shown: () => featureOn('endless'),
    open: { kind: 'entry', feature: 'endless', label: 'Endless Dungeon' } },
  { id: 'store', name: 'Store', line: () => 'Chests and contracts for gold and souls', todo: () => 0, shown: () => featureOn('store'),
    open: { kind: 'entry', feature: 'store', label: 'Store' } },
  // The lead (Tommy's audit): the HQ-only Memo pieces, until S6's Memo room takes them.
  { id: 'case_files', name: 'Case Files', line: c => { const n = safe(() => claimablePages(c).length); return n ? `${plural(n, 'page')} to claim` : 'Every hero you down, on file'; },
    todo: c => safe(() => claimablePages(c).length), shown: c => isUnlocked(c, 'case_files'),
    open: { kind: 'nav', target: { room: 'tavern', section: 'case_files' } } }, // S5: the Tavern page's Case Files
  { id: 'board_meeting', name: 'Board Meeting', line: c => { const n = safe(() => envelopesHeld(c, Date.now())); return n ? `${plural(n, 'sealed envelope')} to open` : 'The Board’s envelopes and Directives'; },
    todo: c => (previewOnly(c, 'board_meetings') ? 0 : safe(() => envelopesHeld(c, Date.now()))), shown: c => isUnlocked(c, 'board_meetings'),
    open: { kind: 'nav', target: { room: 'notices', section: 'board_meetings' } } }, // S6: the Notice Board's Board Meetings
  { id: 'remodel', name: 'Remodel', line: () => 'Rearrange your frontier dungeon’s rooms', todo: () => 0, shown: c => isUnlocked(c, 'remodel'),
    open: { kind: 'nav', target: { room: 'dungeons' }, prepare: requestRemodel } },
];

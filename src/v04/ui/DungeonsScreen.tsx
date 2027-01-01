import { Suspense, useContext, useEffect, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { dismissOutcome } from '../engine/raid';
import type { Act } from './act';
import { RaidView, type Autopilot } from './RaidView';
import { CalmContext } from './help/calm'; // v0.8 WP-04
import { HomeScreen } from './HomeScreen';
import { quietFor, setAnnounceQuiet } from './a11y/announce'; // v1.0 W5 R-087
import { lazyScreen } from './lazyScreens';
import { outcomeKey, quietWin } from './results/quietWin'; // S5: the raid-won moment (no statement to dismiss)
// Package A 06: the one-screen statement. Bundle budget (lead, 2026-12-26): it loads as its own chunk, fetched as soon
// as a raid is on screen (so it is ready at the raid's end) and on idle with the other screens.
const statement = lazyScreen(() => import('./results/Statement'), m => m.Outcome);
const ResultsStatement = statement.Component;
/** Start the statement's download (the raid calls this; idempotent). Resolves once it has loaded (tests await it). */
export const prefetchStatement = (): Promise<void> => statement.fetch().then(() => undefined, () => { /* retried when shown */ });
// S5, the raid-won moment: confetti and a banner above GO that leaves by itself (in the statement's chunk).
const WinBanner = lazyScreen(() => import('./results/Statement'), m => m.WinBanner).Component;


/** How many statements of each outcome are on screen (StrictMode's dev remount comes straight back, so it files nothing). */
const onScreen = new WeakMap<object, number>();
function useFileOnLeave(o: CompanyState['lastOutcome'], act: Act) {
  useEffect(() => {
    if (!o) return;
    onScreen.set(o, (onScreen.get(o) ?? 0) + 1);
    return () => {
      onScreen.set(o, (onScreen.get(o) ?? 1) - 1);
      window.setTimeout(() => { if (!onScreen.get(o)) act(c => (c.lastOutcome === o ? dismissOutcome(c) : c)); }, 0);
    };
  }, [o, act]);
}

export function DungeonsScreen({ company, act, speed, onSpeed, battleSpeed, onBattleSpeed, autopilot = 'off', onAutopilot = () => {}, showRaid = true, onRaidOpen = () => {}, onClockOut, shiftStart = null }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void; /** the lead: fights' own speed */ battleSpeed?: number; onBattleSpeed?: (s: number) => void; autopilot?: Autopilot; onAutopilot?: (a: Autopilot) => void; showRaid?: boolean; onRaidOpen?: (open: boolean) => void;
  /** v1.0 UX pass 2 (readiness #15): Clock out, and when this shift started (the stop cue) */ onClockOut?: () => void; shiftStart?: number | null }) {
  const [focus, setFocus] = useState<number | undefined>(undefined);
  // v0.8 WP-04: explainers know the autopilot and whether a raid is on screen (calm moments only).
  const shell = useContext(CalmContext); // v0.9.2 R-023: the app shell's sheets (away sheet, Settings) still count
  // v1.0 W5 R-087: raid news is silent under Auto-continue at 4× (the raid and its statements play themselves)
  useEffect(() => { setAnnounceQuiet(quietFor(autopilot, speed)); }, [autopilot, speed]);
  useEffect(() => () => setAnnounceQuiet(false), []);
  useEffect(() => { if (company.raid || company.lastOutcome) void prefetchStatement(); }, [!!company.raid, !!company.lastOutcome]); // eslint-disable-line react-hooks/exhaustive-deps
  // S5: a quiet win (quietWin) shows the board with the banner; the banner's tap opens this outcome's statement. The board's
  // help cards wait while the banner is up (it counts as an overlay), then may show.
  const key = outcomeKey(company);
  const [viewing, setViewing] = useState('');
  const [bannered, setBannered] = useState('');
  const quiet = !!company.lastOutcome && quietWin(company, autopilot) && viewing !== key;
  // S2 (audit B02, the lead: "file it after one viewing"): once a statement has been on screen, leaving it any way (the
  // bar's Back, Town, a room) files it, so it never comes back on every visit to Dungeons. Its own buttons file it too.
  useFileOnLeave(company.lastOutcome && !quiet && !(company.raid && showRaid) ? company.lastOutcome : null, act);
  const calm = { autopilot, raidOnScreen: !!(company.raid && showRaid) || !!company.lastOutcome, overlay: shell.overlay || (quiet && bannered !== key), away: shell.away };
  return <CalmContext.Provider value={calm}>{dungeonsBody()}</CalmContext.Provider>;
  function dungeonsBody() {
  if (company.raid && showRaid) return <RaidView company={company} act={act} speed={speed} onSpeed={onSpeed} battleSpeed={battleSpeed} onBattleSpeed={onBattleSpeed} autopilot={autopilot} onAutopilot={onAutopilot} onHQ={() => onRaidOpen(false)} />;
  if (company.lastOutcome && quiet) return <>
    <HomeScreen company={company} act={act} focus={focus} onFocus={setFocus} />
    {bannered !== key && <Suspense fallback={null}><WinBanner company={company} onOpen={() => setViewing(key)} onDone={() => setBannered(key)} /></Suspense>}
  </>;
  if (company.lastOutcome) return <Suspense fallback={null}><ResultsStatement company={company} act={act} autopilot={autopilot} onAutopilot={onAutopilot} openStations={n => { act(dismissOutcome); setFocus(n); }} onClockOut={onClockOut} shiftStart={shiftStart} /></Suspense>; // Package A 06
  return <HomeScreen company={company} act={act} focus={focus} onFocus={setFocus} onResume={() => onRaidOpen(true)} />;
  } // end v0.8 WP-04
}

/**
 * Package A 06: the one-screen Quarterly Statement lives in ui/results/ (its own files). The loss counter and the
 * Auto-continue loss limit are re-exported here, where tests and older callers import them.
 */
export { AUTO_LOSS_LIMIT, noteOutcome } from './results/lossStreak';

import { useContext, useEffect, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { dismissOutcome } from '../engine/raid';
import type { Act } from './act';
import { RaidView, type Autopilot } from './RaidView';
import { CalmContext } from './help/calm'; // v0.8 WP-04
import { HomeScreen } from './HomeScreen';
import { quietFor, setAnnounceQuiet } from './a11y/announce'; // v1.0 W5 R-087
import { Outcome as ResultsStatement } from './results/Statement'; // Package A 06: the one-screen statement


export function DungeonsScreen({ company, act, speed, onSpeed, autopilot = 'off', onAutopilot = () => {}, showRaid = true, onRaidOpen = () => {}, onClockOut, shiftStart = null }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void; autopilot?: Autopilot; onAutopilot?: (a: Autopilot) => void; showRaid?: boolean; onRaidOpen?: (open: boolean) => void;
  /** v1.0 UX pass 2 (readiness #15): Clock out, and when this shift started (the stop cue) */ onClockOut?: () => void; shiftStart?: number | null }) {
  const [focus, setFocus] = useState<number | undefined>(undefined);
  // v0.8 WP-04: explainers know the autopilot and whether a raid is on screen (calm moments only).
  const shell = useContext(CalmContext); // v0.9.2 R-023: the app shell's sheets (away sheet, Settings) still count
  // v1.0 W5 R-087: raid news is silent under Auto-continue at 4× (the raid and its statements play themselves)
  useEffect(() => { setAnnounceQuiet(quietFor(autopilot, speed)); }, [autopilot, speed]);
  useEffect(() => () => setAnnounceQuiet(false), []);
  const calm = { autopilot, raidOnScreen: !!(company.raid && showRaid) || !!company.lastOutcome, overlay: shell.overlay, away: shell.away };
  return <CalmContext.Provider value={calm}>{dungeonsBody()}</CalmContext.Provider>;
  function dungeonsBody() {
  if (company.raid && showRaid) return <RaidView company={company} act={act} speed={speed} onSpeed={onSpeed} autopilot={autopilot} onAutopilot={onAutopilot} onHQ={() => onRaidOpen(false)} />;
  if (company.lastOutcome) return <ResultsStatement company={company} act={act} autopilot={autopilot} onAutopilot={onAutopilot} openStations={n => { act(dismissOutcome); setFocus(n); }} onClockOut={onClockOut} shiftStart={shiftStart} />; // Package A 06
  return <HomeScreen company={company} act={act} focus={focus} onFocus={setFocus} />;
  } // end v0.8 WP-04
}

/**
 * Package A 06: the one-screen Quarterly Statement lives in ui/results/ (its own files). The loss counter and the
 * Auto-continue loss limit are re-exported here, where tests and older callers import them.
 */
export { AUTO_LOSS_LIMIT, noteOutcome } from './results/Statement';

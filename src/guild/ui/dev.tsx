// Dev-only harness for the M4 Guild groundwork (not a build input): the formation, the dispatch card and the tactics
// rules on the stand-in roster and routes (./stub) until H1's Guild engine lands. `?tab=formation|dispatch|tactics|return`.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DispatchCard } from './DispatchCard';
import { PartyFormation } from './PartyFormation';
import { TacticsRules } from './TacticsRules';
import { ReturnBeat } from './ReturnBeat';
import { DESTINATIONS, PRESETS, ROSTER, SAMPLE_RETURN, STARTER_PARTY, oddsOf } from './stub';
import type { Party, RepeatPolicy, TacticRule } from './types';

const q = new URLSearchParams(location.search);
function Dev() {
  const [tab, setTab] = useState(q.get('tab') ?? 'formation');
  const [party, setParty] = useState<Party>(q.get('empty') ? { front: [null, null], back: [null, null] } : STARTER_PARTY);
  const [dest, setDest] = useState(0);
  const [repeat, setRepeat] = useState<RepeatPolicy>('once');
  const [rules, setRules] = useState<TacticRule[]>(PRESETS.Balanced!());
  const [preset, setPreset] = useState<string | undefined>('Balanced');
  const [sent, setSent] = useState('');
  const d = DESTINATIONS[dest]!;
  return <>
    <div className="dev-tabs">{['formation', 'dispatch', 'tactics', 'return'].map(t => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'formation' && <PartyFormation roster={ROSTER} party={party} onChange={setParty} />}
    {tab === 'dispatch' && <>
      <div className="dev-tabs">{DESTINATIONS.map((x, i) => <button key={x.id} type="button" aria-pressed={dest === i} onClick={() => setDest(i)}>{x.id}</button>)}</div>
      <DispatchCard destination={d} party={party} roster={ROSTER} odds={oddsOf(party, ROSTER, d)} repeat={repeat} onRepeat={setRepeat} onDispatch={() => setSent(`${d.id} · ${repeat}`)} />
      {sent && <p style={{ color: '#f5ecd9' }} data-sent>Sent: {sent}</p>}
    </>}
    {tab === 'return' && <ReturnBeat report={SAMPLE_RETURN} destination={DESTINATIONS[0]} roster={ROSTER} onAgain={() => setTab('dispatch')} onDone={() => setTab('formation')} />}
    {tab === 'tactics' && <TacticsRules who="Cleric" rules={rules} preset={preset} onChange={(r, p) => { setRules(r); setPreset(p); }} />}
  </>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><Dev /></StrictMode>);

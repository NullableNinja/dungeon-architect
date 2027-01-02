/**
 * K1, M3 Enterprise shell (the lead, docs/103 M3): S5's District over H1's engine, in the isolated shift app.
 * - The company opens settled to now; away more than a minute, S5's Welcome-back sheet says who earned what (the
 *   engine counts at most 8 hours).
 * - A clock ticks (the engine settles each tick); every action goes through the engine with the time; a refusal says
 *   why on the one status line (the ticking numbers are never live, so a screen reader is not flooded).
 * - Saves: on every action, every two seconds while open, and when the page hides; a save that can't be read opens a
 *   fresh company with a note. Only Revenue here (DA-058/063): no Gold, no other mode's save.
 */
import './enterprise-shell.css';
import { RegionsLive } from '../../../regions/ui/RegionsLive';
import { ModeIntroOnce } from '../../../intro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { District, WelcomeBack, fromEngine, type AwayView, type BuyMode, type DistrictActions } from '../../../enterprise/ui';
import type { Enterprise } from '../../../enterprise/engine/types';
import type { KV } from '../store';
import { SAVE_EVERY_MS, TICK_MS, applyEnterprise, openEnterprise, resumeEnterprise, saveEnterprise, tick, type EnterpriseAction } from './store';

const kv: KV = typeof window !== 'undefined' ? window.localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const now = () => Date.now();

export function EnterpriseApp({ onHome }: { onHome: () => void }) {
  const [opened] = useState(() => openEnterprise(kv, now()));
  const [ent, setEnt] = useState<Enterprise>(opened.state);
  const [welcome, setWelcome] = useState<AwayView | null>(opened.welcome);
  const [note, setNote] = useState(!!opened.failed);
  const [mode, setMode] = useState<BuyMode>(1);
  const [said, setSaid] = useState('');
  const [tab, setTab] = useState<'district' | 'regions'>('district');
  const latest = useRef(ent); latest.current = ent;
  const lastSave = useRef(0);
  const save = useCallback((s: Enterprise) => { saveEnterprise(kv, s); lastSave.current = now(); }, []);
  useEffect(() => { save(opened.state); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The clock: settle every tick; save every few seconds; on return to the page, welcome back if away long enough.
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = tick(latest.current, now());
      if (next !== latest.current) { latest.current = next; setEnt(next); }
      if (now() - lastSave.current >= SAVE_EVERY_MS) save(latest.current);
    }, TICK_MS);
    const away = () => { if (document.visibilityState === 'hidden') save(tick(latest.current, now())); else {
      const r = resumeEnterprise(latest.current, now()); latest.current = r.state; setEnt(r.state); if (r.welcome) setWelcome(r.welcome); } };
    const hide = () => save(tick(latest.current, now()));
    document.addEventListener('visibilitychange', away); window.addEventListener('pagehide', hide);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', away); window.removeEventListener('pagehide', hide); };
  }, [save]);

  const act = useCallback((a: EnterpriseAction, done: string) => {
    const r = applyEnterprise(latest.current, a, now());
    latest.current = r.state; setEnt(r.state);
    if (r.ok) { save(r.state); setSaid(done); setNote(false); } else setSaid(r.reason);
  }, [save]);
  // S5's seam: the district as it stands at the clock's time (fromEngine settles a copy). The actions are the shell's own
  // over the same engine calls as S5's engineActions, so a refusal can say the engine's reason on the status line.
  const view = useMemo(() => fromEngine(ent, mode, Math.max(ent.lastSettled, now())), [ent, mode]);
  const actions: DistrictActions = useMemo(() => ({
    run: id => act({ t: 'tap', id }, 'Batch started.'),
    buy: (id, m) => act({ t: 'buy', id, count: m }, m === 'max' ? 'Bought as many levels as Revenue allows.' : `Bought ${m} level${m === 1 ? '' : 's'}.`),
    hire: id => act({ t: 'hire', id }, 'Supervisor hired: it runs every batch by itself, also while you are away.'),
    restart: () => act({ t: 'restart' }, 'Restarted with the investors: profits are multiplied; only the businesses start over.'),
  }), [act]);

  // M7: S7's Regions screen over H1's regions engine, controlled (it hands back the company after a signing, and the
  // shell keeps and saves it like any action, so its own save never races the district's clock). Revenue only.
  const onRegions = useCallback((next: Enterprise) => { latest.current = next; setEnt(next); save(next); setSaid('Signed.'); }, [save]);
  const header = <header className="sh-top"><b>Dungeon Enterprise</b><button type="button" className="sh-link" data-modes onClick={() => { save(tick(latest.current, now())); onHome(); }}>Town</button></header>;
  const tabs = <div className="en-tabs" role="tablist" aria-label="Dungeon Enterprise sections">{(['district', 'regions'] as const).map(t =>
    <button key={t} type="button" role="tab" aria-selected={tab === t} className={`sh-toggle${tab === t ? ' is-on' : ''}`} data-en-tab={t} onClick={() => setTab(t)}>{t === 'district' ? 'District' : 'Regions'}</button>)}</div>;
  // S7's full-page RegionsLive renders its own <main>; until its embedded variant lands, the tab shows beside it.
  if (tab === 'regions') return <div className="sh-app en-app en-regions" data-mode="enterprise" data-tab="regions" data-seq={ent.seq}>
    {header}<nav className="en-nav" aria-label="Dungeon Enterprise sections">{tabs}</nav>
    <RegionsLive state={ent} onState={onRegions} />
    <p className="sh-sr" role="status" aria-live="polite" data-announce>{said}</p>
  </div>;
  return <main className="sh-app en-app" data-mode="enterprise" data-tab="district" data-seq={ent.seq}>
    {header}
    {tabs}
    <ModeIntroOnce mode="enterprise" storage={kv} />{/* S5: a short card on the mode's first entry only */}
    {note && <p className="sh-line sh-note" role="status" data-resume-note>Couldn't read your last company, so this one starts fresh.</p>}
    <District view={view} act={actions} mode={mode} onMode={setMode} />
    <p className="sh-sr" role="status" aria-live="polite" data-announce>{said}</p>
    {welcome && <WelcomeBack away={welcome} onClose={() => setWelcome(null)} />}
  </main>;
}

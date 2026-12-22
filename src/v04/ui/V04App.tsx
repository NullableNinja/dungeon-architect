import { useCallback, useEffect, useRef, useState } from 'react';
import { newCompany, type CompanyState } from '../engine/company';
import { CONTENT, rankTitle } from '../engine/content';
import { UNLOCKS } from '../engine/data';
import { abbreviate } from '../engine/format';
import { loadSave, V04_SAVE_KEY, writeSave } from '../engine/save';
import { RankBadge, UiIcon } from './art';
import { MonsterSprite } from './art05';
import { StaffCameo } from './StaffCameo';

import { monsterText } from '../engine/content';
import { DungeonsScreen } from './DungeonsScreen';
import type { Act } from './act';
import { CrewScreen } from './CrewScreen';
import { CompanyScreen } from './CompanyScreen';
import { BlacksmithScreen } from './BlacksmithScreen';
import { TavernScreen } from './TavernScreen';
import { buzz, play, setHapticsEnabled, setSoundEnabled } from './sound';

type Tab = 'dungeons' | 'crew' | 'company' | 'blacksmith' | 'tavern';
const TABS: { id: Tab; label: string; icon: 'floor' | 'crew' | 'promotion' | 'blacksmith' | 'tavern' }[] = [
  { id: 'dungeons', label: 'Dungeons', icon: 'floor' }, { id: 'crew', label: 'Crew', icon: 'crew' }, { id: 'company', label: 'Company', icon: 'promotion' },
  { id: 'blacksmith', label: 'Blacksmith', icon: 'blacksmith' }, { id: 'tavern', label: 'Tavern', icon: 'tavern' },
];
const SETTINGS_KEY = 'dungeon-architect:v04:settings';
const freshSeed = () => `company-${Array.from(crypto.getRandomValues(new Uint32Array(2)), w => w.toString(16)).join('')}`;

function initial(): { company: CompanyState; error: string | null } {
  if (typeof window === 'undefined') return { company: newCompany('ssr'), error: null };
  const loaded = loadSave(window.localStorage);
  if (loaded.status === 'ok') return { company: loaded.company, error: null };
  if (loaded.status === 'error') return { company: newCompany(freshSeed()), error: loaded.message };
  return { company: newCompany(freshSeed()), error: null };
}

export function V04App() {
  const [{ company, error: loadError }, setState] = useState(initial);
  const [tab, setTab] = useState<Tab>('dungeons');
  const [toast, setToast] = useState<string | null>(null);
  const [ceremony, setCeremony] = useState<number | null>(null);
  const [levelUps, setLevelUps] = useState<{ key: string; uid: string; level: number }[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState(() => {
    try { return { sound: true, haptics: true, speed: 1, autopilot: 'off', ...JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? '{}') }; } catch { return { sound: true, haptics: true, speed: 1, autopilot: 'off' }; }
  });
  const saveBlocked = useRef(!!loadError);

  useEffect(() => { setSoundEnabled(settings.sound); setHapticsEnabled(settings.haptics); try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* storage full: settings stay in memory */ } }, [settings]);
  useEffect(() => {
    if (saveBlocked.current) return;
    try { writeSave(window.localStorage, company); } catch { setToast('Progress could not be saved on this device.'); }
  }, [company]);
  useEffect(() => { if (!toast) return; const t = window.setTimeout(() => setToast(null), 2600); return () => window.clearTimeout(t); }, [toast]);

  const act: Act = useCallback((fn, sfx) => {
    setState(current => {
      try {
        const next = fn(current.company);
        if (next.rank > current.company.rank) window.setTimeout(() => setCeremony(next.rank), 0);
        const grown = next.monsters.filter(m => (current.company.monsters.find(x => x.uid === m.uid)?.level ?? m.level) < m.level);
        const levelled = grown.length > 0;
        if (levelled) window.setTimeout(() => setLevelUps(list => [...list, ...grown.slice(0, 3).map(m => ({ key: `${m.uid}:${m.level}:${Date.now()}`, uid: m.uid, level: m.level }))].slice(-3)), 0);
        if (sfx) play(levelled ? 'level' : sfx);
        buzz(8);
        return { ...current, company: next };
      } catch (cause) {
        window.setTimeout(() => setToast((cause as Error).message), 0);
        play('miss');
        return current;
      }
    });
  }, []);

  function resetCompany() {
    if (!window.confirm('Start a brand-new company? Your current progress on this device will be replaced.')) return;
    try { const raw = window.localStorage.getItem(V04_SAVE_KEY); if (raw) window.localStorage.setItem(`${V04_SAVE_KEY}:backup`, raw); } catch { /* best effort */ }
    saveBlocked.current = false;
    setState({ company: newCompany(freshSeed()), error: null });
    setSettingsOpen(false); setTab('dungeons');
  }

  const inShift = !!company.raid;
  return <main className="v4-app">
    <header className="v4-header">
      <div className="v4-header-rank"><RankBadge rank={company.rank} /><span><small>Rank {company.rank}</small><b>{rankTitle(company.rank)}</b></span></div>
      <div className="v4-wallet">
        <span aria-label={`Gold ${company.gold}`}><UiIcon name="gold" />{abbreviate(company.gold)}</span>
        <span aria-label={`Souls ${company.souls}`}><UiIcon name="soul" />{abbreviate(company.souls)}</span>
      </div>
      <button type="button" className="v4-icon-button" aria-label="Settings" onClick={() => setSettingsOpen(true)}>⚙</button>
    </header>
    <div className="v4-content">
      {loadError && <div className="v4-banner" role="alert">Your saved company couldn’t be read ({loadError}). It has not been changed. Playing here won’t save until you start a new company in Settings.</div>}
      {tab === 'dungeons' && <DungeonsScreen company={company} act={act} speed={settings.speed} onSpeed={speed => setSettings((s: typeof settings) => ({ ...s, speed }))} autopilot={settings.autopilot} onAutopilot={autopilot => setSettings((s: typeof settings) => ({ ...s, autopilot }))} />}
      {tab === 'crew' && <CrewScreen company={company} act={act} onNotice={setToast} />}
      {tab === 'company' && <CompanyScreen company={company} act={act} />}
      {tab === 'blacksmith' && <BlacksmithScreen company={company} act={act} />}
      {tab === 'tavern' && <TavernScreen company={company} act={act} />}
    </div>
    <nav className="v4-tabs" aria-label="Main">
      {TABS.map(t => {
        const locked = t.id === 'blacksmith' && company.rank < UNLOCKS.blacksmith;
        const busy = inShift && t.id === 'dungeons' && tab !== 'dungeons';
        return <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} className={locked ? 'locked' : ''} onClick={() => { play('tap'); setTab(t.id); }}>
          <UiIcon name={locked ? 'lock' : t.icon} /><span>{t.label}</span>{busy && <i className="v4-tab-dot" aria-label="Raid in progress" />}
        </button>;
      })}
    </nav>
    {toast && <div className="v4-toast" role="status">{toast}</div>}
    {levelUps.length > 0 && <div className="v5-levelups" aria-live="polite">{levelUps.map(l => {
      const m = company.monsters.find(x => x.uid === l.uid);
      if (!m) return null;
      return <div key={l.key} className="v5-levelup" onAnimationEnd={() => setLevelUps(list => list.filter(x => x.key !== l.key))}>
        <span className="v5-portrait"><MonsterSprite look={m.look} type={m.type} pose="action" /></span>
        <span><b>{m.name ?? monsterText(m.type).name}</b><small>reached level {l.level}!</small></span>
      </div>;
    })}</div>}
    {ceremony && <div className="v4-ceremony" role="dialog" aria-label="Promotion">
      <div className="v4-confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>
      <RankBadge rank={ceremony} />
      <div className="v5-applause"><StaffCameo roles={['executive assistant']} staffKey="promo-a" className="compact" /><StaffCameo roles={['pr executive']} staffKey="promo-b" className="compact" /></div>
      <small>Promotion</small>
      <h2>{rankTitle(ceremony)}</h2>
      <p>{CONTENT.company.ranks.find(r => r.rank === ceremony)?.promotionSpeech}</p>
      {ceremony === UNLOCKS.soulTuning && <p className="v4-unlock">Unlocked: soul fine-tuning and +1 slot in every boss room!</p>}
      {ceremony === UNLOCKS.blacksmith && <p className="v4-unlock">Unlocked: the Blacksmith — level up and merge your gear!</p>}
      {ceremony === 5 && <p className="v4-unlock">Unlocked: +1 boss-room slot and rarer tavern hires!</p>}
      {ceremony === 4 && <p className="v4-unlock">Unlocked: managers bank up to 12 hours of passive income!</p>}
      <button type="button" className="v4-primary v4-big" onClick={() => setCeremony(null)}>Back to work</button>
    </div>}
    {settingsOpen && <div className="v4-sheet-backdrop" onClick={() => setSettingsOpen(false)}>
      <div className="v4-sheet" role="dialog" aria-label="Settings" onClick={e => e.stopPropagation()}>
        <h2>Settings</h2>
        <label className="v4-toggle"><input type="checkbox" checked={settings.sound} onChange={e => setSettings((s: typeof settings) => ({ ...s, sound: e.target.checked }))} /> Sound effects</label>
        <label className="v4-toggle"><input type="checkbox" checked={settings.haptics} onChange={e => setSettings((s: typeof settings) => ({ ...s, haptics: e.target.checked }))} /> Vibration</label>
        <p className="v4-muted">Dungeon Architect v0.5 · Raid Board prototype.</p>
        <button type="button" className="v4-secondary danger" onClick={resetCompany}>Start a new company</button>
        <button type="button" className="v4-primary" onClick={() => setSettingsOpen(false)}>Done</button>
      </div>
    </div>}
  </main>;
}

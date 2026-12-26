// @vitest-environment jsdom
// v1.0 W5 (docs/47_ACCESSIBILITY.md), C9: the 12 px floor, the readable-text setting, contrast tokens, the ring patterns,
// focus in every dialog, names and roles (axe-core in jsdom for the structural rules), the live region, and the
// performance changes that must not change what renders. The browser half (axe colour and layout rules, 200% text,
// landscape) is tests/e2e/a11y.e2e.mjs.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-ins for reading the stylesheets and fixtures; the browser project has no Node types.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { partiesToClear } from '../src/v04/engine/data05';
import { dungeonOf } from '../src/v04/engine/dungeon';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { decodeSave, V04_SAVE_KEY } from '../src/v04/engine/save';
import { announce, announcer, ANNOUNCE_GAP_MS, ensureLiveRegion, quietFor, setAnnounceQuiet } from '../src/v04/ui/a11y/announce';
import { applyTextPrefs, cleanFont, cleanSize, markBigText, TextSettings } from '../src/v04/ui/a11y/textPrefs';
import { FloorPlan } from '../src/v04/ui/FloorPlan';
import { RevealGrid } from '../src/v04/ui/GearScreen';
import { ChampionIntroCard as ChampionIntro } from '../src/v04/ui/juice/RaidJuice'; // the card itself; ChampionIntro defers it a frame (tested in v1-juice)
import { GrandOpening } from '../src/v04/ui/juice/StatementJuice';
import { WelcomeAboard } from '../src/v04/ui/juice/WelcomeAboard';
import { chestMoment } from '../src/v04/ui/reward/moments';
import { RewardReveal } from '../src/v04/ui/reward/RewardReveal';
import { RaidView } from '../src/v04/ui/RaidView';
import { TabLockSheet } from '../src/v04/ui/SaveAlerts';
import { readSettings, SETTINGS_KEY } from '../src/v04/ui/V04App';
import { legendEntries } from '../src/v04/ui/boardLegibility';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8');
const css = (path: string) => readFileSync(path, 'utf8') as string;
/** Every stylesheet under src/v04/ui (the shipped ones are all there; src/*.css belongs to the retired v0.3 app). */
function sheets(dir = 'src/v04/ui'): string[] {
  return (readdirSync(dir) as string[]).flatMap(f => { const p = `${dir}/${f}`; return statSync(p).isDirectory() ? sheets(p) : p.endsWith('.css') ? [p] : []; });
}

// ---------- R-031: no text under 12 px ----------
describe('R-031 the 12 px floor', () => {
  it('no font size in the shipped stylesheets is under .75rem (12 px)', () => {
    const small: string[] = [];
    for (const file of sheets()) {
      const text = css(file);
      for (const m of text.matchAll(/font(?:-size)?:[^;{}]*?([0-9]*\.?[0-9]+)(rem|px)\b/g)) {
        const v = parseFloat(m[1]!), unit = m[2];
        if (/var\(|clamp\(.*\)/.test(m[0]) && !/^font-size:\s*clamp/.test(m[0])) continue;
        if ((unit === 'rem' && v < 0.75) || (unit === 'px' && v < 12 && !/line-height/.test(m[0]))) small.push(`${file}: ${m[0]}`);
      }
    }
    expect(small).toEqual([]);
  });
  it('the browser’s <small> (0.83em) is floored at 12 px', () => {
    expect(css('src/v04/ui/theme09.css')).toMatch(/small \{ font-size: max\(\.75rem, \.83em\); \}/);
  });
});

// ---------- R-042: the readable-text setting ----------
describe('R-042 readable text and the text size, saved in settings', () => {
  it('reads the saved choices, and falls back for unknown or missing values', () => {
    const store = (v: object) => ({ getItem: (k: string) => (k === SETTINGS_KEY ? JSON.stringify(v) : null) });
    expect(readSettings(store({ font: 'readable', textSize: 'large' }))).toMatchObject({ font: 'readable', textSize: 'large' });
    expect(readSettings(store({ font: 'comic', textSize: 'huge' }))).toMatchObject({ font: 'hand', textSize: 'normal' });
    expect(readSettings(undefined)).toMatchObject({ font: 'hand', textSize: 'normal' });
    expect([cleanFont(undefined), cleanSize(3)]).toEqual(['hand', 'normal']);
  });
  it('puts the choices on <html> (and removes them again)', () => {
    const root = document.createElement('html');
    applyTextPrefs('readable', 'large', root);
    expect(root.dataset).toMatchObject({ font: 'readable', textSize: 'large' });
    applyTextPrefs('hand', 'normal', root);
    expect(root.dataset.font).toBeUndefined();
    expect(root.dataset.textSize).toBeUndefined();
  });
  it('the stylesheet swaps every hand-lettered token for the body face and steps the root size', () => {
    const a11y = css('src/v04/ui/a11y/a11y.css');
    const rule = a11y.match(/:root\[data-font='readable'\] \{([^}]*)\}/)![1]!;
    for (const token of ['--v9-brush', '--v9-hand', '--v9-plan', '--display']) expect(rule).toContain(`${token}: var(--v9-body)`);
    expect(a11y).toMatch(/:root\[data-text-size='large'\] \{ font-size: 112\.5%; \}/);
    // the hand fonts are only ever reached through those tokens
    for (const file of sheets().filter(f => !f.endsWith('theme09.css'))) expect(css(file), file).not.toMatch(/'(Caveat Brush|Patrick Hand|Architects Daughter)'/);
  });
  it('Settings › Text: a checkbox and a Normal / Large choice, each a labelled control', () => {
    const html = renderToStaticMarkup(<TextSettings font="hand" size="normal" onFont={() => {}} onSize={() => {}} />);
    expect(html).toContain('<legend>Text</legend>');
    expect(html).toMatch(/<input type="checkbox"[^>]*aria-describedby="[^"]+"[^>]*\/> Readable text/);
    expect(html.match(/type="radio"/g)).toHaveLength(2);
    expect(html).toContain('<legend>Text size</legend>');
  });
  it('marks big text (150% or more) so the bar and the raid controls switch layout', () => {
    const root = document.createElement('div');
    document.body.appendChild(root);
    root.style.fontSize = '32px';
    expect(markBigText(root)).toBe(true);
    expect(root.dataset.bigText).toBe('true');
    root.style.fontSize = '18px';
    expect(markBigText(root)).toBe(false);
    expect(root.dataset.bigText).toBeUndefined();
    root.remove();
  });
});

// ---------- R-048: contrast through the tokens ----------
const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
function token(name: string): string {
  const all = [css('src/v04/ui/theme09.css'), css('src/v04/ui/a11y/a11y.css')].join('\n');
  const m = [...all.matchAll(new RegExp(`${name}:\\s*([^;]+);`, 'g'))].at(-1)?.[1]?.trim();
  if (!m) throw new Error(`no ${name}`);
  return m.startsWith('var(') ? token(m.slice(4, -1)) : m;
}
describe('R-048 contrast (WCAG 1.4.3 / 1.4.11) from the theme tokens', () => {
  it('small text colours pass 4.5:1 on the page and the card', () => {
    for (const fg of ['--v9-ink', '--v9-ink-2', '--v9-tomato-ink', '--v9-teal-dk', '--v9-mustard-ink', '--v9-plum']) {
      for (const bg of ['--v9-page', '--v9-card']) expect(ratio(token(fg), token(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('the focus ring is 3:1 on paper, and the frame ring is 3:1 on basalt', () => {
    expect(ratio(token('--v9-focus'), token('--v9-page'))).toBeGreaterThanOrEqual(3);
    expect(ratio(token('--v9-focus-dark'), token('--v9-basalt'))).toBeGreaterThanOrEqual(3);
    expect(ratio(token('--v9-focus-dark'), token('--v9-basalt-dk'))).toBeGreaterThanOrEqual(3);
  });
  it('white badge text passes on the rarity it sits on; legendary and absurd take ink', () => {
    expect(ratio('#ffffff', token('--a11y-r-uncommon'))).toBeGreaterThanOrEqual(4.5);
    expect(ratio('#ffffff', token('--v9-teal-dk'))).toBeGreaterThanOrEqual(4.5); // hope pips
    expect(ratio('#ffffff', token('--v9-blueprint'))).toBeGreaterThanOrEqual(4.5); // the Auto-continue pick chip
    expect(css('src/v04/ui/a11y/a11y.css')).toMatch(/\.v7-rarity-badge\.rarity-legendary, \.v7-rarity-badge\.rarity-absurd \{ color: var\(--v9-ink\); \}/);
  });
});

// ---------- R-056: non-colour cues on the board ----------
describe('R-056 every tile side has its own ring pattern', () => {
  it('each tile carries the ring element and its side; the four sides draw four different patterns', () => {
    const c = newCompany('rings');
    const html = renderToStaticMarkup(<FloorPlan company={c} d={dungeonOf(c, 1)} follow={false} />);
    const tiles = html.match(/data-cat="[a-z]+"[^>]*class="v5-node/g) ?? [];
    expect(tiles.length).toBe(dungeonOf(c, 1).tiles.length);
    expect(html.match(/class="a11y-ring"/g)).toHaveLength(tiles.length);
    const a11y = css('src/v04/ui/a11y/a11y.css');
    const style = (cat: string) => a11y.match(new RegExp(`\\[data-cat='${cat}'\\] > \\.a11y-ring \\{([^}]*)\\}`))?.[1] ?? 'solid band';
    const patterns = ['danger', 'help', 'loot', 'perk'].map(style);
    expect(new Set(patterns).size).toBe(4);
    expect(style('loot')).toMatch(/dashed/);
    expect(style('perk')).toMatch(/dotted/);
  });
  it('the legend says so, and lists every side', () => {
    const cats = new Set(legendEntries(true).map(e => e.category));
    expect([...cats]).toEqual(expect.arrayContaining(['danger', 'help', 'loot', 'perk']));
    expect(readFileSync('src/v04/ui/boardLegibility.tsx', 'utf8')).toContain('Ring colour and pattern say whose side');
  });
});

// ---------- R-034: names and roles ----------
describe('R-034 accessible names match visible labels; tiles say what their badges show', () => {
  it('a minion room is named with its level, desks and steps; the badges are drawn from data-badge and hidden', () => {
    const c = newCompany('names');
    const html = renderToStaticMarkup(<FloorPlan company={c} d={dungeonOf(c, 1)} follow={false} onTile={() => {}} onBossRoom={() => {}} />);
    expect(html).toMatch(/aria-label="Manage [^"]+, 0 of 1 desks filled"/);
    expect(html).toMatch(/<span class="v5-tile-staff empty" aria-hidden="true" data-badge="0\/1"><\/span>/);
    // boss rooms: the visible text first, then what a tap does
    expect(html).toMatch(/data-boss-room="mini"/);
    expect(html).toContain('<span class="a11y-sr">. Staff the Mini-boss room</span>');
  });
});

// ---------- axe-core in jsdom (structure, names and roles; colour and layout rules need a browser) ----------
const AXE_RULES = ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value',
  'button-name', 'label', 'list', 'listitem', 'nested-interactive', 'duplicate-id-aria', 'aria-dialog-name', 'image-alt', 'role-img-alt', 'link-name'];
async function axeRun(el: Element) {
  const r = await axe.run(el, { runOnly: { type: 'rule', values: AXE_RULES }, resultTypes: ['violations'] });
  return r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`);
}

describe('V04App in jsdom', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); announcer.reset(); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); localStorage.clear(); document.body.innerHTML = ''; vi.useRealTimers(); });
  const settle = async (ms = 0) => { for (let i = 0; i < 4; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };
  const click = async (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); await settle(); };
  const calm = async () => {
    for (let i = 0; i < 8; i++) {
      const b = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button, .vg-spot-chip button')].find(x => /^(Got it|Close|No thanks|Skip)$/.test(x.textContent?.trim() ?? '') || x.getAttribute('aria-label') === 'Close' || x.getAttribute('aria-label') === 'Skip tip');
      if (!b) break;
      await click(b);
    }
  };
  const mount = async (save?: string) => {
    if (save) localStorage.setItem(V04_SAVE_KEY, save);
    const { V04App } = await import('../src/v04/ui/V04App');
    reactAct(() => root.render(<V04App />));
    await settle(10);
    await calm();
  };
  const bar = (id: string) => document.querySelector<HTMLButtonElement>(`nav[aria-label="Main"] [data-bar="${id}"]`)!;

  it('axe (names, roles, ARIA) finds nothing on the Town, Dungeons, Crew, Gear, the Tavern, HQ and Company of the 3-hour save', async () => {
    await mount(fixture('3h'));
    const found: string[] = [];
    for (const go of [null, 'town', 'crew', 'hq']) {
      if (go) { await click(bar(go)); await calm(); }
      found.push(...(await axeRun(document.body)).map(v => `${go ?? 'dungeons'} ${v}`));
    }
    await click(bar('crew')); await calm();
    await click(document.querySelector('[data-crew-hire]')); // Package B: the Tavern is a drill-in (Town or Crew; S5 retired HQ's chip)
    await calm();
    found.push(...(await axeRun(document.body)).map(v => `tavern ${v}`));
    await click(document.querySelector('[data-hq="gear"]') ?? (await click(bar('hq')), document.querySelector('[data-hq="gear"]')));
    await calm();
    found.push(...(await axeRun(document.body)).map(v => `gear ${v}`));
    await click(bar('hq'));
    await click(document.querySelector('[data-hq="company"]'));
    await calm();
    found.push(...(await axeRun(document.body)).map(v => `company ${v}`));
    expect(found).toEqual([]);
  }, 60_000);

  it('the header, wallet, Defend and HQ rows are named by their visible text (WCAG 2.5.3)', async () => {
    await mount(fixture('3h'));
    // Package D's HUD: the rank is an icon (the pin in its review ring and the rank number), so its name says it all
    // and contains the number that shows.
    const rank = document.querySelector('.ds-rank')!;
    expect(rank.getAttribute('aria-label')).toMatch(/^Career: .+, rank (\d+)(, review \d+ of \d+ raids)?\. Open Company$/);
    expect(rank.getAttribute('aria-label')).toContain(`rank ${rank.querySelector('.ds-rank-n')!.textContent}`);
    const gold = document.querySelector('[data-currency="gold"]')!;
    expect(gold.getAttribute('aria-label')).toBe(`Gold ${gold.querySelector('.v8-odo')!.textContent}`);
    const defend = document.querySelector('.v10-defend')!;
    expect(defend.getAttribute('aria-label')).toBeNull();
    expect(defend.querySelector('small')!.getAttribute('aria-hidden')).toBe('true');
    expect(document.getElementById(defend.getAttribute('aria-describedby')!)).toBe(defend.querySelector('small'));
    await click(bar('hq'));
    expect([...document.querySelectorAll('button.v10-hq-row')].every(b => !b.hasAttribute('aria-label'))).toBe(true);
  }, 30_000);

  it('toasts go through the one live region (the toast itself is not a live region)', async () => {
    await mount();
    const live = document.getElementById('a11y-live')!;
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.getAttribute('role')).toBe('status');
    expect(document.querySelectorAll('[aria-live]').length).toBeGreaterThanOrEqual(1);
    expect(document.querySelector('.v4-toast[role]')).toBeNull();
  }, 30_000);

  it('Settings › Readable text and Large size apply at once and are saved', async () => {
    await mount();
    await click(document.querySelector('button[aria-label="Menu"]')); // Package D: Settings is in the HUD's Menu
    for (let i = 0; i < 50 && !document.querySelector('[data-menu="settings"]'); i++) await settle(20); // v1.0 S6: the Menu's rows are a lazy chunk
    await click(document.querySelector('[role="menuitem"][data-menu="settings"]'));
    const sheet = document.querySelector('[role="dialog"][aria-label="Settings"]')!;
    const box = [...sheet.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].find(i => i.parentElement?.textContent?.includes('Readable text'))!;
    await click(box);
    const large = [...sheet.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(i => i.value === 'large')!;
    await click(large);
    expect(document.documentElement.dataset).toMatchObject({ font: 'readable', textSize: 'large' });
    expect(JSON.parse(localStorage.getItem(SETTINGS_KEY)!)).toMatchObject({ font: 'readable', textSize: 'large' });
    applyTextPrefs('hand', 'normal');
  }, 30_000);
});

// ---------- R-033: focus in every dialog ----------
describe('R-033 every dialog takes focus, keeps Tab inside and gives focus back', () => {
  let host: HTMLDivElement, root: Root, opener: HTMLButtonElement;
  beforeEach(() => {
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    opener = document.createElement('button'); opener.textContent = 'opener'; document.body.appendChild(opener); opener.focus();
  });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); opener.remove(); document.body.innerHTML = ''; vi.useRealTimers(); });
  const tab = (shift = false) => reactAct(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: shift, bubbles: true })); });
  /** Focus is in the dialog; Tab from its last control and Shift+Tab from its first stay in it; closing returns focus. */
  function checkTrap(name: RegExp, close: () => void) {
    const dlg = [...document.querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"]')].find(d => name.test(d.getAttribute('aria-label') ?? d.textContent ?? ''))!;
    expect(dlg, `${name}`).toBeTruthy();
    expect(dlg.contains(document.activeElement), `${name}: focus taken`).toBe(true);
    const items = [...dlg.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"], input, a[href]')];
    items.at(-1)!.focus(); tab();
    expect(dlg.contains(document.activeElement), `${name}: Tab stays inside`).toBe(true);
    items[0]!.focus(); tab(true);
    expect(dlg.contains(document.activeElement), `${name}: Shift+Tab stays inside`).toBe(true);
    close();
    expect(document.activeElement, `${name}: focus returned`).toBe(opener);
  }
  const clearing = () => {
    const c = newCompany('a11y-grand');
    const d = c.dungeons[0]!;
    return finishRaid(startRaid({ ...c, dungeons: [{ ...d, raidsWon: partiesToClear(1) - 1 }] }, 1), true);
  };

  it('the Grand Opening ceremony', () => {
    const c = clearing();
    reactAct(() => root.render(<GrandOpening company={c} o={c.lastOutcome!} autopilot="off" />));
    checkTrap(/^Grand Opening/, () => reactAct(() => { document.querySelector<HTMLElement>('[data-grand-continue]')!.click(); }));
  });
  it('the Welcome aboard polaroid has a real button to file it', () => {
    const c = newCompany('a11y-welcome');
    const m = c.monsters[0]!;
    let open = true;
    const render = () => reactAct(() => root.render(open ? <WelcomeAboard company={c} welcome={{ uid: m.uid, employeeNo: 1, newSpecies: false, voucher: false }} onDone={() => { open = false; render(); }} /> : <i />));
    render();
    expect(document.activeElement?.textContent).toBe('Tap to file');
    checkTrap(/^Welcome aboard/, () => reactAct(() => { (document.activeElement as HTMLElement).click(); }));
  });
  it('the champion card', () => {
    const base = startRaid(newCompany('a11y-champ'), 1);
    const c = { ...base, raid: { ...base.raid!, info: { ...base.raid!.info, champion: true } } };
    let open = true;
    const render = () => reactAct(() => root.render(open ? <ChampionIntro company={c} r={c.raid!} auto={false} speed={1} onDone={() => { open = false; render(); }} /> : <i />));
    render();
    checkTrap(/^Champion raid/, () => reactAct(() => { document.querySelector<HTMLElement>('[data-champion-go]')!.click(); }));
  });
  it('the reward reveal and the chest reveal', () => {
    let open = true;
    const moment = chestMoment('Petty Cash Box', []);
    const render = () => reactAct(() => root.render(open ? <RewardReveal moment={moment} instant onClose={() => { open = false; render(); }} /> : <i />));
    render();
    checkTrap(new RegExp(`^${moment.title}`), () => reactAct(() => { document.querySelector<HTMLElement>('[data-reward-close]')!.click(); }));
    open = true;
    // Package D 07: the ×N Treasury reveal (the single-chest ChestReveal was retired for the shared reward reveal)
    const render2 = () => reactAct(() => root.render(open ? <RevealGrid name="Supply Crate" count={10} items={[]} onEquip={() => {}} onClose={() => { open = false; render2(); }} /> : <i />));
    render2();
    checkTrap(/opened$/, () => reactAct(() => { [...document.querySelectorAll<HTMLElement>('[data-reveal-grid] button')].find(b => b.textContent === 'Done')!.click(); }));
  });
  it('the other-tab notice (an alert dialog) holds focus on "Use it here"', () => {
    reactAct(() => root.render(<TabLockSheet onUseHere={() => {}} delayMs={0} />));
    expect(document.activeElement?.textContent).toBe('Use it here');
    tab();
    expect(document.querySelector('[role="alertdialog"]')!.contains(document.activeElement)).toBe(true);
  });
  it('the card shrine and the memo are modal dialogs that take focus (their heading)', () => {
    for (const name of ['raid-pick', 'raid-memo']) {
      const c = decodeSave(fixture(name));
      reactAct(() => root.render(<RaidView company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />));
      const open = document.querySelector('.v5-sheet-overlay[role="dialog"][aria-modal="true"]')!;
      expect(open, name).toBeTruthy();
      // the Incident Report may be up first on turn 0; these fixtures are mid-raid
      expect(open.contains(document.activeElement), `${name}: focus taken`).toBe(true);
      expect(document.activeElement?.tagName).toBe('H2'); // v1.0 polish: the overlay's own heading is an h2 under the raid's h1 (axe heading-order)
      reactAct(() => root.render(<i />));
    }
  });
});

// ---------- R-087: the live region ----------
describe('R-087 one polite live region: rate-limited, quiet under Auto-continue at 4×', () => {
  beforeEach(() => { vi.useFakeTimers(); document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ''; });
  const clock = () => Date.now();

  it('speaks at once, then at most one line per gap; the newest (or most important) waiting line wins', () => {
    announcer.reset(clock);
    const live = ensureLiveRegion()!;
    announce('Rolled 3. Spikes!');
    expect(announcer.said()).toEqual(['Rolled 3. Spikes!']);
    vi.advanceTimersByTime(50);
    expect(live.textContent).toBe('Rolled 3. Spikes!');
    announce('Gronk hits Ada for 12', { priority: 0 });
    announce('Rolled 5. Campfire: the party heals');
    announce('Bullseye!', { priority: 0 }); // less important than the waiting landing: dropped
    vi.advanceTimersByTime(ANNOUNCE_GAP_MS);
    expect(announcer.said()).toEqual(['Rolled 3. Spikes!', 'Rolled 5. Campfire: the party heals']);
  });
  it('raid news is silent under Auto-continue at 4×; toasts and nothing else still speak', () => {
    announcer.reset(clock);
    expect(quietFor('continue', 4)).toBe(true);
    expect(quietFor('continue', 2)).toBe(false);
    expect(quietFor('path', 4)).toBe(false);
    setAnnounceQuiet(true);
    announce('Rolled 6. Treasure vault');
    announce('Raid repelled.', { priority: 2 });
    expect(announcer.said()).toEqual([]);
    announce('Save code imported.', { kind: 'toast' });
    expect(announcer.said()).toEqual(['Save code imported.']);
  });
  it('the raid screen has no live regions of its own (the ticker, dice and captions go through the announcer)', () => {
    vi.useRealTimers();
    const c = startRaid(newCompany('a11y-live'), 1);
    const html = renderToStaticMarkup(<RaidView company={{ ...c, raid: { ...c.raid!, turn: 1 } }} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />);
    // (the first-raid orientation coach keeps its own polite region: it is a tutorial, never up under Auto-continue)
    const live = html.match(/<[^>]*(aria-live|role="status")[^>]*>/g) ?? [];
    expect(live.filter(tag => !tag.includes('aria-label="Orientation"'))).toEqual([]);
    expect(html).toContain('<h1 class="v6-label v91-raid-title"');
  });
});

// ---------- C10: the slow-tap changes render the same thing in jsdom ----------
describe('C10 slow taps: deferred work is browser-only, so jsdom and server rendering see everything at once', () => {
  it('the raid board renders on the first pass without a ResizeObserver (jsdom), behind the Incident Report', () => {
    const c = startRaid(newCompany('a11y-board'), 1);
    const html = renderToStaticMarkup(<RaidView company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />);
    expect(html).toContain('v5-plan');
    expect(html).toContain('Incident report');
  });
  it('the room scroll reset runs before the room changes, not in a layout effect after it', () => {
    const src = readFileSync('src/v04/ui/V04App.tsx', 'utf8');
    expect(src).toMatch(/const setRoom = useCallback\(\(to: Room\) => \{ content\.current\?\.scrollTo\?\.\(0, 0\); setRoomNow\(to\); \}, \[\]\);/);
    expect(src).not.toMatch(/useLayoutEffect\(\(\) => \{ content\.current/);
  });
  it('long lists skip offscreen layout (content-visibility) with a remembered row size', () => {
    expect(css('src/v04/ui/system/crew.css')).toMatch(/\.cr-cell \{ min-width: 0; content-visibility: auto; contain-intrinsic-size: auto 178px; \}/); // Package B / v1.0 S3: the Crew's portrait cards
  });
});

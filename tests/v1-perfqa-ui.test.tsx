// @vitest-environment jsdom
// v1.0 readiness, perf and QA follow-up (change 20261225-claude-v1-perfqa-001), the UI half: V1-09 (the away sheet and
// a raid's Incident Report never stack) and V1-04 (the battle stage animates with transforms, not layout properties).
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave, V04_SAVE_KEY } from '../src/v04/engine/save';
import { dismissOutcome, startRaid } from '../src/v04/engine/raid';
import { awaySummary } from '../src/v04/engine/away';
import { resetGuide } from '../src/v04/ui/guide/queue';
import { endTour } from '../src/v04/ui/guide/Spotlight';
import { renderToStaticMarkup } from 'react-dom/server';
import { BattleView } from '../src/v04/ui/BattleView';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { FxSprite } from '../src/v04/ui/art05';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const H = 3_600_000;
const settle = async (ms: number) => { await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };

describe('V1-09 the away sheet and the Incident Report take turns', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { resetGuide(); endTour(); localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; endTour(); resetGuide(); localStorage.clear(); });

  /** The 8 h company with a new raid waiting at its Incident Report and five hours of supervisor pay waiting. */
  function resumeAtReport(): CompanyState {
    const base = fixture('8h');
    const now = Date.now();
    const c0 = { ...(base.lastOutcome ? dismissOutcome(base) : base), lastActive: now - 5 * H };
    const aged = { ...c0, dungeons: c0.dungeons.map(d => (d.manager ? { ...d, lastClaim: now - 5 * H } : d)) };
    const frontier = aged.dungeons.filter(d => !d.cleared).at(-1)?.n ?? aged.dungeons.at(-1)!.n;
    const c = startRaid(aged, frontier);
    expect(c.raid!.turn).toBe(0);
    expect(awaySummary(c, now).meaningful).toBe(true);
    return c;
  }
  const dialogs = () => [...document.querySelectorAll('[role="dialog"]')].map(d => d.getAttribute('aria-label'));

  it('on resume the away sheet shows alone; the Incident Report follows once it is collected', async () => {
    const { V04App } = await import('../src/v04/ui/V04App');
    localStorage.setItem(V04_SAVE_KEY, encodeSave(resumeAtReport(), 0));
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }));
    reactAct(() => root.render(<V04App />));
    await settle(50);
    expect(dialogs()).toContain('While you were away');
    expect(document.querySelector('.v5-intro')).toBeNull();
    expect(document.querySelector('.jc-champ')).toBeNull();
    // Collect all: the sheet files itself and closes; then the raid's report opens.
    const collect = document.querySelector<HTMLButtonElement>('.v8-away-collect')!;
    reactAct(() => collect.click());
    await settle(1100);
    expect(dialogs()).not.toContain('While you were away');
    // v0.34 (the GO bar, rule 1): the game opens to the Town, so the raid waits on GO ("Resume raid"); one tap reopens
    // it and the raid's report follows, never under the sheet.
    const go = document.querySelector<HTMLButtonElement>('.k-gobar-go')!;
    expect(go.getAttribute('data-go')).toBe('resume-raid');
    reactAct(() => go.click());
    await settle(1100);
    expect(document.querySelector('.v5-intro, .jc-champ')).not.toBeNull();
  }, 30_000);
});

describe('V1-04 the battle stage animates with the compositor (transforms, not layout properties)', () => {
  /** A raid stopped at its first battle (the raid-battle golden save). */
  const atBattle = () => fixture('raid-battle');
  const css = (f: string) => readFileSync(`src/v04/ui/${f}`, 'utf8') as string;
  const keyframes = (text: string, name: string) => text.slice(text.indexOf(`@keyframes ${name} `), text.indexOf('}', text.indexOf(`@keyframes ${name} `) + text.slice(text.indexOf(`@keyframes ${name} `)).indexOf('} }') + 1) + 2);

  it('HP bars, the fight panel and the progress bar fill by transform, never by width', () => {
    const c = atBattle();
    expect(c.raid?.stage).toBe('battle');
    const html = renderToStaticMarkup(<BattleView battle={c.raid!.battle!} speed={4} onDone={() => {}} panel={{ stance: 'Balanced' }} />);
    const fills = [...html.matchAll(/class="(v4-hpbar|ux2-fight-bar|v4-battle-progress)"[^>]*><i style="([^"]*)"/g)];
    expect(fills.length).toBe(c.raid!.battle!.units.length + 3);
    for (const [, , style] of fills) { expect(style).toMatch(/^transform:translateX\(-?[\d.]+%\)$/); expect(style).not.toContain('width'); }
  });
  it('projectiles fly by transform in container units; no keyframe animates left, top, width or a filter', () => {
    const v05 = css('v05.css'), paper = css('paper.css');
    for (const name of ['v5-fly', 'v5-slash']) {
      const k = keyframes(v05, name);
      expect(k, name).toContain('transform');
      expect(k, name).not.toMatch(/\b(left|top|width):/);
    }
    expect(v05).toMatch(/\.v4-arena \{ container-type: size; \}/);
    expect(keyframes(paper, 'v5-ko')).not.toContain('filter');
    expect(css('theme09.css')).toMatch(/@keyframes v9-ember \{ to \{ transform: translateX\(-480px\); \} \}/);
    expect(css('ux2/ux2.css')).not.toMatch(/\.ux2-fight-bar i \{[^}]*transition: width/);
  });
  it('effect strips step by transform inside a clipping box (no background-position animation)', () => {
    const html = renderToStaticMarkup(<FxSprite id="fireball_evo_impact" play="once" style={{ animationDelay: '90ms' }} />);
    expect(html).toContain('class="v5-fx-strip"');
    expect(html).toMatch(/v5fx-frames-4 333ms steps\(4, jump-none\)/);
    expect(html).toMatch(/class="v5-fx-strip"[^>]*animation-delay:90ms/);
    expect(html).toMatch(/@keyframes v5fx-frames-4\{from\{transform:translateX\(0\)\}to\{transform:translateX\(-75%\)\}\}/);
    expect(html).not.toContain('background-position-x');
  });
  it('while the battle overlay is up the raid screen under it is skipped (content-visibility), and only then', () => {
    const c = atBattle();
    const during = renderToStaticMarkup(<DungeonsScreen company={c} act={() => {}} speed={4} onSpeed={() => {}} autopilot="continue" />);
    expect(during).toMatch(/class="v5-raid" data-battle-up=""/);
    expect(during).toContain('v5-battle-overlay');
    const roll = renderToStaticMarkup(<DungeonsScreen company={fixture('raid-roll')} act={() => {}} speed={4} onSpeed={() => {}} />);
    expect(roll).toMatch(/class="v5-raid">/);
    const v05 = css('v05.css');
    expect(v05).toContain('.v5-raid[data-battle-up] > :is(.v5-party, .v5-alarm, .v5-board-wrap, .v6-ticker, .v8-threat-chip) { content-visibility: hidden; }');
    expect(v05).toContain('contain-intrinsic-size: auto none;');
  });
});

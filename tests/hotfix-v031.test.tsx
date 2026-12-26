// @vitest-environment jsdom
// v0.31 hotfix (changes 20261226-claude-hotfix-001..003): three bugs found in the live v0.30.0 game.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-ins for fixtures and the source scan; the browser project has no Node types.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { V04_SAVE_KEY } from '../src/v04/engine/save';
import { resetGuide } from '../src/v04/ui/guide/queue';
import { BUILD } from '../src/v04/ui/buildInfo';

const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8');

/** Names of the people and tools that build the game: never in a line a player reads. */
const INTERNAL = /\b(Claude|ChatGPT|Codex|Anthropic|OpenAI)\b/;

describe('hotfix-001: Settings shows players a version, not a developer note', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { localStorage.clear(); resetGuide(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); localStorage.clear(); document.body.innerHTML = ''; });
  const settle = async (ms = 0) => { for (let i = 0; i < 4; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };
  const click = async (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); await settle(); };
  const calm = async () => {
    for (let i = 0; i < 8; i++) {
      const b = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button, .v5-outcome-actions button')].find(x => /^(Got it|Close|No thanks|Back to the dungeon)$/.test(x.textContent?.trim() ?? '') || x.getAttribute('aria-label') === 'Close');
      if (!b) break;
      await click(b);
    }
  };

  it('the build stamp reads "Version <n>" and names no one who builds the game', async () => {
    localStorage.setItem(V04_SAVE_KEY, fixture('3h'));
    const { V04App } = await import('../src/v04/ui/V04App');
    reactAct(() => root.render(<V04App />));
    await settle(10);
    await calm();
    await click(document.querySelector('button[aria-label="Menu"]'));
    await click(document.querySelector('[role="menu"] [role="menuitem"][data-menu="settings"]'));
    const settings = document.querySelector('[role="dialog"][aria-label="Settings"]');
    expect(settings).toBeTruthy();
    const stamp = settings!.querySelector('.v6-build-stamp')?.textContent ?? '';
    expect(stamp).toContain(`Version ${BUILD.version}`);
    expect(stamp).not.toMatch(INTERNAL);
    expect(stamp).not.toMatch(/announce|up to date/i);
    expect(settings!.textContent).not.toMatch(INTERNAL);
  }, 30_000);
});

describe('hotfix-001: no player-visible source text names Claude, ChatGPT or Codex', () => {
  const files = (dir: string): string[] => readdirSync(dir).flatMap((f: string) => {
    const p = `${dir}/${f}`;
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|html)$/.test(f) ? [p] : [];
  });
  /** The source with its comments removed: JSX comments, block comments and line comments. */
  const code = (src: string) => src
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(^|[\s;,(){}])\/\/.*$/gm, '$1');

  it('every .ts, .tsx and .html file under src (and index.html) is clean once comments are removed', () => {
    const hits: string[] = [];
    for (const f of [...files('src'), 'index.html']) {
      code(readFileSync(f, 'utf8')).split('\n').forEach((line, i) => { if (INTERNAL.test(line)) hits.push(`${f}:${i + 1}: ${line.trim()}`); });
    }
    expect(hits).toEqual([]);
  });
});

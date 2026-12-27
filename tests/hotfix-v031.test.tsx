// @vitest-environment jsdom
// v0.31 hotfix (changes 20261226-claude-hotfix-001..003): three bugs found in the live v0.30.0 game.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-ins for fixtures and the source scan; the browser project has no Node types.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v0.36.1: the legacy first-raid blocks pin `intro` off
import { V04_SAVE_KEY, decodeSave, encodeSave } from '../src/v04/engine/save';
import { resetGuide } from '../src/v04/ui/guide/queue';
import { BUILD } from '../src/v04/ui/buildInfo';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { monsterText } from '../src/v04/engine/content';
import { beginVisit, deptAt, foeCombatant, playOut, reportOf, type FieldReport } from '../src/v04/engine/siteVisit';
import { FOE_POOLS } from '../src/v04/engine/siteVisitData';
import { FieldReportV2, shareInput } from '../src/v04/ui/siteVisit/FieldReport';
import { layoutVisitCard } from '../src/v04/ui/siteVisit/visitShareCard';

import { boardTick, chooseDirective, envelopesPending, openEnvelope } from '../src/v04/engine/boardMeeting';
import { HqDesk, deskTiles } from '../src/v04/ui/hq/HqDesk';
import { inTray } from '../src/v04/ui/hq/inTray';
import { hqGroups } from '../src/v04/ui/rooms';
import { planStaffEveryDesk, staffEveryDesk } from '../src/v04/engine/bulk';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { mergeLedger } from '../src/v04/engine/staffing';
import { AutoMergeButton } from '../src/v04/ui/StaffingPlan';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { arrange, playRaid } from '../src/v04/engine/simulate';
import { clockInOnOpen, firstCompanySoft, interimWaiting } from '../src/v04/engine/firstSession';
import { chooseBuild, chooseMemo, choosePath, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { bestFork } from '../src/v04/engine/forkChoice';
import { createRng } from '../src/engine/rng';
import { claimIncome, pendingIncome } from '../src/v04/engine/dungeon';
import { addXp } from '../src/v04/engine/actions';
import { V2_ACTIVE } from './econGate';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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
    // v1.0 S6 (bundle budget): the Menu's rows are a lazy chunk (prefetched on idle in the app); wait for them as a player would.
    for (let i = 0; i < 50 && !document.querySelector('[data-menu="settings"]'); i++) await settle(20);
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

describe('hotfix-002: the Field Report names the rival\u2019s staff, never by a raw monster id', () => {
  const SNAKE = /\b[a-z]+(?:_[a-z0-9]+)+\b/;
  const agent = { card: 'card-knight', cls: 'knight' as const, name: 'Agent Test', look: pickAppearance('knight', 'x') };
  const company = (): CompanyState => {
    const c = newCompany('hotfix-002');
    const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
    const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
    return { ...base, siteVisits: deptAt(base, 0)! };
  };
  const every = FOE_POOLS.flatMap((pool, tier) => pool.map(type => ({ tier, type })));

  it('every foe of every tier fights under its display name', () => {
    expect(FOE_POOLS.length).toBeGreaterThanOrEqual(5);
    for (const { type } of every) {
      const u = foeCombatant({ type, scale: 1, hp: 1, hit: 1, role: 'foe' }, 0);
      expect(u.name, type).toBe(monsterText(type).name);
      expect(u.name, type).not.toMatch(SNAKE);
    }
  });

  it('a Field Report and its share card, with a best moment against each tier\u2019s foes, show no snake_case id', () => {
    const c = playOut(beginVisit(company(), agent, 0));
    const r0 = reportOf(c, 0);
    let host: HTMLDivElement | null = null, root: Root | null = null;
    try {
      host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
      for (const { type } of every) {
        // A fight this build ran (the unit's name), and an older save that stored the raw id.
        for (const foe of [foeCombatant({ type, scale: 1, hp: 1, hit: 1, role: 'foe' }, 0).name, type]) {
          const r: FieldReport = { ...r0, moment: { d: 3, n: 1234, foe } };
          reactAct(() => root!.render(<FieldReportV2 r={r} company={c} reduced onFile={() => {}} />));
          const text = document.body.textContent ?? '';
          expect(text, `${type} (${foe})`).toContain(`hit ${monsterText(type).name} for`);
          expect(text.match(SNAKE)?.[0], `${type} (${foe})`).toBeUndefined();
          const { input, art } = shareInput(r);
          const card = layoutVisitCard(input, art).filter(o => o.op === 'text').map(o => (o as { text: string }).text).join(' ');
          expect(card.match(SNAKE)?.[0], `share card: ${type} (${foe})`).toBeUndefined();
        }
      }
    } finally { if (root) reactAct(() => root!.unmount()); host?.remove(); document.body.innerHTML = ''; }
  }, 60_000);

  it('the visit\u2019s notes and the battle log name foes by display name', () => {
    const c = playOut(beginVisit(company(), agent, 0));
    const v = c.siteVisit!;
    const lines = v.notes.map(n => n.s).join('\n');
    expect(lines.length).toBeGreaterThan(0);
    for (const { type } of every) expect(lines, type).not.toContain(type);
  });
});

describe('hotfix-003: an opened, unanswered Board Meeting letter stays pending until a directive is chosen', () => {
  const H = 3_600_000, T0 = 1_000 * H, TODAY = '2026-12-26';
  /** Dungeon 3 cleared (Board Meetings open in the rollout), one envelope on the desk, then opened. */
  const atDesk = (seed: string): CompanyState => {
    const c = newCompany(seed);
    const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true, firstSession: undefined }));
    return boardTick(arrange({ ...c, dungeons: [...done, newDungeon(c.seed, 4, 0)], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] }, 4), T0);
  };
  const LETTER = /letter awaiting your answer/i;
  const tileOf = (c: CompanyState) => {
    const rows = Object.fromEntries(hqGroups(c, T0, TODAY).flatMap(g => g.rows).map(r => [r.id, r]));
    const t = deskTiles(c, rows, T0).find(x => x.id === 'board_meeting')!;
    return `${t.value} ${t.note ?? t.caption}`;
  };
  const trayText = (c: CompanyState) => inTray(c, T0, TODAY).map(i => `${i.label} | ${i.detail}`).join('\n');

  it('the sealed envelope shows on the tile and in the tray; opened, it shows as a letter awaiting your answer', () => {
    const sealed = atDesk('hf3-a');
    expect(sealed.boardMeeting).toMatchObject({ held: 1, offer: null });
    expect(tileOf(sealed)).toBe('1 envelope');
    expect(trayText(sealed)).toMatch(/1 sealed envelope/);

    const open = openEnvelope(sealed, T0);
    expect(open.boardMeeting).toMatchObject({ held: 0 });
    expect(open.boardMeeting!.offer).toHaveLength(3);
    expect(tileOf(open)).not.toBe('0 envelopes');
    expect(tileOf(open)).toMatch(LETTER);
    expect(trayText(open)).toMatch(LETTER);
    expect(envelopesPending(open, T0)).toBe(1);
  });

  it('a reload mid-letter keeps it pending, on the tile and in the tray', () => {
    const open = openEnvelope(atDesk('hf3-b'), T0);
    const loaded = decodeSave(encodeSave(open));
    expect(loaded.boardMeeting).toEqual(open.boardMeeting);
    expect(tileOf(loaded)).toMatch(LETTER);
    expect(trayText(loaded)).toMatch(LETTER);
  });

  it('choosing a directive (or declining all) answers it: the letter leaves the tile and the tray', () => {
    const open = openEnvelope(atDesk('hf3-c'), T0);
    const chosen = chooseDirective(open, 0);
    expect(tileOf(chosen)).toBe('3 raids left');
    expect(trayText(chosen)).not.toMatch(LETTER);
    const declined = chooseDirective(open, null);
    expect(tileOf(declined)).not.toMatch(LETTER);
    expect(trayText(declined)).not.toMatch(LETTER);
    expect(envelopesPending(declined, T0)).toBe(0);
  });

  it('with another envelope sealed behind it, the tray shows both and the HQ desk renders the letter', async () => {
    const open = openEnvelope(atDesk('hf3-d'), T0);
    const two = boardTick(open, T0 + 12 * H); // the next envelope arrives while the letter waits
    expect(two.boardMeeting).toMatchObject({ held: 1 });
    const tray = inTray(two, T0 + 12 * H, TODAY).map(i => i.label).join('\n');
    expect(tray).toMatch(LETTER);
    expect(tray).toMatch(/1 sealed envelope/);
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await reactAct(async () => root.render(<HqDesk company={open} act={() => {}} now={T0} today={TODAY} groups={hqGroups(open, T0, TODAY)} onGo={() => {}} onAtoZ={() => {}} />));
    expect(host.querySelector('[data-hq="board_meeting"]')).not.toBeNull(); // Head Office: a chip until the Notice Board takes it
    // the in-tray's own list is retired (K1 Phase 3.3): Head Office shows GO's Next up, and the letter is the Notice Board's
    expect(host.querySelector('.hq-tray[data-next-up]')).not.toBeNull();
    await reactAct(async () => root.unmount()); host.remove();
  });
});

describe('hotfix-004: the dock says "Every desk is staffed" once', () => {
  it('with every desk filled, the disabled Staff every desk dock names it once, with a different second line', async () => {
    const rich = { ...decodeSave(fixture('8h')), raid: null, gold: 1e15 } as CompanyState;
    const full = staffEveryDesk(rich).company;
    expect(planStaffEveryDesk(full).hires.openDesks).toBe(0);
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await reactAct(async () => root.render(<CrewScreen company={full} act={() => {}} />));
    await reactAct(async () => { await new Promise(r => setTimeout(r, 60)); });
    // v1.0 S3: Staff every desk is in the Crew actions menu (the footer holds the Staffing plan, the mock-up's words)
    await reactAct(async () => { (host.querySelector('[data-crew-actions]') as HTMLElement).click(); });
    const dock = document.querySelector('[data-opt="fill"]')!;
    expect(dock.getAttribute('aria-disabled')).toBe('true');
    const text = dock.textContent ?? '';
    expect(text.match(/Every desk is staffed/g)).toHaveLength(1);
    expect(dock.querySelector('small')!.textContent!.trim().length).toBeGreaterThan(0);
    await reactAct(async () => root.unmount()); host.remove();
  });
});

describe('hotfix-005: the auto-merge sheet separates the count from the note', () => {
  it.skipIf(V2_ACTIVE)('reads "24 → 12 · 12 leave", and every before → after row keeps its note apart', async () => {
    const c = { ...decodeSave(fixture('8h')), gold: 1e7 } as CompanyState;
    const L = mergeLedger(c);
    expect(L.leave).toBeGreaterThan(0);
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await reactAct(async () => root.render(<AutoMergeButton company={c} act={() => {}} onNotice={() => {}} initialOpen />));
    const rows = [...document.querySelectorAll('[data-merge-ledger] > div')].map(d => ({ dt: d.querySelector('dt')!.textContent, dd: d.querySelector('dd')!.textContent! }));
    expect(rows.find(r => r.dt === 'Payroll')!.dd).toBe(`${L.staffBefore} → ${L.staffAfter} · ${L.leave} leave`);
    for (const r of rows.filter(r => r.dd.includes('→') && r.dt !== 'Next hire')) expect(r.dd, r.dt!).toMatch(/^\S+ → \S+ · \S/);
    await reactAct(async () => root.unmount()); host.remove(); document.body.innerHTML = '';
  });
});

describe('hotfix-006: an Interim Supervisor seated an hour ago shows and pays what it earned', () => {
  // v0.36.1 (the walkthrough live): this is the v0.8 first-raid and Interim Supervisor path, which runs with `intro` off; a
  // new company now starts in the Dungeon 1 walkthrough (tests/v1-intro-*.test.ts), so the block pins the switch off.
  beforeAll(() => setFeature('intro', false));
  afterAll(() => setFeature('intro', null));
  const H = 3_600_000;
  /** A fresh company whose first raid was won outside the app (no clock-in), last active `ago` ms before now. */
  const seated = (now: number, ago: number): CompanyState => {
    for (let i = 0; i < 20; i++) {
      const c = playRaid(newPlayerCompany(`hf6-${i}`), 1).company;
      if (c.dungeons[0]!.raidsWon === 1) return { ...c, lastActive: now - ago };
    }
    throw new Error('no winning seed');
  };

  it('the engine: opening the company clocks the interim in from its last activity, never earlier', () => {
    const now = 1_800_000_000_000;
    const c = seated(now, H);
    expect(interimWaiting(c.dungeons[0]!)).toBe(true);
    expect(pendingIncome(c, c.dungeons[0]!, now).gold).toBe(0); // the bug: "Collect 0 · 0"
    const open = clockInOnOpen(c, now);
    expect(interimWaiting(open.dungeons[0]!)).toBe(false);
    const inc = pendingIncome(open, open.dungeons[0]!, now);
    expect(inc.hours).toBeCloseTo(1, 5);
    expect(inc.gold).toBeGreaterThan(0);
    const paid = claimIncome(open, 1, now, addXp);
    expect(paid.gold).toBe(open.gold + inc.gold); // and Collect pays it
    // No activity on record, or a clock from the future: the clock starts now (nothing invented).
    expect(pendingIncome(clockInOnOpen({ ...c, lastActive: undefined }, now), c.dungeons[0]!, now).gold).toBe(0);
    expect(clockInOnOpen({ ...c, lastActive: now + H }, now).dungeons[0]!.lastClaim).toBe(now);
    expect(clockInOnOpen(open, now + H)).toBe(open); // already clocked in: unchanged
  });

  it('the app: loading that save shows the hour\u2019s takings to collect', async () => {
    localStorage.clear(); resetGuide();
    const now = Date.now();
    localStorage.setItem(V04_SAVE_KEY, encodeSave(seated(now, H)));
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    const { V04App } = await import('../src/v04/ui/V04App');
    reactAct(() => root.render(<V04App />));
    for (let i = 0; i < 4; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 10)); });
    const text = document.body.textContent ?? '';
    const banked = /Interim Supervisor banked ([\d.,]+K?) gold/.exec(text);
    expect(banked?.[1], text.slice(0, 300)).toBeTruthy();
    expect(Number(banked![1]!.replace(/[^\d.]/g, ''))).toBeGreaterThan(0);
    reactAct(() => root.unmount()); host.remove(); localStorage.clear(); document.body.innerHTML = '';
  }, 30_000);
});

describe('hotfix-007: a fresh company\u2019s first raid is a guaranteed teaching win', () => {
  // v0.36.1 (the walkthrough live): this is the v0.8 first-raid and Interim Supervisor path, which runs with `intro` off; a
  // new company now starts in the Dungeon 1 walkthrough (tests/v1-intro-*.test.ts), so the block pins the switch off.
  beforeAll(() => setFeature('intro', false));
  afterAll(() => setFeature('intro', null));
  type Play = 'auto' | 'first' | 'last' | 'random';
  /** Play a new company's first raid to the end: Auto as the app's Auto-continue plays it, or by hand. */
  const firstRaid = (seed: string, how: Play) => {
    const rng = createRng(seed, `hf7-hand-${how}`);
    const pick = (n: number) => (how === 'first' ? 0 : how === 'last' ? n - 1 : Math.floor(rng.nextFloat() * n));
    let c = startRaid(newPlayerCompany(seed), 1);
    expect(c.dungeons[0]!.firstSession).toBe(true);
    for (let guard = 0; guard < 800 && c.raid; guard++) {
      const r = c.raid;
      if (r.stage === 'roll') c = rollDie(c, 0);
      else if (r.stage === 'battle') c = resolveRaidBattle(c);
      else if (r.stage === 'pick') c = pickOffer(c, how === 'auto' ? (r.offer!.find(isSkillOffer) ?? r.offer![0]!) : r.offer![pick(r.offer!.length)]!);
      else if (r.stage === 'build') c = chooseBuild(c, how === 'auto' ? 0 : pick(r.build!.length));
      else if (r.stage === 'memo') c = chooseMemo(c, how === 'auto' ? 0 : pick(2));
      else if (r.stage === 'fork') c = choosePath(c, how === 'auto' ? bestFork(c, r) : r.fork!.options[pick(r.fork!.options.length)]!);
    }
    return c;
  };

  it('wins on 50 seeds, under Auto and under hand play (first, last and random choices)', () => {
    const lost: string[] = [];
    for (let i = 0; i < 50; i++) for (const how of ['auto', 'first', 'last', 'random'] as Play[]) {
      const c = firstRaid(`hf7-${i}`, how);
      if (!c.lastOutcome?.won) lost.push(`hf7-${i}/${how}`);
      else expect(c.dungeons[0]!.manager, `hf7-${i}/${how}`).toMatchObject({ interim: true }); // the win seats the Interim Supervisor
    }
    expect(lost).toEqual([]);
  }, 120_000);

  it('only the first raid of a company that never sold is softened', () => {
    expect(firstCompanySoft({ buyouts: 0 }, 1, 1, false, true)).not.toBeNull();
    expect(firstCompanySoft({ buyouts: 1 }, 1, 1, false, true)).toBeNull(); // after a buyout
    expect(firstCompanySoft({}, 1, 1, true, true)).toBeNull(); // a replay
    expect(firstCompanySoft({}, 1, 1, false, false)).toBeNull(); // a division
    expect(firstCompanySoft({}, 1, 2, false, true)).toBeNull(); // raid 2 stays as it was
    expect(firstCompanySoft({}, 2, 1, false, true)).toBeNull(); // Dungeon 2's first raid stays as it was
  });
});

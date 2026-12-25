// v0.22 save gate (doc 65 B4): boot the built game on mutated v022 golden saves (bad values in the Site Visit, the
// department, board shapes, themes, Lords, supervisors, the raid) and walk Town, Dungeons, Crew, HQ and the Competitor
// Analysis. Fails on the error screen ("tripped over its own paperwork"), a page error, or a save the game refused.
// Run from the repo root after `npm run build && npx vite preview --port 4863`:
//   URL=http://localhost:4863/ N=150 node tests/audit-probes/v022-pw/boot-fuzz.cjs
const { chromium } = require('playwright');
const { readFileSync, readdirSync, writeFileSync } = require('node:fs');
const KEY = 'dungeon-architect:v04:company';
const URL = process.env.URL || 'http://localhost:4863/';
const N = Number(process.env.N || 150);
const DIR = 'tests/fixtures/saves';
const WEIRD = [null, -1, -1e308, 1e308, 0, 0.5, '12', '', 'NaN', true, [], {}, [1, 2], { a: 1 }, 2 ** 53 + 1, 'x'.repeat(2000)];
let s = 0x9e3779b9; const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 2 ** 32; };
function paths(v, p = [], acc = []) { acc.push(p); if (Array.isArray(v)) v.slice(0, 4).forEach((x, i) => paths(x, [...p, i], acc)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) paths(x, [...p, k], acc); return acc; }
const TARGET = p => p[1] === 'siteVisit' || p[1] === 'siteVisits' || p[1] === 'directors' || p[1] === 'nemesis'
  || (p[1] === 'dungeons' && ['shape', 'theme', 'manager', 'director', 'chords', 'tiles', 'stances'].includes(String(p[3]))) || (p[1] === 'raid' && p.length > 2) || (p[1] === 'lastOutcome' && p.length > 2);
function setAt(root, p, value, del) { let o = root; for (const k of p.slice(0, -1)) o = o[k]; const last = p.at(-1); if (del) { if (Array.isArray(o)) o.splice(Number(last), 1); else delete o[last]; } else o[last] = value; }

(async () => {
  const files = readdirSync(DIR).filter(f => f.startsWith('v022-')).sort();
  const cases = [];
  for (const f of files) cases.push({ f, key: '(unmutated)', text: readFileSync(`${DIR}/${f}`, 'utf8') });
  for (let i = 0; i < N; i++) {
    const f = files[Math.floor(rnd() * files.length)]; const text = readFileSync(`${DIR}/${f}`, 'utf8');
    const env = JSON.parse(text); const all = paths(env).filter(p => p.length > 2 && TARGET(p));
    const p = all[Math.floor(rnd() * all.length)]; const del = rnd() < 0.15; const w = WEIRD[Math.floor(rnd() * WEIRD.length)];
    setAt(env, p, w, del);
    cases.push({ f, key: `${p.slice(1).join('.')}=${del ? '<del>' : JSON.stringify(w)?.slice(0, 12)}`, text: JSON.stringify(env) });
  }
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const results = []; let bad = 0;
  for (const [i, c] of cases.entries()) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await context.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.setItem(k, v); delete Navigator.prototype.vibrate; }, [KEY, c.text]);
    const page = await context.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 160)}`); });
    const steps = [];
    const crashed = async where => { const t = await page.locator('text=tripped over its own paperwork').count(); if (t) steps.push(`ERROR SCREEN at ${where}: ${(await page.locator('[role=alert]').first().textContent().catch(() => '')).slice(0, 200)}`); return t > 0; };
    try {
      await page.goto(URL);
      await page.getByRole('navigation', { name: 'Main' }).or(page.locator('text=tripped over its own paperwork')).or(page.locator('text=/damaged|could not be read|start fresh/i')).first().waitFor({ timeout: 20_000 });
      if (await page.locator('text=/save (?:is|was) damaged|could not be read/i').count()) steps.push('REFUSED: the save was not loaded');
      if (!(await crashed('boot'))) {
        for (const room of ['Town', 'Dungeons', 'Crew', 'HQ']) {
          for (let k = 0; k < 4; k++) { const close = page.getByRole('dialog').getByRole('button', { name: /^(close|not now|later|done|skip tip|got it|ok)$/i }).first(); if (await close.isVisible().catch(() => false)) await close.tap({ timeout: 2000 }).catch(() => {}); else break; }
          await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: new RegExp(`^${room}(?:, .+)?$`, 'i') }).tap({ timeout: 4000, force: true }).catch(e => steps.push(`no ${room} (${e.message.split('\n')[0].slice(0, 60)})`));
          await page.waitForTimeout(250);
          if (await crashed(room)) break;
        }
        const sv = page.locator('.v10-hq [data-hq="site_visit"]');
        if (!(await crashed('HQ')) && await sv.count()) { await sv.tap({ timeout: 4000, force: true }).catch(() => steps.push('no site_visit tile tap')); await page.waitForTimeout(600); await crashed('Competitor Analysis'); }
      }
    } catch (e) { steps.push(`EXC ${e.message.split('\n')[0].slice(0, 120)}`); }
    const fail = steps.some(x => /ERROR SCREEN|REFUSED/.test(x)) || errors.length;
    if (fail) bad++;
    results.push({ i, f: c.f, key: c.key, fail: !!fail, steps, errors: errors.slice(0, 4) });
    if (fail) console.log(JSON.stringify(results.at(-1)));
    await context.close();
  }
  await browser.close();
  writeFileSync(process.env.OUT || '/tmp/v022-boot-fuzz.json', JSON.stringify(results, null, 1));
  console.log(JSON.stringify({ cases: cases.length, failing: bad, notes: results.filter(r => r.steps.length && !r.fail).length }));
})();

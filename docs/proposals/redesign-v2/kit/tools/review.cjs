#!/usr/bin/env node
/*
 * Redesign v2: review every lane prototype and (re)build the gallery.
 *
 *   node docs/proposals/redesign-v2/kit/tools/review.cjs [--shots]
 *
 * For each docs/proposals/redesign-v2/lane*\/<room>/index.html: opens it from file:// at every state, reads ROOM and the
 * kit's live-check table, greps the page for LANGUAGE §2 banned words on controls and titles, and checks that it uses
 * the kit (kit.css + kit.js, K.hud/K.bar or a declared board/ceremony). Writes review.json and review.md next to the
 * gallery; with --shots also writes shots/<lane>-<room>-<state>.webp thumbnails and rebuilds index.html.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const BASE = path.resolve(__dirname, '../..');
const SHOTS = process.argv.includes('--shots');
const BANNED = [
  ['shift', /\bshifts?\b(?! supervisor)/i], ['quarterly', /\bquarterly\b/i], ['desk', /\bdesks?\b/i], ['staff (verb/noun)', /\bstaff(ed|ing)?\b/i],
  ['unstaffed', /\bunstaffed\b/i], ['manager', /\bmanagers?\b(?<!Middle Manager)/i], ['interim', /\binterim\b/i], ['employees', /\bemployees?\b/i],
  ['roster', /\broster\b/i], ['M&A', /mergers? ?& ?acquisitions/i], ['Facilities & Maintenance', /facilities ?& ?maintenance/i],
  ['Shareholder Relations', /shareholder relations/i], ['written off', /written off/i], ['herd', /\bherd\b/i], ['auto-path', /auto-?path/i], ['pow (say power)', /\d\s?pow\b/i], ['Intel/voucher (retired)', /\bintel(ligence)?\b|travel voucher/i], ['Employee #', /employee #/i], ['Supervisor on Duty (now Duty Office)', /Supervisor on Duty/], ['Coffee (no 6th currency)', /\bcoffee\b/i], ['bones (folded into gold)', /\bbones\b/i], ['Case Files (now Memo)', /case files/i], ['Daily Briefing (now Memo)', /daily briefing/i],
];
const LANES = fs.readdirSync(BASE).filter((d) => /^(lane\d|endless|events|shop|intro|bestiary)$/.test(d)).sort();

function visibleCopy(html) {
  // text of buttons, headings, k-head, titlebars and chips inside ROOM templates: rough but useful
  const out = [];
  const re = /<(button|h1|h2|h3|span class="k-next-t"|span class="ds-chip[^"]*")[^>]*>([\s\S]*?)<\/(button|h1|h2|h3|span)>/g;
  let m; while ((m = re.exec(html))) out.push(m[2].replace(/<[^>]+>|\$\{[^}]*\}/g, ' ').replace(/\s+/g, ' ').trim());
  // K.head('Title', 'sub') / K.titlebar('Back', 'Title') / K.next({ title: '…' })
  const re2 = /K\.(head|titlebar)\(\s*'([^']*)'\s*,\s*'([^']*)'/g; while ((m = re2.exec(html))) out.push(m[2] + ' · ' + m[3]);
  const re3 = /title:\s*'([^']*)'/g; while ((m = re3.exec(html))) out.push(m[1]);
  return out.filter(Boolean);
}

(async () => {
  const browser = await chromium.launch();
  const rooms = [];
  for (const lane of LANES) {
    for (const room of ['.', ...fs.readdirSync(path.join(BASE, lane)).sort()]) {
      const file = path.join(BASE, lane, room, 'index.html');
      if (room === '.' && (!fs.existsSync(file) || !/window\.ROOM\s*=/.test(fs.readFileSync(file, 'utf8')))) continue;
      if (!fs.existsSync(file)) continue;
      const html = fs.readFileSync(file, 'utf8');
      const rec = { lane, room: room === '.' ? 'index' : room, path: room === '.' ? `${lane}/index.html` : `${lane}/${room}/index.html`, usesKit: /kit\/kit\.css/.test(html) && /kit\/kit\.js/.test(html), states: [], errors: [], banned: [] };
      const copy = visibleCopy(html);
      for (const [label, re] of BANNED) { const hit = copy.find((c) => re.test(c)); if (hit) rec.banned.push(`${label}: “${hit.slice(0, 60)}”`); }
      rec.rawHex = (html.match(/<style[\s\S]*?<\/style>/g) || []).join('').match(/#[0-9a-f]{3,8}\b/gi) || [];
      rec.usesChrome = /K\.hud\(/.test(html) && /K\.bar\(/.test(html);
      const page = await browser.newPage({ viewport: { width: 1280, height: 950 } });
      page.on('pageerror', (e) => rec.errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') rec.errors.push(m.text()); });
      await page.goto('file://' + file); await page.waitForTimeout(700);
      const meta = await page.evaluate(() => { const R = window.ROOM || {}; return { title: R.title, type: R.type, roomLane: R.lane, summary: R.summary, superseded: R.superseded || '', stateList: (R.states || []).map(([k, l]) => [k, l]), taps: (R.notes || {}).taps || [], perf: (R.notes || {}).perf || {}, tommy: ((R.notes || {}).tommy || []).length, before: R.before || {}, checklist: R.checklist || {}, confusing: (R.notes || {}).confusing || [], changed: (R.notes || {}).changed || [] }; }).catch(() => ({}));
      Object.assign(rec, meta);
      for (const [s] of (meta.stateList || [])) {
        try { await page.goto('file://' + file + '#' + s); await page.reload(); await page.waitForTimeout(800); } catch (e) { rec.errors.push(`state ${s}: ${e.message.split('\n')[0]}`); continue; }
        const checks = await page.$$eval('#kp-checks tr', (trs) => trs.slice(1).map((tr) => [...tr.children].map((td) => td.textContent.trim())).filter((r) => r.length === 3)).catch(() => []);
        const fails = checks.filter((r) => r[2] === 'fail').map((r) => `${r[0]} = ${r[1]}`);
        // the two screens whose job is to explain retired words (merge map) are exempt from the banned-word scan
        const text = /lane5\/moved\/|lane3\/wallet\//.test(rec.path) ? '' : await page.$eval('[data-screen]', (el) => el.innerText).catch(() => '');
        for (const [label, re] of BANNED) { const m = text.match(new RegExp('.{0,30}' + re.source + '.{0,30}', re.flags)); if (m) { const hit = `${label}: “${m[0].replace(/\s+/g, ' ').trim()}” (${s})`; if (!rec.banned.some((b) => b.startsWith(label + ':'))) rec.banned.push(hit); } }
        const warns = checks.filter((r) => r[2] === 'check').map((r) => `${r[0]} = ${r[1]}`);
        rec.states.push({ state: s, fails, warns, checks });
        if (SHOTS) {
          fs.mkdirSync(path.join(BASE, 'shots'), { recursive: true });
          const png = path.join(BASE, 'shots', `${lane}-${rec.room}-${s}.png`);
          await page.locator('.kp-screen').screenshot({ path: png });
          try { execFileSync('python3', ['-c', `from PIL import Image; im=Image.open(${JSON.stringify(png)}).convert('RGB'); im.thumbnail((390,844)); im.save(${JSON.stringify(png.replace(/\.png$/, '.webp'))}, 'WEBP', quality=72)`]); fs.unlinkSync(png); } catch (e) { /* keep png */ }
        }
      }
      await page.close();
      rooms.push(rec);
      console.log(`${rec.path}: ${rec.states.length} states, fails ${rec.states.reduce((a, s) => a + s.fails.length, 0)}, banned ${rec.banned.length}, errors ${rec.errors.length}`);
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(BASE, 'review.json'), JSON.stringify(rooms, null, 1));
  const md = ['# Redesign v2 review (generated by kit/tools/review.cjs)', '', `Rooms: ${rooms.length}`, '', '| Room | Type | States | Kit | Chrome | Fails | Warnings | Banned words | Raw hex | Errors |', '|---|---|---|---|---|---|---|---|---|---|'];
  for (const r of rooms) {
    const fails = [...new Set(r.states.flatMap((s) => s.fails.map((f) => `${s.state}: ${f}`)))];
    const warns = [...new Set(r.states.flatMap((s) => s.warns.map((f) => f.replace(/ = .*/, ''))))];
    md.push(`| ${r.path} | ${r.type || '?'} | ${r.states.map((s) => s.state).join(', ')} | ${r.usesKit ? 'yes' : '**no**'} | ${r.usesChrome ? 'yes' : (['board', 'ceremony', 'sheet'].includes(r.type) ? 'n/a' : '**no**')} | ${fails.join('<br>') || '—'} | ${warns.join(', ') || '—'} | ${r.banned.join('<br>') || '—'} | ${r.rawHex.length || '—'} | ${r.errors.slice(0, 2).join('<br>') || '—'} |`);
  }
  fs.writeFileSync(path.join(BASE, 'review.md'), md.join('\n') + '\n');
})();

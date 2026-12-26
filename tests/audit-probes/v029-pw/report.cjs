// C8 audit: filter the walker's raw flags (index.jsonl), write index.json + index.md, and render contact sheets.
//   SHOTS=/abs/dir node report.cjs        (writes into SHOTS/..: contact-sheet-NN.png, c8-index.json, c8-index.md)
const fs = require('fs'); const path = require('path');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out', 'shots');
const OUTDIR = path.dirname(SHOTS);
const rows = fs.readFileSync(path.join(SHOTS, 'index.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));

// Deliberately dark surfaces of the approved look (filtered, with the reason in the index):
const DARK_OK = [
  [/main\.v4-app/, 'the wood/desk frame around the paper sheet (app background)'],
  [/nav\.ds-bar5|v10-bar/, 'the bottom bar: wood frame with paper tabs'],
  [/section\.tw\b|\.tw-/, 'the Town street at night (painted backdrop)'],
  [/\.bs-|v5-board|v5-plan|bs-viewport/, 'the dungeon board backdrop (painted board art)'],
  [/v5-raid-controls/, 'raid control strip on the wood frame'],
  [/v5-overlay|ds-scrim|scrim|backdrop/, 'full-screen scrim behind a dialog'],
  [/sv-scene|sv-world|sv-map|sv-battle|sv-root|ssb-|svb-/, 'Site Visit battle/walk scene backdrop (painted scene)'],
  [/battle|encounter|v5-fight|v4-arena|ds-takeover|jc-champ|bigcall/, 'raid battle / champion intro scene (deliberately dark stage)'],
];
const NAVSEL = /nav\.ds-bar5|v10-bar|ds-defend-slot|header\.ds-hud|ds-hud/;
const BOARD = /bs-over|bs-stage|bs-tap|bs-room/;
function filter(r) {
  const kept = { dark: [], clip: [], wide: [], covered: [], overlap: [], img: [], standin: [], emoji: [], grey: [], net: r.net || [] }; const dropped = [];
  for (const x of r.dark || []) {
    const last = x.sel.split(' > ').slice(-1)[0]; const ok = DARK_OK.find(([re]) => re.test(last) || re.test(x.cls));
    const m = x.bg.match(/\d+/g).map(Number); const sat = Math.max(...m) - Math.min(...m);
    if (ok) dropped.push(['dark', x.sel, ok[1]]);
    else if (sat >= 70 && x.L >= 0.05) dropped.push(['dark', x.sel, `saturated colour ${x.bg} (a coloured button/badge, not a charcoal/navy panel)`]);
    else if (x.w >= 380 && x.h >= 800) dropped.push(['dark', x.sel, 'full-screen layer (frame or scrim)']);
    else kept.dark.push(x);
  }
  for (const x of r.clip || []) {
    const yOnly = !x.x && !x.clamp && x.y && x.sh - x.ch <= 3;
    if (yOnly) { dropped.push(['clip', x.sel, `vertical overflow of ${x.sh - x.ch}px (line-height/descender, text fully visible)`]); continue; }
    if (/main\.v4-app|tw-view|bs-stage|v5-board|bs-viewport/.test(x.sel) || x.text.length > 120) { dropped.push(['clip', x.sel, 'a pannable/scrolling stage, not a text box']); continue; }
    if (x.ellipsis && x.hasTitle) { dropped.push(['clip', x.sel, 'deliberate ellipsis; full text in title/aria-label']); continue; }
    if (x.cw <= 2 || x.ch <= 2) { dropped.push(['clip', x.sel, 'collapsed/hidden helper (0-2px box)']); continue; }
    kept.clip.push(x);
  }
  kept.wide = r.wide || [];
  for (const x of r.covered || []) {
    if (NAVSEL.test(x.by) && !NAVSEL.test(x.sel)) { dropped.push(['covered', x.sel, 'scrolled under the fixed HUD/bar (scrolls clear)']); continue; }
    if (BOARD.test(x.sel)) { dropped.push(['covered', x.sel, 'board tile under a floating board label/strip (board pans)']); continue; }
    kept.covered.push(x);
  }
  for (const x of r.overlap || []) {
    if (NAVSEL.test(x.a) !== NAVSEL.test(x.b)) { dropped.push(['overlap', x.a, 'scrolled under the fixed HUD/bar']); continue; }
    if (BOARD.test(x.a) || BOARD.test(x.b)) { dropped.push(['overlap', x.a, 'board tiles/labels (spatial board, pans)']); continue; }
    kept.overlap.push(x);
  }
  for (const k of ['img', 'standin', 'emoji', 'grey']) kept[k] = r[k] || [];
  return { kept, dropped };
}
const index = rows.map(r => { const { kept, dropped } = filter(r); const n = Object.entries(kept).reduce((a, [k, v]) => a + (k === 'emoji' ? 0 : v.length), 0);
  return { save: r.save, screen: r.screen, file: r.file, full: r.full, theme: r.theme, title: r.title, dialogs: r.dialogs, crashed: r.crashed, bad: r.bad, flagCount: n, flags: kept, filtered: dropped }; });
fs.writeFileSync(path.join(OUTDIR, 'c8-index.json'), JSON.stringify(index, null, 1));
const perSave = {}; for (const r of index) perSave[r.save] = (perSave[r.save] || 0) + 1;
let md = `# C8 screenshot index (v0.29.0 @ 6800d7e, 390x844, DPR 1, reduced motion)\n\nShots: ${index.length}. Per save: ${Object.entries(perSave).map(([k, v]) => `${k} ${v}`).join(', ')}\n\n| save | screen | file | full | flags (after filter) |\n|---|---|---|---|---|\n`;
for (const r of index) { const f = Object.entries(r.flags).filter(([, v]) => v.length).map(([k, v]) => `${k}:${v.length} (${v.slice(0, 2).map(x => (x.sel || x.a || x).toString().split(' > ').slice(-1)[0]).join('; ')})`).join(' · ');
  md += `| ${r.save} | ${r.screen} | ${r.file} | ${r.full || ''} | ${f.replace(/\|/g, '/')} |\n`; }
fs.writeFileSync(path.join(OUTDIR, 'c8-index.md'), md);
console.log('per save', perSave);

// contact sheets
(async () => {
  if (process.env.NOSHEET) return;
  const { chromium } = require('playwright');
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await b.newPage({ viewport: { width: 6 * 196 + 20, height: 800 }, deviceScaleFactor: 1 });
  const PER = 36; const files = [];
  for (let i = 0; i < index.length; i += PER) {
    const tiles = index.slice(i, i + PER).map((r, j) => `<figure><img src="file://${path.join(SHOTS, r.file)}"><figcaption><b>${i + j + 1}. ${r.save}</b><br>${r.screen.replace(/</g, '')}${r.flagCount ? ` <i>[${r.flagCount}]</i>` : ''}</figcaption></figure>`).join('');
    const html = `<html><body style="margin:10px;background:#eee;font:11px sans-serif"><div style="display:grid;grid-template-columns:repeat(6,190px);gap:6px">${tiles}</div>
      <style>figure{margin:0;background:#fff;padding:3px;border:1px solid #ccc}img{width:184px;height:398px;object-fit:cover;object-position:top;display:block}figcaption{height:30px;overflow:hidden;line-height:1.25}i{color:#c00;font-style:normal;font-weight:bold}</style></body></html>`;
    const hf = path.join(OUTDIR, `sheet-${i / PER + 1}.html`); fs.writeFileSync(hf, html);
    await p.goto('file://' + hf); await p.waitForTimeout(500);
    const out = path.join(OUTDIR, `contact-sheet-${String(i / PER + 1).padStart(2, '0')}.png`); await p.screenshot({ path: out, fullPage: true }); files.push(out);
    fs.unlinkSync(hf);
  }
  console.log(files.join('\n'));
  await b.close();
})();

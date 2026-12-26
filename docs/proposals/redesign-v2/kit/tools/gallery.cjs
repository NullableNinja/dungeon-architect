#!/usr/bin/env node
/*
 * Redesign v2: build docs/proposals/redesign-v2/index.html (the gallery) from review.json.
 *   node kit/tools/review.cjs --shots && node kit/tools/gallery.cjs
 * Groups rooms by lane; each card shows the before (live) and after (v2) thumbnails for the room's first state that
 * has both, the room type, states, taps before → after and its review status.
 */
const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '../..');
const all = JSON.parse(fs.readFileSync(path.join(BASE, 'review.json'), 'utf8'));
const hasTowns = all.some((r) => r.lane === 'lane1' && /^town-/.test(r.room));
const rooms = all.filter((r) => !r.superseded && !(hasTowns && r.lane === 'lane1' && r.room === 'town'));
const superseded = all.filter((r) => r.superseded);
const LANE = { lane1: 'Core loop', lane2: 'Crew', lane3: 'Gear and money', lane4: 'The company', lane5: 'Side games and help', endless: 'Endless dungeon and PvP', events: 'Live events', shop: 'Gem shop and ads', intro: 'Dungeon 1 intro', bestiary: 'Bestiary and story' };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const beforeSrc = (r, s) => { const b = (r.before || {})[s]; if (!b) return ''; return b.includes('/') ? path.posix.normalize(r.room === 'index' ? `${r.lane}/${b}` : `${r.lane}/${r.room}/${b}`) : `kit/before/${b}`; };

let cards = '';
const towns = rooms.filter((r) => r.lane === 'lane1' && /^town-/.test(r.room));
const inLanes = (r) => !(r.lane === 'lane1' && /^town-/.test(r.room));
if (towns.length) {
  cards += `<section class="g-lane"><h2>Pick a home · ${towns.length} directions <small>Tommy: the current Town "looks tacky". Same rules, three moods.</small></h2><div class="g-dirs">` +
    towns.map((r) => `<a class="g-dir" href="${esc(r.path)}#20h"><img src="shots/${r.lane}-${r.room}-${((r.states || []).find((s) => s.state === '20h') || (r.states || [])[0] || {}).state}.webp" alt="" loading="lazy"><h3>${esc(r.title || r.room)}</h3><p class="g-meta">${esc((r.summary || '').replace(/<[^>]+>/g, '').slice(0, 220))}</p></a>`).join('') + '</div></section>';
}
for (const lane of Object.keys(LANE)) {
  const list = rooms.filter((r) => r.lane === lane && inLanes(r));
  if (!list.length) continue;
  cards += `<section class="g-lane"><h2>${/^lane/.test(lane) ? esc(lane.replace('lane', 'Lane ')) + ' · ' : ''}${esc(LANE[lane])} <small>${list.length} room${list.length > 1 ? 's' : ''}</small></h2><div class="g-grid">`;
  for (const r of list) {
    const st = (r.states || []).find((s) => (r.before || {})[s.state]) || (r.states || [])[0] || { state: '' };
    const after = `shots/${r.lane}-${r.room}-${st.state}.webp`;
    const bsrc = beforeSrc(r, st.state);
    const fails = (r.states || []).reduce((a, s) => a + s.fails.length, 0);
    const taps = (r.taps || []).slice(0, 3).map(([v, b, a]) => `<li>${esc(v)}: <b>${esc(b)} → ${esc(a)}</b></li>`).join('');
    cards += `<a class="g-card" href="${esc(r.path)}#${esc(st.state)}"><div class="g-thumbs">` +
      `<figure><img src="${bsrc ? esc(bsrc) : ''}" alt="" loading="lazy" ${bsrc ? '' : 'style="visibility:hidden"'}><figcaption>Before</figcaption></figure>` +
      `<figure><img src="${esc(after)}" alt="" loading="lazy"><figcaption>After</figcaption></figure></div>` +
      `<h3>${esc(r.title || r.room)}</h3><p class="g-meta">${esc(r.type || '')} · ${(r.states || []).map((s) => esc(s.state)).join(' / ')}${r.tommy ? ` · <b class="g-tommy">${r.tommy} for Tommy</b>` : ''}</p>` +
      (taps ? `<ul class="g-taps">${taps}</ul>` : '') + `<p class="g-status ${fails ? 'bad' : 'ok'}">${fails ? fails + ' live-check fails' : 'Live checks pass'}</p></a>`;
  }
  cards += '</div></section>';
}
const total = rooms.length;
if (superseded.length) cards += `<section class="g-lane"><h2>Superseded by the merge map <small>${superseded.length} screens kept as reference for their new owners</small></h2><ul class="g-sup">${superseded.map((r) => `<li><a href="${esc(r.path)}">${esc(r.title || r.room)}</a> → ${esc(r.superseded)}</li>`).join('')}</ul></section>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redesign v2 · every room · Dungeon Architect</title>
<link rel="stylesheet" href="kit/kit.css">
<style>
body { margin: 0; background: radial-gradient(ellipse 70% 30% at 50% 0%, rgb(255 120 30 / .25), transparent 70%), var(--frame-dk); color: var(--text-on-dark); font: 600 var(--t-body)/1.45 var(--f-body); }
.g-wrap { max-width: 1240px; margin: 0 auto; padding: var(--s6) var(--s4) 64px; }
.g-top h1 { margin: 0; font: 400 2.5rem/1 var(--f-brush); }
.g-top p { max-width: 760px; color: rgb(255 247 234 / .82); }
.g-top a { color: var(--v9-ember-lt); font-weight: 800; }
.g-count { display: inline-flex; gap: var(--s2); margin-top: var(--s2); }
.g-count span { padding: 6px 12px; border-radius: var(--r-pill); background: var(--frame-hi); font-weight: 800; }
.g-lane h2 { margin: var(--s6) 0 var(--s3); font: 400 1.75rem/1 var(--f-brush); }
.g-lane h2 small { font: 800 var(--t-caption)/1 var(--f-body); color: rgb(255 247 234 / .7); margin-left: var(--s2); }
.g-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: var(--s4); }
.g-card { display: grid; gap: var(--s1); padding: var(--s3); border-radius: var(--r-sheet); background: var(--surface-room); color: var(--text); text-decoration: none; box-shadow: var(--lift-2); }
.g-card:hover, .g-card:focus-visible { outline: 3px solid var(--role-select-lt); outline-offset: 2px; }
.g-thumbs { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s2); }
.g-thumbs figure { margin: 0; }
.g-thumbs img { width: 100%; aspect-ratio: 390 / 844; object-fit: cover; object-position: top; border-radius: var(--r-card); background: var(--frame); display: block; }
.g-thumbs figcaption { font: 800 var(--t-caption)/1.6 var(--f-body); color: var(--text-2); text-align: center; }
.g-card h3 { margin: var(--s1) 0 0; font: 400 var(--t-h1)/1.05 var(--f-brush); }
.g-meta { margin: 0; font: 700 var(--t-caption)/1.3 var(--f-body); color: var(--text-2); }
.g-tommy { color: var(--role-danger-ink); }
.g-taps { margin: 0; padding-left: 18px; font: 600 var(--t-caption)/1.4 var(--f-body); color: var(--text-2); }
.g-dirs { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: var(--s4); }
.g-dir { display: grid; gap: var(--s2); padding: var(--s3); border-radius: var(--r-sheet); background: var(--surface-room); color: var(--text); text-decoration: none; box-shadow: var(--lift-2); }
.g-dir img { width: 100%; aspect-ratio: 390/844; object-fit: cover; object-position: top; border-radius: var(--r-card); }
.g-dir h3 { margin: 0; font: 400 var(--t-h1)/1.05 var(--f-brush); }
.g-sup a { color: var(--v9-ember-lt); font-weight: 800; }
.g-status { margin: 0; font: 800 var(--t-caption)/1.3 var(--f-body); }
.g-status.ok { color: var(--role-crew-ink); } .g-status.bad { color: var(--role-danger-ink); }
</style></head><body><div class="g-wrap">
<header class="g-top"><h1>Redesign v2 · every room</h1>
<p>Clickable prototypes of every room, redesigned for clarity and speed at 390×844. Each opens with a state switcher (fresh / 3 h / 20 h …), a before/after toggle against the live v0.30.0 game, annotations (what confused, what changed, taps and performance) and live checks against the shared language.</p>
<p><a href="LANGUAGE.md">The language</a> · <a href="AUDIT.md">The audit</a> · <a href="ROOMS.md">Rooms and owners</a> · <a href="../../69_REDESIGN_V2.md">Doc 69: summary and build plan</a> · <a href="kit/template/index.html">Kit template</a></p>
<div class="g-count"><span>${rooms.filter((r) => /^lane/.test(r.lane)).length} rooms</span><span>5 lanes</span>${rooms.some((r) => !/^lane/.test(r.lane)) ? `<span>+ ${rooms.filter((r) => !/^lane/.test(r.lane)).length} endless/events screens</span>` : ''}</div></header>
${cards}
</div></body></html>
`;
fs.writeFileSync(path.join(BASE, 'index.html'), html);
console.log('gallery:', total, 'rooms');

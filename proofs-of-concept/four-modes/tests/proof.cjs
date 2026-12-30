const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '../play', file), 'utf8');
for (const mode of ['index', 'defense', 'hero', 'guild', 'enterprise']) {
  const html = read(mode + '.html');
  assert.match(html, /<title>[^<]*Proof of concept<\/title>/);
  assert.match(html, /<header[^>]*>\s*<div class="proof-flag"><strong>Proof of concept<\/strong> · For testing only<\/div>/);
  const sheet = mode === 'enterprise' ? 'world.css' : 'core.css';
  assert.ok(html.includes('href="' + sheet + '"'));
  assert.match(read(sheet), /\.proof-flag\{[^}]*height:var\(--proof-height\)/);
}
const core = read('core.js');
const company = read('game.js');
assert.ok(core.includes("id='da.poc.four-modes.world.1'"));
assert.ok(core.includes("companyKey='da.poc.four-modes.enterprise.2'"));
assert.ok(company.includes("key='da.poc.four-modes.enterprise.2'"));
assert.doesNotMatch(core + company, /architect\.playtest\.world|enterprise-prototype\.2|\.zip\b/);
console.log('PASS Five proof-of-concept notices, titles, local styles and independent save keys');

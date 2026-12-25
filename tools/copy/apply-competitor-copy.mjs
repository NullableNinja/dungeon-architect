// Applies ChatGPT's Competitor Analysis copy (docs/copy/competitor-analysis.json, keyed by doc 58 ids; queue item 22)
// to the mode's runtime words in src/v04/content/siteVisit/. Words only: a line whose numbers differ from the runtime
// line it would replace is kept (the runtime's numbers are the rules), and so is every line in HOLD (a mechanic the copy
// states differently from the runtime, found by review). Prints the mapping counts and every entry with no target and
// every target with no entry. `--check` reports without writing (exit 1 if applying would change a file).
//   node tools/copy/apply-competitor-copy.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const json = file => JSON.parse(read(file));
const DIR = 'src/v04/content/siteVisit/';
const FILES = { rivals: `${DIR}siteVisitRivals.json`, events: `${DIR}siteVisitEvents.json`, cards: `${DIR}siteVisitCardText.json`, cardData: `${DIR}siteVisitCards.json` };
const check = process.argv.includes('--check');

// ---------------------------------------------------------------- doc 58's card numbering (the checker's own reading)
const source = read('docs/58_COMPETITOR_ANALYSIS_V2.md'), legacy = read('docs/54_ADVENTURER_MODE.md');
function section(document, heading) {
  const hs = [...document.matchAll(/^#{2,3} (\d+(?:\.\d+)?)\b.*$/gm)];
  const i = hs.findIndex(m => m[1] === heading);
  if (i < 0) throw new Error(`Missing section ${heading}`);
  return document.slice(hs[i].index, hs[i + 1]?.index);
}
const tableRows = md => md.split('\n').filter(l => l.startsWith('|') && l.endsWith('|')).map(l => l.slice(1, -1).split('|').map(c => c.trim()));
const NUMBER = /^\d+$/;
const cardSources = tableRows(section(source, '6.2')), legacyCards = tableRows(section(legacy, '4.1'));
const legacySignatures = legacyCards.find(([, name]) => name.startsWith('**Class signatures**'))?.[4]?.split(' · ') ?? [];
const classes = new Set(legacySignatures.map(s => s.split(' ')[0]));
const strip = s => s.replace(/\*\*/g, '').replace(/\s*\((?:rare|epic|v1)\)$/i, '').trim();
/** Doc 58 card # → [the runtime card's name as doc 58 writes it, or `sig_<class>` for a class signature]. */
const docCards = [
  ...legacyCards.filter(([, , kind]) => kind === 'active').map(r => strip(r[1])),
  ...cardSources.filter(([n, , dept]) => NUMBER.test(n) && ['Paperwork', 'Facilities', 'Compliance'].includes(dept)).map(r => strip(r[1])),
  ...legacyCards.filter(([n, , kind]) => NUMBER.test(n) && kind?.startsWith('passive')).map(r => strip(r[1])),
  ...cardSources.filter(([n, , r]) => NUMBER.test(n) && ['common', 'rare', 'epic'].includes(r)).map(r => strip(r[1])),
  ...legacySignatures.map(s => `sig_${s.split(' ')[0].toLowerCase()}`),
  ...cardSources.filter(([c]) => classes.has(c)).map(r => `sen_${r[0].toLowerCase()}`),
  ...cardSources.filter(([name, deal, ...rest]) => rest.length === 0 && name !== 'Card' && !deal.startsWith('---')).map(r => strip(r[0])),
  ...tableRows(section(source, '6.3')).filter(([name]) => /^\*\*.+\*\*$/.test(name)).map(r => strip(r[0])),
];

// ---------------------------------------------------------------- the review's holds
/**
 * Lines kept as they are after review: the copy states a mechanic the runtime does differently (doc 58 drafts that the
 * build changed) without a number to catch it, or the label would hide what a choice costs. Key: `<area>:<id>.<field>`.
 */
const { holds: HOLD, approved: APPROVED, prefix: PREFIX } = JSON.parse(read('tools/copy/competitor-copy-holds.json'));

// ---------------------------------------------------------------- apply
const copy = json('docs/copy/competitor-analysis.json');
const rivals = json(FILES.rivals), events = json(FILES.events), cardText = json(FILES.cards), cardData = json(FILES.cardData);
const nums = s => (String(s ?? '').match(/\d+(?:\.\d+)?/g) ?? []).join(',');
const stats = { changes: [], applied: 0, same: 0, numbers: [], held: [], noTarget: [], noEntry: [], shape: [] };
const areas = {};
const tally = (at, k) => { const a = (areas[at.split(':')[0]] ??= { applied: 0, matched: 0, numbers: 0, held: 0 }); a[k]++; };
function put(obj, key, value, at) {
  if (value === undefined) return;
  const was = { applied: stats.applied, same: stats.same, numbers: stats.numbers.length, held: stats.held.length };
  put1(obj, key, value, at);
  tally(at, stats.applied > was.applied ? 'applied' : stats.same > was.same ? 'matched' : stats.numbers.length > was.numbers ? 'numbers' : 'held');
}
function put1(obj, key, value, at) {
  if (HOLD[at]) { stats.held.push(`${at}: ${HOLD[at]}`); return; }
  if (obj[key] === value) { stats.same++; return; }
  if (nums(obj[key]) !== nums(value) && !APPROVED[at]) { stats.numbers.push(`${at}: runtime "${obj[key]}" / copy "${value}"`); return; }
  stats.changes.push(`${at}\n    - ${obj[key]}\n    + ${value}`);
  obj[key] = value; stats.applied++;
}

// Rivals: name, tagline → line, CEO name and title, beats → the briefing, the leaked memo and the Field Report finding.
const rivalById = new Map(rivals.rivals.map(r => [r.id, r]));
for (const [id, c] of Object.entries(copy.rivals)) {
  const r = rivalById.get(id);
  if (!r) { stats.noTarget.push(`rivals.${id}: no runtime rival`); continue; }
  put(r, 'name', c.name, `rivals:${id}.name`);
  put(r, 'line', c.tagline, `rivals:${id}.tagline`);
  put(r.ceo, 'name', c.ceo, `rivals:${id}.ceo`);
  put(r.ceo, 'title', c.ceoTitle, `rivals:${id}.ceoTitle`);
  ['briefing', 'memo', 'finding'].forEach((k, i) => put(r.story, k, c.beats[i], `rivals:${id}.beats[${i}]`));
  stats.noTarget.push(`rivals.${id}.dossier: the dossier sheet has no paragraph for it`);
}
// CEOs: the intro is the CEO's quote (the intro card and the log); the defeat line is the exit line after the fight.
for (const [id, c] of Object.entries(copy.ceos)) {
  const r = rivalById.get(id);
  if (!r) { stats.noTarget.push(`ceos.${id}: no runtime rival`); continue; }
  put(r.ceo, 'quote', c.intro, `ceos:${id}.intro`);
  put(r.ceo, 'exit', c.defeat, `ceos:${id}.defeat`);
  for (const k of ['phase2', 'phase3', 'victory']) stats.noTarget.push(`ceos.${id}.${k}: no runtime line (the phase card and a lost fight use the mode's own words)`);
}
// Elites: name and trait (the trait is matched by name between the foe and its spec, so both change together).
for (const [key, c] of Object.entries(copy.elites)) {
  const [owner, rest] = key.split(':');
  const e = owner === 'ambush'
    ? rivals.ambush.find(a => a.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/_$/, '') === rest)
    : rivalById.get(owner)?.elites.find(x => String(x.day) === rest);
  if (!e) { stats.noTarget.push(`elites.${key}: no runtime elite`); continue; }
  put(e, 'name', c.name, `elites:${key}.name`);
  put(e, 'trait', c.trait, `elites:${key}.trait`);
  stats.noTarget.push(`elites.${key}.intro: no runtime line (an elite's card quotes the mode's shared elite lines)`);
}
// Cards: name, evolved name and flavour, by doc 58 number → runtime id.
const byName = new Map(cardData.cards.map(c => [cardText.cards[c.id].name.toLowerCase(), c.id]));
// By doc 58's name, or by the copy's own name once it has been applied (so a second run maps the same cards).
const docIds = docCards.map((n, i) => (n.startsWith('sig_') || n.startsWith('sen_') ? n : byName.get(n.toLowerCase()) ?? byName.get(String(copy.cards[String(i + 1)]?.name).toLowerCase())));
const seen = new Set();
for (const [num, c] of Object.entries(copy.cards)) {
  const id = docIds[Number(num) - 1];
  const t = id && cardText.cards[id];
  if (!t) { stats.noTarget.push(`cards.${num} (${docCards[Number(num) - 1]}): no runtime card`); continue; }
  seen.add(id);
  put(t, 'name', c.name, `cards:${num}/${id}.name`);
  if (c.evolvedName) put(t, 'evolvedName', c.evolvedName, `cards:${num}/${id}.evolvedName`);
  put(t, 'flavor', c.flavour, `cards:${num}/${id}.flavour`);
}
for (const id of Object.keys(cardText.cards)) if (!seen.has(id)) stats.noEntry.push(`cards.${id}: no copy entry`);
// Events: title, setup → sub, choices → labels, results → each choice's effect line (what the sheet shows before you choose).
const eventById = new Map(events.events.map(e => [e.id, e]));
for (const [id, c] of Object.entries(copy.events)) {
  const e = eventById.get(id);
  if (!e) { stats.noTarget.push(`events.${id}: no runtime event`); continue; }
  put(e, 'title', c.title, `events:${id}.title`);
  put(e, 'sub', c.setup, `events:${id}.setup`);
  if (c.choices.length !== e.choices.length && !PREFIX[id]) {
    stats.shape.push(`events.${id}: the copy has ${c.choices.length} choices, the runtime ${e.choices.length}; choices and results kept`);
    continue;
  }
  const n = Math.min(c.choices.length, e.choices.length);
  e.choices.slice(0, n).forEach((ch, i) => { put(ch, 'label', c.choices[i], `events:${id}.choices[${i}]`); put(ch, 'effect', c.results[i], `events:${id}.results[${i}]`); });
  for (let i = n; i < c.choices.length; i++) stats.noTarget.push(`events.${id}.choices[${i}] "${c.choices[i]}": no runtime choice (${PREFIX[id]})`);
  for (let i = n; i < e.choices.length; i++) stats.noEntry.push(`events.${id}.choices[${i}] "${e.choices[i].label}": no copy entry (${PREFIX[id]})`);
}
for (const e of events.events) if (!copy.events[e.id]) stats.noEntry.push(`events.${e.id} (${e.title}): no copy entry`);
// The Field Report's headlines and stop lines: the report's title is fixed ("Field Report") and its stop cue keeps doc
// 58 §13.5's wording, shared with the game's "a good place to stop" rule (readiness #15), so both are listed, not applied.
copy.report.headlines.forEach((h, i) => stats.noTarget.push(`report.headlines[${i}] "${h}": the Field Report's title is fixed`));
copy.report.stopLines.forEach((h, i) => stats.noTarget.push(`report.stopLines[${i}] "${h}": the stop cue keeps "A good place to stop" (doc 58 §13.5, readiness #15)`));

// Runtime words the copy file has no field for (counted, so the report says what the copy pass did not cover).
const count = (xs, f) => xs.reduce((t, x) => t + f(x), 0);
stats.uncovered = [
  `event outcome lines (outcomes[].line): ${count(events.events, e => count(e.choices, ch => count(ch.outcomes ?? [], o => (o.line ? 1 : 0))))}`,
  `card effect lines (effect): ${count(Object.values(cardText.cards), t => (t.effect ? 1 : 0))}; evolved flavour lines (evolvedFlavor): ${count(Object.values(cardText.cards), t => (t.evolvedFlavor ? 1 : 0))}`,
  `policy sets (names and tier lines): ${Object.keys(cardText.sets).length}`,
  `rival short names, trades, personalities, door signs and gossip: ${rivals.rivals.length} rivals, ${count(rivals.rivals, r => r.signs.length)} signs, ${count(rivals.rivals, r => r.gossip.length)} gossip lines`,
  `CEO phase names and hints, boardroom rules, dossier stars: ${rivals.rivals.length} CEOs`,
  `elite and ambush trait lines (traitText): ${count(rivals.rivals, r => r.elites.length) + rivals.ambush.length}`,
  'the Nemesis and Acting CEO lines, and the premises (biome) names',
];
// ---------------------------------------------------------------- write and report
const out = { [FILES.rivals]: rivals, [FILES.events]: events, [FILES.cards]: cardText };
let changed = 0;
for (const [file, data] of Object.entries(out)) {
  const text = `${JSON.stringify(data, null, 1)}\n`;
  if (text === read(file)) continue;
  changed++;
  if (!check) writeFileSync(new URL(file, root), text);
}
const list = (title, rows) => { console.log(`\n${title} (${rows.length})`); for (const r of rows) console.log(`  ${r}`); };
console.log(`Applied ${stats.applied} lines; ${stats.same} already matched; ${stats.numbers.length} kept (numbers differ); ${stats.held.length} kept (review holds); ${stats.shape.length} events kept (choice count differs).`);
for (const [a, t] of Object.entries(areas)) console.log(`  ${a}: ${t.applied} applied, ${t.matched} already matched, ${t.numbers} kept (numbers), ${t.held} kept (holds)`);
if (process.argv.includes('--changes')) list('Applied', stats.changes);
if (process.argv.includes('--verbose')) {
  list('Kept: numbers differ from the runtime', stats.numbers);
  list('Kept: review holds', stats.held);
  list('Kept: choice count differs', stats.shape);
  list('Copy entries with no runtime target', stats.noTarget);
  list('Runtime targets with no copy entry', stats.noEntry);
  list('Runtime words the copy file has no field for', stats.uncovered);
}
if (check && changed) { console.error(`${changed} file(s) would change`); process.exitCode = 1; }

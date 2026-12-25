// Applies ChatGPT's Competitor Analysis copy (docs/copy/competitor-analysis.json, keyed by doc 58 ids; queue item 22)
// to the mode's runtime words in src/v04/content/siteVisit/. Words only: a line whose numbers differ from the runtime
// line it would replace is kept (the runtime's numbers are the rules), and so is every line in HOLD (a mechanic the copy
// states differently from the runtime, found by review). Prints the mapping counts and every entry with no target and
// every target with no entry. `--check` reports without writing (exit 1 if applying would change a file).
// Copy-only fields (lines the runtime had none of: the dossiers, the CEOs' phase and victory lines, the elites' intros,
// the Field Report's headlines and stop lines, the secret rooms' Walk past) carry no rules, so they skip the numbers
// check; review holds still apply (queue item 22's follow-up, 20261225-claude-ca-copy2-001).
//   node tools/copy/apply-competitor-copy.mjs [--check] [--verbose] [--changes]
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
function put1(obj, key, value, at, copyOnly = false) {
  if (HOLD[at]) { stats.held.push(`${at}: ${HOLD[at]}`); return; }
  if (obj[key] === value) { stats.same++; return; }
  if (!copyOnly && nums(obj[key]) !== nums(value) && !APPROVED[at]) { stats.numbers.push(`${at}: runtime "${obj[key]}" / copy "${value}"`); return; }
  stats.changes.push(`${at}\n    - ${obj[key] ?? '(none)'}\n    + ${value}`);
  obj[key] = value; stats.applied++;
}
/** A copy-only line (no runtime rule reads it): applied whatever its numbers, unless held. */
function putCopy(obj, key, value, at) {
  if (value === undefined) return;
  const was = { applied: stats.applied, same: stats.same };
  put1(obj, key, value, at, true);
  tally(at, stats.applied > was.applied ? 'applied' : stats.same > was.same ? 'matched' : 'held');
}
/** Adds `key` to `obj` right after `after` (so a new field sits beside its kin in the JSON); a no-op once present. */
function place(obj, key, value, after) {
  if (key in obj) return obj[key];
  if (!(after in obj)) { obj[key] = value; return value; }
  const entries = Object.entries(obj);
  for (const k of Object.keys(obj)) delete obj[k];
  for (const [k, v] of entries) { obj[k] = v; if (k === after) obj[key] = value; }
  return value;
}
/** A copy-only list: the copy's lines that are not held, in order; each counts as applied or already matched. */
function putList(obj, key, list, at, after) {
  if (!Array.isArray(list)) return;
  const was = place(obj, key, [], after);
  const next = [];
  list.forEach((line, i) => {
    const k = `${at}[${i}]`;
    if (HOLD[k]) { stats.held.push(`${k}: ${HOLD[k]}`); tally(k, 'held'); return; }
    if (was[next.length] === line) { stats.same++; tally(k, 'matched'); }
    else { stats.changes.push(`${k}\n    - ${was[next.length] ?? '(none)'}\n    + ${line}`); stats.applied++; tally(k, 'applied'); }
    next.push(line);
  });
  if (JSON.stringify(was) !== JSON.stringify(next)) obj[key] = next;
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
  // The dossier paragraph: the rival's dossier sheet (the map pin), under the tagline.
  if (c.dossier !== undefined) { place(r, 'dossier', undefined, 'line'); putCopy(r, 'dossier', c.dossier, `rivals:${id}.dossier`); }
}
// CEOs: the intro is the CEO's quote (the intro card and the log); the defeat line is the exit line after the fight.
// phase2 is the day-30 CEO's phase card, phase3 the Overtime Acting CEO's (the runtime CEO fights in two phases, so the
// copy's third line goes to its second CEO fight); victory is the CEO's line when the agent is sent home.
for (const [id, c] of Object.entries(copy.ceos)) {
  const r = rivalById.get(id);
  if (!r) { stats.noTarget.push(`ceos.${id}: no runtime rival`); continue; }
  put(r.ceo, 'quote', c.intro, `ceos:${id}.intro`);
  put(r.ceo, 'exit', c.defeat, `ceos:${id}.defeat`);
  if (['phase2', 'phase3', 'victory'].some(k => c[k] !== undefined)) {
    const lines = place(r.ceo, 'lines', {}, 'exit');
    for (const k of ['phase2', 'phase3', 'victory']) putCopy(lines, k, c[k], `ceos:${id}.${k}`);
  }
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
  // The elite's own line on its intro card (and in the field notes), in place of the mode's shared elite lines.
  if (c.intro !== undefined) { place(e, 'intro', undefined, 'traitText'); putCopy(e, 'intro', c.intro, `elites:${key}.intro`); }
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
  // A secret room's extra copy choice is its Walk past: the event's `pass`, which the Bullseye door's Walk past shows.
  let from = n;
  if (e.kind === 'secret' && c.choices.length === n + 1) {
    const pass = place(e, 'pass', {}, 'choices');
    putCopy(pass, 'label', c.choices[n], `events:${id}.choices[${n}]`);
    putCopy(pass, 'effect', c.results[n], `events:${id}.results[${n}]`);
    from = n + 1;
  }
  for (let i = from; i < c.choices.length; i++) stats.noTarget.push(`events.${id}.choices[${i}] "${c.choices[i]}": no runtime choice (${PREFIX[id]})`);
  for (let i = n; i < e.choices.length; i++) stats.noEntry.push(`events.${id}.choices[${i}] "${e.choices[i].label}": no copy entry (${PREFIX[id]})`);
}
for (const e of events.events) if (!copy.events[e.id]) stats.noEntry.push(`events.${e.id} (${e.title}): no copy entry`);
// The Field Report's headlines and stop lines (rivals JSON `report`). The report's title stays "Field Report" and its stop
// cue keeps doc 58 §13.5's "Good place to stop" (readiness #15); a headline shows under the title and a stop line under
// the cue, each picked by a hash of the visit's seed (never the game's rng).
if (copy.report) {
  const report = place(rivals, 'report', {}, 'acting');
  putList(report, 'headlines', copy.report.headlines, 'report:headlines');
  putList(report, 'stopLines', copy.report.stopLines, 'report:stopLines');
}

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

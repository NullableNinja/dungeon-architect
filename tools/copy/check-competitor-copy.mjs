import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
const source = read('docs/58_COMPETITOR_ANALYSIS_V2.md');
const legacy = read('docs/54_ADVENTURER_MODE.md');

function section(document, heading) {
  const headings = [...document.matchAll(/^#{2,3} (\d+(?:\.\d+)?)\b.*$/gm)];
  const index = headings.findIndex(match => match[1] === heading);
  if (index < 0) throw new Error(`Missing section ${heading}`);
  return document.slice(headings[index].index, headings[index + 1]?.index);
}

function tableRows(markdown) {
  return markdown.split('\n')
    .filter(line => line.startsWith('|') && line.endsWith('|'))
    .map(line => line.slice(1, -1).split('|').map(cell => cell.trim()));
}

const NUMBER = /^\d+$/;
const EVENT_ID = /^(?:L|B|P|M|BR|UN|OQ|GC|SW|SS|PP|IH|R|S)\d+$/;
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/_$/, '');

const rivalRows = tableRows(section(source, '3.1')).filter(([chapter]) => NUMBER.test(chapter));
const rivalIds = rivalRows.map(([, label]) => {
  const name = label.match(/^\*\*(.+?)\*\*/)?.[1];
  if (!name) throw new Error(`Rival row has no bold name: ${label}`);
  return name === 'Infernal Holdings' ? 'holdings' : slug(name.split(' ')[0]);
});

const cardSources = tableRows(section(source, '6.2'));
const legacyCards = tableRows(section(legacy, '4.1'));
const legacyActives = legacyCards.filter(([, , kind]) => kind === 'active');
const legacyPassives = legacyCards.filter(([number, , kind]) => NUMBER.test(number) && kind?.startsWith('passive'));
const legacySignatures = legacyCards.find(([, name]) => name.startsWith('**Class signatures**'))?.[4]?.split(' · ') ?? [];
const newActives = cardSources.filter(([number, , dept]) =>
  NUMBER.test(number) && ['Paperwork', 'Facilities', 'Compliance'].includes(dept));
const newPassives = cardSources.filter(([number, , rarity]) =>
  NUMBER.test(number) && ['common', 'rare', 'epic'].includes(rarity));
const classes = new Set(legacySignatures.map(signature => signature.split(' ')[0]));
const seniorSignatures = cardSources.filter(([className]) => classes.has(className));
const pacts = cardSources.filter(([name, deal, ...rest]) => rest.length === 0 && name !== 'Card' && !deal.startsWith('---'));
const mergers = tableRows(section(source, '6.3')).filter(([name]) => /^\*\*.+\*\*$/.test(name));
const cardGroups = [
  ['Actives', [...legacyActives, ...newActives]],
  ['Passives', [...legacyPassives, ...newPassives]],
  ['Class signatures', [...legacySignatures, ...seniorSignatures]],
  ['Pacts', pacts],
  ['Mergers', mergers],
];
const groupSizes = new Map(tableRows(section(source, '6.1'))
  .filter(([, count]) => NUMBER.test(count))
  .map(([label, count]) => [label.split(' (')[0], count]));
for (const [label, rows] of cardGroups) {
  if (rows.length !== Number(groupSizes.get(label))) {
    throw new Error(`Doc 58 ${label} count changed: found ${rows.length}, expected ${groupSizes.get(label)}`);
  }
}
const cardIds = cardGroups.flatMap(([, rows]) => rows).map((_, index) => String(index + 1));

const eventRows = ['7.2', '7.3', '7.4', '7.5'].flatMap(heading =>
  tableRows(section(source, heading)).filter(row => EVENT_ID.test(row[heading === '7.3' ? 1 : 0]))
    .map(row => [row[heading === '7.3' ? 1 : 0], heading === '7.4' || heading === '7.5' ? null : row[3]]));

// The row shorthand nests some pickers; the choice opens the picker. P2 and PP5 instead
// offer three distinct priced or destination actions directly, before the pass option.
const inlineChoices = { P2: 4, PP5: 4 };
const directExit = /^(?:Admire it|Back away slowly|Close it|Decline|Ignore|Keep(?: it)?|Leave(?: it)?|No|Opt out|Pass|Point and leave|Postpone|Refuse|Skip|Stay inside|Walk on|Walk past|Watch)$/;
const effectfulExit = new Set(['B5', 'P5', 'M10', 'M18', 'M21', 'SS1', 'PP1', 'PP3', 'PP4']);

function choiceCount(id, outcomeText) {
  if (inlineChoices[id]) return inlineChoices[id];
  if (!outcomeText) return 2;
  const choices = outcomeText.split(' · ');
  const last = choices.at(-1).trim();
  return choices.length + Number(effectfulExit.has(id) || !directExit.test(last));
}

const eliteSection = section(source, '8.2');
const eliteRows = tableRows(eliteSection).filter(([, day10, day20]) => day10?.includes(' · ') && day20?.includes(' · '));
const eliteHeader = tableRows(eliteSection).find(([rival]) => rival === 'Rival');
const eliteDays = eliteHeader.slice(1).map(label => label.match(/^Day (\d+)$/)?.[1]);
if (eliteRows.length !== rivalIds.length || eliteDays.some(day => !day)) throw new Error('Cannot map the Doc 58 elite table to the rival chapters');
const roaming = [...eliteSection.matchAll(/^- \*\*(.+?)\*\* \(/gm)];
const eliteIds = [
  ...rivalIds.flatMap(id => eliteDays.map(day => `${id}:${day}`)),
  ...roaming.map(([, name]) => `ambush:${slug(name)}`),
];
const ceoRows = tableRows(section(source, '8.3')).filter(([, , phase1, phase2]) => phase1?.includes(':') && phase2?.includes(':'));
if (ceoRows.length !== rivalIds.length) throw new Error('Cannot map the Doc 58 CEO table to the rival chapters');

const limits = {
  rival: { name: 32, tagline: 90, ceo: 32, ceoTitle: 32, dossier: 140 },
  card: { name: 22, evolvedName: 22, flavour: 90 },
  event: { title: 32, setup: 140 },
  elite: { name: 32, trait: 32, intro: 120 },
  ceo: { intro: 120, phase2: 120, phase3: 120, defeat: 120, victory: 120 },
};
const exitLabel = /^(?:Admire|Back away|Close|Decline|Give directions and leave|Ignore|Keep|Leave|Opt out|Pass|Postpone|Refuse|Skip|Stay|Walk|Watch)\b/;
const failures = [];

function keys(value, expected, at) {
  const actual = typeof value === 'object' && value !== null && !Array.isArray(value) ? Object.keys(value) : [];
  const missing = expected.filter(key => !actual.includes(key));
  const extra = actual.filter(key => !expected.includes(key));
  if (missing.length) failures.push(`${at}: missing ${missing.join(', ')}`);
  if (extra.length) failures.push(`${at}: unexpected ${extra.join(', ')}`);
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function line(value, max, at, empty = false) {
  if (typeof value !== 'string' || (!empty && !value) || value.trim() !== value
    || /[\r\n\t]|\s{2}|\uFFFD|\b(?:TODO|TBD|lorem ipsum)\b/i.test(value)) {
    failures.push(`${at}: expected ${empty ? 'optional' : 'non-empty'} text on a single line`);
  } else if ([...value].length > max) {
    failures.push(`${at}: ${[...value].length} characters exceeds ${max}`);
  }
}

function lines(value, count, max, at) {
  if (!Array.isArray(value) || value.length !== count) {
    failures.push(`${at}: expected ${count} lines, found ${Array.isArray(value) ? value.length : 'a non-array'}`);
  }
  const items = Array.isArray(value) ? value : [];
  items.forEach((item, index) => line(item, max, `${at}[${index}]`));
  return items;
}

function textFields(value, fieldLimits, at, { extra = [], optional = [] } = {}) {
  const entry = keys(value, [...Object.keys(fieldLimits), ...extra], at);
  for (const [field, max] of Object.entries(fieldLimits)) {
    line(entry[field], max, `${at}.${field}`, optional.includes(field));
  }
  return entry;
}

try {
  const copy = keys(JSON.parse(read('docs/copy/competitor-analysis.json')),
    ['schemaVersion', 'rivals', 'cards', 'events', 'elites', 'ceos', 'report'], 'root');
  if (copy.schemaVersion !== 1) failures.push('schemaVersion: expected 1');

  const rivals = keys(copy.rivals, rivalIds, 'rivals');
  const cards = keys(copy.cards, cardIds, 'cards');
  const eventIds = eventRows.map(([id]) => id);
  const events = keys(copy.events, eventIds, 'events');
  if (Object.keys(events).length === eventIds.length && Object.keys(events).some((id, index) => id !== eventIds[index])) {
    failures.push('events: use the order in Doc 58 §7');
  }
  const elites = keys(copy.elites, eliteIds, 'elites');
  const ceos = keys(copy.ceos, rivalIds, 'ceos');
  const report = keys(copy.report, ['headlines', 'stopLines'], 'report');

  for (const id of rivalIds) {
    const at = `rivals.${id}`;
    const rival = textFields(rivals[id], limits.rival, at, { extra: ['beats'] });
    lines(rival.beats, 3, 120, `${at}.beats`);
    textFields(ceos[id], limits.ceo, `ceos.${id}`);
  }
  for (const id of cardIds) {
    const active = Number(id) <= cardGroups[0][1].length;
    const card = textFields(cards[id], limits.card, `cards.${id}`, { optional: active ? [] : ['evolvedName'] });
    if (!active && card.evolvedName !== '') failures.push(`cards.${id}.evolvedName: only actives evolve`);
    if (typeof card.flavour === 'string' && card.flavour.trim().split(/\s+/u).length > 12) {
      failures.push(`cards.${id}.flavour: exceeds the 12-word card line limit`);
    }
  }
  for (const [id, outcomeText] of eventRows) {
    const at = `events.${id}`;
    const event = textFields(events[id], limits.event, at, { extra: ['choices', 'results'] });
    const count = choiceCount(id, outcomeText);
    const choices = lines(event.choices, count, 36, `${at}.choices`);
    lines(event.results, count, 110, `${at}.results`);
    if (new Set(choices).size !== choices.length) failures.push(`${at}.choices: repeated label`);
    if (!exitLabel.test(choices.at(-1) ?? '')) failures.push(`${at}.choices: final choice must let the player pass`);
  }
  for (const id of eliteIds) textFields(elites[id], limits.elite, `elites.${id}`);
  const headlines = lines(report.headlines, 12, 32, 'report.headlines');
  const stopLines = lines(report.stopLines, 6, 120, 'report.stopLines');

  if (failures.length) throw new Error(failures.join('\n'));
  const total = rivalIds.length + cardIds.length + eventRows.length + eliteIds.length + ceoRows.length
    + headlines.length + stopLines.length;
  console.log(`PASS: ${total} entries`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

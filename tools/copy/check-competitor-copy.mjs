import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
const readJson = file => JSON.parse(read(file));
const source = read('docs/58_COMPETITOR_ANALYSIS_V2.md');
const legacy = read('docs/54_ADVENTURER_MODE.md');
const runtime = file => readJson(`src/v04/content/siteVisit/siteVisit${file}.json`);
const runtimeEvents = runtime('Events');
const runtimeCards = runtime('Cards');
const runtimeCardText = runtime('CardText');
const runtimeRivals = runtime('Rivals');
const eventById = new Map(runtimeEvents.events.map(event => [event.id, event]));
const cardById = new Map(runtimeCards.cards.map(card => [card.id, card]));
const { holds, prefix } = readJson('tools/copy/competitor-copy-holds.json');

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
    .map(row => row[heading === '7.3' ? 1 : 0]));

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
// The round 2 button cap applies to newly authored labels. These retained
// round 1 lines are outside this pass and keep their original 36-character cap.
const retainedLongLabels = {
  'L6:0': 'Fight the Mimic Accountant',
  'M16:1': 'Give directions and leave',
  'M18:0': 'Enter the authorised door',
  'BR2:1': 'Pay the caretaker · 30 cash',
  'UN1:1': 'Return the parcel to sender',
  'UN4:0': 'Pay for delivery · 20 cash',
  'SS5:0': 'Raise attack, lower defence',
  'SS5:1': 'Raise defence, lower speed',
};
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
    || /[\r\n\t]|\s{2}|\uFFFD|\b(?:TODO|TBD|lorem|ipsum|placeholder)\b|XXX/i.test(value)) {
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

const numberValues = value => (String(value ?? '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

function exactNumbers(value, expected, at) {
  const actual = numberValues(value);
  if (actual.join() !== expected.join()) {
    failures.push(`${at}: numbers [${actual}] should be [${expected}]`);
  }
}

function allowedNumbers(value, required, allowed, at) {
  const actual = numberValues(value);
  if (required.some(number => !actual.includes(number)) || actual.some(number => !allowed.includes(number))) {
    failures.push(`${at}: expected ${required.join(', ')} and allowed ${allowed.join(', ')}, found ${actual.join(', ')}`);
  }
}

function nameLine(value, at) {
  if (/\d/.test(value ?? '')) failures.push(`${at}: number in a name`);
}

function matchRuntimeEvent(id, event, at, added, isPrize = false) {
  const target = eventById.get(id);
  if (!target) {
    failures.push(`${at}: no runtime event`);
    return;
  }
  const secret = Number(target.kind === 'secret');
  const count = target.choices.length + secret - Number(Boolean(added));
  const choices = lines(event.choices, count, isPrize ? 24 : 36, `${at}.choices`);
  lines(event.results, count, 110, `${at}.results`);
  choices.forEach((choice, index) => {
    if (!isPrize && typeof choice === 'string' && [...choice].length > 24 && choice !== retainedLongLabels[`${id}:${index}`]) {
      failures.push(`${at}.choices[${index}]: new button label exceeds 24 characters`);
    }
  });
  if (new Set(choices).size !== choices.length) failures.push(`${at}.choices: repeated label`);
  const exit = secret ? choices.at(-1) : choices[target.choices.findIndex(choice => choice.walk)];
  const exitInAddition = added && target.choices.at(-1)?.walk;
  if (!exitInAddition && !exitLabel.test(exit ?? '')) failures.push(`${at}.choices: missing the runtime pass option`);
}

const prizeIds = runtimeEvents.events.filter(event => event.prize).map(event => event.id);
const additions = Object.keys(prefix).filter(id => eventById.get(id)?.kind !== 'secret');
const boardroomSource = read('src/v04/engine/siteVisit.ts');
const boardroom = name => Number(boardroomSource.match(new RegExp(`\\b${name}: (\\d+(?:\\.\\d+)?)`))?.[1]);
const capFallback = Number(boardroomSource.match(/case 'card': if \(!giveCopy\(v, o.id\)\) \{ v.cash \+= (\d+)/)?.[1]);

function checkEventAdditions(copy) {
  const newChoices = keys(copy.eventChoiceAdditions, additions, 'eventChoiceAdditions');
  for (const id of additions) {
    const at = `eventChoiceAdditions.${id}`;
    const entry = textFields(newChoices[id], { label: 24, result: 110 }, at, { extra: ['choiceIndex'] });
    const target = eventById.get(id)?.choices;
    if (!target || entry.choiceIndex !== target.length - 1) {
      failures.push(`${at}: expected the last choice in runtime order`);
      continue;
    }
    const choice = target[entry.choiceIndex];
    if (choice.walk && !exitLabel.test(entry.label ?? '')) failures.push(`${at}: expected a walk-past choice`);
    const pact = choice.outcomes.flatMap(outcome => outcome.ops).find(op => op.op === 'pact');
    const effects = cardById.get(pact?.id)?.passive ?? [];
    const odds = effects.flatMap(effect => [effect.pct, effect.days].filter(value => typeof value === 'number').map(Math.abs));
    exactNumbers(entry.result, odds, `${at}.result`);
  }

  const prizes = keys(copy.prizeEvents, prizeIds, 'prizeEvents');
  const tiers = ['small', 'medium', 'large', 'blank'];
  const odds = tiers.map(id => Math.round(runtimeEvents.prizes.tiers.find(tier => tier.id === id)?.p * 100));
  for (const id of prizeIds) {
    const at = `prizeEvents.${id}`;
    const event = textFields(prizes[id], limits.event, at, { extra: ['choices', 'results'] });
    matchRuntimeEvent(id, event, at, null, true);
    exactNumbers(event.results?.[0], [...odds, 2], `${at}.results[0]`);
  }

  const sourceOutcomes = Object.fromEntries(runtimeEvents.events.flatMap(event => {
    const choices = Object.fromEntries(event.choices.flatMap((choice, index) => {
      const outcomes = Object.fromEntries(choice.outcomes.flatMap((outcome, branch) => outcome.line ? [[branch, outcome]] : []));
      return Object.keys(outcomes).length ? [[index, outcomes]] : [];
    }));
    return Object.keys(choices).length ? [[event.id, choices]] : [];
  }));
  const allOutcomes = keys(copy.eventOutcomeLines, Object.keys(sourceOutcomes), 'eventOutcomeLines');
  let count = 0;
  for (const [id, sourceChoices] of Object.entries(sourceOutcomes)) {
    const choices = keys(allOutcomes[id], Object.keys(sourceChoices), `eventOutcomeLines.${id}`);
    for (const [index, sourceBranches] of Object.entries(sourceChoices)) {
      const at = `eventOutcomeLines.${id}.${index}`;
      const branches = keys(choices[index], Object.keys(sourceBranches), at);
      const cost = eventById.get(id).choices[index].cost ?? {};
      for (const [branch, outcome] of Object.entries(sourceBranches)) {
        count++;
        const result = branches[branch];
        const key = `${at}.${branch}`;
        line(result, 90, key);
        const ops = outcome.ops.flatMap(op => [op, ...(op.win ?? [])]);
        const amounts = ops.flatMap(op => [op.n, op.pct, op.v, op.days, op.fights]
          .filter(value => typeof value === 'number').map(Math.abs));
        if (ops.some(op => op.op === 'card')) amounts.push(capFallback);
        if (cost.redTape) amounts.push(cost.redTape);
        if (cost.cash && eventById.get(id).kind !== 'merchant') amounts.push(cost.cash);
        // Singular card/level picks can be spelled out. Other actual quantities
        // must be present and unowned numbers must not be added to the payout.
        const allowed = [...new Set([...amounts, ...(ops.some(op => ['pick', 'levelActive'].includes(op.op)) ? [1] : [])])];
        allowedNumbers(result, [...new Set(amounts.filter(value => value !== 1))], allowed, key);
      }
    }
  }
  return count;
}

function checkPreviewNumbers(copy) {
  // These preview lines were revised against their mechanics rather than the
  // old text checked by the apply tool. Validate the exact exception values.
  const choice = (id, index) => eventById.get(id).choices[index];
  const suggestion = choice('M1', 0).outcomes;
  const vault = choice('GC3', 0).outcomes;
  const deposit = choice('L4', 1).outcomes[0].ops.find(op => op.op === 'cash');
  const against = [
    [copy.ceos?.ossuary?.intro, [Math.round((1 - boardroom('objectionSkill')) * 100)], 'ceos.ossuary.intro'],
    [copy.ceos?.holdings?.intro, [Math.round((1 - boardroom('diligenceHit')) * 100)], 'ceos.holdings.intro'],
    [copy.events?.L4?.choices?.[1], [Math.abs(deposit.n)], 'events.L4.choices[1]'],
    [copy.events?.M1?.results?.[0], [...suggestion.map(outcome => Math.round(outcome.p * 100)), suggestion[1].ops[0].pct],
      'events.M1.results[0]'],
    [copy.events?.GC3?.results?.[0], [...vault.map(outcome => Math.round(outcome.p * 100)), vault[1].ops[0].win[0].n],
      'events.GC3.results[0]'],
  ];
  for (const [value, expected, at] of against) exactNumbers(value, expected, at);
}

// The old card descriptions omit or predate these mechanics. These quantities
// are audited against the skill and monster hooks in engine/battle.ts, the
// visit rules in siteVisit.ts and the card data. Keep their written order.
const cardNumbers = {
  throwing_stars: [2, 2, 6, 35, 42],
  fireball: [3, 110, 40],
  chain_lightning: [3, 2, 6, 60, 1],
  ice_shard: [3, 80, 25, 57, 50],
  poison_cloud: [4, 4, 25, 1],
  meteor: [6, 120, 1],
  paper_cut: [2, 4, 15, 7],
  shredder: [4, 6, 12, 20, 6],
  coffee_spill: [3, 70, 50],
  hold_music: [4, 30, 300],
  audit_trail: [3, 50, 25, 3],
  open_door_policy: [10, 100],
  business_class: [2, 1],
  inbox_zero: [1],
  synergy_consultant: [2, 3, 25],
  burnout_culture: [25, 3, 1, 1],
  unpaid_intern: [2],
  sen_barbarian: [25, 50],
  sen_mage: [1, 5],
  golden_parachute: [1, 40, 15],
  zero_hours_contract: [25, 50],
  burnout: [2, 3, 2],
  paper_trail: [8],
  star_performer: [2],
};
const traitNumbers = {
  'brimstone:10': [3, 20],
  'brimstone:20': [25, 1],
  'undertow:10': [3],
  'undertow:20': [50],
  'ossuary:10': [3, 220],
  'ossuary:20': [50],
  'gildmaw:10': [3, 1],
  'gildmaw:20': [6, 12],
  'slagworks:10': [1],
  'slagworks:20': [180, 3],
  'spire:10': [3, 20, 2],
  'spire:20': [3, 1, 160],
  'pandemonium:10': [3, 40, 1],
  'pandemonium:20': [3, 25, 3],
  'holdings:10': [3, 20, 2],
  'holdings:20': [3, 1],
  'ambush:the_auditor': [50],
  'ambush:the_mystery_mimic': [50],
  'ambush:health_and_safety': [60, 3],
  'ambush:the_recruiter': [3, 1],
  'ambush:the_reorg': [3, 25, 3],
  'ambush:the_night_shift': [3],
};

function checkRulesCopy(copy) {
  const rulesCards = Object.fromEntries(Object.entries(runtimeCardText.cards).filter(([, card]) => card.effect || card.evolvedFlavor));
  const cards = keys(copy.cardText, Object.keys(rulesCards), 'cardText');
  let count = 0;
  for (const [id, runtimeText] of Object.entries(rulesCards)) {
    const at = `cardText.${id}`;
    if (!cardById.has(id)) failures.push(`${at}: no runtime card mechanics`);
    const fields = {};
    if (runtimeText.effect) fields.effect = 110;
    if (runtimeText.evolvedFlavor) fields.evolvedFlavor = 90;
    const card = textFields(cards[id], fields, at);
    count += Object.keys(fields).length;
    if (fields.effect) exactNumbers(card.effect, cardNumbers[id] ?? numberValues(runtimeText.effect), `${at}.effect`);
    if (fields.evolvedFlavor && (typeof card.evolvedFlavor === 'string' && card.evolvedFlavor.trim().split(/\s+/u).length > 12)) {
      failures.push(`${at}.evolvedFlavor: exceeds the 12-word card line limit`);
    }
  }
  const sets = keys(copy.policySets, Object.keys(runtimeCardText.sets), 'policySets');
  for (const [id, set] of Object.entries(runtimeCardText.sets)) {
    const at = `policySets.${id}`;
    if (!(id in runtimeCards.sets)) failures.push(`${at}: no runtime policy set`);
    const policy = textFields(sets[id], { name: 32 }, at, { extra: ['tiers'] });
    nameLine(policy.name, `${at}.name`);
    const tiers = lines(policy.tiers, set.tiers.length, 110, `${at}.tiers`);
    set.tiers.forEach((source, index) => exactNumbers(tiers[index], numberValues(source), `${at}.tiers[${index}]`));
  }
  const eliteKeys = [
    ...runtimeRivals.rivals.flatMap(rival => rival.elites.map(elite => `${rival.id}:${elite.day}`)),
    ...runtimeRivals.ambush.map(elite => `ambush:${slug(elite.name)}`),
  ];
  const traits = keys(copy.eliteTraits, eliteKeys, 'eliteTraits');
  for (const id of eliteKeys) {
    line(traits[id], 110, `eliteTraits.${id}`);
    exactNumbers(traits[id], traitNumbers[id] ?? [], `eliteTraits.${id}`);
  }
  return count;
}

function checkRivalCopy(copy) {
  const rivalKeys = runtimeRivals.rivals.map(rival => rival.id);
  const rivals = keys(copy.rivalDetails, rivalKeys, 'rivalDetails');
  const ceos = keys(copy.ceoDetails, rivalKeys, 'ceoDetails');
  const ruleNumbers = {
    lights_off: [1],
    aide_returns: [2, boardroom('phaseAt')],
    objection: [Math.round((1 - boardroom('objectionSkill')) * 100)],
    margin_call: [boardroom('serviceCharge')],
    rollback: [1],
    no_departments: [],
    please_hold: [Math.round((1 - boardroom('holdSpeed')) * 100)],
    due_diligence: [Math.round((1 - boardroom('diligenceHit')) * 100)],
  };
  for (const rival of runtimeRivals.rivals) {
    const at = `rivalDetails.${rival.id}`;
    const details = textFields(rivals[rival.id], { short: 32, trade: 42, personality: 48 }, at, { extra: ['signs', 'gossip'] });
    nameLine(details.short, `${at}.short`);
    lines(details.gossip, rival.gossip.length, 120, `${at}.gossip`);
    const signs = lines(details.signs, rival.signs.length, 28, `${at}.signs`);
    signs.forEach((sign, index) => {
      const k = `${at}.signs[${index}]`;
      const count = String(sign ?? '').split(/\s+/u).filter(Boolean).length;
      if (count < 2 || count > 5) failures.push(`${k}: expected two to five words`);
      nameLine(sign, k);
    });

    const bossAt = `ceoDetails.${rival.id}`;
    const boss = textFields(ceos[rival.id], { star: 110 }, bossAt, { extra: ['phases', 'rule'] });
    exactNumbers(boss.star, numberValues(rival.star.text), `${bossAt}.star`);
    if (!Array.isArray(boss.phases) || boss.phases.length !== rival.ceo.phases.length) {
      failures.push(`${bossAt}.phases: phase count must match the runtime`);
    }
    rival.ceo.phases.forEach((phase, index) => {
      const key = `${bossAt}.phases[${index}]`;
      const detail = textFields(boss.phases?.[index], { name: 32, hint: 110 }, key);
      nameLine(detail.name, `${key}.name`);
      const expected = rival.ceo.rule.id === 'rollback' && index === 1
        ? [boardroom('rollbackHpPct')] : numberValues(phase.hint);
      exactNumbers(detail.hint, expected, `${key}.hint`);
    });
    const rule = textFields(boss.rule, { name: 32, text: 110 }, `${bossAt}.rule`);
    exactNumbers(rule.text, ruleNumbers[rival.ceo.rule.id] ?? numberValues(rival.ceo.rule.text), `${bossAt}.rule.text`);
  }

  const special = keys(copy.specialFoes, ['nemesis', 'acting'], 'specialFoes');
  textFields(special.nemesis, { kicker: 32, quote: 120, traitText: 110 }, 'specialFoes.nemesis');
  textFields(special.acting, { title: 32, quote: 120 }, 'specialFoes.acting');
  const premises = keys(copy.premises, Object.keys(runtimeRivals.biomes), 'premises');
  for (const [id, name] of Object.entries(premises)) {
    line(name, 32, `premises.${id}`);
    // Level B13 is the existing canonical name, not a new numeric label.
    if (name !== runtimeRivals.biomes[id]) nameLine(name, `premises.${id}`);
  }
}

try {
  const copy = keys(JSON.parse(read('docs/copy/competitor-analysis.json')),
    ['schemaVersion', 'rivals', 'cards', 'events', 'elites', 'ceos', 'report',
      'eventChoiceAdditions', 'prizeEvents', 'eventOutcomeLines', 'cardText', 'policySets', 'eliteTraits',
      'rivalDetails', 'ceoDetails', 'specialFoes', 'premises', 'doorWalkLines'], 'root');
  if (copy.schemaVersion !== 1) failures.push('schemaVersion: expected 1');
  if (Object.keys(holds).length) failures.push('Round 2 has unresolved review holds');

  const rivals = keys(copy.rivals, rivalIds, 'rivals');
  const cards = keys(copy.cards, cardIds, 'cards');
  const eventIds = eventRows;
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
    nameLine(card.name, `cards.${id}.name`);
    nameLine(card.evolvedName, `cards.${id}.evolvedName`);
    if (!active && card.evolvedName !== '') failures.push(`cards.${id}.evolvedName: only actives evolve`);
    if (typeof card.flavour === 'string' && card.flavour.trim().split(/\s+/u).length > 12) {
      failures.push(`cards.${id}.flavour: exceeds the 12-word card line limit`);
    }
  }
  for (const id of eventRows) {
    const at = `events.${id}`;
    const event = textFields(events[id], limits.event, at, { extra: ['choices', 'results'] });
    matchRuntimeEvent(id, event, at, additions.includes(id));
  }
  for (const id of eliteIds) textFields(elites[id], limits.elite, `elites.${id}`);
  const headlines = lines(report.headlines, 12, 32, 'report.headlines');
  const stopLines = lines(report.stopLines, 6, 120, 'report.stopLines');
  const outcomes = checkEventAdditions(copy);
  const cardRules = checkRulesCopy(copy);
  checkRivalCopy(copy);
  checkPreviewNumbers(copy);
  const doorWalkLines = Array.isArray(copy.doorWalkLines) ? copy.doorWalkLines : [];
  if (doorWalkLines.length < 5 || doorWalkLines.length > 8) failures.push('doorWalkLines: expected 5–8 lines');
  doorWalkLines.forEach((text, index) => {
    const at = `doorWalkLines[${index}]`;
    line(text, 90, at);
    if (/server closet|supply bunker|washroom|archive|war room/i.test(text)) failures.push(`${at}: names a secret room`);
    exactNumbers(text, [], at);
  });

  if (failures.length) throw new Error(failures.join('\n'));
  const original = rivalIds.length + cardIds.length + eventRows.length + eliteIds.length + ceoRows.length
    + headlines.length + stopLines.length;
  const expansion = additions.length + prizeIds.length + outcomes + cardRules + Object.keys(copy.policySets).length
    + Object.keys(copy.eliteTraits).length + Object.keys(copy.ceoDetails).length + Object.keys(copy.specialFoes).length
    + Object.keys(copy.premises).length + doorWalkLines.length
    + Object.values(copy.rivalDetails).reduce((count, rival) => count + 1 + rival.signs.length + rival.gossip.length, 0);
  console.log(`PASS: ${original + expansion} entries (${original} original, ${expansion} additions)`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

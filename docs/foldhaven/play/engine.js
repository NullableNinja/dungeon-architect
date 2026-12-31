/*
 * Foldhaven • Enterprise playtest only. No storage, live wallet or DOM access.
 * Time is an absolute millisecond stamp. Rates are Enterprise Revenue per minute.
 * Tick while open and on resume. Keep the returned state, never add income in UI.
 * Two supervised vats produce 120/min. Shipping gel diverts 30/min in sales.
 * Manual batches and expedited signing bonuses compress the opening for testing.
 */
(function (root) {
  'use strict';

  const key = 'foldhaven.enterprise.demo.v1';
  const minute = 60_000;
  const offlineCap = 8 * 60 * minute;
  const maxCash = 1_000_000_000_000;
  const modes = ['absorb', 'subsidiary'];
  const orders = Object.freeze([
    ['foundry', 'Foundry repairs', 10, 'You'],
    ['tram', 'Public tram heat shields', 15, 'Unserved'],
    ['night', 'Night shift cooling', 10, 'Lowchimney'],
    ['school', 'School boiler', 10, 'Lowchimney'],
    ['kiln', 'Kiln district', 10, 'Lowchimney'],
    ['glass', 'Glassworks gauges', 15, 'Sootglen'],
    ['pump', 'Pump house instruments', 15, 'Sootglen'],
    ['meters', 'Furnace district meters', 15, 'Sootglen']
  ].map(([id, name, count, holder]) => Object.freeze({id, name, count, holder})));
  const orderOf = id => orders.find(o => o.id === id);
  const count = ids => ids.reduce((sum, id) => sum + orderOf(id).count, 0);
  const awarded = (s, id) => s.won.includes(id);
  const outstanding = (s, holder) =>
    orders.filter(o => o.holder === holder && !awarded(s, o.id)).map(o => o.id);
  const int = (n, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max;
  const sameList = (a, b) => Array.isArray(a) && a.length === b.length && b.every((x, i) => a[i] === x);

  // "won" includes acquired orders. The receipt distinguishes purchased from earned.
  function create(now = Date.now()) {
    if (!int(now)) throw new RangeError('Expected a millisecond timestamp.');
    return {
      version: 1, at: now, carry: 0, rev: 0, cash: 0,
      batches: 0, vats: 1, auto: false, branch: false, gel: false,
      won: [], upgrades: 0, deed: null, receipts: [], clues: ['salvage_invoice']
    };
  }

  function view(s) {
    const owned = count(s.won);
    const earned = owned - (s.deed ? count(s.receipts[0].orders) : 0);
    const low = count(outstanding(s, 'Lowchimney'));
    const soot = count(outstanding(s, 'Sootglen'));
    const open = 100 - owned - low - soot;
    const night = awarded(s, 'night');
    const base = !s.branch ? 0 : !night ? 25 : [50, 55, 70, 85, 100][s.upgrades];
    const capacity = Math.min(100, base + (s.deed === 'absorb' ? 5 : 0));
    const served = Math.min(owned, capacity);
    const rate = 2 * served;
    const farmRate = s.auto ? (s.gel ? 90 : 120) : 0;
    const expansionSlots = !night ? 0 : Math.min(100 - capacity, s.upgrades ? 15 : 5);
    return {
      owned, earned, low, soot, open, capacity, served, queued: owned - served,
      rate, farmRate, totalRate: farmRate + rate, batchValue: s.vats * 100,
      expansionCost: expansionSlots ? (s.upgrades ? 100 : 50) : 0,
      expansionSlots, lab: s.deed === 'subsidiary'
    };
  }

  // Fractional units are kept in integer 1/60000ths. A clock rewind freezes
  // payout until the old watermark. A long absence discards all excess time.
  function tick(s, now = Date.now()) {
    if (!int(now) || now <= s.at) return s;
    const elapsed = Math.min(offlineCap, now - s.at);
    const production = elapsed * view(s).totalRate + s.carry;
    return {
      ...s, at: now,
      cash: Math.min(maxCash, s.cash + Math.floor(production / minute)),
      carry: production % minute
    };
  }

  function option(s, id) {
    const v = view(s);
    const item = orderOf(id);
    function terms(label, cost, reward, blocked, message) {
      const reason = blocked || (cost > s.cash && 'Need ' + (cost - s.cash) + ' more revenue.');
      return {id, label, cost, reward, ok: !reason, message: reason || message};
    }
    if (item && awarded(s, id)) return terms(item.name, 0, 0, 'Already yours.');
    switch (id) {
      case 'batch':
        return terms('Sell a batch', 0, v.batchValue, s.cash > maxCash - v.batchValue && 'The safe is full.',
          'Fresh gel sold for ' + v.batchValue + '.');
      case 'vat':
        return terms('Add a vat', 100, 0, s.vats > 1 ? 'Both vats are running.' : !s.batches && 'Sell your first batch.',
          'Two vats. Each batch now earns 200.');
      case 'automate':
        return terms('Hire a supervisor', 100, 0, s.auto ? 'Your supervisor is on duty.' : s.vats < 2 && 'Add a second vat.',
          'Your crew earns 120 per minute while you explore.');
      case 'charter':
        return terms('Open Cinderpeak', 200, 0, s.branch ? 'The foundry is open.' : !s.auto && 'Hire a supervisor.',
          'Foundry open. Ten local contracts secured.');
      case 'route':
        return terms(s.gel ? 'Sell surplus gel' : 'Ship magma gel', 0, 0, !s.branch && 'Open Cinderpeak first.',
          s.gel ? 'Surplus sales restored. The farm earns 120 per minute.' :
            'Cart dispatched. The farm now earns 90 per minute.');
      case 'expand':
        return terms('Add ' + v.expansionSlots + ' slots', v.expansionCost, 0,
          !awarded(s, 'night') ? 'Win night shift cooling first.' : !v.expansionSlots && 'Maximum district capacity.',
          'Service capacity increased to ' + (v.capacity + v.expansionSlots) + '.');
      case 'tram':
        return terms('Supply the tram', 0, 900, v.capacity < 25 && 'Charter the foundry first.',
          'Tram shields fitted. 15 contracts and a 900 signing bonus.');
      case 'night':
        return terms(s.gel ? 'Deliver cooling gel' : 'Install backup pump', s.gel ? 0 : 200, 1000,
          !awarded(s, 'tram') && 'Supply the public tram first.',
          'Cooling secured. 10 contracts, 25 slots and a 1,000 signing bonus.');
    }
    const blocked = !awarded(s, 'night') && 'Win night shift cooling first.';
    switch (id) {
      case 'school':
        return terms('Test the school boiler', 100, 0, blocked, 'School boiler certified. Ten more contracts.');
      case 'kiln':
        return terms('Cast the kiln housings', 150, 0, blocked, 'Kiln district supplied. Ten more contracts.');
      case 'glass':
        return terms('Calibrate the gauges', 100, 0, blocked, 'Ada signs off on the glassworks. 15 more contracts.');
      case 'pump':
        return terms(v.lab ? 'Use Bram’s certificate' : 'Fit redundant gauges', v.lab ? 0 : 200, 0, blocked,
          'Pump house certified. 15 more contracts.');
      case 'meters':
        return terms(s.gel ? 'Cool with magma gel' : 'Fit heat shields', s.gel ? 50 : 150, 0, blocked,
          'Furnace meters installed. 15 more contracts.');
      default:
        return terms('Unavailable', 0, 0, 'That action is unavailable.');
    }
  }

  // A quote is a preview. A stored deed contains the original beneficiaries,
  // the orders actually transferred and the signed terms, never a second share tally.
  function quote(s, mode) {
    const v = view(s);
    const ids = outstanding(s, 'Lowchimney');
    const price = 600 + 30 * v.low;
    const owned = v.owned + v.low;
    const capacity = Math.min(100, v.capacity + (mode === 'absorb' && !s.deed ? 5 : 0));
    const served = Math.min(owned, capacity);
    const rate = served * 2;
    const reason = s.deed ? 'The Lowchimney deed is already signed.' :
      !modes.includes(mode) ? 'Choose an ownership option.' :
      v.earned < 25 ? 'Earn 25 local contracts first.' :
      !awarded(s, 'night') ? 'Win night shift cooling first.' :
      s.cash < price ? 'Need ' + (price - s.cash) + ' more revenue.' : '';
    return {
      kind: 'lowchimney', rev: s.rev, mode, ok: !reason,
      // Even at full capacity, swapping the choice requires a fresh preview.
      stamp: reason ? null : [s.rev, mode, ...ids].join('/'),
      message: reason || (mode === 'absorb' ? 'Pool equipment for five local slots.' :
        awarded(s, 'pump') ? 'The pump house is already yours. No lab orders remain.' :
        'Bram can certify the pump house order.'),
      price, count: v.low, orders: ids, owned, capacity, served, queued: owned - served,
      rate, payback: rate > v.rate ? Math.ceil(price / (rate - v.rate)) : null
    };
  }

  function evidence(s) {
    const clues = ['salvage_invoice'];
    if (s.deed) clues.push('pressure_log');
    if (awarded(s, 'school')) clues.push('school_claim');
    // The municipal inspection makes comparison available even without a takeover.
    if (s.won.length === orders.length) clues.push('paired_stamp');
    return clues;
  }

  function act(s, action, now = Date.now()) {
    const fail = message => ({ok: false, state: s, message});
    if (!int(now)) return fail('Invalid game time.');
    const draft = tick(s, now);
    const next = {...draft, rev: s.rev + 1};
    let message;
    if (action && typeof action === 'object') {
      const q = quote(draft, action.mode);
      if (!q.ok) return fail(q.message);
      // Time accrual alone does not change a quote. Bids, other acquisitions
      // and any other committed action advance the revision and invalidate it.
      const fields = ['kind','stamp','rev','price','count','owned','capacity','served','queued','rate','payback'];
      if (!action.ok || !sameList(action.orders, q.orders) || fields.some(k => action[k] !== q[k])) {
        return fail('Terms changed. Review the new deed.');
      }
      next.cash -= q.price;
      next.deed = q.mode;
      next.won = [...s.won, ...q.orders];
      next.receipts = [{
        id: 'cinderpeak.lowchimney', rev: next.rev, mode: q.mode,
        price: q.price, orders: q.orders, clue: 'pressure_log'
      }];
      message = q.mode === 'absorb' ? 'Lowchimney joins the foundry. Equipment pooled.' :
        'Lowchimney keeps its name. Bram runs the pressure lab.';
    } else {
      const opt = option(draft, action);
      if (!opt.ok) return fail(opt.message);
      next.cash = Math.min(maxCash, next.cash - opt.cost + opt.reward);
      switch (action) {
        case 'batch': next.batches++; break;
        case 'vat': next.vats++; break;
        case 'automate': next.auto = true; break;
        case 'charter': next.branch = true; next.won = ['foundry']; break;
        case 'route': next.gel = !s.gel; break;
        case 'expand': next.upgrades++; break;
        default: next.won = [...s.won, action];
      }
      message = opt.message;
    }
    next.clues = evidence(next);
    return {ok: true, state: next, message};
  }

  // This disposable midgame start is built from real commands, never a payout
  // added onto a current company. UI asks before replacing an existing save.
  function fixture(now = Date.now()) {
    return ['batch', 'vat', 'batch', 'automate', 'batch', 'charter', 'tram', 'route', 'night']
      .reduce((s, id) => act(s, id, now).state, create(now));
  }

  function encode(s) { return JSON.stringify(s); }

  // Reject bad or future data. The caller must preserve the raw string and ask
  // before reset. No imports from, migrations of, or writes to production saves.
  function decode(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 8192) return null;
      const s = JSON.parse(raw);
      if (!s || s.version !== 1 || !int(s.at) || !int(s.carry, minute - 1) ||
          !int(s.rev) || !int(s.cash, maxCash) || !int(s.batches, s.rev) ||
          ![1,2].includes(s.vats) || !int(s.upgrades, 4) ||
          ![s.auto, s.branch, s.gel].every(flag => typeof flag === 'boolean') ||
          ![null, ...modes].includes(s.deed) ||
          !Array.isArray(s.won) || s.won.some(id => !orderOf(id)) ||
          new Set(s.won).size !== s.won.length || !Array.isArray(s.receipts) ||
          !sameList(s.clues, evidence(s))) return null;
      if ((s.vats === 2 && !s.batches) || (s.auto && s.vats !== 2) ||
          (s.branch && !s.auto) || (s.gel && !s.branch) ||
          s.branch !== !!s.won.length || (s.upgrades && !awarded(s, 'night')) ||
          !sameList(s.won.slice(0,3), ['foundry','tram','night'].slice(0,s.won.length))) return null;
      if (s.receipts.length !== Number(!!s.deed)) return null;
      if (s.deed) {
        const r = s.receipts[0];
        if (r.id !== 'cinderpeak.lowchimney' || r.mode !== s.deed ||
            r.clue !== 'pressure_log' || !int(r.rev, s.rev) || !r.rev ||
            !Array.isArray(r.orders) ||
            !sameList(r.orders, ['school','kiln'].filter(id => r.orders.includes(id))) ||
            r.price !== 600 + count(r.orders) * 30 ||
            outstanding(s, 'Lowchimney').length) return null;
      }
      // Copy only recognized keys from the persisted object.
      return Object.fromEntries(Object.keys(create(0)).map(k => [k, s[k]]));
    } catch {
      return null;
    }
  }

  const api = Object.freeze({key, offlineCap, orders, create, fixture, tick, act, option, quote, view, encode, decode});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Enterprise = api;
})(typeof window === 'object' ? window : globalThis);

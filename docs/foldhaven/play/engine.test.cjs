// Run with node --test engine.test.cjs. No build, dependency install or saved company needed.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const E = require('./engine.js');
const min = 60000;

function step(state, id, now = state.at) {
  const snapshot = E.encode(state);
  const result = E.act(state, id, now);
  assert.equal(result.ok, true, JSON.stringify(id) + ' ' + result.message);
  assert.equal(E.encode(state), snapshot, 'Prior state changed');
  assert.deepEqual(E.decode(E.encode(result.state)), result.state);
  const {owned, open, low, soot, queued, served} = E.view(result.state);
  assert.equal(owned + open + low + soot, 100);
  assert.equal(served + queued, owned);
  return result.state;
}
function run(state, ...ids) { return ids.reduce((s, id) => step(s, id), state); }
function reject(state, id, now = state.at) {
  const before = E.encode(state);
  const result = E.act(state, id, now);
  assert.equal(result.ok, false);
  assert.equal(E.encode(result.state), before);
  assert.equal(E.encode(state), before);
}
const start = ['batch','vat','batch','automate','batch','charter','tram'];
const acquire = (s, mode) => step(s, E.quote(s, mode));

test('classic browser initialization and module behavior agree without implicit storage', () => {
  const context = {window: {}};
  vm.runInNewContext(fs.readFileSync(require.resolve('./engine.js'),'utf8'),context);
  const web = context.window.Enterprise;
  assert.equal(web.key, 'foldhaven.enterprise.demo.v1');
  assert.equal(web.encode(web.fixture(0)), E.encode(E.fixture(0)));
});

test('first manual vat through both night bids with no required waiting', () => {
  let s = E.create(20);
  for (const id of ['vat','automate','route','charter','expand','tram','night','school','glass','pump','meters','foundry']) {
    reject(s, id);
  }
  s = run(s, ...start);
  assert.equal(s.cash, 1000);
  assert.equal(E.view(s).owned, 25);
  reject(s, E.quote(s, 'absorb'));
  const organic = step(s, 'night');
  assert.equal(organic.cash, 1800);
  assert.equal(E.view(organic).farmRate, 120);
  s = run(s, 'route', 'night');
  assert.deepEqual(s, E.fixture(20));
  assert.equal(s.cash, 2000);
  assert.equal(E.view(s).rate, 70);
  assert.equal(E.view(s).farmRate, 90);
  assert.equal(E.view(s).capacity, 50);
  for (const id of ['charter','vat','automate','tram','night','nonexistent','__proto__']) reject(s, id);
  assert.equal(step(s, 'batch').cash, 2200);
  const sale = step(s,'route',20+min);
  assert.equal(sale.cash,2160);
  assert.equal(E.tick(sale,20+2*min).cash,2350);
});

test('both Lowchimney options preview, transfer once, survive reload and keep distinct benefits', () => {
  for (const mode of ['absorb','subsidiary']) {
    const absorb = mode === 'absorb';
    const s = E.fixture(0);
    const q = E.quote(s, mode);
    assert.equal(q.price,1200);
    assert.equal(q.payback,absorb ? 30 : 40);
    assert.equal(q.owned,55);
    assert.equal(q.rate,absorb ? 110 : 100);
    assert.deepEqual(s,E.fixture(0));
    const bought = step(s,q);
    assert.equal(bought.cash,800);
    assert.equal(bought.deed,mode);
    assert.equal(bought.receipts.length,1);
    assert.deepEqual(bought.receipts[0].orders,['school','kiln']);
    assert.deepEqual(bought.clues,['salvage_invoice','pressure_log','school_claim']);
    const v = E.view(bought);
    assert.equal(v.owned,55);
    assert.equal(v.earned,35);
    assert.equal(v.low,0);
    assert.equal(v.soot,45);
    assert.equal(v.queued,absorb ? 0 : 5);
    assert.equal(v.served,absorb ? 55 : 50);
    assert.equal(v.rate,q.rate);
    assert.equal(v.lab,!absorb);
    assert.equal(E.option(bought,'pump').cost,absorb ? 200 : 0);
    assert.equal(E.view(step(bought,'pump')).owned,70);
    const larger = E.view(step(bought,'expand'));
    assert.equal(larger.rate,110);
    assert.equal(larger.capacity,absorb ? 60 : 55);
    for (const id of [q,E.quote(s,absorb ? 'subsidiary' : 'absorb'),'school','kiln']) reject(bought,id);
  }
});

test('earned orders reduce the price, including a zero-order takeover', () => {
  const s = E.fixture(0);
  const old = E.quote(s,'absorb');
  const school = step(s,'school');
  reject(school,old);
  assert.equal(E.quote(school,'absorb').price,900);
  const both = step(school,'kiln');
  const q = E.quote(both,'subsidiary');
  assert.equal(q.price,600);
  assert.equal(q.count,0);
  assert.equal(q.payback,null);
  const bought = step(both,q);
  assert.equal(E.view(bought).earned,55);
  assert.deepEqual(bought.receipts[0].orders,[]);
  assert.equal(E.view(bought).owned,55);
});

test('declines, tampering, obsolete quotes and failed payments never mutate balance or receipts', () => {
  const s = E.fixture(0);
  const q = E.quote(s,'absorb');
  reject(s,E.quote(s,''));
  reject(s,'absorb');
  for (const bad of [{mode:'subsidiary'},{mode:undefined},{orders:['school']},{price:1},{rev:-1},{kind:'another'}]) {
    reject(s,{...q,...bad},min);
  }
  reject(step(s,'expand'),q);
  const full = run(s,'expand','expand','expand','expand');
  const atCap = E.quote(full,'absorb');
  reject(full,{...atCap, mode:'subsidiary'});
  assert.equal(acquire(full,'subsidiary').deed,'subsidiary');
  reject({...s,cash:1199},q);
  assert.equal(step(E.tick(s,min),q).cash,960);
});

test('no buyout required and all 100 contracts can be served with starter proceeds', () => {
  const fresh = E.fixture(0);
  for (const state of [fresh,acquire(fresh,'absorb'),acquire(fresh,'subsidiary')]) {
    const orders = ['school','kiln','glass','pump','meters'].filter(id => !state.won.includes(id));
    const final = run(state,...orders,'expand','expand','expand','expand');
    assert.equal(E.view(final).owned,100);
    assert.equal(E.view(final).served,100);
    assert.equal(E.view(final).rate,200);
    assert.ok(final.clues.includes('paired_stamp'));
    assert.equal(final.clues.includes('pressure_log'),state.deed !== null);
    reject(final,'expand');
    assert.equal(final.at,0);
  }
});

test('all partial order combinations conserve local demand for both deed choices', () => {
  const ids = ['school','kiln','glass','pump','meters'];
  for (let mask=0; mask<32; mask++) {
    const s = run(E.fixture(0),...ids.filter((id,i) => mask & (1 << i)));
    for (const mode of ['absorb','subsidiary']) {
      const v = E.view(s);
      const bought = acquire(s,mode);
      assert.equal(E.view(bought).owned,v.owned+v.low);
      assert.equal(E.view(bought).earned,v.owned);
      assert.equal(bought.cash,s.cash-600-30*v.low);
    }
  }
});

test('settlement before signing uses old rates, retaining normal farm earnings separately', () => {
  for (const mode of ['absorb','subsidiary']) {
    const s = E.fixture(0);
    const purchase = step(s,E.quote(s,mode),10*min);
    assert.equal(purchase.cash,2000+10*(70+90)-1200);
    const settled = E.tick(purchase,20*min);
    assert.equal(settled.cash - 20*90,mode === 'absorb' ? 2600 : 2500);
    assert.deepEqual(E.tick(E.decode(E.encode(settled)),20*min),settled);
  }
});

test('fractional tick carry, inactivity, backwards clock, and eight-hour cap', () => {
  const s = E.fixture(0);
  let many = s;
  for(let ms=1;ms<min;ms+=97) many=E.tick(many,ms);
  assert.deepEqual(E.tick(many,min),E.tick(s,min));
  const saved = E.decode(E.encode(E.tick(s,127)));
  assert.deepEqual(E.tick(saved,min),E.tick(s,min));
  assert.equal(E.tick(s,NaN),s);
  const later = E.tick(s,10*min);
  assert.deepEqual(E.tick(E.tick(later,0),10*min),later);
  const absent = E.tick(s,24*60*min);
  assert.equal(absent.cash, 2000+8*60*160);
  assert.equal(absent.at,24*60*min);
  assert.equal(E.tick(absent,24*60*min+min).cash,absent.cash+160);
  assert.equal(E.tick(E.create(0),24*60*min).cash,0);
});

test('malformed saves, duplicate receipts, missing clues and unknown versions are rejected', () => {
  const signed = acquire(E.fixture(0),'subsidiary');
  const receipt = signed.receipts[0];
  for (const raw of ['','{','{}','null',null,'123','[]']) assert.equal(E.decode(raw),null);
  for (const broken of [
    {version:2},{cash:-1},{at:null},{rev:0},{vats:3},{won:[...signed.won,'school']},{won:['x']},
    {branch:false},{carry:min},{deed:'brand'},{clues:[]},{receipts:[receipt,receipt]},
    {receipts:[{...receipt,price:0}]},{receipts:[{...receipt,orders:['night']}]}
  ]) assert.equal(E.decode(E.encode({...signed,...broken})),null);
});

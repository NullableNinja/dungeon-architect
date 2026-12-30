/* Run with node tests/economy.cjs. Verifies the standalone model, not the live game. */
'use strict';
const assert=require('node:assert/strict');
require('../play/engine.js');
const E=globalThis.E;
const copy = x => JSON.parse(JSON.stringify(x));
let checks=0;
function test(name,fn) {
  fn();
  console.log('PASS',name);
  checks++;
}
const near=(x,y,t=1e-9)=>assert.ok(Math.abs(x-y)<=t*Math.max(1,Math.abs(y)),x+' ≠ '+y);
const ok = command => assert.equal(command.ok,true,command.message);
function rejected(s,cmd) {
  const before=copy(s);
  assert.equal(cmd().ok,false);
  assert.deepEqual(s,before);
}

test('starting capital, manual operations, automatic completion and supervisor handoff',()=>{
  const s=E.fresh();
  assert.equal(E.rate(s),0);
  assert.equal(E.tick(s,5).total,0);
  rejected(s,()=>E.start(s,1));
  rejected(s,()=>E.hire(s,1));
  rejected(s,()=>E.buy(s,1));
  ok(E.start(s,0));
  rejected(s,()=>E.start(s,0));
  assert.equal(E.tick(s,.8).drops.length,0);
  near(E.biz(s,0).progress,0.5);
  assert.deepEqual(E.tick(s,3600).drops,[{id:0,count:1,amount:9}]);
  assert.equal(E.tick(s,1e5).total,0);
  ok(E.start(s,0));
  E.tick(s,.8);
  const before=s.cash;
  ok(E.hire(s,0));
  near(s.cash,before-55);
  assert.equal(E.tick(s,.8).total,9);
  rejected(s,()=>E.hire(s,0));
  rejected(s,()=>E.start(s,0));
  near(E.rate(s),9/1.6);
  assert.equal(E.tick(s,16).total,90);
  assert.equal(E.valid(copy(s)),true);
});

test('automatic link boosts each side once, with no circular scaling',()=>{
  const s=E.fresh();
  s.cash=10000;
  const before=E.biz(s,0).payout;
  ok(E.buy(s,2,'max'));
  assert.equal(E.biz(s,2).level,1);
  assert.equal(E.biz(s,2).linked,true);
  assert.equal(E.biz(s,0).linked,true);
  near(E.biz(s,0).payout,before*1.25);
  near(E.biz(s,2).payout,E.list[2].sale*1.25);
  ok(E.buy(s,2));
  near(E.biz(s,0).payout,before*1.25);
  assert.equal(E.biz(s,1).linked,false);
});

test('exact cost, consistent quote, max boundaries, bulk vs individual purchases',()=>{
  for(const q of [1,10,100]) {
    const s=E.fresh();
    s.cash=E.biz(s,0,q).cost;
    const before=E.biz(s,0,q);
    const individual=copy(s);
    ok(E.buy(s,0,q));
    for(let i=0;i<q;i++) ok(E.buy(individual,0));
    assert.deepEqual(s,individual);
    assert.equal(s.cash,0);
    near(before.rateAfter,E.biz(s,0).rate);
    near(before.payoutAfter,E.biz(s,0).payout);
    const poor=E.fresh();
    poor.cash=before.cost-1;
    rejected(poor,()=>E.buy(poor,0,q));
    if(q>1) {
      assert.equal(E.biz(poor,0,'max').qty,q-1);
      ok(E.buy(poor,0,'max'));
      assert.equal(E.biz(poor,0).level,q);
    }
  }
  const s=E.fresh(); s.cash=0;
  rejected(s,()=>E.buy(s,0,'max'));
  rejected(s,()=>E.buy(s,0,-1));
  rejected(s,()=>E.buy(s,0,NaN));
});

test('milestones, speed gates and MAX display',()=>{
  const s=E.fresh();
  s.cash=1e190;
  const base=E.biz(s,0);
  for(let i=2;i<=100;i++) {
    ok(E.buy(s,0));
    const b=E.biz(s,0);
    assert.equal(b.mult, i>=10 ? 2**(1+Math.floor(i/25)) : 1);
    if(i===25) near(b.seconds,base.seconds/2);
    if(i===100) near(b.seconds,base.seconds/4);
  }
  ok(E.buy(s,0,'max'));
  const b=E.biz(s,0);
  assert.equal(b.next,null);
  assert.equal(b.canBuy,false);
  assert.equal(b.qty,0);
  rejected(s,()=>E.buy(s,0,'max'));
  ok(E.hire(s,0));
  assert.ok(Number.isFinite(E.tick(s,1e12).total));
  assert.equal(E.valid(s),true);
  for(const n of [1e2,1e4,1e8,1e10,1e12,1e18,1e90,1e190]) {
    assert.ok(E.fmt(n).length<12);
    assert.ok(!/NaN|Infinity/.test(E.fmt(n)));
  }
  assert.equal(E.fmt(1500),'1.5K');
  assert.equal(E.fmt(2.5e12),'2.5T');
});

test('organic growth, rivals displaced only as free demand runs out',()=>{
  const s=E.fresh();
  s.cash=1e8;
  for(let i=0;i<8;i++) ok(E.win(s,0,5));
  const full=E.market(s,0);
  assert.deepEqual(full.rivals.map(x=>x.share),[35,25]);
  assert.equal(full.free,0);
  assert.equal(full.share,40);
  assert.equal(full.served,10);
  assert.equal(full.waiting,30);
  ok(E.win(s,0,1));
  assert.deepEqual(E.market(s,0).rivals.map(x=>x.share),[34,25]);
  for(let i=41;i<100;i++) ok(E.win(s,0));
  rejected(s,()=>E.win(s,0));
  rejected(s,()=>E.acquire(s,0,0,'retain'));
  while(E.market(s,0).canExpand) ok(E.expand(s,0));
  assert.equal(E.market(s,0).capacity,100);
  assert.equal(E.market(s,0).waiting,0);
  rejected(s,()=>E.expand(s,0));
  assert.equal(E.tick(s,10).contracts,100*100*10);
  assert.ok(E.valid(s));
});

test('takeover quotes respect bottlenecks and brand carries, no double spending',()=>{
  const rates=[];
  for(const choice of ['absorb','retain']) {
    const s=E.scenario('rivals');
    const initial=E.market(s,0).rivals[0],cash=s.cash;
    rejected(s,()=>E.acquire(s,0,0,'merge'));
    ok(E.acquire(s,0,0,choice));
    const m=E.market(s,0);
    assert.equal(m.rate,initial[choice+'Rate']);
    rates.push(m.rate);
    assert.equal(s.cash,cash-initial.cost);
    assert.equal(m.share,50);
    assert.equal(m.rivals[0].share,0);
    assert.equal(m.rivals[0].choice,choice);
    assert.equal(m.capacity,choice==='absorb'?30:20);
    rejected(s,()=>E.acquire(s,0,0,'retain'));
    E.tick(s,30);
    const offer=E.market(s,0).rivals[1];
    ok(E.acquire(s,0,1,choice));
    assert.equal(E.market(s,0).rate,offer[choice+'Rate']);
    assert.equal(s.resets,1);
    assert.equal(s.investors,5);
    assert.ok(E.valid(copy(s)));
  }
  assert.ok(rates[0]>rates[1]);
  const s=E.scenario('rivals');
  ok(E.expand(s,0));
  const terms=E.market(s,0).rivals[0];
  assert.ok(terms.retainRate>terms.absorbRate);
});

test('regions require previous opening, charge once and grant exactly one starter',()=>{
  const s=E.fresh();
  rejected(s,()=>E.unlock(s,1));
  rejected(s,()=>E.buy(s,4));
  rejected(s,()=>E.expand(s,1));
  rejected(s,()=>E.win(s,1));
  s.cash=E.region(s,2).cost+E.region(s,1).cost;
  rejected(s,()=>E.unlock(s,2));
  ok(E.unlock(s,1)); rejected(s,()=>E.unlock(s,1)); ok(E.unlock(s,2));
  assert.equal(s.cash,0);
  assert.ok(E.valid(s));
  assert.equal(E.region(s,1).owned,1);
  assert.equal(E.region(s,2).owned,1);
  const receipt=E.tick(s,1e6);
  assert.deepEqual(receipt.drops.map(x=>[x.id,x.count]),[[4,1],[8,1]]);
  assert.equal(E.tick(s,1e6).total,0);
});

test('investor offer breakpoints, reset isolation, no repeated prestige',()=>{
  const fresh=E.fresh();
  fresh.earned=E.offer(fresh).threshold-1;
  rejected(fresh,()=>E.prestige(fresh));
  fresh.earned++; assert.equal(E.offer(fresh).gain,5);
  for(let i=5;i<100;i++){
    const q=E.offer(fresh);
    assert.equal(q.gain,i);
    fresh.earned=q.next-1;
    assert.equal(E.offer(fresh).gain,i);
    fresh.earned=q.next;
    assert.equal(E.offer(fresh).gain,i+1);
  }
  const s=E.scenario('empire');
  s.defense={lap:3,hp:25,mutationPending:'retaliate'};
  s.guild={floor:34,party:[1,2,3,4]};
  s.adventure={day:12,gold:128};
  const copyS=copy(s);
  const q=E.offer(s);
  ok(E.prestige(s));
  for(const key of ['defense','guild','adventure','lifetime','elapsed']) assert.deepEqual(copyS[key],s[key]);
  assert.equal(s.resets,copyS.resets+1);
  assert.equal(s.investors,copyS.investors+q.gain);
  near(E.offer(s).mult,q.after);
  for(const key of ['ops','markets','open','cash','earned']) assert.deepEqual(s[key],E.fresh()[key]);
  rejected(s,()=>E.prestige(s));
  ok(E.start(s,0));
  near(E.tick(s,60).total, E.list[0].sale*q.after);
  assert.ok(E.valid(copy(s)));
});

test('offline catch-up vs live frame simulation, no phantom payout or extra manual cycles',()=>{
  const one=E.scenario('empire'), frames=copy(one);
  let live=0;
  for(let i=0;i<36000;i++) live+=E.tick(frames,1/60).total;
  const step=E.tick(one,600);
  near(live,step.total);
  near(step.total, step.contracts+step.drops.reduce((acc,x)=>acc+x.amount,0));
  near(one.cash,frames.cash);
  near(one.earned,frames.earned);
  assert.equal(step.drops.find(x=>x.id===10).count,1);
  for(let i=0;i<12;i++) near(frames.ops[i].progress,one.ops[i].progress);
  const before=copy(one);
  for(const bad of [0,-10,NaN,Infinity]) assert.equal(E.tick(one,bad).total,0);
  assert.deepEqual(one,before);
});

test('schema catches corrupted saves, invalid numbers and malformed links',()=>{
  for(const key of ['start','investors','rivals','empire']){
    const s=E.scenario(key);
    assert.ok(E.valid(copy(s)));
    for (const corrupt of [x=>x.ops[0].level=-1,x=>x.cash=Infinity,x=>x.ops.pop(),x=>x.markets[2].share=150,x=>x.open[0]=false,x=>x.ops[2].progress=1,x=>x.investors=NaN]) {
      const bad=copy(s); corrupt(bad);
      assert.ok(!E.valid(bad));
    }
  }
});

test('three-second decisions can reach investors without clock skips, debug grants or markets',()=>{
  const s=E.fresh();
  for(let i=0;i<200 && !E.offer(s).ready;i++) {
    let spent=false;
    for(let id=3;id>=0;id--) {
      const b=E.biz(s,id);
      if(!b.level&&b.canBuy&&!spent) {ok(E.buy(s,id));spent=true;continue;}
      if(!b.level) continue;
      if(b.canHire&&!spent) {ok(E.hire(s,id));spent=true;continue;}
      if(!b.running) ok(E.start(s,id));
    }
    if (!spent) for(let id=3;id>=0;id--) {
      const b=E.biz(s,id);
      if (b.level>=10||!b.canBuy||!b.auto)continue;
      ok(E.buy(s,id));break;
    }
    E.tick(s,3);
  }
  assert.ok(E.offer(s).ready);
  assert.ok(s.elapsed>=120 && s.elapsed<=600);
  console.log('  scripted investor offer at',s.elapsed,'seconds, earned',E.fmt(s.earned));
});
test('Max honors the displayed quote across a payout and rejects a modified quantity',()=>{
  const s=E.fresh();
  ok(E.hire(s,0));
  const q=E.biz(s,0,'max');
  E.tick(s,60);
  const cash=s.cash;
  assert.ok(E.biz(s,0,'max').qty>q.qty);
  ok(E.buy(s,0,'max',q.qty));
  assert.equal(s.cash,cash-q.cost);
  assert.equal(s.ops[0].level,1+q.qty);
  for (const qty of [0, -1, 1.5, 3010, NaN]) rejected(s,()=>E.buy(s,0,'max',qty));
});

console.log('Passed',checks,'engine checks');

/* Dungeon Enterprise prototype. This module only knows the company's books.
   The host owns the clock, saves and presentation. All prices are in Revenue. */
(() => {
  'use strict';
  const MAX_LEVEL = 3000, MAX_INVESTORS = 1e12, MAX_VALUE = 1e200;
  const firstOffer = 250000, openingCash = 64;
  const regions = Object.freeze([
    {id:0, name:'Moss Hollow', cost:0},
    {id:1, name:'Cinder Ridge', cost:2400000},
    {id:2, name:'Moonveil', cost:7.5e12}
  ].map(Object.freeze));
  // Name, sale, seconds, unit price, initial payout, supervisor, trade partner, flavor.
  const list = Object.freeze([
    ['Slime Farm', 'Slime gel', 1.6, 8, 9, 55, 2,
      'The slimes filter well water. Anything they refuse to eat goes into the gel.'],
    ['Mushroom Grove', 'Glowcaps', 2.8, 80, 42, 360, 3,
      'Grow little lamps for reading in bed. Do not read them a scary story.'],
    ['Potion Distillery', 'Potions', 4.8, 1500, 375, 5400, 0,
      'Bottle remedies for brave travelers with extremely ordinary stomachs.'],
    ['Mimic Workshop', 'Living chests', 7, 24000, 4800, 96000, 1,
      'Each chest gets a glowcap night-light and a strict lecture on fingers.'],
    ['Goblin Mine', 'Iron ore', 2.4, 600000, 95000, 2100000, 5,
      'Dig for ore. Anything that digs back is offered a position.'],
    ['Infernal Foundry', 'Ingots', 4, 15500000, 1900000, 63000000, 4,
      'Pour molten metal into molds. Lunch breaks double as welding practice.'],
    ['Trap Works', 'Vault springs', 6, 450000000, 53000000, 1750000000, 7,
      'Build precision springs to keep vaults shut and auditors at a distance.'],
    ['Dragon Bank', 'Vault fees', 9, 18e9, 2050e6, 68e9, 6,
      'The vault is fireproof. The loan officer is still learning.'],
    ['Haunted Lumber', 'Timber', 3, 1.5e12, 165e9, 6e12, 9,
      'Sell timber that stacks itself and occasionally rearranges the furniture.'],
    ['Screaming Tavern', 'Dinner service', 5, 65e12, 7e12, 255e12, 8,
      'Serve supper and a show. Most nights it is the furniture screaming.'],
    ['Enchantment Emporium', 'Charms', 7, 2.6e15, 300e12, 10e15, 11,
      'Enchant labels so parcels can politely correct a wrong delivery.'],
    ['Portal Freight', 'Shipments', 10, 120e15, 13e15, 480e15, 10,
      'Next-day shipping, yesterday. Returns must arrive before purchase.']
  ].map(([name,product,seconds,base,sale,supervisorCost,partner,description],id) =>
    Object.freeze({id,region: Math.floor(id/4), name,product,seconds,base,sale,supervisorCost,partner,description})
  ));
  const marketData = [
    {unit:100, names:['Inkcap Trading', 'Moss & Co.']},
    {unit:37e6, names:['Red Anvil', 'Brimstone Union']},
    {unit:175e12, names:['Hex Express', 'Graveyard Goods']}
  ];
  const suffixes = ['', 'K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td'];
  function fmt(amount) {
    if (!Number.isFinite(amount)) return '—';
    if (amount < 0) return '−'+fmt(-amount);
    if (amount === 0) return '0';
    if (amount < 0.01) return '<0.01';
    let group = Math.max(0, Math.floor(Math.log10(amount) / 3));
    if (group >= suffixes.length) return amount.toExponential(2).replace('e+','e');
    let part = amount / 1000**group;
    const digits = part >= 100 ? 0 : part >= 10 ? 1 : 2;
    part = Number(part.toFixed(digits));
    if (part >= 1000 && group+1 < suffixes.length) { group++; part=1; }
    return part + suffixes[group];
  }

  function fresh() {
    return {
      v:1, cash:openingCash, earned:0, lifetime:0, investors:0, resets:0, elapsed:0,
      open:[true,false,false],
      ops:list.map(({id})=>({level:id===0 ? 1 : 0, auto:false, running:false, progress:0})),
      markets:regions.map(()=>({share:0,capacity:10,remaining:[35,25],choices:[null,null]}))
    };
  }
  const positive = x => Number.isFinite(x) && x>=0 && x<=MAX_VALUE;
  const whole = (x,max) => Number.isInteger(x) && x>=0 && x<=max;
  const validRegion = r => whole(r,regions.length-1);
  const validId = i => whole(i,list.length-1);
  const sized = (a,n) => Array.isArray(a) && a.length===n;
  const options = ['absorb','retain'];
  function valid(s) {
    if (!s || s.v!==1 || ![s.cash,s.earned,s.lifetime,s.elapsed].every(positive)
      || !whole(s.investors,MAX_INVESTORS) || !whole(s.resets,MAX_INVESTORS)
      || !sized(s.open,3) || !sized(s.ops,12) || !sized(s.markets,3)
      || s.open[0]!==true || (s.open[2]&&!s.open[1])) return false;
    for (let r=0;r<3;r++) {
      const m=s.markets[r];
      if (typeof s.open[r]!=='boolean'||!m||!whole(m.share,100)||!whole(m.capacity,100)
        || m.capacity<10 || m.capacity%10!==0 || !sized(m.remaining,2) || !sized(m.choices,2)
        || !whole(m.remaining[0],35) || !whole(m.remaining[1],25)
        || m.share + m.remaining[0] + m.remaining[1] > 100) return false;
      for (let j=0;j<2;j++) {
        if (m.choices[j]!==null && (!options.includes(m.choices[j])||m.remaining[j]!==0)) return false;
      }
      if (!s.open[r] && (m.share!==0 || m.capacity!==10 || m.remaining[0]!==35 || m.remaining[1]!==25)) return false;
    }
    for (let id=0; id<list.length; id++) {
      const b=s.ops[id], open=s.open[list[id].region];
      if (!b || !whole(b.level,MAX_LEVEL) || typeof b.running!=='boolean'
        || typeof b.auto!=='boolean' || !positive(b.progress) || b.progress>=1
        || (b.auto&&!b.running) || (!b.running&&b.progress!==0)
        || (!b.level&&(b.auto||b.running)) || (!open && b.level)
        || (id%4===0 && open && !b.level)) return false;
    }
    return true;
  }

  const done = message => ({ok:true,message});
  const fail = message => ({ok:false,message});
  const insufficient = (cash,cost) => fail('Need '+fmt(cost-cash)+' more Revenue.');
  const mul = s => 1+s.investors/10;
  const nextLevel = lv => lv>=MAX_LEVEL ? null : lv<10 ? 10 : (Math.floor(lv/25)+1)*25;
  const boost = lv => lv<10 ? 1 : 2**(1+Math.floor(lv/25));
  // Price tables keep repeated and bulk purchases on the same integer rounding rule.
  const prices = list.map(({base}) => {
    const a = new Float64Array(MAX_LEVEL+1);
    for (let i=0; i<MAX_LEVEL;i++) a[i+1]=a[i]+Math.ceil(base*1.105**i);
    return a;
  });
  function quote(s,id,qty) {
    const lv=s.ops[id].level, p=prices[id];
    if (lv>=MAX_LEVEL) return {qty:0,cost:0};
    if (!lv) return {qty:1,cost:list[id].base};
    if (qty==='max') {
      let lo=lv, hi=MAX_LEVEL;
      while (lo<hi) {
        const mid=Math.ceil((lo+hi)/2);
        if (p[mid]-p[lv] <= s.cash) lo=mid;
        else hi=mid-1;
      }
      qty=Math.max(1,lo-lv);
    }
    const end=Math.min(MAX_LEVEL,lv+qty);
    return {qty:end-lv,cost:p[end]-p[lv]};
  }
  const linked = (s,id) => s.ops[id].level>0 && s.ops[list[id].partner].level>0;
  const cycle = (id,level) => list[id].seconds / (level>=100?4:level>=25?2:1);
  const batch = (s,id,lv) => list[id].sale * lv * boost(lv) *
    (s.ops[list[id].partner].level>0 ? 1.25 : 1) * mul(s);
  const inputQty = qty => qty===1 || qty===10 || qty===100 || qty==='max';
  function biz(s,id,qty=1) {
    if (!validId(id)) return null;
    const spec=list[id], op=s.ops[id], lv=op.level, open=s.open[spec.region];
    const {qty:n,cost}=quote(s,id,inputQty(qty)?qty:1);
    const seconds=cycle(id,lv), payout=batch(s,id,lv);
    const levelAfter=lv+n, payoutAfter=batch(s,id,levelAfter);
    return {
      ...spec,...op,seconds,remaining:op.running ? seconds*(1-op.progress) : 0,
      payout,rate:payout/seconds,linked:linked(s,id),open,qty:n,cost,
      canBuy:open&&n>0&&s.cash>=cost&&inputQty(qty),canHire:open&&lv>0&&!op.auto&&s.cash>=spec.supervisorCost,
      next:nextLevel(lv),mult:boost(lv),payoutAfter,rateAfter:payoutAfter/cycle(id,levelAfter)
    };
  }
  function buy(s,id,qty=1,shownUnits) {
    if (!validId(id)||!inputQty(qty)) return fail('Invalid purchase.');
    const b=biz(s,id,qty);
    if (!b.open) return fail('Open this region first.');
    if (!b.qty) return fail('Maximum level reached.');
    // Honor the units visible at tap time even when another batch pays on the same tick.
    if (qty==='max' && shownUnits!==undefined && b.level) {
      if (!Number.isInteger(shownUnits) || shownUnits<1 || shownUnits>b.qty) return fail('Check the updated price.');
      const locked=quote(s,id,shownUnits);
      b.qty=locked.qty;
      b.cost=locked.cost;
    }
    if (!b.canBuy) return insufficient(s.cash,b.cost);
    const op=s.ops[id];
    s.cash-=b.cost;
    op.level+=b.qty;
    if (!b.level) {
      op.running=true;
      return done(b.name+' opened!'+(linked(s,id)?' Both partners earn 25% more.':''));
    }
    if (boost(op.level)>b.mult) return done(b.name+' · Level '+op.level+'! ×'+fmt(boost(op.level))+' production.');
    return done(b.name+' · Level '+op.level);
  }
  function start(s,id) {
    if (!validId(id)||!s.ops[id].level) return fail('Open this business first.');
    const op=s.ops[id];
    if (op.running) return fail(op.auto?'This business is automated.':'Already producing.');
    op.running=true;
    return done(list[id].name+' started.');
  }
  function hire(s,id) {
    if (!validId(id)||!s.ops[id].level) return fail('Open this business first.');
    const op=s.ops[id], spec=list[id];
    if (op.auto) return fail('Already supervised.');
    if (s.cash<spec.supervisorCost) return insufficient(s.cash,spec.supervisorCost);
    s.cash-=spec.supervisorCost;
    op.running=op.auto=true;
    return done(spec.name+' is now automatic!');
  }
  const retained = m => Number(m.choices[0]==='retain')+Number(m.choices[1]==='retain');
  const priceUnit = (s,r,extra=0) => marketData[r].unit * (100+35*(retained(s.markets[r])+extra))/100 * mul(s);
  const marketRate = (s,r) => s.open[r] ? Math.min(s.markets[r].share,s.markets[r].capacity)*priceUnit(s,r) : 0;
  function market(s,r) {
    if (!validRegion(r)) return null;
    const m=s.markets[r], config=marketData[r], open=s.open[r];
    const unit=priceUnit(s,r), served=Math.min(m.share,m.capacity);
    const free=100-m.share-m.remaining[0]-m.remaining[1];
    const organicCost=config.unit*60, expandCost=config.unit*(200+10*m.capacity);
    const rivals=config.names.map((name,id)=>{
      const share=m.remaining[id],cost=config.unit*(120+share*40),choice=m.choices[id];
      return {
        id,name,share,choice,cost,canBuy:open&&!choice&&share>0&&s.cash>=cost,
        absorbRate:Math.min(m.share+share,m.capacity+10)*unit,
        retainRate:Math.min(m.share+share,m.capacity)*priceUnit(s,r,1)
      };
    });
    return {
      open,share:m.share,capacity:m.capacity,served,waiting:m.share-served,free,unit,
      rate:marketRate(s,r),organicCost,expandCost,canWin:open&&m.share<100&&s.cash>=organicCost,
      canExpand:open&&m.capacity<100&&s.cash>=expandCost,rivals
    };
  }
  function win(s,r,n=1) {
    if (!validRegion(r)||!s.open[r]) return fail('Open this region first.');
    if (n!==1&&n!==5) return fail('Choose one or five customers.');
    const q=market(s,r), m=s.markets[r], cost=n*q.organicCost;
    if (m.share+n>100) return fail('Only '+(100-m.share)+' customers left.');
    if (s.cash<cost) return insufficient(s.cash,cost);
    s.cash-=cost;
    // First take unclaimed demand. Any further customers leave the largest rival.
    for(let i=q.free; i<n; i++) m.remaining[m.remaining[0]>=m.remaining[1]?0:1]--;
    m.share+=n;
    return done('Market share · '+m.share+'%'+(m.share>m.capacity?' · Expand to serve everyone.':''));
  }
  function expand(s,r) {
    if (!validRegion(r)||!s.open[r]) return fail('Open this region first.');
    const q=market(s,r);
    if (q.capacity>=100) return fail('Capacity is full.');
    if (!q.canExpand) return insufficient(s.cash,q.expandCost);
    s.cash-=q.expandCost;
    s.markets[r].capacity+=10;
    return done('Now serving up to '+s.markets[r].capacity+' customers.');
  }
  function acquire(s,r,id,choice) {
    if (!validRegion(r)||!s.open[r]) return fail('Open this region first.');
    if (!whole(id,1)||!options.includes(choice)) return fail('Choose a rival and an offer.');
    const m=s.markets[r],q=market(s,r).rivals[id];
    if (q.choice) return fail('Already acquired.');
    if (!q.share) return fail('No contracts left to buy.');
    if (!q.canBuy) return insufficient(s.cash,q.cost);
    s.cash-=q.cost;
    m.share+=q.share;
    m.remaining[id]=0;
    m.choices[id]=choice;
    if (choice==='absorb') m.capacity=Math.min(100,m.capacity+10);
    return done(q.name+(choice==='absorb'?' absorbed.':' retained.')+' Market share · '+m.share+'%');
  }
  function passive(s,r) {
    let total=marketRate(s,r);
    for(let i=r*4; i<(r+1)*4;i++) {
      const b=s.ops[i];
      if(b.auto) total+=batch(s,i,b.level)/cycle(i,b.level);
    }
    return total;
  }
  const rate = s => passive(s,0)+passive(s,1)+passive(s,2);
  function region(s,r) {
    if (!validRegion(r)) return null;
    const area=regions[r],open=s.open[r],ops=s.ops.slice(r*4,r*4+4);
    return {...area,open,canOpen:!open&&s.open[r-1]&&s.cash>=area.cost,rate:passive(s,r),
      owned:ops.filter(b=>b.level>0).length,automated:ops.filter(b=>b.auto).length};
  }
  function unlock(s,r) {
    if (!validRegion(r)) return fail('Region unavailable.');
    if (s.open[r]) return fail('Already open.');
    if (!s.open[r-1]) return fail('Open '+regions[r-1].name+' first.');
    if (s.cash<regions[r].cost) return insufficient(s.cash,regions[r].cost);
    s.cash-=regions[r].cost;
    s.open[r]=true;
    const op = s.ops[r*4];
    op.level=1;
    op.running=true;
    return done(regions[r].name+' opened with '+list[r*4].name+'.');
  }
  function offer(s) {
    const mult=mul(s);
    const threshold=Math.ceil(firstOffer * mult);
    // A larger company attracts more partners. Diminishing gains favor a fresh run.
    const room=MAX_INVESTORS-s.investors;
    let gain=s.earned<threshold ? 0 : Math.min(room,Math.floor(5*Math.sqrt(Math.sqrt(s.earned/threshold))));
    const target = n => Math.ceil(threshold*(n/5)**4);
    if (gain>=5 && s.earned<target(gain)) gain--;
    if (gain>=5 && gain<room && s.earned>=target(gain+1)) gain++;
    return {gain,threshold,next:gain<room?(gain?target(gain+1):threshold):MAX_VALUE,
      mult,after:1+(s.investors+gain)/10,ready:gain>0};
  }
  function prestige(s) {
    const q=offer(s);
    if (!q.ready) return fail('No new investors yet.');
    // Only the Enterprise slice is replaced. Keep all unrelated keys intact.
    const next=fresh();
    next.investors=s.investors+q.gain;
    next.resets=s.resets+1;
    next.lifetime=s.lifetime;
    next.elapsed=s.elapsed;
    Object.assign(s,next);
    return done('Signed '+fmt(q.gain)+' investors. All profits ×'+fmt(q.after)+'!');
  }
  function tick(s,seconds) {
    const receipt={total:0,contracts:0,drops:[]};
    if (!Number.isFinite(seconds)||seconds<=0) return receipt;
    seconds=Math.min(seconds,1e12);
    for(let r=0;r<regions.length;r++) receipt.contracts+=marketRate(s,r)*seconds;
    receipt.total=receipt.contracts;
    // Integrate every completed batch arithmetically. A year away costs the same as one frame.
    for(let i=0;i<list.length;i++) {
      const op=s.ops[i];
      if (!op.running) continue;
      const progress=op.progress+seconds/cycle(i,op.level);
      const count=Math.floor(progress+1e-10);
      if (!count) {op.progress=progress;continue;}
      op.progress=op.auto?Math.max(0,progress-count):0;
      op.running=op.auto;
      const batches=op.auto?count:1;
      const amount=batch(s,i,op.level)*batches;
      receipt.drops.push({id:i,count:batches,amount});
      receipt.total+=amount;
    }
    s.elapsed=Math.min(MAX_VALUE,s.elapsed+seconds);
    if(receipt.total>0) {
      s.cash=Math.min(MAX_VALUE,s.cash+receipt.total);
      s.earned=Math.min(MAX_VALUE,s.earned+receipt.total);
      s.lifetime=Math.min(MAX_VALUE,s.lifetime+receipt.total);
    }
    return receipt;
  }
  function scenario(key='start') {
    const s=fresh();
    if (!['investors','rivals','empire'].includes(key)) return s;
    const empire=key==='empire';
    const levels=empire?[150,137,118,100,83,68,50,28,20,9,1,0]:[28,15,6,2];
    levels.forEach((level,id)=>{
      if (level) {
        s.open[list[id].region]=true;
        Object.assign(s.ops[id],{level,running:true,auto:id!==10,progress:(id+1)/13});
      }
    });
    if (key==='investors') {
      s.cash=124000; s.lifetime=s.earned=450000; s.elapsed=195;
    } else {
      s.investors=empire?45:5;
      s.resets=empire?3:1;
      s.cash=empire?3.1e16:325000;
      s.earned=empire?7.5e16:6.7e5;
      s.lifetime=s.earned+(empire?2e12:5e5);
      s.elapsed=empire?4320:420;
      s.markets[0].share=15;
      s.markets[0].capacity=20;
      if (empire) {
        s.markets[1]={share:75,capacity:80,remaining:[0,25],choices:['retain',null]};
        s.markets[2].share=5;
      }
    }
    return s;
  }
  globalThis.E=Object.freeze({list,regions,fmt,fresh,valid,scenario,region,biz,rate,start,buy,hire,
    market,win,expand,acquire,unlock,offer,prestige,tick});
})();

(() => {
'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const fmt=E.fmt, modal=$('#modal'), sheet=$('#sheet');
const icons={
  chart:'M4 20v-6m7 6V9m7 11V4',
  lab:'M8 3h8m-6 0v7l-6 9q-.5 2 2 2h12q3 0 2-2l-6-9V3M8 14h8m-5 3h.1',
  left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',
  close:'M6 6l12 12M6 18 18 6',speed:'M3 5l8 7-8 7ZM13 5l8 7-8 7Z',
  lock:'M5 11h14v10H5zM8 11V7a4 4 0 118 0v4m-4 4v2',
  gear:'M9 2h6l.5 3 2 1 3-.5 2 4-2 2v2l2 2-2 4-3-.6-2 1-.5 2.1H9l-.5-2.1-2-1-3 .6-2-4 2-2v-2l-2-2 2-4 3 .5 2-1zM8.7 12a3.3 3.3 0 106.6 0 3.3 3.3 0 10-6.6 0',
  play:'M6 4l13 8-13 8Z',tick:'m4 12 5 5L20 6',
  clock:'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 7v5l4 2',
  auto:'M4 10a8 8 0 0114-3l2 3m0-5v5h-5m5 4a8 8 0 01-14 3l-2-3m0 5v-5h5',
  info:'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 12v5m0-10v.4',
  plus:'M5 12h14M12 5v14'
}
const icon=k=>`<i><svg viewBox="0 0 24 24" aria-hidden="true" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg></i>`;
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const img=(f,cl='')=>`<img class="${cl}" src="assets/${f}.webp" alt="">`;
const sprite=(key,pose='idle')=>'cast/'+key+'-'+pose;
const people=['sl01','g02','li04','mi06','g06','im10','sk06','dr06','or04','og08','ha05','zo02'];
const positions=['Gel taster','Cap keeper','Brew witch','Latch inspector','Pit boss','Kiln master','Spring warden','Vault keeper','Saw master','Head screamer','Charm keeper','Portal runner'];
const coin=img('icon-4'), price=n=>`<span class="price">${coin}${fmt(n)}</span>`;
const stamp=id=>`<span class="business-art">${img(sprite(people[id]))}</span>`;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function timeStr(sec){return sec>=3600?Math.floor(sec/3600)+'h '+Math.floor(sec%3600/60)+'m':sec>=60?Math.floor(sec/60)+'m '+Math.floor(sec%60)+'s':Math.floor(sec)+'s'}
const key='da.poc.four-modes.enterprise.2', writer=Math.random().toString(36).slice(2);
let stampTime=Date.now(),latest=0,saveError=false,storageConflict=false;
let company=E.fresh(), region=0, qty=1, audio=true, speed=1, motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let page='',trail=[],historyLog=[],checkpoint=null, lastSave=0,offline=null, pings={}, note='',labActive=false;
let tape=[], changeTimer;
const copy=data=>JSON.parse(JSON.stringify(data));
function snapshot(){return {company:copy(company),region,qty,historyLog:historyLog.slice(-36),saved:Date.now()}}
function available(v){return v && E.valid(v.company)&&Number.isInteger(v.region)&&v.company.open[v.region] && [1,10,100,'max'].includes(v.qty)&&typeof v.saved==='number'&&Array.isArray(v.historyLog)}
function restore(v){
  company=copy(v.company); region=v.region; qty=v.qty; historyLog=v.historyLog.filter(x=>typeof x==='string').slice(-36);
  stampTime=Date.now();pings={};
}
function log(msg){historyLog.push(timeStr(company.elapsed)+'  ·  '+msg);historyLog=historyLog.slice(-36)}
function save(){
  if(storageConflict)return;
  try{
    const data={...snapshot(),motion,audio,checkpoint,note,writer,labActive};
    localStorage.setItem(key,JSON.stringify(data)); latest=data.saved; saveError=false; lastSave=Date.now();
  }catch{saveError=true}
}
function load(){
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(!available(data))return;
    restore(data);latest=data.saved;
    audio=data.audio!==false;motion=data.motion!==false;note=String(data.note||'').slice(0,3000);
    labActive=!!data.labActive; checkpoint=available(data.checkpoint)?data.checkpoint:null;
    away(data.saved);
  }catch{saveError=true}
}
function away(t){
  const sec=Math.min(86400,Math.max(0,(Date.now()-t)/1000));
  stampTime=Date.now();
  const money=E.tick(company,sec);
  if(sec>=30 && money.total>0){offline={...money,sec};log('Away earnings +'+fmt(money.total))}
}
let ctx,prevSound=0;
function sfx(f=530,reward=false){
 if(!audio||(!reward&&performance.now()-prevSound<45))return;
 try{
  ctx=ctx||new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  prevSound=performance.now();
  for(const n of reward?[1,1.6]:[1]){
    const t=ctx.currentTime+(n===1?0:.07),o=ctx.createOscillator(),g=ctx.createGain();
    o.type=reward?'sine':'triangle';o.frequency.value=n*f;o.frequency.exponentialRampToValueAtTime(n*f*.83,t+.1);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(reward?.046:.024,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.13);
    o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.15)
  }
 }catch{}
}
function notify(msg){
 const el=$(modal.open?'#receipt':'#toast');
 clearTimeout(changeTimer);$('#toast').hidden=$('#receipt').hidden=true;
 el.textContent=msg; el.hidden=false; changeTimer=setTimeout(()=>el.hidden=true,2550)
}
const B=(id)=>E.biz(company,id,qty), current=()=>E.region(company,region), M=()=>E.market(company,region), offer=()=>E.offer(company);
const index=i=>region*4+i;
const allHere=fn=>[0,1,2,3].map(i=>fn(B(index(i)),i)).join('');
const stats=b=>`<div class="stats flex"><span class="price">${coin}<span>${fmt(b.level?b.payout:b.payoutAfter)} / batch</span></span><span class="time">${icon('clock')}${b.seconds}s</span></div>`;
let streetRegion=-1;
function choose(r){
 region=r;
 const change=streetRegion!==r;streetRegion=r;
 $('#regionTitle').textContent=current().name;
 $('#scene').src='assets/scene'+r+'.webp';
 $('#scene').alt=['A glowing blue cavern of tiny shops','An industrial street under a smoking volcano','Magical shops by moonlight'][r];
 $('#doors').innerHTML=allHere((b,i)=>`<button data-do="door:${b.id}" class="door" style="left:${.5+i*25}%"><span class="plate"></span></button>`);
 $('#markers').innerHTML=allHere((b,i)=>`<button data-do="focus:${b.id}" aria-label="Show ${b.name}"></button>`)
 $('#shops').innerHTML=allHere((b,i)=>`<article class="shop" id="shop${b.id}"><button data-do="details:${b.id}" class="shop-info" aria-label="${b.name} details">${stamp(b.id)}<span><strong>${b.name}</strong><span class="minor"></span></span></button>
 ${stats(b)}<button class="btn" data-do="buy:${b.id}"></button><button class="run" data-do="run:${b.id}"></button></article>`);
 drawCrew();draw();
 if(change){$('#pan').scrollLeft=0;$('#deck').scrollTop=0}
 mark();
}
function mark(){
 const el=$('#pan'), ratio=el.scrollWidth-el.clientWidth, i=ratio<20?-1:Math.round(el.scrollLeft/ratio*3);
 all('#markers button').forEach((a,j)=>a.classList.toggle('on',i===j))
}
$('#pan').addEventListener('scroll',mark);window.addEventListener('resize',mark);
function focusDoor(id){const pan=$('#pan');pan.scrollTo({left:(id%4+.5)*pan.scrollWidth/4-pan.clientWidth/2,behavior:motion?'smooth':'instant'})}
// Foot traffic is visual feedback. No customer requires a tap.
function footTraffic(){
 const visitors=$('#passers'), busy=current().automated>0 || M().served>0;
 const sig=region+'-'+busy+'-'+(M().served>=20);
 if(visitors.dataset.scene===sig)return;
 visitors.dataset.scene=sig;
 const traveler=(type,k)=>'<div class="'+type+'">'+img(sprite(k,'stride'))+img(sprite(k))+'</div>';
 visitors.innerHTML=traveler('flutter',['bt04','dr01','bt04'][region])+
 (busy?traveler('runner',['h03','im01','rg03'][region]):'')+
 (M().served>=20?traveler('runner returning',['rh07','g02','sl06'][region]):'');
}
function drawCrew(){
 $('#crew').innerHTML=allHere((b,i)=>b.level?`<img class="keeper" id="staff${b.id}" src="assets/${sprite(b.auto?people[b.id]:'mox')}.webp" style="left:${i*25+5}%" alt="">`:'')
}
function affect(id){
 if(!motion)return;
 let keeper=$('#staff'+id);if(!keeper)return;
 const base=company.ops[id].auto?people[id]:'mox';
 keeper.src='assets/'+sprite(base,'victory')+'.webp';
 keeper.animate([{transform:'translateY(0)'},{transform:'translateY(-12px)'},{transform:'translateY(0)'}],{duration:385})
 setTimeout(()=>{if(keeper.isConnected)keeper.src='assets/'+sprite(base)+'.webp'},550)
}
function burst(){
 if(!motion)return;
 let root=$(modal.open?'#modal':'#sparks');
 for(let i=0;i<26;i++){
  const dot=document.createElement('b');dot.className='spark';dot.style.cssText='background:'+['#ffdf69','#ff919f','#92ffce','#bb92ff'][i%4]+';left:'+Math.random()*100+'%;';root.append(dot);
  dot.animate([{transform:'translateY(-2vh) rotate(30deg)'},{transform:'translateY(108vh) rotate(620deg)'}],{duration:1250+Math.random()*820,delay:Math.random()*200,fill:'both'}).onfinish=()=>dot.remove();
 }
}
function gain(d){
 if(!motion||!$('#shop'+d.id)||performance.now()-(pings[d.id]||-800)<650)return;
 pings[d.id]=performance.now();const n=document.createElement('div');n.className='gain';
 n.textContent='+'+fmt(d.amount);n.style.left=(12.5+(d.id%4)*25)+'%';$('#crew').append(n);
 setTimeout(()=>n.remove(),1200);affect(d.id)
}
function set(el,html){if(el._data!==html){el.innerHTML=html;el._data=html}}
function draw(){
 const s=company;
 document.body.classList.toggle('still',!motion);
 $('#cash').textContent=fmt(s.cash);$('#income').textContent='+'+fmt(E.rate(s))+' / sec';
 $('#speed').textContent=speed+'×';$('#time').classList.toggle('chosen',speed!==1);
 $('.lab').classList.toggle('testing',labActive);$('.lab b').textContent=labActive?'Sandbox':'Test Lab';
 all('#amounts button').forEach(b=>{const on=b.dataset.do==='qty:'+qty; b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)});
 footTraffic();
 const doors=all('.door');
 allHere((b,i)=>{
  const art=$('#shop'+b.id),minor=art.querySelector('.minor'),buy=art.querySelector('.btn'),door=doors[i],run=art.querySelector('.run');
  art.classList.toggle('unowned',!b.level);
  set(minor,(b.level?'Level '+b.level+(b.auto?' · Auto':''):'Unopened')+icon('info'));
  const sub=art.querySelector('.stats');
  if(sub._sig!==[b.payout,b.payoutAfter,b.seconds].join()){sub.outerHTML=stats(b);art.querySelector('.stats')._sig=[b.payout,b.payoutAfter,b.seconds].join()}
  buy.className='btn '+(!b.canBuy?'dim':b.level?'green':'');
  set(buy,b.qty?(!b.level?'Open':(b.qty>1?'<span class="bulk"><span>Upgrade </span>×'+b.qty+'</span>':'Upgrade'))+' '+price(b.cost):'Max level');
  buy.dataset.units=b.qty;
  buy.setAttribute('aria-label',b.qty?(b.level?'Upgrade ×'+b.qty+' ':'Open ')+b.name+' for '+fmt(b.cost):b.name+' at maximum level');
  let label=b.level?(b.auto?'Auto':b.running?'Working':'Start'):(b.canBuy?'Open':'Locked');
  door.className='door '+(b.running?'running':!b.level&&!b.canBuy?'locked':'ready');
  door.setAttribute('aria-label',b.name+' · '+label);
  const text=b.level?(b.running?(b.auto?icon('auto'):icon('clock')):icon('play'))+`<b>${b.running?(b.auto?'Auto':'Working'):'Start'}</b>`+price(b.payout):b.canBuy?'<b>Open</b>'+price(b.cost):icon('lock')+`<b>${fmt(b.cost)}</b>`;
  set(door.querySelector('.plate'),'<u></u>'+text);
  run.classList.toggle('dim',!b.level);set(run,b.level?(b.running?(b.auto?'Auto':'Working'):icon('play')+'Start'):'View');
  run.setAttribute('aria-label',b.name+' · '+(b.level?label:'View'));
  run.classList.toggle('live',b.running);
 });
 const flag=(name,number)=>{const b=$('#'+name+'Alert');b.hidden=!number;b.textContent=number||''};
 flag('hire',E.list.filter(b=>B(b.id).canHire).length);
 flag('region',E.regions.some(r=>E.region(company,r.id).canOpen)?'!':0);
 flag('offer',offer().ready?'!':0);
 updateBars();if(modal.open)updateSheet()
}
function updateBars(){
 const doors=all('.door');
 for(let i=0;i<4;i++){
   const b=company.ops[index(i)];
   const p=b.progress||0;
   doors[i].style.setProperty('--pct',p);$('#shop'+index(i)).style.setProperty('--pct',p)
 }
}
function tick(){
 if(storageConflict||lastHide||document.hidden)return;
 const t=Date.now(),dt=Math.max(0,Math.min((t-stampTime)*.001,86400));stampTime=t;
 const receipt=E.tick(company,dt*speed);
 if(receipt.drops.length){
  for(let d of receipt.drops)gain(d);
  if(receipt.drops.some(d=>!company.ops[d.id].auto)){sfx(860,true);draw()}
 }
 if(t-lastSave>3000)save()
}
setInterval(()=>{tick();if(!document.hidden)updateBars()},66);
setInterval(()=>{if(!document.hidden)draw()},240);
function action(result,fn){
 if(!result.ok){sfx(164);notify(result.message);return false}
 log(result.message);sfx(710,true);if(fn)fn();save();draw();notify(result.message);return true
}
function start(id){let result=E.start(company,id);if(!result.ok)return details(id);sfx(440);save();draw();focusDoor(id)}
function shopBuy(id,units){let b=B(id);if(!b.canBuy){if(!modal.open)return details(id);notify(b.qty?'Need '+fmt(Math.max(0,b.cost-company.cash))+' more Revenue.':'Maximum level reached.');return}
 action(E.buy(company,id,qty,units),()=>{if(!b.level){drawCrew();focusDoor(id);burst()}else if(b.next&&company.ops[id].level>=b.next)burst();affect(id);if(modal.open)refresh()})
}

const btn=(action,text,style='',cost=null)=>`<button class="btn ${style}" data-do="${action}" ${cost==null?'':'data-cost="'+cost+'"'}>${text}</button>`;
const line=(a,b)=>`<div class="line"><span>${a}</span><strong>${b}</strong></div>`;
const noteBox=t=>`<p class="note">${t}</p>`;
const cashline=()=>`<div class="cashline">${coin}<b data-live="cash"></b> Revenue <span data-live="rate"></span></div>`;
const crew=(key,title,value)=>`<div class="flex cameo">${img(sprite(key))}<div><h3>${title}</h3><p>${value}</p></div></div>`;
const sect=(title,body)=>`<section class="card">${title?'<h3>'+title+'</h3>':''}${body}</section>`;
const bar=(p,who='')=>`<div class="gauge"><span ${who?'data-live="'+who+'"':''} style="width:${Math.min(100,100*p)}%"></span></div>`;
const grid=html=>`<div class="grid">${html}</div>`;
function updateSheet(){
 const o=offer();
 if(page==='details'){
   const b=B(focusEl),upgrade=sheet.querySelector('[data-do^="buy:"]');
   if(upgrade && upgrade.dataset.units!==String(b.qty)){
     upgrade.dataset.units=b.qty;
     upgrade.dataset.cost=b.cost;
     upgrade.innerHTML=(b.level?'Upgrade ×'+b.qty:'Open business')+' · '+price(b.cost);
     if(b.level)upgrade.nextElementSibling.textContent='After upgrade · '+fmt(b.payoutAfter)+' per batch, up to '+fmt(b.rateAfter)+'/sec. Quantity follows your Buy setting.';
   }
 }
 const data={cash:fmt(company.cash),rate:'+'+fmt(E.rate(company))+'/sec',earned:fmt(company.earned),life:fmt(company.lifetime),profit:'×'+fmt(o.after),investors:'+'+fmt(o.gain),needed:fmt(Math.max(0,o.next-company.earned)),goal:fmt(o.next), elapsed:timeStr(company.elapsed)};
 for(const el of sheet.querySelectorAll('[data-live]')){
   let v=el.dataset.live;
   if(v==='fill'){el.style.width=Math.min(100,100*company.earned/o.next)+'%';continue}
   if(v==='offerButton'){el.textContent=o.ready?'Review offer  ·  +'+fmt(o.gain)+' investors':'Earn '+fmt(Math.max(0,o.next-company.earned))+' more';el.classList.toggle('dim',!o.ready);continue}
   if(v==='costleft'){el.textContent=fmt(Math.max(0,company.cash-Number(el.dataset.price)));continue}
   if(data[v]!=null)el.textContent=data[v];
 }
 for(let el of sheet.querySelectorAll('[data-cost]')){
  const cost=Number(el.dataset.cost),short=cost>company.cash;
  el.classList.toggle('dim',short);
  el.title=short?'Need '+fmt(cost-company.cash)+' more Revenue':''
 }
}
function show(name,val='',push=true){
 if(modal.open&&push&&page&&page!==name)trail.push([page,focusEl,sheet.scrollTop]);
 if(!modal.open){trail=[];origin=document.activeElement}
 page=name; focusEl=val;refresh();
 if(!modal.open)modal.showModal();
 sheet.scrollTop=0;$('#toast').hidden=true;
}
let focusEl,origin;
function dismiss(){modal.close();trail=[];page='';$('#receipt').hidden=true;if(origin?.isConnected)origin.focus({preventScroll:true})}
function goBack(){if(!trail.length){dismiss();return}let [p,i,y]=trail.pop();show(p,i,false);sheet.scrollTop=y}
function refresh(){
 if(!page)return;
 let sc=sheet.scrollTop;const view=views[page](focusEl);
 $('#receipt').hidden=true;$('#sheetTitle').textContent=view[0];$('#back').style.visibility=trail.length?'visible':'hidden';
 sheet.innerHTML=view[1];updateSheet();sheet.scrollTop=sc;
}
function details(id){show('details',id)}
const live=key=>`<b data-live="${key}"></b>`;
const admin=b=>b.auto?`<p class="good">${icon('tick')} ${positions[b.id]} on duty</p>`:btn('hire:'+b.id,'Hire · '+price(b.supervisorCost),'',b.supervisorCost);
const tab=()=>`<div class="subbar">${img('icon-2')}<strong>${current().name}</strong>${btn('regions','Change','secondary')}</div>`;
const booklines=()=>E.regions.filter(r=>company.open[r.id]).map(r=>line(r.name,'+'+fmt(E.region(company,r.id).rate)+'/sec')).join('');
const views={
 details(id){
  const b=B(id),other=E.list[b.partner];
  return [b.name,cashline()+crew(people[id],b.level?'Level '+b.level+' · '+b.product:b.product, b.description)+
  sect('',line('Batch value',price(b.level?b.payout:b.payoutAfter))+line('Production time',b.seconds+' sec')+
  (b.level?line('At full speed',fmt(b.rate)+'/sec')+line('Level bonus','×'+fmt(b.mult))+(b.next?bar(b.level/b.next)+noteBox('Double production at level '+b.next+'.'+(b.next===25||b.next===100?' The cycle also gets twice as fast.':'')):''):'')+
  line(other.name,b.linked?'<span class="good">Linked · +25%</span>':'Link · +25%')+noteBox(b.linked?'This link adds '+fmt(b.payout/5)+' per batch here and '+fmt(B(b.partner).payout/5)+' at '+other.name+'. Both bonuses are included.':'Own both businesses to increase their batch values by 25%.'))+
  (b.level?sect('Supervisor',noteBox('A '+positions[id].toLowerCase()+' will keep batches coming, even while you’re away.')+admin(b)):'')+
  (b.qty?btn('buy:'+id,(b.level?'Upgrade ×'+b.qty:'Open business')+' · '+price(b.cost),'green',b.cost)+
   (b.level?noteBox('After upgrade · '+fmt(b.payoutAfter)+' per batch, up to '+fmt(b.rateAfter)+'/sec. Quantity follows your Buy setting.'):''):'')+
  (b.level&&!b.auto?btn('manual:'+id,'Back to production','secondary'):'')]
 },
 bosses(){
  const rows=E.list.filter(b=>company.open[b.region]&&company.ops[b.id].level);
  return ['Supervisors',cashline()+noteBox('Hire once per company run. Supervisors repeat batches and earn while you’re away.')+rows.map(({id})=>{
   let b=B(id);return sect('',crew(people[id],b.name,positions[id]+' · '+fmt(b.rate)+'/sec')+admin(b))
  }).join('')+noteBox('Open another shop to meet its supervisor. Investor restarts clear hires.')]
 },
 regions(){
  return ['Regions',cashline()+E.regions.map(({id})=>{
   let r=E.region(company,id);
   return `<section class="card district"><img src="assets/scene${id}.webp" alt=""><h3>${r.name}</h3>`+
   (r.open?line(r.owned+'/4 businesses · '+r.automated+' auto',fmt(r.rate)+'/sec')+btn('visit:'+id,region===id?'Current district':'Visit '+r.name,region===id?'secondary':'green'):
    noteBox('Includes '+E.list[id*4].name+'. '+E.list.slice(id*4+1,id*4+4).map(b=>b.name).join(', ')+' available here.')+(company.open[id-1]?btn('charter:'+id,'Open region · '+price(r.cost),'',r.cost):noteBox('Open '+E.regions[id-1].name+' first.')) )+'</section>'
  }).join('')]
 },
 charter(id){const r=E.region(company,id);return ['Open a branch',cashline()+sect(r.name,noteBox('Four new businesses and a local market. Your other branches keep earning. Your first '+E.list[id*4].name+' starts producing right away.')+line('Charter fee',price(r.cost))+line('Remaining Revenue',`<b data-live="costleft" data-price="${r.cost}"></b>`))+btn('unlock:'+id,'Confirm · '+price(r.cost),'green',r.cost)]},
 market(){
  let m=M();
  const segment=(n,cl)=>`<span style="width:${n}%" class="${cl}"></span>`;
  const rivalry=m.rivals.map(a=>sect('',crew([['rg03','im01'],['sk01','dr01'],['rh07','mi01']][region][a.id],a.name,a.choice?(a.choice==='retain'?'Specialist retained · +35% contract price':'Absorbed · Extra capacity'):a.share?a.share+' customers':'All customers won')+
   (a.share?btn('deal:'+a.id,'View offer · '+price(a.cost),'secondary'):'')+
   (a.id===0&&!a.share?noteBox(['An old invoice bears a Goodwill seal. Someone bought every cracked bottle in town three days before the raid.','The foundry shipped two identical trap orders. One went to the dungeon. Goodwill paid for the other.','A forwarding address has been scratched off every crate. Under the last label sits the same Goodwill seal.'][region]):'')
  )).join('');
  return ['Market',cashline()+tab()+sect('Your market share · '+m.share+'%',
   '<div class="share">'+segment(m.share,'mine')+segment(m.rivals[0].share,'r1')+segment(m.rivals[1].share,'r2')+'</div><div class="legend"><b>You '+m.share+'%</b><b>Rivals '+(100-m.free-m.share)+'%</b><b>Free '+m.free+'%</b></div>'+
   line('Customers served',m.served+' / '+m.capacity)+line('Contract income','+'+fmt(m.rate)+'/sec')+
   (m.waiting?'<p class="warning">'+m.waiting+' waiting. Increase capacity to earn from them.</p>':'')+
   noteBox('Each customer served pays '+fmt(m.unit)+'/sec. Win free customers first, then compete for rival customers.')+
   (m.share<100?grid(btn('win:1','Win 1 · '+price(m.organicCost),'green',m.organicCost)+(m.share<=95?btn('win:5','Win 5 · '+price(m.organicCost*5),'green',m.organicCost*5):'')):'<p class="good">You own the entire market.</p>')+
   (m.capacity<100?btn('expand','Capacity +10 · '+price(m.expandCost),'',m.expandCost):''))+
   '<h3>Local competitors</h3>'+rivalry]
 },
 deal(id){
  let m=M(),a=m.rivals[id],delta=Math.min(10,100-m.capacity);
  return [a.name,cashline()+line('Buy '+a.share+' customers',price(a.cost))+line('Market share',m.share+'% to '+(m.share+a.share)+'%')+line('Cash after purchase',`<b data-live="costleft" data-price="${a.cost}"></b>`)+
  ['absorb','retain'].map((c,k)=>{
   const waiting=Math.max(0,m.share+a.share-m.capacity-(k?0:delta));
   return sect(k?'Keep the brand':'Absorb the rival',
   noteBox(k?'Keep the specialist. Add 35% of base price to every local contract for this company run.':delta?'Immediately raise local capacity by '+delta+' customers.':'Already at capacity limit. No additional capacity.')+
   line('Market income',fmt(k?a.retainRate:a.absorbRate)+'/sec')+line('Waiting',waiting)+
   btn('acquire:'+id+':'+c,'Confirm '+(k?'retention':'absorption')+' · '+price(a.cost),k?'secondary':'green',a.cost))
  }).join('')+noteBox('The choice lasts until investor prestige. Your company does not restart when buying a rival.')]
 },
 invest(){
   const o=offer();
   return ['Investors',crew('sl10',fmt(company.investors)+' investors','Each investor permanently adds 10% of base profit to all business and market income.')+
   sect('This company',line('Revenue earned',live('earned'))+bar(0,'fill')+line('Next offer increase',live('goal'))+line('Investors available',live('investors'))+line('Current multiplier','×'+fmt(o.mult))+line('After restart',live('profit')))+
   '<button class="btn green" data-do="review" data-live="offerButton"></button>'+noteBox('Keep building for a bigger offer or restart with higher profits. Spending never lowers your offer. This is entirely optional.')+
   sect('Track record',line('Companies restarted',company.resets)+line('Lifetime Revenue',live('life'))+line('First offer this run',fmt(o.threshold)))]
 },
 review(){
  const o=offer();
  return ['Investor offer',crew('sl10','Restart for '+live('investors')+' investors?','Future profit multiplier · ×'+fmt(o.mult)+' to '+live('profit'))+
   sect('Start over',noteBox('Your business cash, levels, supervisors, regions, customer contracts and acquisitions reset. You start with the Slime Farm and '+fmt(E.fresh().cash)+' Revenue.'))+
   sect('Keep forever',noteBox('All investors, your new profit boost and lifetime totals. Your Gold, heroes, monster crew and all other modes stay safe.'))+
   btn('prestige','Accept & restart','green')+btn('back','Keep building','secondary')]
 },
 books(){
   const own=company.ops.filter(x=>x.level),staff=own.filter(x=>x.auto);
   return ['Company books',cashline()+sect('Automatic income',booklines()+line('Total per second',live('rate'))+noteBox('Average rate from supervised businesses and served customers. Manual batches pay on completion.'))+
   sect('Lifetime',line('Businesses open',own.length+' / 12')+line('Supervisors',staff.length+' / '+own.length)+line('This company',live('earned'))+line('Lifetime Revenue',live('life'))+line('Time in business',live('elapsed'))+line('Investor boost','×'+fmt(offer().mult)))+
   '<h3>Recent activity</h3>'+noteBox(historyLog.length?historyLog.slice(-12).reverse().map(esc).join('<br>'):'Your Slime Farm is ready for its first batch.')]
 },
 offline(){
   return ['Welcome back',crew('sl01','+'+fmt(offline.total)+' Revenue','Your businesses worked for '+timeStr(offline.sec)+'. Up to 24 hours at normal speed.')+
   sect('Earnings already added',offline.drops.map(d=>line(E.list[d.id].name+' ×'+fmt(d.count),fmt(d.amount))).join('')+line('Market contracts',fmt(offline.contracts)))+btn('close','Back to work','green')]
 },
 speed(){return ['Game speed',noteBox('Speed up production, contracts and timers while the game is open. Offline income always runs at normal speed.')+
  grid([1,2,5,10].map(n=>btn('fast:'+n,n+'×'+(speed===n?' · Active':''),speed===n?'green':'secondary')).join(''))+btn('lab','Open Test Lab')]},
 settings(){return ['Settings',noteBox('Four-mode proof of concept · For testing only')+
   grid(btn('sound','Sound · '+(audio?'On':'Off'),'secondary')+btn('motion','Motion · '+(motion?'On':'Off'),'secondary'))+
   btn('help','How to play')+btn('books','Company books','secondary')+
   sect('Your save',noteBox(saveError?'Local storage unavailable. Keep this tab open.':'Saved automatically on this browser. Offline earnings continue for up to 24 hours. Enterprise uses a separate save.')+
   grid(btn('export','Export save','secondary')+btn('import','Import save','secondary'))+'<input type="file" id="file" accept=".json,application/json" hidden>')+
   btn('reset','Reset playtest…','danger')]},
 help(){return ['How to play',crew('g02','Welcome to the night shift','Every business makes its own Revenue. Tap the coin counter for a statement.')+
 sect('1   Make a batch',noteBox('Tap a shop or Start. Watch the timer, earn the payout, then repeat. On a phone, swipe the street to see all four shops. Tap a business name to inspect it.'))+
 sect('2   Grow and automate',noteBox('Upgrade a business to earn more. Buy in bulk with ×10, ×100 or Max. At level 10, 25 and every 25 after, the payout doubles. Cycles speed up at 25 and 100. Pair linked shops for another 25% each. Hire a supervisor to repeat batches automatically.'))+
 sect('3   Take an offer',noteBox('Investors reward gross earnings. Review the reset before accepting. Build again with lasting bonuses, or keep playing without a reset.'))+
 sect('4   Expand',noteBox('Open regions and compete in each local market. Win customers directly or acquire rivals. A waiting customer pays nothing until you add capacity.'))+
 noteBox('Want to test quickly? Open Test Lab for scenarios, time skips and a way back to your original company.')+btn('close','Let’s play','green')]},
 lab(){return ['Test Lab',noteBox(labActive?'Sandbox active. Your original company is saved separately until you restore it.':'The first test saves your company as a checkpoint. Try any scenario, then return to that exact moment.')+
 (checkpoint?btn('restore','Restore my company','green'):'')+
 sect('Jump into a scenario',grid(btn('scenario:investors','Investor offer')+btn('scenario:rivals','Rival buyout')+btn('scenario:empire','All regions')+btn('scenario:start','Fresh start')))+
 sect('Simulate time',line('Income per second',live('rate'))+grid(btn('skip:900','+15 min','secondary')+btn('skip:10800','+3 hours','secondary'))+btn('grant','Grant 1M Revenue','secondary')+noteBox('Time skips use your actual production. A cash grant does not count toward investor offers.'))+
 btn('notes','Playtest notes & report','secondary')+btn('help','How to play','secondary')]},
 notes(){return ['Playtest notes',noteBox('Write down what you expected, what happened, or what felt slow. The report includes this save and recent activity. Nothing is submitted.')+
 '<textarea id="note" maxlength="3000" placeholder="What would you change?" aria-label="Playtest notes">'+esc(note)+'</textarea>'+
 btn('report','Download playtest report','green')+btn('back','Save notes on this device','secondary')]},
 reset(){return ['Reset playtest?',noteBox('This clears only your company, investors, company notes and Enterprise checkpoint. Export your save first to keep a copy.')+btn('erase','Erase and start over','danger')+btn('back','Cancel','secondary')]},
 confirmImport(){return ['Load this save?',noteBox('Replace this playtest with the selected save? It contains '+fmt(tape.company.cash)+' Revenue and '+fmt(tape.company.investors)+' investors. Your current save and checkpoint will be overwritten.')+btn('acceptImport','Load save','green')+btn('back','Cancel','secondary')]},
 conflict(){return ['Another tab is active',noteBox('This tab paused to protect your progress. Close the other playtest tab, then reload this one to continue.')+btn('reload','Reload save','green')]}
};

function download(filename,obj){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.download=filename;sheet.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}

function endRegion(id){dismiss();choose(id);save();window.scrollTo(0,0)}
function testing(){
 if(!checkpoint)checkpoint=snapshot();labActive=true
}
function click(target){
 const [cmd,raw,extra]=target.dataset.do.split(':'),n=Number(raw);
 if(storageConflict&&cmd!=='reload')return show('conflict','',false);
 const displayedUnits=Number(target.dataset.units);
 tick();sfx(320);
 switch(cmd){
 case 'reload':location.reload();return;
 case 'close':dismiss();break;
 case 'back':goBack();break;
 case 'home':window.scrollTo({top:0,behavior:motion?'smooth':'instant'});focusDoor(region*4);break;
 case 'focus':focusDoor(n);break;
 case 'qty':qty=raw==='max'?'max':n;break;
 case 'door':case 'run':{
  let b=B(n);
  if(b.level&&!b.running)start(n);else if(!b.level&&b.canBuy&&cmd==='door')shopBuy(n);else details(n);break}
 case 'buy':shopBuy(n,displayedUnits);break;
 case 'details':details(n);break;
 case 'manual':dismiss();focusDoor(n);break;
 case 'hire':action(E.hire(company,n),()=>{drawCrew();affect(n);refresh()});break;
 case 'visit':endRegion(n);break;
 case 'charter':if(company.cash<E.regions[n].cost)notify('Need '+fmt(E.regions[n].cost-company.cash)+' more Revenue.');else show('charter',n);break;
 case 'unlock':action(E.unlock(company,n),()=>{endRegion(n);burst()});break;
 case 'prev':case 'next':{
  const r=(region+(cmd==='next'?1:2)+3)%3;
  if(company.open[r])choose(r);else show('regions');
  break}
 case 'win':action(E.win(company,region,n),refresh);break;
 case 'expand':action(E.expand(company,region),refresh);break;
 case 'deal':show('deal',n);break;
 case 'acquire':action(E.acquire(company,region,n,extra),()=>{goBack();burst()});break;
 case 'review':if(!offer().ready)notify('Earn '+fmt(offer().threshold-company.earned)+' more for the first offer.');else show('review');break;
 case 'prestige':action(E.prestige(company),()=>{qty=1;endRegion(0);burst()});break;
 case 'fast':speed=n;dismiss();notify('Playing at '+n+'× speed');break;
 case 'sound':audio=!audio;refresh();sfx(640,true);break;
 case 'motion':motion=!motion;refresh();break;
 case 'scenario':{
  testing();restore({company:E.scenario(raw),region:raw==='empire'?2:0,qty:1,historyLog:[]});speed=1;
  log('Test Lab · '+raw);endRegion(region);
  if(raw==='investors')show('invest');else if(raw==='rivals')show('market');else notify('Sandbox · '+(raw==='start'?'Fresh company':'All regions open'));
  break}
 case 'skip':{
  testing();const total=E.tick(company,n).total;
  stampTime=Date.now();log('Time skip · +'+fmt(total));refresh();notify(timeStr(n)+' passed · +'+fmt(total)+' Revenue');break}
 case 'grant':testing();company.cash+=1e6;log('Test grant · +1M');refresh();notify('Added 1M Revenue');break;
 case 'restore':if(available(checkpoint)){restore(checkpoint);checkpoint=null;labActive=false;speed=1;endRegion(region);notify('Original company restored.')}break;
 case 'report':download('enterprise-report.json',{version:'1.0',scenario:labActive?'sandbox':'regular',note,speed,...snapshot(),income:E.rate(company),investorOffer:offer()});break;
 case 'export':download('enterprise-save.json',{...snapshot(),checkpoint,labActive,note});break;
 case 'import':$('#file').click();break;
 case 'acceptImport':if(available(tape)){restore(tape);note=String(tape.note||'').slice(0,3000);checkpoint=available(tape.checkpoint)?tape.checkpoint:null;labActive=!!checkpoint;speed=1;endRegion(region);notify('Company loaded.')}break;
 case 'erase':restore({company:E.fresh(),region:0,qty:1,historyLog:[]});speed=1;labActive=false;checkpoint=null;note='';endRegion(0);notify('Fresh company started.');break;
 default:if(views[cmd])show(cmd);return
 }
 draw();save()
}
document.addEventListener('click',e=>{
 let t=e.target.closest('button[data-do]');
 if(t){click(t);return}
 if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}
})
modal.addEventListener('cancel',e=>{e.preventDefault();goBack()});
sheet.addEventListener('input',e=>{if(e.target.id==='note'){note=e.target.value;save()}});
sheet.addEventListener('change',async e=>{
 if(e.target.id!=='file'||!e.target.files.length)return;
 const file=e.target.files[0];try{
 if(file.size>200000)throw Error();
 const temp=JSON.parse(await file.text());
 if(!available(temp))throw Error();tape=temp;show('confirmImport')
 }catch{notify('Please choose a valid Enterprise save.')}
});
let lastHide=0;
function suspend(){
 if(lastHide||storageConflict)return;
 const hideAt=Date.now();
 if(hideAt>stampTime)E.tick(company,Math.min(86400,(hideAt-stampTime)*.001)*speed);
 lastHide=stampTime=hideAt;save()
}
function resume(){
 if(!lastHide||storageConflict)return;
 away(lastHide);lastHide=0;save();draw();if(offline){
  if(modal.open&&page!=='offline')notify('While away · +'+fmt(offline.total)+' Revenue');
  else show('offline');
  offline=null;
 }
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',e=>{if(e.persisted){storageConflict=true;location.reload()}else resume()});
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue)return;
 try{const d=JSON.parse(e.newValue);if(d.writer!==writer&&d.saved>=latest){storageConflict=true;show('conflict','',false)}}catch{}
});
load();
$('#lights').innerHTML=Array.from({length:32},(_,k)=>`<span class="firefly" style="left:${(k*37.3)%100}%;top:${8+(k*67)%78}%;animation-delay:-${k*.37}s;"></span>`).join('');
choose(region);save();
if(offline){show('offline');offline=null}
if(location.hash==='#lab'){
 show('lab','',false);
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
if(saveError)notify('Storage unavailable. Export your save in Settings.');
})();

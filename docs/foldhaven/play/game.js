/* Foldhaven · Slime & Steam. Keep demo state wholly separate from production. */
(() => {
'use strict';
const E = window.Enterprise;
const el = id => document.getElementById(id);
const street = el('street'), pan = el('pan'), sheet = el('sheet'), paper = el('paper');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const number = n => n.toLocaleString('en-US');
const short = n => n<10000 ? number(n) : n.toLocaleString('en-US',{notation:'compact',maximumFractionDigits:1});
const img = (name,alt='') => '<img src="assets/'+name+'.webp" alt="'+alt+'">';
const ico = n => img('icon-'+n);
const btn = (action,html,style='action',more='') => '<button class="'+style+'" data-ui="'+action+'" '+more+'>'+html+'</button>';
const cost = amount => '<span class="value">'+ico(4)+number(amount)+'</span>';
const row = (a,b) => '<div class="ledgerline"><span>'+a+'</span><b>'+b+'</b></div>';
const portrait = (asset,name,line) => '<div class="npc">'+img(asset)+'<p><strong>'+name+'</strong>'+line+'</p></div>';
const owned = id => state.won.includes(id);
const STORAGE = E.key;
let storage = true, invalid = false, raw = null;
function read(key){try{return localStorage.getItem(key)}catch{storage=false;return null}}
raw=read(STORAGE);
let state = E.decode(raw);
if(raw!==null && !state)invalid=true;
const loaded = state, firstNow = Date.now();
state = state ? E.tick(state,firstNow) : E.create(firstNow);
let district = state.branch?'town':'farm', stop=1, quote=null, toastTimer, gesture, scrollTimer, lastFocus;
let sceneVersion='', modal='';
const touchSound=()=>{if(navigator.vibrate&&!reduced.matches)navigator.vibrate(9)};
function save(force=false){
  if(!storage||invalid)return;
  try{
    const other=localStorage.getItem(STORAGE);
    if(!force && other!==raw){conflict();return}
    const next=E.encode(state);
    localStorage.setItem(STORAGE,next);raw=next;
  }catch{storage=false;notice('Session only. Browser storage is unavailable.')}
}
function conflict(){
  invalid=true;
  show('Another tab changed this run','<p>Your other save is safe. Reload to continue from it.</p>'+btn('reload','Reload saved run')+btn('close','Continue without saving','minor'),'conflict');
}
function resume(){
  if(document.hidden)return;
  if(!invalid && storage && read(STORAGE)!==raw){location.reload();return}
  const before=state.cash;state=E.tick(state);updateCash();
  if(state.cash-before>=20)notice('While away · +'+number(state.cash-before)+' revenue');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){state=E.tick(state);save()}else resume()});
addEventListener('pagehide',()=>{state=E.tick(state);save()});
addEventListener('pageshow',e=>{if(e.persisted)resume()});
addEventListener('storage',e=>{if(e.key===STORAGE && e.newValue!==raw && !document.hidden){conflict()}});
setInterval(()=>{if(!document.hidden){state=E.tick(state);updateCash()}},500);
function updateCash(){
  const v=E.view(state);
  el('cash').textContent=short(state.cash);
  el('rate').textContent='+'+number(v.totalRate)+'/min';
  for(const line of document.querySelectorAll('[data-balance]'))line.textContent=number(state.cash);
  if(document.querySelector('[data-after]')&&quote)document.querySelector('[data-after]').textContent=number(state.cash-quote.price);
}
function notice(text){
  const t=el('toast');clearTimeout(toastTimer);t.textContent=text;t.classList.add('show');
  toastTimer=setTimeout(()=>t.classList.remove('show'),2600);
}
function gain(amt){
  if(reduced.matches)return;
  const n=document.createElement('div');n.className='gain';n.textContent=amt;el('effects').append(n);
  n.addEventListener('animationend',()=>n.remove(),{once:true});setTimeout(()=>n.remove(),1300);
}
function show(title,body,kind,keep=false){
  const y=keep?sheet.scrollTop:0;modal=kind;el('toast').classList.remove('show');
  el('sheetTitle').textContent=title;paper.innerHTML=body;
  if(!sheet.open){lastFocus=document.activeElement;sheet.showModal()}
  if(!keep)el('sheetTitle').focus({preventScroll:true});sheet.scrollTop=y;updateCash();
}
function close(){
  if(sheet.open){sheet.close();if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})}
  modal='';quote=null;
}
sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
const locations={
  farm:[['Pump Station',.195],['Slime Farm',.475],['Eastern Gate',.81]],
  town:[['Lowchimney',.18],['Infernal Foundry',.5],['Sootglen',.865]]
};
function station(x,action,icon,label,css='',extra=''){
  return '<button data-ui="'+action+'" class="station '+css+'" style="left:'+x*100+'%" aria-label="'+label.replace(/<[^>]*>/g,'')+'">'+
    extra+img(icon)+'<span class="tag">'+label+'</span></button>';
}
function scenery(){
  const v=E.view(state),town=district==='town';
  const key=[district,state.vats,state.auto,state.branch,state.gel,state.deed,v.owned].join();
  if(key===sceneVersion)return;
  sceneVersion=key;
  street.className=town?'town':'farm';
  let html='';
  if(town){
    html+=station(.18,'bram','bram',state.deed?(v.lab?'Bram’s lab':'Our boilers'):'Bram · '+v.low+'%','depot');
    html+=station(.5,'jobs','mox','Our orders · '+v.owned+'%','depot');
    html+=station(.865,'ada','ada','Ada · '+v.soot+'%','depot');
    if(state.deed)html+='<div class="crest '+state.deed+'" aria-hidden="true">'+ico(state.deed==='absorb'?1:0)+'</div>';
    if(state.deed==='absorb')html+='<div class="pipe" aria-hidden="true"></div>';
    if(state.gel)html+='<div class="shipment">'+ico(5)+'</div>';
  }else{
    html+=station(.195,'mox','mox',state.auto?'Mox · On duty':'Meet Mox','mox');
    html+=station(.475,'do-batch','vat','Sell · +'+v.batchValue+ico(4),'machine',state.vats===2?'<img class="second" src="assets/vat.webp" alt="">':'');
    html+=station(.81,state.branch?'town':'charter','icon-5',state.branch?'To Cinderpeak':'Open a branch','cart');
  }
  for(let i=0;i<32;i++)html+='<i class="particle" style="bottom:'+(15+i*37%60)+'%;left:'+(i*19%100)+'%;animation-delay:-'+(i*.35)+'s;animation-duration:'+(3+i%5)+'s"></i>';
  if(!town)for(let i=0;i<9;i++)html+='<i class="puff" style="bottom:'+(48+i%6)+'%;left:'+(43+i%7)+'%;animation-delay:-'+(i*.4)+'s"></i>';
  street.innerHTML=html;
}
function panTo(index,animate=true){
  stop=(index+3)%3;
  const dest=street.clientWidth*locations[district][stop][1]-pan.clientWidth/2;
  pan.scrollTo({left:dest,behavior:animate&&!reduced.matches?'smooth':'instant'});
  title();
}
function title(){
  el('place').textContent=locations[district][stop][0];
  el('region').textContent=district==='farm'?'Fungal Caverns':'Cinderpeak';
  el('position').innerHTML=[0,1,2].map(i=>'<i class="'+(stop===i?'here':'')+'"></i>').join('');
}
pan.addEventListener('scroll',()=>{
  clearTimeout(scrollTimer);
  scrollTimer=setTimeout(()=>{
    const ratio=(pan.scrollLeft+pan.clientWidth/2)/street.clientWidth;
    if(pan.clientWidth/street.clientWidth>.58)return;
    stop=locations[district].reduce((k,a,i,list)=>Math.abs(a[1]-ratio)<Math.abs(list[k][1]-ratio)?i:k,0);
    title();
  },110);
});
pan.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')gesture=[e.clientX,pan.scrollLeft,false];
});
addEventListener('pointermove',e=>{
  if(!gesture||e.pointerType!=='mouse'||!e.buttons)return;
  if(Math.abs(e.clientX-gesture[0])>6)gesture[2]=true;
  if(gesture[2])pan.scrollLeft=gesture[1]+gesture[0]-e.clientX;
});
addEventListener('pointerup',()=>setTimeout(()=>gesture=null,0));
addEventListener('resize',()=>requestAnimationFrame(()=>panTo(stop,false)));
pan.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();panTo(stop+(e.key==='ArrowRight'?1:-1))}
});
function travel(where,index=1){
  close();district=where;stop=index;render();panTo(index,false);
}
function progress(v){
  return '<div class="marketbar" role="img" aria-label="You '+v.owned+'%, Lowchimney '+v.low+'%, Sootglen '+v.soot+'%, unserved '+v.open+'%">'+
    [v.owned,v.low,v.soot,v.open].map(x=>'<i style="width:'+x+'%"></i>').join('')+'</div>';
}
function farmDesk(){
  const v=E.view(state), n=state.branch?4:state.auto?3:state.vats===2?2:state.batches?1:0;
  const lines=[
   ['A bucket of slime','Tap the vat to sell your first batch of gel. Mox has a buyer waiting.','batch','Sell first batch'],
   ['Double the bubbles','Add a second vat. Each tap will earn 200 revenue.','vat','Add a vat'],
   ['Put Mox in charge','Sell another batch, then hire Mox to run the farm while you explore.','automate','Hire Mox'],
   ['Open a foundry','Mox earns 120 per minute. Fund a branch in Cinderpeak with 200 revenue.','charter','Open Cinderpeak'],
   ['The vats are humming',state.gel?'Sending gel to the foundry. Your farm earns 90 per minute.':'Selling surplus gel. Your farm earns 120 per minute.','batch','Sell a batch']
  ];
  const [heading,copy,id,verb]=lines[n], o=E.option(state,id);
  const sale=btn('do-batch', (n?'Sell a batch':'Sell first batch')+' '+cost(v.batchValue));
  let action=n===0?sale:n===4?btn('town','Visit foundry')+btn('do-route',state.gel?'Sell gel':'Ship gel','minor'):!o.ok?sale:btn(n===3?'charter':'do-'+id,verb+' '+cost(o.cost));
  return '<div class="line"><div><div class="eyebrow">'+(n===4?'Automated · 2 vats':'First shift · '+(n+1)+' of 4')+'</div><h2 class="deskTitle">'+heading+'</h2></div><div class="steps">'+[0,1,2,3].map(i=>'<i class="'+(i<n?'done':'')+'"></i>').join('')+'</div></div>'+
    '<p class="copy">'+(n===2&&o.ok?'Mox can keep both vats running, even while you’re away.':copy)+'</p><div class="actions">'+action+'</div>';
}
function townDesk(){
  const v=E.view(state),signed=!!state.deed;
  let task;
  if(!owned('tram'))task=['The tram runs hot','Supply heat shields to pick up 15 unserved contracts.','job-tram','Fit shields'];
  else if(!owned('night'))task=['Win the night shift','Ship gel or install a pump to win 10 contracts from Bram.','job-night','Cool the boilers'];
  else if(v.owned===100&&!v.queued)task=['Every light is on','The school and the foundry filed different accounts. Compare their receipts.','evidence','Read both sides'];
  else if(v.queued)task=['Give the crew room',v.queued+' contracts are waiting. Add '+v.expansionSlots+' service slots for '+v.expansionCost+' revenue.','do-expand','Add capacity'];
  else if(!signed&&v.low)task=['A letter from Bram','Buy Lowchimney for '+number(E.quote(state,'absorb').price)+' or keep competing for each order.','deal','Review offer'];
  else if(v.owned<100){
    const o=E.orders.find(x=>!owned(x.id));
    task=[v.lab&&!owned('pump')?'Bram has a lead':o.name,v.lab&&!owned('pump')?'Bram can certify the pump house job for free.':'Compete for '+o.count+' more contracts in Cinderpeak.',v.lab&&!owned('pump')?'job-pump':'job-'+o.id,'Take the job'];
  }
  return '<div class="stat"><b>'+v.owned+'% local share</b><span>'+v.served+'/'+v.capacity+' slots in use</span><span>+'+v.rate+'/min</span></div>'+progress(v)+
    '<h2 class="deskTitle">'+task[0]+'</h2><p class="copy">'+task[1]+'</p><div class="actions">'+btn(task[2],task[3])+btn('jobs','All jobs','minor')+'</div>';
}
function render(){
  scenery();title();
  el('desk').className=district==='farm'?'':'branch';
  el('desk').innerHTML='<div class="wrap">'+(district==='farm'?farmDesk():townDesk())+'</div>';
  for(const n of document.querySelectorAll('nav button')){if(n.dataset.ui===district)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')}
  updateCash();
}
function perform(action){
  const id=typeof action==='string'?action:'sign', was=state, prevModal=modal;

  const r=E.act(state,action,Date.now());
  if(!r.ok){if(sheet.open)show('Hold on', '<p>'+r.message+'</p>'+btn('close','Back to the street'),'warning');else notice(r.message);return}
  close();state=r.state;save();touchSound();
  if(id==='charter')travel('town');
  else if(id==='night')travel('town',0);
  else if(id==='sign')travel('town',0);
  else{render();panTo(stop,false)}
  if(id==='batch'){
    gain('+'+E.view(was).batchValue);
    if(!reduced.matches)street.querySelector('.machine')?.animate([{scale:1},{scale:.91,offset:.35},{scale:1.05,offset:.72},{scale:1}],{duration:340});
    if(district==='farm'&&stop!==1)panTo(1);
    if(prevModal==='funds')notice('Batch sold. Return to the order when ready.');
  }else if(id==='sign')signedReceipt();
  else if(id==='route'&&prevModal==='job-night')order('night');
  else if(id==='route'&&prevModal==='job-meters')order('meters');
  else{
    notice(r.message);
    if(E.view(state).owned>E.view(was).owned)gain('+'+(E.view(state).owned-E.view(was).owned)+'%');
  }
}
function charter(){
  const o=E.option(state,'charter');
  show('Cinderpeak charter','<div class="illustration" style="background-image:url(assets/cinderpeak.webp)">'+img('mox')+'</div>'+
    '<p>Open an Infernal Foundry. The town needs boiler repairs. Ten customers have already signed.</p>'+
    '<div class="plate">'+row('One-time charter','200 revenue')+row('Foundry contracts','+20/min')+row('Your balance','<span data-balance></span>')+'</div>'+
    (o.ok?btn('do-charter','Stamp charter '+cost(200)):'<p>'+o.message+'</p>'+btn('farm','Return to the farm')),'charter');
}
function jobs(){
  const v=E.view(state);
  const list=E.orders.filter(o=>!owned(o.id));
  const markup=list.map(o=>btn('job-'+o.id,'<span><strong>'+o.name+'</strong><small>'+o.holder+' · '+(E.option(state,o.id).ok?'Available':E.option(state,o.id).message)+'</small></span><b>+'+o.count+'%</b>','ticket')).join('');
  show('Cinderpeak orders','<div class="plate"><h3>'+v.owned+'% local share</h3>'+progress(v)+
    '<div class="stat"><b>You '+v.owned+'</b><span>Bram '+v.low+'</span><span>Ada '+v.soot+'</span><span>Open '+v.open+'</span></div>'+
    row('Serving '+v.served+' of '+v.owned+' orders',v.capacity+' slots')+row('Contract income','+'+v.rate+'/min')+'</div>'+
    (owned('night')&&!state.deed?btn('deal','Review Lowchimney offer'):'')+
    (v.expansionSlots?btn('do-expand','Add '+v.expansionSlots+' slots · '+v.expansionCost+' revenue','minor'):'')+
    (list.length?'<h3>Orders to win</h3>'+markup:btn('evidence','Review the paperwork'))+
    '<h3>Our customers</h3><div class="plate">'+E.orders.filter(o=>owned(o.id)).map(o=>row(o.name+(state.receipts[0]?.orders.includes(o.id)?' · deed':''),o.count)).join('')+'</div>'+
    btn('ledger','Review accounts','minor'),'jobs');
}
function order(id){
  const entry=E.orders.find(x=>x.id===id);if(!entry||owned(id))return jobs();
  const o=E.option(state,id),v=E.view(state);
  const lines={
    tram:'The last tram melted two seats and one conductor’s lunch. Fit heat shields to win the city route.',
    night:'My boilers need cooling before the night shift. Ship gel from the farm or install a backup pump.',
    school:'A pressure test and a set of new seals will keep the school boiler running through winter.',
    kiln:'The kiln district needs a new casting. Take the order and the crew will handle deliveries.',
    glass:'Our dials never show zero. The needle’s preserving its employment. Can you calibrate them?',
    pump:v.lab?'Bram’s lab has signed off on your gauges. You can take this job without buying equipment.':'The pump house needs backup gauges. A Lowchimney subsidiary can certify them for free.',
    meters:'The furnace melts ordinary gauges. Sending magma gel from the farm cuts the cost by 100.'
  };
  const who=entry.holder==='Sootglen'?'ada':id==='tram'?'mox':'bram';
  const extra=id==='night'||id==='meters';
  let action=btn('do-'+id,o.label+(o.cost?' '+cost(o.cost):''));
  if(!o.ok)action='<p>'+o.message+'</p>'+(o.message.startsWith('Need')?btn('do-batch','Sell a farm batch +'+v.batchValue):btn('jobs','View orders'));
  show(entry.name,portrait(who,{mox:'Mox',bram:'Bram Swarf',ada:'Ada Graycaliper'}[who],lines[id])+
    '<div class="plate">'+row('Local share',v.owned+'% → '+(v.owned+entry.count)+'%')+row('Cost',o.cost+' revenue')+(o.reward?row('Demo signing bonus','+'+number(o.reward)):'')+row('Your balance','<span data-balance></span>')+'</div>'+
    (extra?'<p class="quiet">'+(state.gel?'Gel goes to Cinderpeak. Farm sales earn 90/min.':'Gel goes to market. Shipping it here reduces farm sales by 30/min.')+'</p>'+btn('do-route',state.gel?'Sell gel instead':'Ship gel instead','minor'):'')+
    action+btn('jobs','All jobs','ink'),'job-'+id);
}
function deal(mode){
  if(state.deed)return signedReceipt();
  if(!owned('night'))return chief('bram');
  const a=E.quote(state,'absorb'),b=E.quote(state,'subsidiary'),v=E.view(state);
  quote=mode==='absorb'?a:mode==='subsidiary'?b:null;
  const choice=(q,title,text)=>btn('choose-'+q.mode,'<span><strong>'+title+'</strong><small>'+text+'</small><em>'+q.served+' served · '+q.queued+' waiting · '+q.rate+'/min</em></span>','choice','aria-pressed="'+(q.mode===mode)+'"');
  const quoteText=quote?'<p class="quiet">'+(quote.payback?'Contract payback at this rate · '+quote.payback+' min':'No immediate increase in contract income.')+
    ' · '+(quote.ok?'Balance after signing <span data-after></span>.':quote.message)+'</p>':'';
  show('The Lowchimney offer',
    portrait('bram','Bram Swarf','“You can have the boilers. The night crew stays.”')+
    '<div class="plate">'+row('Price',number(a.price)+' revenue')+row('Local share',v.owned+'% → '+a.owned+'%')+
    '<p class="quiet">Workshop + '+a.count+' contracts. Both deals keep the crew and their records.</p></div>'+
    '<h3>How will you run it?</h3>'+
    choice(a,'Absorb into the foundry',a.capacity>v.capacity?'Pool the equipment for '+(a.capacity-v.capacity)+' extra service slots now.':'Your foundry already has maximum capacity.')+
    choice(b,'Keep the subsidiary',owned('pump')?'The pump house is already yours. No lab jobs remain.':'Bram keeps his sign and certifies the pump house job for free.')+
    quoteText+'<p class="quiet">Final for this test run. You can also earn every customer by competing.</p>'+
    '<div class="sticky">'+(quote&&!quote.ok?btn('do-batch','Sell a farm batch +'+v.batchValue):btn('sign',quote?(quote.mode==='absorb'?'Absorb':'Keep brand')+' '+cost(quote.price):'Choose a deal', 'action',quote?'':'disabled'))+'</div>'+
    btn('jobs','Keep competing','minor'),'deal',!!mode);
  if(mode){const line=paper.querySelector('.choice[aria-pressed=true]');line.focus({preventScroll:true});const bottom=paper.querySelector('.sticky').getBoundingClientRect().top;const diff=line.nextElementSibling?.classList.contains('quiet')?line.nextElementSibling.getBoundingClientRect().bottom-bottom:line.getBoundingClientRect().bottom-bottom;if(diff>0)sheet.scrollTop+=diff+14}
}
function signedReceipt(){
  const r=state.receipts[0],lab=state.deed==='subsidiary';
  show('Lowchimney Boilers','<div class="seal">Signed · Cinderpeak</div>'+
    portrait('bram','Bram Swarf',lab?'“The sign stays? Good. Mum painted that.”':'“Two crews, one line. I’ll get the night shift on it.”')+
    '<div class="plate">'+row('Ownership',lab?'Subsidiary':'Absorbed')+row('Paid',number(r.price))+row('Contracts acquired',r.orders.reduce((sum,id)=>sum+E.orders.find(x=>x.id===id).count,0))+
    '<p>'+ (lab?'Bram’s lab can certify the pump house order.':'The equipment adds five service slots, up to the district limit.')+'</p></div>'+
    '<p>The name on the pressure log changed halfway down the page.</p>'+btn('book','Examine the records')+btn('jobs','View orders','minor'),'receipt');
}
function chief(id){
  const bram=id==='bram',v=E.view(state);
  if(bram&&state.deed)return signedReceipt();
  const text=bram?'“Don’t touch that pipe. We’ve been charging it rent for years.”':'“Take the rejected batch. I suspect it’s more honest than the rest.”';
  show(bram?'Lowchimney Boilers':'Sootglen Instruments',portrait(id,bram?'Bram Swarf':'Ada Graycaliper',text)+
   '<div class="plate">'+row('Local contracts',bram?v.low:v.soot)+row('Specialty',bram?'Reliability':'Precision')+'</div>'+
   (bram?(owned('night')?btn('deal','Review offer'):'<p>Earn 25 contracts and win night shift cooling for Bram to offer the workshop.</p>'):'<p>Compete for Ada’s three orders. Her workshop remains independent in this test.</p>')+
   btn('jobs','See customer orders','minor'),'chief');
}
function ledger(){
  const v=E.view(state);
  show('Company accounts','<div class="plate">'+row('Enterprise Revenue','<span data-balance></span>')+row('Gel sales','+'+v.farmRate+'/min')+
   row('Cinderpeak orders','+'+v.rate+'/min')+row('Total automatic','+'+v.totalRate+'/min')+'</div>'+
   '<p>Each gel batch sells for '+v.batchValue+'. Automated income continues for up to 8 hours away. Adventure Gold stays separate.</p>'+
   (state.branch?btn('do-route',state.gel?'Return gel to market · +30/min':'Supply the foundry · −30/min','minor'):'')+
   (state.deed?btn('receipt','Lowchimney deed','minor'):'')+btn('do-batch','Sell a batch '+cost(v.batchValue)),'ledger');
}
const defenseKey='foldhaven.enterprise.defense.v1',heroKey='foldhaven.enterprise.witness.v1';
function world(){
  const dest=(link,title,desc,bg,character)=>{
    const attr=link.includes('.html')?'href="'+link+'"':'data-ui="'+link+'"',tag=link.includes('.html')?'a':'button';
    return '<'+tag+' class="destination" '+attr+' style="background-image:url(assets/'+bg+'.webp)"><span><strong>'+title+'</strong><small>'+desc+'</small></span>'+img(character)+'</'+tag+'>';
  };
  show('Around Foldhaven','<p class="quiet">Choose a district. Your crew keeps working while you’re away.</p>'+
    dest('farm','Slime Farm','Fungal Caverns · Enterprise','cave','vat')+
    dest(state.branch?'town':'charter','Cinderpeak',state.branch?'Foundry · '+E.view(state).owned+'% local share':'Foundry · View charter','cinderpeak','bram')+
    dest('defense/index.html','Dungeon Defense',read(defenseKey)==='won'?'Gate secured · Play again':'Roll, mutate and guard the gate','cave','mox')+
    dest('hero/index.html#expedition','Hero Expedition',read(heroKey)==='won'?'Witness found · Travel again':'30 days on the road','town','nell')+
    dest('hero/index.html#guild','Guild Hall','Dispatch your party of four','town','icon-3')+
    '<p class="quiet">Playtest routes have separate progress. Victories add a witness note to the Chronicle.</p>','map');
}
function chronicle(){
  const v=E.view(state);
  show('The Chronicle','<div class="illustration" style="background-image:url(assets/town.webp)">'+img('nell')+'</div>'+
    '<div class="eyebrow">Cinderpeak · The unclaimed boiler</div><h3>Two sides of one invoice</h3>'+
    '<p>One town paid to heat its classrooms. Another paid to keep the same boilers cool.</p>'+
    btn('story-0','Read Mox’s account')+
    (owned('school')?btn('story-1','Read Nell’s account','minor'):'<p class="quiet">Secure the school boiler order to hear Nell’s side.</p>')+
    (v.owned===100?btn('story-2','Compare the stamps','minor'):'<p class="quiet">Reach full coverage for the municipal inspection.</p>')+
    '<div class="plate"><h3>Evidence</h3>'+row('Salvage invoice','Filed')+row('Pressure log',state.deed?'Filed':'With Bram')+row('School claim',owned('school')?'Filed':'Pending')+row('Inspection',v.owned===100?'Filed':'Pending')+'</div>'+
    (read(defenseKey)==='won'?'<div class="dedication"><b>Gate watch · Mox</b><p>The raiders left their shields behind. Nice of them. We needed roof tiles.</p></div>':'')+
    (read(heroKey)==='won'?'<div class="dedication"><b>Field notes · Nell</b><p>We came home one shield short. I saw it keeping the rain off somebody’s bed.</p></div>':'')+
    btn('map','Find more witnesses','minor'),'book');
}
function story(i){
  if((i===1&&!owned('school'))||(i===2&&E.view(state).owned<100))return chronicle();
  const part=[
    ['Mox · Below','cinderpeak','mox','The boiler hissed twice. We stayed at the valves until the pipes stopped shaking.','By dawn a clerk had billed us for the rescue. Line seven said “Emergency cooling.” I circled the job number.'],
    ['Nell · Above','town','nell','The children had their coats on indoors. I stayed until the radiators ticked and the last pair of mittens came off.','The school paid for emergency heating. Somebody had crossed out the engineer’s name.'],
    ['The inspection','cinderpeak','bram','The municipal clerk laid both receipts on the window. Through the paper, the little notches on the seals lined up.','One job number. Two recovery fees. Both stamped by the same warehouse. Bram folded the sheets together. “I’d like to see the third copy.”']
  ][i];
  show('The unclaimed boiler','<div class="illustration" style="background-image:url(assets/'+part[1]+'.webp)">'+img(part[2])+'</div>'+
    '<div class="eyebrow">'+part[0]+'</div><div class="dedication"><p>'+part[3]+'</p><p>'+part[4]+'</p></div>'+
    '<div class="seal">Work order #047</div>'+
    (i===0&&owned('school')?btn('story-1','Follow Nell upstairs'):i===1&&E.view(state).owned===100?btn('story-2','Compare the stamps'):btn('book','Back to the Chronicle')),'story');
}
function settings(){
  show('Slime & Steam','<div class="eyebrow">Foldhaven · Test only</div><p>Grow a slime farm, open a foundry and win all 100 contracts. Swipe across each street or use the arrows. Tap the crew and machinery to play.</p>'+
  '<div class="plate"><h3>'+(invalid?'Save protected':storage?'Saved on this device':'Session only')+'</h3><p>'+(invalid?'The previous demo save is untouched. To replace it, choose a fresh start below.':'This prototype has separate progress from the live game. Prices, bonuses and pacing are sped up for testing.')+'</p></div>'+
  btn('jump','Try the 35% deal')+btn('reset','Restart Enterprise','minor')+btn('map','Visit other modes','minor')+
  '<p class="quiet">A fresh start changes only this Enterprise test. Defense, heroes and guild progress stay on this device.</p>','menu');
}
function resetPrompt(fixture){
  show(fixture?'Jump to the offer?':'Start a fresh farm?','<p>'+(fixture?'Open the foundry with 35 contracts and 2,000 revenue to compare both deals.':'Start with one vat, no customers and Mox’s best business advice.')+'</p>'+
  '<p>This replaces your current Enterprise test save, including any signed deal. This cannot be undone.</p>'+
  btn(fixture?'fixture-now':'reset-now',fixture?'Replace and jump':'Replace and restart')+btn('close','Keep my run','minor'),'reset');
}
function reset(fixture){
  invalid=false;state=fixture?E.fixture():E.create();save(true);
  travel(fixture?'town':'farm',fixture?0:1);
  if(fixture)deal();
}
function handle(action){
  if(action.startsWith('do-')){perform(action.slice(3));return}
  if(action.startsWith('job-')){order(action.slice(4));return}
  if(action.startsWith('choose-')){deal(action.slice(7));return}
  if(action.startsWith('story-')){story(+action.slice(6));return}
  switch(action){
    case 'left':panTo(stop-1);break;
    case 'right':panTo(stop+1);break;
    case 'farm':travel('farm');break;
    case 'town':if(state.branch)travel('town');else charter();break;
    case 'mox':show('Pump Station',portrait('mox','Mox · Mechanic',state.auto?'“No leaks. No overtime. The slime’s on its second lunch.”':'“We found a bucket. Now we’re a company.”')+'<p>Tap the vat for revenue. A second vat doubles the batch. Hire Mox to keep selling while you explore.</p>'+btn('farm','Go to the vats'),'mox');break;
    case 'charter':charter();break;
    case 'ledger':ledger();break;
    case 'ada':case 'bram':chief(action);break;
    case 'jobs':jobs();break;
    case 'deal':deal();break;
    case 'sign':if(quote)perform(quote);break;
    case 'receipt':signedReceipt();break;
    case 'map':world();break;
    case 'book':chronicle();break;
    case 'evidence':story(0);break;
    case 'menu':settings();break;
    case 'close':close();break;
    case 'jump':resetPrompt(true);break;
    case 'reset':resetPrompt(false);break;
    case 'reset-now':reset(false);break;
    case 'fixture-now':reset(true);break;
    case 'reload':location.reload();break;
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-ui]');
  if(!button || button.disabled || (gesture?.[2]&&pan.contains(button)))return;
  handle(button.dataset.ui);
});
render();panTo(1,false);
if(invalid)settings();
else if(!storage)notice('Session only. Storage is unavailable.');
else if(loaded&&state.cash-loaded.cash>=10)notice('While away · +'+number(state.cash-loaded.cash)+' revenue');
if(location.hash==='#offer'&&!invalid){
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  resetPrompt(true);
}
})();

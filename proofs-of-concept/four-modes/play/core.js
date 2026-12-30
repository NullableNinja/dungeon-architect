/* Shared pocketbook and playtest controls. No network calls. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), mode=document.body.dataset.mode;
const id='da.poc.four-modes.world.1',companyKey='da.poc.four-modes.enterprise.2';
const worldNames={map:'World map',defense:'Dungeon Defense',hero:'Hero Expeditions',guild:'Adventurer’s Guild',enterprise:'Dungeon Enterprise'};
const num=n=>n.toLocaleString('en-US'), compact=n=>n>=100000?new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n):num(n);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const win=$('#pf-dialog'),frame=$('#pf-show'),heading=$('#pf-heading');
let saveTo=null, account, damaged=false,blocked=false,leaving=false;
try{saveTo=localStorage;saveTo.setItem(id+'.probe','1');saveTo.removeItem(id+'.probe')}
catch{try{saveTo=sessionStorage;saveTo.setItem(id+'.probe','1');saveTo.removeItem(id+'.probe')}catch{saveTo=null}}
try{account=GameAccount(JSON.parse(saveTo?.getItem(id)||'null'),mode)}
catch{damaged=true;account=GameAccount(null,mode)}
const book=account.book, prefs=book.settings;
if(!book.rev)prefs.motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const isSandbox=()=>!!book.checkpoint;
let scenarios={},timer,view='',audio,played=0;
function sound(key='tap'){
 if(!prefs.sound||document.hidden||performance.now()-played<36)return;
 try{
  played=performance.now();audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});
  const [wave,from,to,sec]=({hit:['triangle',165,42,.105],roll:['triangle',440,145,.11],coin:['sine',955,1450,.145],win:['sine',530,1230,.32],loss:['triangle',285,58,.47],heal:['sine',375,760,.26]})[key]||['triangle',365,267,.077];
  const t=audio.currentTime,g=audio.createGain(),o=audio.createOscillator();
  o.type=wave;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+sec);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.06,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+sec);
  o.connect(g);g.connect(audio.destination);o.start();o.stop(t+sec+.01)
 }catch{}
}
function toast(text){
 clearTimeout(timer); const el=$(win.open?'#pf-notice':'#pf-toast');
 $('#pf-notice').hidden=$('#pf-toast').hidden=true;
 el.textContent=text;el.hidden=false;timer=setTimeout(()=>el.hidden=true,2700)
}
function paint(){
 const total=compact(account.gold()),gold=$('#pf-gold');
 if(gold.textContent!==total)gold.textContent=total;
 $('#pf-wallet').title=num(account.gold())+' Gold · Armory';
 document.body.classList.toggle('still',!prefs.motion);
 $('#pf-flask').classList.toggle('pf-testing',isSandbox());
 $('#pf-flask span').textContent=isSandbox()?'Sandbox':'Test Lab';
}
function newer(){
 try{return JSON.parse(saveTo?.getItem(id)||'null')?.rev||0}catch{return 0}
}
function pauseForOtherTab(){
 if(leaving||blocked)return;
 blocked=true;show('conflict')
}
function persist(){
 if(blocked||leaving||damaged)return;
 paint();
 if(!saveTo)return;
 const rev=newer();
 if(rev>book.rev)return pauseForOtherTab();
 try{book.rev++;saveTo.setItem(id,JSON.stringify(book))}
 catch{toast('Storage full. Download a report before leaving.')}
}
function save(state,status){if(blocked||leaving)return;account.store(state,status);persist()}
function navigate(target){if(blocked)return;location.href=target}
function getCompany(){try{return JSON.parse(saveTo?.getItem(companyKey)||'null')}catch{return null}}
const sprite=(id,pose='idle')=>'assets/cast/'+id+'-'+pose+'.webp';
const coin='<img class="pf-coin" alt="" src="assets/icon-4.webp">';
const photo=(id,pose='idle')=>'<img alt="" class="pf-avatar" src="'+sprite(id,pose)+'">';
const btn=(key,text,cl='')=>'<button type="button" class="pf-button '+cl+'" data-pf="'+key+'">'+text+'</button>';
const link=(url,text,cl='')=>'<a class="pf-button '+cl+'" href="'+url+'">'+text+'</a>';
const row=(k,v)=>'<div class="pf-row"><span>'+k+'</span><b>'+v+'</b></div>';
const stack=body=>'<section class="pf-card">'+body+'</section>';
const section=(title,text)=>'<h3>'+title+'</h3><p>'+text+'</p>';
const copy=mode=>({
 map:'Tap a landmark to play. Each destination remembers your progress. Try a different mode whenever you like.',
 hero:'Take one roll per day. The build you assemble lasts for the trip. Take on day 30 to earn the clear reward.',
 defense:'Roll across the board. At a fork, choose a landing with your remaining steps. Carry the crew through the last invasion.',
 guild:'Pick four adventurers and their orders. Dispatch them and watch the battle, or go elsewhere and check back for results.'
})[mode];
function lab(){
 const opts=Object.keys(scenarios);
 const choices=mode==='map'?'<div class="pf-grid">'+['defense','guild','enterprise','hero'].map(k=>link(k+'.html#lab',worldNames[k])).join('')+'</div>':
 '<div class="pf-grid">'+opts.map((name,i)=>btn('preset-'+i,esc(name))).join('')+'</div>';
 return (isSandbox()?stack('<strong class="pf-good">Adventure sandbox active</strong><p>Return to your three adventure saves, Gold and mastery from before the first test. The original Guild party still gets its time away.</p>'+btn('restore','Restore adventure saves','pf-positive')):'')+
 section(mode==='map'?'Pick a mode to test':'Jump into a scenario',mode==='map'?'Open the Test Lab at any destination. Enterprise has its own company checkpoint.':'The first test backs up all three adventure modes. Use Restore after trying a few scenarios. Enterprise has its own checkpoint.')+
 choices+btn('grant','Add 500 test Gold','pf-muted')+btn('notes','Playtest notes & report','pf-muted')
}
function armory(){
 const a=account.active(),coins=account.gold();
 const pins=['heroes','monsters'].map((group,i)=>{
 const rank=a.gear[group],cost=account.costs[rank];
 return stack('<div class="pf-flex">'+photo(i?'g01':'h03')+'<div><h3>'+(i?'Monster insignia':'Hero insignia')+'</h3><p>'+(i?'Dungeon Defense':'Expeditions & Guild')+'</p><strong class="pf-good">+'+rank+' attack</strong></div></div>'+
 (rank>=5?'<p>Fully upgraded</p>':btn('gear-'+group,'Upgrade +1 &nbsp; '+coin+num(cost),coins<cost?'pf-muted':'pf-positive')))
 }).join('');
 const crew=Object.keys(a.xp).sort((i,j)=>a.xp[j]-a.xp[i]);
 return row('Shared Gold',coin+num(coins))+'<p>Upgrade an insignia for everyone on that side. The bonus applies on the next departure. Your current party keeps its starting gear.</p>'+pins+
 section('Field mastery','Every 8 XP adds 1 attack, up to +5 per character. Adventurers take that experience between the Guild and Expeditions.')+
 (crew.length?'<div class="pf-grid">'+crew.map(k=>'<div class="pf-mini">'+photo(k)+'<div><b>'+num(a.xp[k])+' XP</b><p>+'+Math.min(5,Math.floor(a.xp[k]/8))+' attack</p></div></div>').join('')+'</div>':'<p>Fight your first battle to start earning mastery.</p>')
}
const tips={
 defense:'Aim for a sanctuary if your crew is hurting. Auto Roll waits at forks and decisions. A rescue resumes the current battle with hurt enemies.',
 guild:'Try changing who gets healed first. Orders are evaluated from the top down. A rule with no valid target or a move on cooldown yields to the next one.',
 hero:'Choose abilities that trigger each other. Healing on direct hits rewards extra strikes. Ricochets help most against groups.',
 map:'Tap the coin counter to upgrade insignias. A hero can travel while serving the Guild. Gold and mastery carry over to their next departure.'
};
function settings(){
 return '<div class="pf-grid">'+btn('audio','Sound · '+(prefs.sound?'On':'Off'),'pf-muted')+btn('motion','Motion · '+(prefs.motion?'On':'Off'),'pf-muted')+'</div>'+
 stack(section(worldNames[mode],copy(mode))+'<p>'+tips[mode]+'</p>')+
 btn('armory','Armory & mastery')+btn('test','Test Lab','pf-muted')+
 stack(section('Saved on this device','Defense and Expeditions wait for you. Guild dispatches and staffed businesses earn while you’re away. Their results appear when you return. Enterprise keeps its own settings and Revenue.'))+
 btn('notes','Notes & playtest report','pf-muted')+
 (mode==='map'?'':link('index.html','World map','pf-muted'))+
 '<p class="pf-fine">Dungeon Architect · Proof of concept 2.0</p>'
}
function notes(){
 return '<p>Capture a surprise or a slow spot. Your notes stay on this browser. The report includes all four saves and recent activity. Nothing is submitted.</p>'+
 '<textarea maxlength="3500" id="pf-note" aria-label="Playtest notes" placeholder="What happened? What did you expect?">'+esc(book.notes)+'</textarea>'+
 btn('download','Download playtest report','pf-positive')+btn('close','Keep notes on this device','pf-muted')+
 (account.active().history.length?stack('<h3>Recent activity</h3>'+account.active().history.slice(-8).reverse().map(item=>row(worldNames[item.mode],esc(item.text))).join('')):'')
}
function show(name,html='',title=''){
 view=name;
 const views={test:['Test Lab',lab],armory:['Armory',armory],notes:['Playtest notes',notes],settings:['Settings & help',settings],conflict:['Save changed','<p>Another tab updated your adventure. This copy has paused so it can’t overwrite your progress.</p>'+btn('reload','Load latest save')]};
 const item=views[name]||[title,html];
 heading.textContent=item[0];
 frame.innerHTML=typeof item[1]==='function'?item[1]():item[1];
 $('#pf-notice').hidden=true;$('#pf-toast').hidden=true;
 if(!win.open)win.showModal();
 frame.scrollTop=0;
}
function close(){if(!blocked&&win.open)win.close()}
function report(){
 const url=URL.createObjectURL(new Blob([JSON.stringify({version:'2.0',recordedAt:new Date().toISOString(),mode,adventures:book,enterprise:getCompany()},null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='dungeon-playtest-'+mode+'.json';frame.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500)
}
function action(key){
 if(key==='reload'){leaving=true;location.reload();return}
 if(blocked)return;
 if(key!=='audio')sound('tap');
 if(key==='close')return close();
 if(key==='restore'){
  if(account.restore()){persist();leaving=true;location.reload()}return
 }
 if(key==='audio'){prefs.sound=!prefs.sound;persist();sound('tap');return show('settings')}
 if(key==='motion'){prefs.motion=!prefs.motion;persist();return show('settings')}
 if(key==='download')return report();
 if(key==='grant'){account.begin();account.earn(500);account.log('Test grant of 500 Gold');persist();show('test');return toast('500 test Gold added')}
 if(key.startsWith('preset-')){
  const [name,fn]=Object.entries(scenarios)[+key.slice(7)];
  account.begin();account.log('Test Lab · '+name);persist();close();fn();return;
 }
 if(key.startsWith('gear-')){
  const group=key.slice(5);
  if(!account.equip(group))return toast('Need '+num(account.costs[account.active().gear[group]]-account.gold())+' more Gold.');
  persist();show('armory');return toast('Insignia improved for the next departure.')
 }
 show(key)
}
for(const el of [$('#pf-top'),win])el.addEventListener('click',e=>{
 const b=e.target.closest('[data-pf]');if(b){e.stopPropagation();action(b.dataset.pf)}
 else if(e.target===win){const r=win.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
});
win.addEventListener('cancel',e=>{if(blocked)e.preventDefault()});
win.addEventListener('input',e=>{if(e.target.id==='pf-note'){book.notes=e.target.value;persist()}});
window.addEventListener('DOMContentLoaded',()=>window.addEventListener('pagehide',()=>{leaving=true}));
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('storage',e=>{if(e.key===id&&!leaving&&newer()>book.rev){if(mode==='map'&&!win.open)location.reload();else pauseForOtherTab()}});
window.PF=Object.freeze({
 load:account.load,save,gold:account.gold,earn:account.earn,spend:account.spend,mastery:account.mastery,bonus:account.bonus,
 sprite,sound,toast,motion:()=>prefs.motion,paused:()=>document.hidden||win.open||blocked||leaving,
 world:()=>navigate('index.html'),sandbox:isSandbox,lab:opts=>{scenarios=opts},
 company:getCompany,status:k=>account.active().status[k],open:show,dismiss:close
});
paint();
window.addEventListener('DOMContentLoaded',()=>{
 if(damaged||!saveTo)toast('Local save unavailable. Download a report before leaving.');
 if(location.hash==='#lab'){show('test');try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
});
})();

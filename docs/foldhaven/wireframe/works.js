;(()=>{
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const gold='#ffce60',red='#e85948',ink='#312136',mint='#7cd2b3',cream='#ffefc4',violet='#ac8fdd'
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`,circ=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const put=(x,y,s,b)=>`<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`
const svg=(h,b)=>`<svg aria-hidden="true" style="display:block;width:100%" viewBox="0 0 400 ${h}">${b}</svg>`
const colors=[mint,gold,'#f690ae'],racers=['Crumpet','Pudding','Sir Wobble']
function slime(i,hat=true){
 return `<g class="wobbler">${path('M-29 0L-26-15Q-21-34-6-34Q17-41 23-20L30-3 21 2-21 2Z',ink)+path('M-26-3L-23-15Q-18-33-4-31Q15-37 20-18L26-4 18-1-16-1Z',colors[i])+path('M-25-4L-17-6-7-3 23-10 26-4 18-1-16-1Z','#3b295345')+circ(1,-15,3,ink)+circ(15,-16,3,ink)+circ(-13,-20,4,'#fff8')+path('M6-11L11-11 9-8Z',ink)}
 ${hat?[
 path('M-23-21L-18-33 13-32 20-26Z M-19-28L-39-32-36-25-19-25Z',red)+circ(-6,-29,3,cream),
 path('M-20-27L-25-45-13-37-8-49-1-39 9-45 6-29Z','#e45748')+circ(-8,-36,3,cream),
 path('M-21-25L-22-32-15-33-18-49 2-50 4-34 11-35 12-29Z',ink)+path('M-16-37L3-39 4-34-15-33Z',gold)
 ][i]:''}</g>`
}
function festoon(y){
return `<path d="M-6 ${y}q106 58 206 0q100 58 206 0" stroke="${ink}" stroke-width="3" fill="none"/>`+times(16,i=>{
let x=i*25+12,j=x%200
return put(x,y+.0029*j*(200-j),.75,i%2?path('M-11 0L10 0 0 18Z',[red,mint,gold][i%3]):lamp)})
}
const lamp=path('M-7 0H7L10 14 6 21H-6L-10 14Z',red)+path('M-4 3H4L5 16H-5Z',gold)+path('M-7-2H7V2H-7ZM-6 17H6V21H-6Z',ink)+circ(0,11,17,'#ffdb5e20')
const tent=path('M-39 0V-44L0-87 39-44V0Z',cream)+path('M0-88L-39-44V0H-28V-44ZM0-88L-14-44V0H-2V-44ZM0-88L15-44V0H26V-44ZM0-88V-111L25-104 3-97V-88Z',red)+path('M-13 0L0-42 15 0Z',ink)
function sky(){
 return svg(159,`<defs><linearGradient id="wSky" x2="0%" y2="100%"><stop stop-color="#312054"/><stop offset="1" stop-color="#fa9269"/></linearGradient></defs>`+path('M0 0H400V159H0Z','url(#wSky)')+circ(308,63,45,'#ffb36c40')+circ(308,63,36,cream)+times(34,i=>circ(i*67%394,i*17%98,1+i%2*.6,cream))+path('M0 48L60 109 112 67 217 139 269 82 305 105 360 61 400 101V159H0Z','#674170')+put(72,105,1,`<g class="turn"><circle r="52" stroke="${gold}" stroke-width="3" fill="none"/>`+times(10,i=>`<g transform="rotate(${36*i})">${path('M-2 0V-52H2V0Z',gold)+circ(0,-52,8,[mint,red,gold][i%3])}</g>`)+circ(0,0,9,cream)+'</g>'+path('M-35 60L0-6 34 60H24L0 7-22 60Z',ink))+put(363,158,.86,tent)+put(245,157,.65,tent)+put(301,159,1.12,tent)+put(139,158,.56,tent)+festoon(3)+path('M0 147L143 151 222 143 400 152V160H0Z',ink))
}
function mushroom(c){
return path('M-8 0L-5-22H5L10 0Z',cream)+path('M-23-17L-17-31-6-38 9-36 18-29 24-17Z',c)+circ(-10,-26,3,cream)+circ(5,-30,4,cream)+circ(14,-22,2,cream)
}
const wheel='<g class="turn">'+times(10,i=>`<g transform="rotate(${36*i})">${path('M-4-34H4V-23H-4Z',gold)+path('M-2-22H2V0H-2Z',gold)}</g>`)+`<circle r="25" fill="none" stroke="${gold}" stroke-width="7"/>`+circ(0,0,10,red)+circ(0,0,5,cream)+'</g>'
function works(i){
 const c=i?'#824963':'#28716e'
 return svg(174,path('M0 0H400V174H0Z',ink)+times(22,j=>path(`M${(j%6)*73-29} ${Math.floor(j/6)*47}h69l-3 44h-65Z`,j%2?'#503245':'#583548'))+path('M19 154V55L45 14H355L381 55V154Z',c)+path('M27 148V61L50 25H350L373 61V148Z','#150f3090')+times(5,j=>put(38+66*j,141,1,path('M0 0V-66Q28-106 56-66V0Z',c)+path('M4 0V-53L26-80 52-54V0Z','#22152e66')))+put(298,79,1.3,wheel)+put(348,92,.6,wheel)+times(3,j=>put(54+j*147,14,.98,lamp))+times(22,j=>circ(15+j*43%358,32+j*29%103,1+j%3,gold+'99'))+path('M4 139H396V151H4Z','#c47649')+times(18,j=>path('M'+j*23+' 151h20v12h-20Z','#8b4c42'))+times(4,j=>put(219+j*43,139,1,i?put(0,0,1+j%2*.35,mushroom([red,gold,violet,red][j])):put(0,-5,.7,slime(j%3,false))+path('M-22-9H22L16 1H-16Z','#e5a751')))+put(50,138,1.12,mushroom(i?violet:mint))+put(85,140,.7,mushroom(red))+path('M8 27L39 11 25 67 16 51 0 99V0H400V75L370 29 321 0H48Z',ink))
}
const css=`<style>
.works{min-height:100%;background:#302036;color:#ffefc4;text-align:center;line-height:1.3;padding-bottom:18px;font:700 15px/1.35 Georgia}
.works *{box-sizing:border-box}
.works .turn{animation:w-turn 17s linear infinite}
.works .wobbler{animation:w-jump .78s ease-in-out infinite}
.works .w-run .wobbler{animation-duration:.36s}
@keyframes w-turn{to{transform:rotate(360deg)}}
@keyframes w-jump{50%{transform:translateY(-6px) scale(.94,1.06)}}
.works .w-row{display:flex;justify-content:space-between;align-items:center;gap:6px}
.works button{background:#316461;color:#fff2cc;font:bold 15px/1.15 Georgia;padding:9px 12px;border:0;box-shadow:0 3px #170f26;border-radius:10px;outline:1px dashed #fae6bb80;outline-offset:-4px;min-height:46px}
.works button:active{transform:translateY(2px)}
.works button:focus-visible{outline:3px solid white}
.works button:disabled{background:#604954;color:#ffd9bf}
.works .w-hot{background:#ffc352;color:#392132;outline-color:#9f5123}
.works .w-head{background:#602d49;padding:10px 14px;border-bottom:2px dashed #cf9758}
.works strong{font-size:19px}
.works small{display:block;font:bold 12px/1.5 system-ui}
.works .w-cut{position:relative;overflow:hidden}
.works .w-hand{position:absolute;bottom:19%;left:20%;width:23%;height:57%;object-fit:contain;filter:drop-shadow(2px 3px #1d0d2d66);animation:w-step 6s ease-in-out infinite}
@keyframes w-step{0%,100%{transform:translateX(0) rotate(-5deg)}50%{transform:translateX(80%) rotate(4deg)}}
.works .w-label{position:absolute;left:50%;transform:translateX(-50%);top:0;white-space:nowrap;padding:5px 16px;color:#391f2f;background:#ffdf9a;border:3px solid #3a2431;box-shadow:0 3px #140d22;border-radius:4px}
.works .w-gauge{position:absolute;left:9%;width:82%;height:11px;bottom:3%;border-radius:12px;overflow:hidden;background:#191028;border:2px solid #b28356}
.works .w-gauge i{display:block;height:100%;background:#7ee8b1}
.works .w-desk{padding:4px 12px 10px}
.works .w-note{background:#ffe9ba;color:#362037;outline:2px dashed #ad653e;outline-offset:-6px;padding:15px 13px;margin:12px 10px;border-radius:12px;box-shadow:0 4px #160d23}
.works .w-note p{margin:8px 0}
.works .w-note .w-row button{flex:1;padding:6px 4px}
.works .w-note button small{font-size:11px}
.works .w-band{background:#613449;border-block:2px dashed #c18966;padding:10px}
.works .w-lane{height:78px;background:repeating-linear-gradient(95deg,#884550 0 36px,#8f4b55 36px 40px);position:relative;border-bottom:2px dashed #ffc586;overflow:hidden}
.works .w-lane:nth-child(2){background:repeating-linear-gradient(95deg,#2a6565 0 36px,#346e70 36px 40px)}
.works .w-lane:after{content:"";position:absolute;right:14px;top:0;width:14px;height:100%;background:repeating-conic-gradient(#ffeac7 0 25%,#35273d 0 50%) 0 0/14px 14px}
.works .w-slime{position:absolute;left:0;bottom:0;width:70px;z-index:2}
.works .w-mark{position:absolute;left:9px;top:4px;font:700 12px system-ui;color:#fff2ca}
.works .w-table{text-align:left;font:700 13px/1.6 system-ui}
.works .w-picker{padding:10px}
.works .w-picker button{flex:1;padding:8px 0;font-size:14px}
.works.w-still *{animation:none!important}
</style>`
const box=(b)=>'<div class="w-note">'+b+'</div>',row=(b)=>'<div class="w-row">'+b+'</div>'
const btn=(a,b,hot=false,off=false)=>`<button data-w="${a}" class="${hot?'w-hot':''}" ${off?'disabled':''}>${b}</button>`
const wrap=b=>css+'<div class="works '+(reduced()?'w-still':'')+'">'+b+'</div>'
function bind(handler,cleanup=()=>{}){
 const hit=e=>{const b=e.target.closest('button[data-w]');if(b&&!b.disabled)handler(...b.dataset.w.split(':'))}
 scene.addEventListener('click',hit)
 window.onLeave=()=>{scene.removeEventListener('click',hit);cleanup()}
}
const moneyFmt=n=>Math.floor(n).toLocaleString('en-US')
let safe=180,earn=0,approval=false,last=Date.now(),opened=-1,away=0
function fresh(){return [{n:1},{n:0}].map(o=>({...o,ms:0,auto:false,gear:false,run:false}))}
let shops=fresh()
const business=['Slime Farm','Mushroom Beds'],hands=['Mox','Rattle'],dur=o=>o.n>=10?3000:6000
const value=(o,i)=>o.n*(i?36:10)*(o.gear?2:1)*game.rank
function tick(){
 const now=Date.now(),dt=Math.min(14400000,Math.max(0,now-last));last=now
 shops.forEach((o,i)=>{
 if(!o.auto&&!o.run)return
 o.ms+=dt
 if(o.ms>=dur(o)){
 const amount=value(o,i)*(o.auto?Math.floor(o.ms/dur(o)):1)
 safe+=amount;earn+=amount;o.run=false;o.ms=o.auto?o.ms%dur(o):0
 }
 })
}
function quote(i,n){
 let sum=0,k=0
 while(k<n){let next=Math.ceil((i?95:25)*1.16**(shops[i].n+k));if(!Number.isFinite(next)||n===Infinity&&sum+next>game.gold)break;sum+=next;k++}
 return {sum,k}
}
const target=()=>1200*game.rank**2
function renderWorks(){
 const scroll=scene.scrollTop
 scene.innerHTML=wrap('<div class="w-head">'+row('<div><small>COMPANY SAFE · '+game.rank+'×</small><strong id="w-safe">'+moneyFmt(safe)+' gold</strong></div>'+btn('collect','Collect all',true))+'<small id="w-away">'+(away?'Away earnings +'+moneyFmt(away)+' · Four-hour cap':'Supervisors work up to 4h away this session')+'</small></div>'+
 shops.map((o,i)=>{
 let details=''
 if(opened===i){
 const payout=value(o,i),secs=dur(o)/1000
 details=box('<strong>'+business[i]+' · '+o.n+'</strong><p>'+ (o.n>=10?'Double speed unlocked':'10 units unlock 3s cycles')+'</p>'+row([1,10,100,Infinity].map(n=>{
 const {sum,k}=quote(i,n)
 return btn('bulk:'+i+':'+n,(isFinite(n)?'×'+n:'Max '+k)+'<small>'+(sum>game.gold?'Short ':'')+Math.abs(sum>game.gold?sum-game.gold:sum).toLocaleString('en-US',{notation:'compact'})+'</small>',false,!k||sum>game.gold)}).join(''))+
 (o.n?'<p>'+hands[i]+' · '+(o.auto?'Auto':'Manual')+' · '+(payout/secs).toFixed(1)+' gold/s</p>'+row(btn('hire:'+i,o.auto?'On duty':'Automate · 120',false,o.auto||game.gold<120)+btn('gear:'+i,o.gear?'Upgraded':'Double · 160',false,o.gear||game.gold<160)):'<p>Buy one unit to unlock staff and gear.</p>'))
 }
 return '<div class="w-cut">'+works(i)+(o.n?'<img class="w-hand" src="'+sprite(hands[i])+'" alt="'+hands[i]+'">':'')+'<div class="w-label">'+business[i]+' · '+o.n+'</div><div class="w-gauge"><i id="w-bar'+i+'"></i></div></div><div class="w-desk">'+row(btn('open:'+i,opened===i?'Fold up':'Invest')+'<div><b>'+moneyFmt(value(o,i))+' gold</b><small>per '+dur(o)/1000+'s</small></div><div id="w-job'+i+'"></div>')+details+'</div>'
 }).join('')+'<div class="w-band">'+row(btn('trade','Ore exchange')+btn('rank','Franchise · '+game.rank))+'</div>'+
 (opened===2?box('<strong>Ore exchange</strong><p>Spend 5 of your '+game.ore+' ore for 40 gold. The forge uses this ore too.</p>'+btn('sell','Trade 5 ore',true,game.ore<5)):opened===3?box('<strong>Next charter · '+(game.rank+1)+'×</strong><p id="w-earned"></p><p>Reset units, staff and machines. Keep your safe, wallet and crew. Production starts at one farm unit.</p><div id="w-confirm"></div>'):''))
 scene.scrollTop=scroll
 paint()
}
function setW(id,val){let e=scene.querySelector('#w-'+id);if(e&&e.dataset.val!==val){e.innerHTML=val;e.dataset.val=val}}
function paint(){
 tick();setW('safe',moneyFmt(safe)+' gold')
 shops.forEach((o,i)=>{
 const bar=scene.querySelector('#w-bar'+i);if(!bar)return
 bar.style.width=o.ms/dur(o)*100+'%'
 setW('job'+i,!o.n?btn('buy:'+i+':1','Open · 95',true,game.gold<95):o.auto||o.run?btn('idle',(o.auto?'Auto ':'')+Math.ceil((dur(o)-o.ms)/1000)+'s',false,true):btn('run:'+i,'Produce',true))
 })
 setW('earned',moneyFmt(earn)+' / '+moneyFmt(target())+' gold produced this charter')
 setW('confirm',btn('charter',approval?'Confirm reset':'Start new charter',true,earn<target()))
}
window.scenes.enterprise=()=>{
 const prev=safe;tick();away=safe-prev;approval=false;opened=-1;renderWorks()
 const timer=setInterval(paint,90)
 bind((a,id,n)=>{
 tick()
 let i=+id,o=shops[i],reveal=false
 if(a!=='charter')approval=false
 if(a==='collect'){if(!safe)return toast('The safe is empty');money(safe);toast('Collected '+moneyFmt(safe)+' gold');safe=0;away=0}
 if(['trade','rank','open'].includes(a)){let x=a==='open'?i:a==='trade'?2:3;opened=opened===x?-1:x;reveal=opened!==-1}
 if(a==='run'){o.run=true;paint();return}
 if(a==='buy'||a==='bulk'){let {k,sum}=quote(i,+n);if(k&&money(-sum)){o.n+=k;toast('Added '+k+' units')}}
 if(a==='hire'&&money(-120)){o.auto=true;toast(hands[i]+' clocked in')}
 if(a==='gear'&&money(-160)){o.gear=true;toast('Doubled to '+value(o,i)+' gold per batch')}
 if(a==='sell'&&game.ore>=5){game.ore-=5;money(40);toast('+40 gold')}
 if(a==='charter'&&earn>=target()){if(!approval)approval=true;else{game.rank++;earn=0;approval=false;shops=fresh();opened=-1;toast('New charter · '+game.rank+'× production')}}
 renderWorks()
 if(reveal)scene.querySelector('.w-note')?.scrollIntoView({block:'nearest',behavior:reduced()?'instant':'smooth'})
 },()=>{clearInterval(timer);tick()})
}
let heat=[],chosen=0,won=false,wx=0,lastRace='',frame=0,busy=false
const traits=['Early burst','Steady roll','Late surge'],tracks=['Short grass','Wet stones','Uphill finish']
function fair(){
 scene.innerHTML=wrap('<div class="w-cut">'+sky()+'<img src="'+sprite('Mox')+'" style="position:absolute;bottom:4%;left:36%;height:57%;width:18%;object-fit:contain" alt="Mox"></div><div class="w-band"><strong>Lantern Derby · '+(heat.length<3?'Heat '+(heat.length+1)+'/3':'Exhibition')+'</strong><small>'+tracks[wx]+' favors '+racers[wx]+'</small></div><div id="w-race">'+times(3,i=>'<div class="w-lane"><span class="w-mark">'+racers[i]+'</span><div class="w-slime"><svg viewBox="0 0 80 70">'+put(36,63,1,slime(i))+'</svg></div></div>')+'</div>'+
 '<div class="w-row w-picker">'+times(3,i=>btn('pick:'+i,racers[i]+'<small>'+traits[i]+'</small>',chosen===i))+'</div><div id="w-go">'+btn('race','Race '+racers[chosen]+' ▸',true)+'</div><p id="w-news" aria-live="polite">'+(lastRace||'Mox entered a slime. Nobody told the slime.')+'</p>'+
 box('<strong>Prize tent · '+game.tickets+' / 3 tickets</strong><div class="w-table">'+(heat.length?heat.map((h,i)=>'<p>'+(i+1)+' · '+h+'</p>').join(''):'<p>Each heat earns one ticket. Three earn 75 gold. Exhibition races are just for glory.</p>')+'</div>'+btn('prize',won?'Prize collected':heat.length<3?'Finish three heats':'Collect 75 gold',true,won||heat.length<3)))
}
window.scenes.fair=()=>{
 busy=false;fair()
 bind((a,id)=>{
 if(busy)return
 if(a==='pick'){chosen=+id;fair();return}
 if(a==='prize'&&!won&&heat.length===3){won=true;money(75);toast('Prize purse · +75 gold');fair();return}
 if(a!=='race')return
 busy=true
 const start=performance.now(),runners=[...scene.querySelectorAll('.w-slime')],race=scene.querySelector('#w-race')
 const duration=runners.map((_,i)=>3000+Math.random()*940-(wx===i?330:0))
 race.classList.add('w-run')
 scene.querySelectorAll('.w-picker button').forEach(b=>b.disabled=true)
 setW('go','<strong>And they’re off!</strong>')
 setW('news','Cheering for '+racers[chosen])
 const run=now=>{
 let t=now-start
 runners.forEach((el,i)=>{
 const progress=Math.min(1,Math.max(0,t/duration[i]))
 const x=Math.pow(progress,[.76,1,1.32][i])
 el.style.transform='translateX('+(race.clientWidth-73)*(reduced()?Number(progress===1):x)+'px)'
 })
 if(t<Math.max(...duration)){frame=requestAnimationFrame(run);return}
 busy=false
 race.classList.remove('w-run')
 const order=[0,1,2].sort((a,b)=>duration[a]-duration[b])
 const result=racers[chosen]+' took '+['first','second','third'][order.indexOf(chosen)]+' · '+(duration[chosen]/1000).toFixed(2)+'s'
 lastRace=result+(heat.length<3?' · +1 ticket':'')
 if(heat.length<3){heat.push(result);game.tickets++}
 wx=(wx+1)%3
 fair()
 scene.querySelectorAll('.w-slime').forEach((el,i)=>{el.style.transform='translateX('+(el.parentElement.clientWidth-73)+'px)';el.previousElementSibling.textContent=(order.indexOf(i)+1)+' · '+racers[i]+' · '+(duration[i]/1000).toFixed(2)+'s'})
 if(heat.length===3&&!won)scene.querySelector('.w-note').scrollIntoView({block:'nearest'})
 }
 frame=requestAnimationFrame(run)
 },()=>{cancelAnimationFrame(frame);busy=false})
}
})()

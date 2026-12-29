;(()=>{
const style=`<style>
.dg{height:100%;display:flex;flex-direction:column;background:#102132;--time:.3s;--hop:78px}
.dg button{font:bold 16px Georgia;color:#ffedc2;background:#265656;border:1px solid #6e9281;border-radius:12px;box-shadow:0 3px #090e1d;padding:6px 12px}
.dg button:disabled{opacity:.65}.dg button.sun,.dg button[aria-pressed=true]{color:#392139;background:#ffcb64;box-shadow:0 4px #a34e28;outline:1px dashed #a75733;outline-offset:-5px}
.dg .canvas{position:relative;flex:1;overflow:hidden;isolation:isolate;background:#192132;min-height:285px;container-type:size}
.dg .distant{position:absolute;inset:0;background:url(cave.webp) no-repeat 0 50% / auto 100%;transition:background-position var(--time) linear}
.dg .mist{position:absolute;inset:0;background:linear-gradient(#090919b3,transparent 32%,transparent 71%,#092231c7);pointer-events:none}
.dg .track{position:absolute;top:76%;left:42%;transition:transform var(--time) linear}
.dg .track:before{content:'';position:absolute;top:-5px;background:#6e382d;border-block:3px dashed #ffe6a8;height:7px;width:calc(var(--hop)*14);box-shadow:0 4px #321c20}
.dg .space{position:absolute;transform:translate(-50%,-50%);height:calc(var(--hop)*.88);width:calc(var(--hop)*.84);padding:0;background:transparent;border:none;box-shadow:none;filter:drop-shadow(0 4px 2px #25193088)}
.dg .space img{width:100%;height:100%}.dg .space.live{filter:drop-shadow(0 0 6px gold) drop-shadow(0 0 5px gold)}
.dg .crew{position:absolute;bottom:28%;left:42%;width:34%;height:39%;transform:translateX(-50%);pointer-events:none}
.dg .crew img,.dg .challenger img{position:absolute;bottom:0;width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(2px 5px 1px #19152899)}
.dg .crew img:first-child{left:-74%;height:55%;bottom:16%;width:74%;margin-left:12%}.dg .crew img:nth-child(2){left:-42%;height:69%}
.dg .crew.move img{animation:dgleap var(--time) infinite}.dg .crew.move img:first-child{animation-delay:-90ms}
.dg .challenger{position:absolute;bottom:26%;left:67%;width:29%;height:36%;transition:opacity .3s}
.dg .challenger img{transform:scaleX(-1)}.dg .challenger span{position:absolute;top:-22%;background:#572238;border-radius:10px;padding:5px;width:100%;text-align:center;font:800 13px system-ui}
.dg .hud{position:absolute;inset:10px 10px auto;padding:10px;background:#192131ed;border:1px solid #e2ac66;border-radius:14px;box-shadow:0 3px #221627}
.dg .line,.dg .pad{display:flex;gap:8px;align-items:center;justify-content:space-between}.dg .line{font:700 13px system-ui}
.dg .bar{height:8px;background:#4b4050;margin:7px 0;border-radius:7px;overflow:hidden}.dg .bar i{display:block;background:#81deb6;height:100%;transition:width .2s}
.dg .lane{display:flex;gap:3px}.dg .lane i{height:6px;flex:1;border-radius:6px;background:#605365}.dg .lane .lit{background:#ffca61}
.dg .msg{position:absolute;inset:auto 0 2%;text-align:center;font:800 14px system-ui;text-shadow:0 2px #121724;padding:5px}
.dg .bottom{padding:9px 12px max(13px,env(safe-area-inset-bottom));background:#261e33;border-top:2px dashed #b27c4a}
.dg .bottom .main{flex:1;font-size:21px;min-height:57px}.dg .die{display:inline-block;color:#512b2b;line-height:31px;background:#fff2cb;width:31px;box-shadow:0 3px #b16b3a;border-radius:7px;margin-right:6px}
.dg .bottom small{display:block;margin-bottom:9px;text-align:center;font:700 13px system-ui;color:#ffe3af}
.dg .bottom .pad>*{flex:1;min-width:0}.dg .pad .main{flex:2;padding-inline:1px}.dg .pad .option{font-size:15px;min-height:53px}
.dg .roll .die{animation:dgtwist .45s linear infinite}
@keyframes dgleap{50%{translate:0 -9%;rotate:4deg}}
@keyframes dgtwist{to{rotate:360deg}}
@media(max-height:660px){.dg .hud{top:5px;padding:6px 8px}.dg .crew{height:33%}.dg .challenger{height:30%}.dg .msg{font-size:12px}}
</style>`
let s,active=false,epoch=0,timer,auto=false,rate=1
const foe=['Kit','Jun','Bea','Flint','Nell']
const count=14
function reset(){
 const team=game.crew.slice(),trait=n=>team.filter(x=>(game.styles[x]||'Balanced')===n).length
 const total=k=>team.reduce((a,x)=>a+(game[k][x]||0),0)
 s={team,lap:1,pos:0,hp:100,atk:21+total('attack')+2*trait('Aggressive'),armor:Math.floor(total('defense')/3)+trait('Survival')*2+trait('Balanced'),gold:0,ore:0,bonus:0,die:1,phase:'ready',msg:'Roll to move · Tap tiles to scout',left:0}
}
function spaces(){return Array.from({length:count+1},(_,i)=>i===count?'invasion':i===0?'treasure':(i+s.lap)%6===0?'tonic':(i+2*s.lap)%4===0?'mystery':'treasure')}
const find=q=>scene.querySelector('.dg .'+q)
function paint(){
 const el=find('canvas')
 el.style.setProperty('--time',reduced()?'0s':Math.max(115,285/rate)+'ms')
 el.style.setProperty('--hop',Math.max(64,Math.min(91,el.clientWidth*.21))+'px')
 find('distant').style.backgroundPosition=(s.pos/count*100)+'% 50%'
 find('track').style.transform='translateX(calc(-'+s.pos+' * var(--hop)))'
 find('crew').classList.toggle('move',s.phase==='moving')
 find('hp').textContent=s.hp+' HP · '+s.armor+' guard'
 find('bar i').style.width=s.hp+'%'
 find('bag').textContent=s.gold+' gold · '+s.ore+' ore'
 find('position').textContent='Lap '+s.lap+'/5 · '+(count-s.pos)+' to gate'
 find('target').textContent=foe[s.lap-1]+' · '+damage()+' per hit'
 find('lane').innerHTML=Array.from({length:count},(_,i)=>'<i class="'+(i<s.pos?'lit':'')+'"></i>').join('')
 find('msg').textContent=s.msg
 find('challenger').hidden=s.phase!=='battle'&&s.phase!=='lost'
 find('challenger span').textContent=foe[s.lap-1]+' · '+s.enemy
 find('crew').style.left=s.phase==='battle'?'40%':'42%'
 const tiles=spaces()
 if(find('track').dataset.lap!==String(s.lap)){
  find('track').dataset.lap=s.lap
  find('track').innerHTML=tiles.map((t,i)=>'<button class="space" tabindex="-1" data-gate="tile'+i+'" aria-label="'+i+' '+t+'" style="left:calc('+i+' * var(--hop))"><img src="'+sprite(t)+'" alt=""></button>').join('')
  find('challenger img').src=sprite(foe[s.lap-1])
 }
 find('track').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('live',i===s.pos);b.tabIndex=Math.abs(i-s.pos)<=1?0:-1})
 let cmd=(key,title,cl='')=>'<button data-gate="'+key+'" class="'+cl+'">'+title+'</button>'
 let line=s.team.join(' · ')+' &nbsp; / &nbsp; '+s.atk+' attack'
 let out='<button data-gate="auto" aria-pressed="'+auto+'">Auto</button><button class="main sun '+(s.phase==='roll'?'roll':'')+'" data-gate="roll" '+(s.phase==='ready'?'':'disabled')+'><span class="die">'+s.die+'</span>'+(s.phase==='battle'?'Fight':s.phase==='ready'?'Roll':'Move')+'</button>'+cmd('speed',rate+'×')
 if(s.phase==='choice'){
  line='Pick a mutation · until shift end'
  out=cmd('armor','Bark skin<br>−3 per hit','option')+cmd('purse','Rich spores<br>+4 per chest','option sun')
 }
 if(s.phase==='won'||s.phase==='lost'){
  line=(s.phase==='won'?'Gate secured!':'Rescued!')+' Keep '+s.gold+' gold and '+s.ore+' ore'
  out=cmd('bank','Bank & return','main sun')
 }
 find('bottom').innerHTML='<small>'+line+'</small><div class="pad">'+out+'</div>'
 game.shift='Lap '+s.lap+' · '+s.hp+' HP'
}
function damage(){return Math.max(1,8+2*s.lap-s.armor)}
function later(ms){clearTimeout(timer);let key=epoch;timer=setTimeout(()=>{if(active&&key===epoch)tick()},ms)}
function ready(){s.phase='ready';paint();if(auto)later(850)}
function impact(who,delta){
 if(!reduced())find(who).animate([{translate:'0px 0px'},{translate:delta+'px -9px',filter:'brightness(1.25)'},{translate:'0px 0px'}],{duration:270})
}
function tick(){
 switch(s.phase){
 case 'ready':if(!auto)return;s.phase='roll';s.turn=0;s.msg='Rolling…';paint();later(80);return
 case 'roll':
  s.die=1+Math.floor(Math.random()*6)
  if(++s.turn<6){find('die').textContent=s.die;later(68/rate);return}
  s.phase='moving';s.left=Math.min(s.die,count-s.pos);s.msg='Rolled '+s.die;paint();later(120);return
 case 'moving':
  if(s.left){s.left--;s.pos++;paint();later(Math.max(120,295/rate));return}
  if(s.pos===count){s.phase='battle';s.enemy=36+s.lap*9;s.counter=false;s.msg=foe[s.lap-1]+' at the gate!';paint();later(700);return}
  switch(spaces()[s.pos]){
   case 'tonic':{let gain=Math.min(100-s.hp,20);s.hp+=gain;if(gain<20)s.ore++;s.msg='Spring · +'+gain+' HP'+(gain<20?' · +1 ore':'');break}
   case 'mystery':s.phase='choice';s.msg='Wild spores!';paint();return
   default:s.gold+=9+s.bonus;s.msg='Found '+(9+s.bonus)+' gold'
  }
  ready();return
 case 'battle':
  if(s.enemy===0){
   s.gold+=s.lap*15;s.ore+=1;game.badges++;s.msg='Gate held · +'+s.lap*15+' gold · +1 ore'
   if(s.lap===5){s.phase='won';auto=false;paint();return}
   s.phase='next';paint();later(950);return
  }
  if(s.counter){impact('challenger',-53);s.hp=Math.max(0,s.hp-damage());s.msg=foe[s.lap-1]+' strikes · −'+damage()+' HP'}
  else{impact('crew',48);s.enemy=Math.max(0,s.enemy-s.atk);s.msg=s.team[0]+' lunges · −'+s.atk}
  s.counter=!s.counter
  if(!s.hp){s.phase='lost';auto=false;s.msg='Your crew carries the haul home.';paint();return}
  paint();later(265+410/rate);return
 case 'next':s.pos=0;s.lap++;s.msg='Lap '+s.lap+' · The spores have moved';ready();return
 }
}
function hit(e){
 let k=e.target.closest('[data-gate]')?.dataset.gate;if(!k)return
 if(k==='speed'){rate=rate===4?1:rate*2;paint();return}
 if(k==='auto'){auto=!auto;paint();if(s.phase==='ready'&&auto)tick();return}
 if(k==='roll'&&s.phase==='ready'){clearTimeout(timer);s.phase='roll';s.turn=0;s.msg='Rolling…';paint();later(70);return}
 if(k.startsWith('tile')){toast(({treasure:'Chest · '+(9+s.bonus)+' gold',mystery:'Choose a mutation',tonic:'Recover 20 HP · excess grants ore',invasion:'Guard the gate against '+foe[s.lap-1]})[spaces()[+k.slice(4)]]);return}
 if(s.phase==='choice'&&(k==='armor'||k==='purse')){
  if(k==='armor')s.armor+=3;else s.bonus+=4
  s.msg=k==='armor'?'Bark skin · +3 guard':'Rich spores · +4 per chest';ready();return
 }
 if(k==='bank'&&['lost','won'].includes(s.phase)){
  money(s.gold);game.ore+=s.ore;let receipt='Banked '+s.gold+' gold and '+s.ore+' ore';s=null;game.shift='';go('home');toast(receipt)
 }
}
scenes.defense=()=>{
 if(!s)reset()
 active=true;epoch++
 scene.innerHTML=style+'<div class="dg"><div class="canvas"><div class="distant"></div><div class="mist"></div><div class="track"></div><div class="crew">'+s.team.slice().reverse().map(n=>'<img src="'+sprite(n)+'" alt="'+n+'">').join('')+'</div><div class="challenger"><img alt="Invader"><span></span></div><div class="hud"><div class="line"><span class="hp"></span><span class="bag"></span></div><div class="bar"><i></i></div><div class="line"><span class="position"></span><span class="target"></span></div><div class="lane" style="margin-top:6px"></div></div><div class="msg" role=status></div></div><div class="bottom"></div></div>'
 scene.querySelector('.dg').onclick=hit;paint()
 if(['battle','next','moving','roll'].includes(s.phase))later(450)
 const ro=new ResizeObserver(()=>{if(active&&currentScene==='defense')paint()});ro.observe(find('canvas'))
 onLeave=()=>{active=false;epoch++;clearTimeout(timer);auto=false;ro.disconnect()}
}
})()

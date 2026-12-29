;(()=>{
const stops=[['Bell Hill','Guild Hall','guild','Expedition','expedition','Nell','Bea'],['Market Row','Forge','forge','Market','market','Flint','Kit'],['The Deep','Underworks','enterprise','Defend','defense','Mox','Rattle']]
const icons=['M5 24Q7 16 15 16T25 24ZM9 9A6 6 0 1 0 21 9A6 6 0 1 0 9 9Z','M3 16Q6 3 15 6T27 16V23H3ZM8 7L4 3M22 7L27 3M11 14V17M19 14V17','M3 6Q8 3 15 8Q21 3 27 6V25Q21 22 15 26Q9 22 3 25ZM15 8V26','M3 13L6 5H24L27 13Q24 18 20 13Q15 18 10 13Q6 18 3 13ZM5 16V26H25V16M12 26V19H18V26']
let here=1
const inspect=n=>{game.selected=n;game.inspect=true;go('roster')}
window.walkInspect=inspect
const base=`<style>
.wh{height:100%;display:flex;flex-direction:column;background:#2b1e32;color:#fff2d0}.wh button{border:none;background:none;color:inherit;cursor:pointer}
.wh .country{position:relative;flex:1;min-height:0;overflow:hidden;background:#94484a}
.wh .sky{cursor:grab;user-select:none;height:100%;display:flex;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain;touch-action:pan-y pinch-zoom}
.wh .sky::-webkit-scrollbar{display:none}
.wh .lane{position:relative;height:100%;width:max(100%,var(--lane));flex:none;display:flex;background:url(town.webp) center/100% 100% no-repeat}
.wh .block{position:relative;flex:none;width:33.33333%;height:100%;scroll-snap-align:center}
.wh .pin{position:absolute;top:37%;left:30%;transform:translate(-50%,-50%);background:#41283b;border:2px solid #ffcc76;padding:6px 12px;white-space:nowrap;border-radius:10px;box-shadow:0 4px #31182a,0 6px 10px #29163160;font-size:16px;outline:1px dashed #ffc36085;outline-offset:-6px}
.wh .pin:after{content:'';position:absolute;left:calc(50% - 9px);bottom:-12px;border-top:12px solid #ffcc76;border-inline:9px solid transparent}
.wh .pin.p2{top:48%;left:70%;background:#164346}
.wh .doll{position:absolute;bottom:19%;width:24%;height:27%;padding:0;left:26%;filter:drop-shadow(2px 5px 1px #2c152362)}
.wh .doll+ .doll{left:51%;height:24%}.wh .doll:before{content:'';position:absolute;bottom:-1%;left:3%;width:94%;height:9%;border-radius:50%;background:#441f2566}
.wh .doll img{height:100%;width:100%;object-position:center bottom;object-fit:contain;transform-origin:bottom center;animation:whbreath 3s ease-in-out infinite}.wh .doll+.doll img{animation-delay:-1s}
@keyframes whbreath{50%{transform:rotate(2.5deg) translateY(-2px)}}
.wh .where{position:absolute;inset:10px 0 auto;display:flex;align-items:center;justify-content:space-between;pointer-events:none;padding:0 9px}
.wh .where button{pointer-events:auto;background:#281926df;border-radius:42px;width:44px;font-size:31px;box-shadow:0 2px 0 #ffc561}
.wh .where button:disabled{opacity:.38}.wh .where span{background:#2b1934e8;border:1px solid #ffde94;border-radius:22px;padding:8px 17px;font-size:19px}
.wh .hint{position:absolute;bottom:4%;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;color:#fff1c5;background:#251933ed;border-radius:30px;padding:6px 13px;font:700 12px system-ui;pointer-events:none}
.wh .tour{display:flex;gap:5px;justify-content:center;border-block:2px dashed #b17b53;font:700 13px system-ui;background:#492934}.wh .tour button{padding:0 6px;flex:1}.wh .tour button[aria-pressed=true]{color:#ffce66;background:#602e35;box-shadow:inset 0 -3px #ffcc69}
.wh .do{display:flex;align-items:center;gap:9px;padding:9px 12px 12px;background:#164547}
.wh .do button{flex:1;padding:9px 3px 10px;font-size:clamp(15px,4.4vw,18px);border-radius:11px;background:#2a6a60;outline:1px dashed #ffe4a1ab;outline-offset:-5px;box-shadow:0 4px #09232c}
.wh .do .sun{background:#ffbf53;color:#422431;box-shadow:0 4px #a25933;outline-color:#995129}
.wh small{font:800 10px system-ui;display:block;text-transform:uppercase;letter-spacing:1.3px;padding-bottom:3px}
.wh nav{display:flex;padding-bottom:env(safe-area-inset-bottom)}.wh nav button{font:700 12px system-ui;flex:1;padding:6px 1px}
.wh nav svg{width:26px;height:26px;display:block;margin:0 auto 2px;stroke:#ffda8e;stroke-width:2;stroke-linejoin:round;fill:#f3805333}
.wh .firefly{width:5px;height:5px;border-radius:100%;background:#fff699;box-shadow:0 0 10px 3px #ffbb48aa;position:absolute;pointer-events:none;animation:whfly 5s linear infinite}
@keyframes whfly{0%,100%{opacity:0}40%{opacity:1}100%{transform:translate(35px,-125px)}}
</style>`
scenes.home=()=>{
 const block=([title,a,x,b,y,c,d])=>`<div class="block">${[[a,x],[b,y]].map(([label,name],i)=>scenes[name]?'<button class="pin p'+(i+1)+'" onclick="go(\''+name+'\')">'+label+' ›</button>':'').join('')}${[c,d].map(n=>'<button class="doll" aria-label="Inspect '+n+'" onclick="walkInspect(\''+n+'\')"><img alt="" src="'+sprite(n)+'"></button>').join('')}</div>`
 const quick=(id,label,sub)=>`<button onclick="go('${id}')" ${id==='defense'||id==='expedition'&&!scenes.defense?'class=sun':''}><small>${sub}</small>${label} ›</button>`
 const footer=[['roster','Cast'],['fair','Fair'],['book','Story'],['market','Market']]
 scene.innerHTML=base+`<div class="wh"><div class="country"><div class="sky"><div class="lane">${stops.map(block).join('')}${Array.from({length:48},(_,i)=>'<i class="firefly" style="left:'+i*2.1+'%;top:'+(50+i*31%45)+'%;animation-delay:-'+i*.37+'s"></i>').join('')}</div></div>
 <div class="where"><button aria-label="Previous district">‹</button><span></span><button aria-label="Next district">›</button></div>
 <div class="hint">‹ &nbsp; Swipe the street · Tap a puppet &nbsp; ›</div></div>
 <div class="tour">${stops.map(x=>'<button>'+x[0]+'</button>').join('')}</div>
 <div class="do">${quick('expedition','Expedition',game.day?'Day '+game.day:'Nell’s trail')}${scenes.defense?quick('defense',game.shift?'Resume':'Defend',game.shift||'Mox’s crew'):quick('guild','Guild Hall',game.guildStatus)}</div>
 <nav>${footer.map(([id,label],i)=>scenes[id]?'<button onclick="go(\''+id+'\')"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+label+'</button>':'').join('')}</nav></div>`
 const sky=scene.querySelector('.sky'),lane=sky.firstElementChild,where=scene.querySelector('.where'),tabs=[...scene.querySelectorAll('.tour button')]
 const center=k=>lane.clientWidth*(k+.5)/3-sky.clientWidth/2
 function update(){if(!lane.isConnected||!lane.clientWidth)return;let k=Math.round((sky.scrollLeft+sky.clientWidth/2)*3/lane.clientWidth-.5);k=Math.max(0,Math.min(2,k));here=k;where.children[1].textContent=stops[k][0];where.children[0].disabled=!k;where.children[2].disabled=k===2;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)))}
 function pan(k){sky.scrollTo({left:center(k),behavior:reduced()?'instant':'smooth'})}
 function size(){lane.style.width=Math.max(sky.clientHeight*3,sky.clientWidth*3)+'px';sky.scrollLeft=center(here);update()}
 size();sky.onscroll=update;
 let origin=null,dragged=false
 sky.onpointerdown=e=>{dragged=false;if(e.isPrimary)origin=[e.clientX,sky.scrollLeft]}
 sky.onpointermove=e=>{if(!origin||!e.buttons)return
 const dx=e.clientX-origin[0];if(!dragged&&Math.abs(dx)<6)return
 sky.setPointerCapture(e.pointerId);dragged=true;sky.style.scrollSnapType='none';sky.scrollLeft=origin[1]-dx}
 sky.ondragstart=e=>e.preventDefault()
 sky.onpointercancel=()=>{origin=null;pan(here)};sky.onpointerup=e=>{if(dragged&&origin){let dir=Math.abs(origin[0]-e.clientX)>40?Math.sign(origin[0]-e.clientX):0;const k=Math.round((origin[1]+sky.clientWidth/2)*3/lane.clientWidth-.5);sky.style.scrollSnapType='';pan(Math.max(0,Math.min(2,k+dir)))}origin=null}
 sky.addEventListener('click',e=>{if(dragged){e.stopPropagation();dragged=false}},true)
 tabs.forEach((b,i)=>b.onclick=()=>pan(i));where.children[0].onclick=()=>pan(here-1);where.children[2].onclick=()=>pan(here+1)
 window.townRefresh=()=>{
 const tag=scene.querySelector('.block .p1')
 if(tag)tag.innerHTML='Guild Hall ›'+(game.guildStatus==='Ready'?'':'<small>'+game.guildStatus+'</small>')
 const guildTab=tabs[0]
 guildTab.innerHTML=game.guildStatus==='Ready'?'Bell Hill':'Guild · '+game.guildStatus
 const side=scene.querySelector('.do button:nth-child(2) small')
 if(side&&!scenes.defense)side.textContent=game.guildStatus
}
townRefresh()
const observer=new ResizeObserver(size);observer.observe(sky);onLeave=()=>{window.townRefresh=null;sky.onscroll=null;observer.disconnect()}
}
scenes.more=()=>{scene.innerHTML=`<style>.whguide{padding:16px;color:#fff4d0}.whguide button{background:#61364a;outline:1px dashed #edc679;outline-offset:-4px;border:0;border-radius:10px;color:inherit;min-height:48px}.whguide div{display:grid;grid-template-columns:1fr 1fr;gap:8px}.whguide p{font:15px/1.5 system-ui}</style><div class="whguide"><h2>Field guide</h2><p><b>Wireframe D is a work in progress.</b> The art, controls, story and game rules are here for testing. Everything can change.</p><p>Swipe across town from the guild to the mines. Tap the signs to enter or a puppet to meet the cast. This preview keeps progress until you refresh.</p><div>${Object.entries(worldNames).filter(([id])=>scenes[id]&&id!=='more').map(([id,title])=>'<button onclick="go(\''+id+'\')">'+title+'</button>').join('')}<button onclick="game.quiet=!game.quiet;go('more')">Motion · ${game.quiet?'Reduced':'Full'}</button></div><p>${game.guildStatus} · Guild<br>Franchise ${game.rank} · ${game.tickets} tickets · ${game.badges} gates held</p></div>`}
})()

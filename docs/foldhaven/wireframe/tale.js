;(()=>{
const beats=[
 ['Rattle','“Eight of us up here. Mox is under the floor. We’re hoping it’s on purpose.”','Lift the rattling grate'],
 ['Mox','“If you can see my mouth, you’ve got time to ring the bell.”','Pull the bell rope · 1 of 3'],
 ['Marn','“The pump’s gone. We need the rescue party.”','Pull again · 2 of 3'],
 ['Mox','“Water’s getting higher. Give it one more!”','One last pull · 3 of 3'],
 ['Marn','“Why is it every time we call for help, they send people to kill us?”','See the same minute above'],
 ['Recruit','“Three bells means an invasion. My dad taught me that.”','Look through the floor'],
 ['Vale','“Then why is the water coming up first?”','Hear Nell’s order'],
 ['Nell','“Close the school gate. Get the little ones upstairs!”','Shut the gate'],
 ['Vale','“Did anyone actually see her bite something?” The recruit looks down at the training sign. One corner is curling up.','Take the sign to June'],
 ['The Chronicle','June soaked the sign. The ink stayed put. The paper, on the other hand, had something to say.','Peel the red strip'],
 ['June','“That’s my grandmother’s lettering.”','Which one?'],
 ['June','“Both.”','Open the witness book']
]
const titles=['Below the grate','Above the well','The recovered page']
const CSS=`<style>
.tb{color:#482137;min-height:100%;background:linear-gradient(92deg,#a96b49,#f4d795 2%,#fff1c7 14%,#f7dcaa 89%,#e7b67c 98%,#9d5531);display:flex;flex-direction:column;text-align:center;padding-bottom:max(10px,env(safe-area-inset-bottom));line-height:1.2}
.tb button{border:0;background:transparent;color:inherit;min-width:44px;padding:0}.tb .tbribbon{display:flex;align-items:center;justify-content:space-between;color:#fff3c9;padding:0 10px;background:#763132;border-bottom:2px dashed #e7ad62}
.tb .tbribbon button{font:700 14px Georgia;color:#ffe4a0;padding:0 8px}.tb small{display:block;font:800 11px/1.4 system-ui;letter-spacing:1px;text-transform:uppercase}.tb h2{letter-spacing:-.6px;margin:10px auto 12px;font:700 clamp(23px,6.6vw,32px) Georgia}.tb .tbscene{width:100%;height:clamp(205px,38dvh,410px);display:block;position:relative;overflow:hidden;isolation:isolate;border-block:4px solid #633533;box-shadow:0 5px 0 #ab7544}.tbscene img,.tbscene svg{position:absolute;pointer-events:none}.tbscene .tbbg{inset:0;width:100%;height:100%;object-fit:cover;object-position:48% 48%;z-index:-2}.tbscene:before{position:absolute;content:"";inset:0;background:linear-gradient(transparent 45%,#151d3799);z-index:-1}.tbscene .tbcast{height:73%;width:52%;object-fit:contain;object-position:center bottom;bottom:9%;left:2%;filter:drop-shadow(3px 4px 2px #0d152876)}
.tbscene .tbmetal{bottom:4%;width:67%;left:24%;filter:drop-shadow(3px 4px 2px #19193299)}.tbscene .tbwater{width:110%;height:35%;bottom:0;left:-5%}.tbscene .tbbell{top:0;right:7%;height:80%;transform-origin:top center;filter:drop-shadow(2px 3px 1px #401e2f75)}.tbscene .tbgate{right:0;bottom:0;width:55%;height:100%;filter:drop-shadow(4px 4px 1px #29263675)}
.tb .tbtag{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);font:800 12px system-ui;letter-spacing:1px;text-transform:uppercase;background:#2d1d31;color:#ffe4a1;padding:7px 12px;border-radius:6px;width:max-content;max-width:94%;box-shadow:0 2px #160f24}
.tb .tbscript{padding:22px 7% 12px;text-align:left;margin:auto 0}.tbscript small{color:#8d332b;font-size:13px}.tbscript p{font:600 clamp(17px,4.7vw,22px)/1.32 Georgia;margin:5px 0 0}
.tb .tbfooter{display:flex;gap:8px;padding:6px 5% 8px;margin-top:auto}.tb .tbtap,.tb .tbprev{font:700 17px Georgia;border-radius:9px;padding:13px 10px;outline:1px dashed #ffdf92aa;outline-offset:-5px;box-shadow:0 4px #412135;color:#fff2cb;background:#235755;min-height:53px}.tb .tbtap{flex:1}.tb .tbprev{background:#913b30;font-size:25px;width:53px}
.tb .tbtrack{display:flex;gap:4px;justify-content:center;padding:7px}.tbtrack i{width:13px;height:6px;background:#c39862;transform:skew(-12deg)}.tbtrack i.done{background:#733143}.tbtrack i.here{width:24px;background:#16564f}
.tb .tbstamp{position:absolute;top:14%;left:7%;width:86%;color:#421f20;background:#f8d795;border:7px double #713523;box-shadow:0 7px #844832,5px 16px 7px #38172788;rotate:-4deg;padding:11px 5px 13px}.tb .tbstamp small{color:#502331}.tb .tbword{display:block;position:relative;margin:8px 0;line-height:1.65;font-size:clamp(22px,6.6vw,32px);letter-spacing:.5px;color:#1c5852}.tb .tbstrip{position:absolute;inset:0;color:#fff5d9;background:#a52729;letter-spacing:2px;clip-path:polygon(0 2%,97% 0,99% 13%,96% 23%,100% 53%,96% 67%,100% 99%,0 100%)}.tb .tbstrip:after{content:"";position:absolute;bottom:0;left:0;width:26px;height:26px;background:linear-gradient(45deg,#e2a96c 50%,#ffeaba 51%);clip-path:polygon(0 0,100% 100%,0 100%)}
.tb .tbpulse{position:absolute;right:10%;top:5%;width:30%;aspect-ratio:1;border-radius:50%;border:5px double #ffdf82;animation:tbwave .85s forwards;pointer-events:none}
.tb .tbbook{padding:8px 5% 12px}.tb .tbchapter{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin:10px 0;background:#fff1c8;box-shadow:0 4px #a86139;color:#432039;padding:11px 13px;border-radius:9px;outline:1px dashed #bb7654;outline-offset:-5px}.tb .tbchapter:disabled{background:#e9c996;box-shadow:none}.tbchapter img{height:69px;width:58px;object-fit:contain}.tbchapter b{font:700 19px Georgia;color:#432039}.tbchapter small{color:#853429}.tbchapter span{display:block;line-height:1.4}.tbchapter .tbfold{width:58px;text-align:center;font-size:30px}.tb .tbbook p{margin:15px 0;text-align:left;font:600 17px/1.4 Georgia}
@keyframes tbwave{0%{transform:scale(.5)}100%{transform:scale(2.4);opacity:0}}
@keyframes tbswing{0%,100%{transform:rotate(0)}30%{transform:rotate(-14deg)}70%{transform:rotate(12deg)}}
@keyframes tbdown{0%{transform:translateY(-78%)}80%{transform:translateY(3%)}100%{transform:translateY(0)}}
@keyframes tblift{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes tbrattle{50%{transform:translate(2px,-3px)}}
@keyframes tbpeel{from{clip-path:inset(0)}to{clip-path:inset(0 0 0 100%)}}
.tb .tbswing{animation:tbswing .6s}.tb .tbdown{animation:tbdown .45s ease-in}.tb .tblift{animation:tblift .55s ease-out}.tb .tbrattle{animation:tbrattle .32s 4}.tb .tbpeel{animation:tbpeel .65s forwards}
@media(max-height:690px){.tb .tbscene{height:clamp(170px,33dvh,230px)}.tb .tbscript{padding:14px 5% 7px}.tb h2{margin:5px}.tb .tbfooter{padding-top:2px}.tb .tbstamp{top:7%;padding:6px}.tb .tbword{margin:4px 0}}
</style>`
const img=(n,c='',s='')=>'<img class="tbcast '+c+'" src="'+sprite(n)+'" style="'+s+'" alt="">'
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grate='<svg class="tbmetal tbrattle" viewBox="0 0 250 100"><path d="M25 7H217L244 90H5Z" fill="#372838" stroke="#d6b589" stroke-width="5"/>'+many(8,i=>'<path d="M'+(36+i*24)+' 10L'+(16+i*31)+' 87" stroke="#859c9f" stroke-width="11"/>')+'<path d="M14 49H231" stroke="#babf9f" stroke-width="8"/></svg>'
const water='<svg class="tbwater" viewBox="0 0 400 90" preserveAspectRatio="none"><path fill="#209495db" d="M0 18Q35 2 70 20T140 15T220 17T300 16T400 12V90H0Z" stroke="#afeade" stroke-width="4"/><path fill="#225974" d="M0 53Q50 67 90 50T180 50T270 55T370 51L410 46V90H0Z"/></svg>'
const bell=(n,echo=false)=>'<svg class="tbbell '+(n?'tbswing':'')+'" viewBox="0 0 145 238"><g stroke="#4c2b2b" stroke-width="5" stroke-linejoin="round"><path d="M68 -7H76V232H68Z" fill="#e7b359"/><circle cx="72" cy="32" r="13" fill="#ffdf7d"/><circle cx="72" cy="110" r="17" fill="#ce732b"/><path d="M14 108L31 88Q29 33 72 36T113 88L132 108Z" fill="#ed9f30"/><path d="M12 104H133V115H12Z" fill="#ffd76c"/><path d="M44 81Q43 52 65 49L56 84Z" fill="#ffe89f" stroke="none"/><path d="M67 161Q36 211 73 208T78 164Z" fill="none" stroke="#ebaf58" stroke-width="10"/>'+(n===3?'<path d="M99 114L81 93 93 86 78 71" fill="none"/>':'')+'</g>'+many(3,i=>'<circle cx="'+(44+i*28)+'" cy="138" r="9" fill="'+(n>i?'#ffdf77':'#3f2b3e')+'" stroke="#fff3b4" stroke-width="2"/>')+'</svg>'+(n?many(echo?3:1,i=>'<span class="tbpulse" style="animation-delay:'+i*.33+'s"></span>'):'')
const gate=closed=>'<svg class="tbgate" viewBox="0 0 210 275" preserveAspectRatio="none"><path d="M13 275V93Q105 -51 199 93V275" fill="#3624386b" stroke="#633727" stroke-width="24"/><g class="'+(closed?'tbdown':'')+'" transform="translate(0 '+(closed?0:-166)+')">'+many(7,i=>'<path d="M'+(25+i*26)+' 15v234l5 16 5-16V15Z" fill="#556272" stroke="#222036" stroke-width="4"/>')+'<path d="M14 129H191M14 216H191" stroke="#352536" stroke-width="20"/><path d="M14 125H191M14 212H191" stroke="#8c8581" stroke-width="5"/></g></svg>'
const sign=n=>'<span class="tbstamp"><small>Hollowbell · School gate</small><span class="tbword">EVACUATION'+(n<=10?'<span aria-hidden="true" class="tbstrip '+(n===10?'tbpeel':'')+'">INVASION</span>':'')+'</span><small>Signal · Three bells</small></span>'
let at=0,furthest=0,history=false
const starts=[0,5,9]
const chapter=n=>n<5?0:n<9?1:2
const frame=n=>{
 let art=n===0?img('Rattle')+grate:n<5?img('Mox',n===1?'tblift':'','height:62%;bottom:-2%')+water+bell(n-1):n===5?img('Nell')+bell(3,true):n===6?img('Mox','','height:65%;bottom:-1%;left:29%')+water+grate:n<9?gate(n===8)+img('Nell'):sign(n)
 let label=['Tap the grate','Pull the rope','Ding • 1','Ding • 2','Crack • Boots overhead','Two rings and a crack','Teeth below the boards','Tap the school gate','Clang • Water rising','Swipe right or tap','The ink underneath','Two hands. One writer.'][n]
 return '<button class="tbscene" aria-label="'+beats[n][2]+'" '+(n===9?'style="touch-action:pan-y"':'')+' data-tale="next"><img class="tbbg" src="'+(n<5?'cave':'town')+'.webp" alt="">'+art+'<span class="tbtag">'+label+'</span></button>'
}
function draw(){
 let i=chapter(at),[actor,line,cta]=beats[at]
 let header='<div class="tbribbon"><small>'+(history?'Hollowbell · Chronicle':'Act I · '+(i+1)+' / 3')+'</small><button data-tale="history">'+(history?'Continue ›':'History ›')+'</button></div>'
 let reader='<h2>'+titles[i]+'</h2>'+frame(at)+'<div class="tbscript" aria-live="polite"><small>'+actor+'</small><p>'+line+'</p></div><div class="tbfooter">'+(at?'<button class="tbprev" aria-label="Previous beat" data-tale="prev">‹</button>':'')+'<button class="tbtap" data-tale="next">'+cta+'</button></div><div class="tbtrack" aria-hidden="true">'+many(beats.length,j=>'<i class="'+(j===at?'here':j<at?'done':'')+'"></i>')+'</div>'
 let ledger='<div class="tbbook"><h2>Witness book</h2>'+starts.map((step,j)=>{let enabled=furthest>=step,read=furthest>=[4,8,11][j];return '<button class="tbchapter" data-tale="'+step+'" '+(enabled?'':'disabled')+'>'+(enabled&&j!==2?'<img src="'+sprite(j?'Nell':'Mox')+'" alt="">':'<span class="tbfold">'+(j+1)+'</span>')+'<span><small>'+(enabled?read?'Replay':'Revisit':'Sealed')+'</small><b>'+(enabled?titles[j]:'Account '+(j+1))+'</b>'+(read?'<span>'+['Mox · Pump mechanic','Nell · Rescue party','June · Sign keeper'][j]+'</span>':'')+'</span></button>'}).join('')+'<p>'+(furthest===11?'One bell. Two instructions. Who changed the sign?':'Finish the current account to open the next one.')+'</p><button class="tbtap" data-tale="resume">'+(furthest===11?'Read from the beginning':'Resume at latest beat')+'</button></div>'
 scene.innerHTML=CSS+'<section class="tb">'+header+(history?ledger:reader)+'</section>'
 scene.scrollTop=0
 const root=scene.querySelector('.tb')
 root.onclick=e=>{
  let b=e.target.closest('[data-tale]')
  if(!b||b.disabled)return
  let k=b.dataset.tale
  if(k==='history')history=!history
  else if(k==='next'){if(at<11)at++;else history=true}
  else if(k==='prev')at=Math.max(0,at-1)
  else{at=k==='resume'?(furthest===11?0:furthest):Math.min(Number(k),furthest);history=false}
  furthest=Math.max(furthest,at);draw()
 }
 if(at===9&&!history){
  const b=root.querySelector('.tbscene'),strip=b.querySelector('.tbstrip')
  let start=null,shift=0
  b.onpointerdown=e=>{start=e.clientX;shift=0;b.setPointerCapture(e.pointerId)}
  b.onpointermove=e=>{if(start!==null){shift=Math.max(0,e.clientX-start);strip.style.clipPath='inset(0 0 0 '+Math.min(100,shift/b.clientWidth*135)+'%)'}}
  b.onpointercancel=()=>{start=null;strip.style.clipPath=''}
  b.onpointerup=()=>{start=null;strip.style.clipPath='';if(shift>b.clientWidth*.19){at=10;furthest=Math.max(furthest,at);draw()}}
 }
}
scenes.book=()=>{history=false;draw()}
})();

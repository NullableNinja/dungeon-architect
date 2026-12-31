window.scenes={}
window.scene=document.getElementById('scene')
window.currentScene=''
window.onLeave=null
window.sprite=name=>'cast/'+name.toLowerCase()+'.webp'
window.game={gold:1280,ore:8,party:['Nell','Bea','Jun','Reed'],crew:['Mox','Rattle','Soot'],styles:{},attack:{},defense:{},day:0,guildStatus:'Ready',rank:1,tickets:0,selected:'Nell',badges:0,quiet:matchMedia('(prefers-reduced-motion: reduce)').matches}
window.reduced=()=>game.quiet
window.money=n=>{if(!Number.isFinite(n)||game.gold+n<0)return false;game.gold+=n;document.getElementById('worldGold').textContent=game.gold.toLocaleString('en-US');return true}
let messageTimer
window.toast=s=>{let out=document.getElementById('worldToast');out.textContent=s;out.hidden=false;clearTimeout(messageTimer);messageTimer=setTimeout(()=>out.hidden=true,2300)}
window.walletInfo=()=>toast(game.gold+' gold · '+game.ore+' ore · '+game.tickets+' tickets')
const worldNames={home:'Foldhaven',defense:'Fungal Caverns',enterprise:'The Underworks',fair:'Lantern Fair',market:'Market Row',forge:'Blacksmith',roster:'The Cast',expedition:'Expedition',guild:'Guild Hall',book:'Three Bells',more:'Field Guide'}
window.go=function(name){
 if(!scenes[name])return toast('This stop is being built.')
 if(onLeave)onLeave()
 window.onLeave=null
 window.currentScene=name
 document.getElementById('worldHome').textContent=name==='home'?'Guide':'‹ Home'
 document.getElementById('worldTitle').textContent=worldNames[name]||'Foldhaven'
 document.getElementById('worldToast').hidden=true
 document.body.classList.toggle('noMotion',reduced())
 scene.replaceChildren();scene.removeAttribute('style');scene.className='';scene.scrollTop=0;scene.scrollLeft=0;money(0)
 scenes[name]()
}

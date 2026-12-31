// Run from this directory with Node. DOM stubs test branching, not rendering.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const elements={}
function el(k){return elements[k]??={style:{},innerHTML:'',append(){},setAttribute(){},focus(){},showModal(){this.open=true},close(){this.open=false}}}
let selected=-1
function load(file){
 const ctx=vm.createContext({document:{querySelector:el,getElementById:el,createElement:()=>el(Math.random()),querySelectorAll:()=>[],addEventListener(){}},parent:{view:n=>selected=n},setTimeout:f=>f(),clearTimeout(){}})
 const js=fs.readFileSync(file+'.html','utf8').split('<script>')[1].split('</script>')[0]
 vm.runInContext(js,ctx)
 return s=>vm.runInContext(s,ctx)
}
async function test(){
 const town=load('town')
 for(const a of 'info map goBriarwood defense roll next hero help skip guild dispatch enterprise collect collect raise crew forge make story other close'.split(' '))town('act("'+a+'")')
 assert.equal(town('sent&&crafted&&collected&&rank===2&&dayNo===8&&coins===1450&&ore===3'),true)
 assert.match(el('#panel').innerHTML,/invasion/)
 const board=load('board')
 board('Math.random=()=>0')
 let mutations=0
 for(let i=0;i<70;i++){
  await board('go()')
  if(el('sheet').open){
   if(el('sheet').innerHTML.includes('Pick a mutation')){board('pick("Deep pockets")');mutations++}
   else board('closeSheet()')
  }
 }
 assert.ok(mutations>=20)
 assert.equal(board('done&&round===5&&pos===0&&gold>340&&!busy'),true)
 const html=fs.readFileSync('Foldhaven.html','utf8')
 const frames=[...html.matchAll(/srcdoc="([^"]+)"/g)].map(x=>x[1].replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'))
 assert.equal(frames.length,2)
 for(const f of frames)new vm.Script(f.split('<script>')[1].split('</script>')[0])
 const run=vm.createContext({parent:{view:n=>selected=n},document:{querySelector:el,addEventListener(){}}})
 vm.runInContext(frames[0].split('<script>')[1].split('</script>')[0]+';act("defense")',run)
 assert.equal(selected,1)
 console.log('PASS: 20 town actions, 70 moves / 5 laps, '+mutations+' picks, embedded scripts and defense route')
}
test().catch(e=>{console.error(e);process.exitCode=1})

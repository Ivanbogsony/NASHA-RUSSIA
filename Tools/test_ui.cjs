/* Сценарий автономной игры в Node.js. Имитирует поля и нажатия, не движок браузера. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(path.join(__dirname,'..'))
const html=fs.readFileSync(process.argv[2]||'Builds/NashaRasha-0.1.html','utf8')
const source=html.split('<script>')[1].split('</script>')[0]
const mem=new Map()
function loadVM(withGL=false){
 const handlers={},elements={}
 function fake(id){return elements[id]??=( {id,value:'',textContent:'',style:{setProperty(){}},dataset:{},
  set innerHTML(val){
    this._val=val
    if(id==='ui'){
      for(const k of Object.keys(elements))if(!['ui','message','scene','restore'].includes(k))delete elements[k]
    }
    for(const m of val.matchAll(/id="([^"]+)"/g))fake(m[1])
  },
  get innerHTML(){return this._val||''},
  addEventListener(ev,fn){handlers[id+'-'+ev]=fn},querySelector(){return fake('special')},
  getContext(){return withGL?new Proxy({getProgramParameter:()=>true,getShaderParameter:()=>true},{get:(t,k)=>t[k]||(()=>{})}):null}
 })}
 ;['ui','message','restore','scene'].forEach(fake)
 let frame
 const ctx=vm.createContext({console,Intl,Math,atob,assert,devicePixelRatio:1,innerHeight:720,innerWidth:1280,document:{getElementById:id=>elements[id],addEventListener(){}},window:{addEventListener(ev,fn){handlers[ev]=fn}},localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(fn){frame=fn}})
 vm.runInContext(source,ctx,{filename:'NashaRasha-0.1.html'})
 let ms=0
 const tick=()=>frame(ms+=18)
 tick()
 const run=s=>vm.runInContext(s,ctx)
 const click=key=>{
  const text=elements.ui.innerHTML+(elements.results?.innerHTML||'')+(elements.paging?.innerHTML||'')
  assert.ok(text.includes('data-a="'+key+'"'),key+' missing in '+run('view'))
  handlers['ui-click']({target:{closest:()=>({dataset:{a:key}})}})
  tick()
 }
 const type=(id,value)=>{const el=elements[id];assert.ok(el,id);el.value=value;handlers['ui-input']({target:el})}
 return {run,click,type,tick,elements,handlers}
}
for(const webgl of [false,true]){
 mem.clear()
 let t=loadVM(webgl)
 const doSteps=(...keys)=>keys.forEach(k=>t.click(k))
 doSteps('settings','audio','audio','back','profile','coat:2')
 t.type('nickname','Иван')
 doSteps('new','accept','phone','calc')
 t.type('calc0','5100');t.type('calc1','950');t.type('calc2','10400')
 assert.ok(t.elements.net.textContent.includes('350'))
 doSteps('phone','group','back','market','next','prev','cheap','reset')
 t.type('search','сони')
 doSteps('star:1','favorites','detail:1','msg:0','msg:1')
 t.type('chat','За 5800 заберу');doSteps('chat','reserve','visit:guest','test:1','rebate')
 assert.equal(t.run('lot.price'),5100)
 doSteps('buy','fix:1','test:6','grade:2','tool:1','tool:0','tool:1','tool:2','test:6','ad:1')
 t.type('ask','10400');t.type('description','Честная Xperia')
 doSteps('post','waitOffer','meet','close','pause','save','menu')
 t=loadVM(webgl)
 doSteps('saves','load1','visit:guest','sell')
 assert.equal(t.run('run.cash'),19350);assert.equal(t.run('run.profit'),4350)
 assert.ok(t.elements.ui.innerHTML.includes('Сделка закрыта'))
 doSteps('market','close','map','visit:inside','map','visit:pc')
 assert.equal(t.run('view'),'boot')
 doSteps('close','pause','stats','back','world')
 if(webgl){
  t.handlers.keydown({target:{},code:'KeyW'})
  for(let i=0;i<120;i++)t.tick()
  t.handlers.keyup({code:'KeyW'})
  assert.ok(t.run('run.z>-1.35 && run.z<2.71'))
 }
 t.run("save();save()")
 mem.set('orenburg56-ch1-v1-0','NOT JSON')
 t=loadVM(webgl);doSteps('load0')
 assert.equal(t.run('run.cash'),19350)
 console.log('PASS UI simulated DOM, mock GL='+webgl+', market, chat, purchase, tools, listing, reload, sale, stats, PC and backup slot')
}

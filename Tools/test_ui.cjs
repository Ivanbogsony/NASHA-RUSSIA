/* Сценарий автономной игры в Node.js. Имитирует поля и нажатия, не движок браузера. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(path.join(__dirname,'..'))
const html=fs.readFileSync(process.argv[2]||'Builds/NR-0.2.html','utf8')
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
  setAttribute(k,v){this[k]=v},addEventListener(ev,fn){handlers[id+'-'+ev]=fn},querySelector(){return fake('special')},
  getContext(){return withGL?new Proxy({getProgramParameter:()=>true,getShaderParameter:()=>true},{get:(t,k)=>t[k]||(()=>{})}):null}
 })}
 ;['ui','message','restore','scene'].forEach(fake)
 let frame
 const ctx=vm.createContext({console,Intl,Math,atob,assert,devicePixelRatio:1,innerHeight:720,innerWidth:1280,document:{getElementById:id=>elements[id],addEventListener(){}},window:{addEventListener(ev,fn){handlers[ev]=fn}},localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(fn){frame=fn}})
 vm.runInContext(source,ctx,{filename:'NR-0.2.html'})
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
 doSteps('buy','fix:1','test:6','order:2')
 assert.equal(t.run('lot.part'),1)
 t.run('pass(120)');assert.equal(t.run('lot.part'),1)
 for(let i=0;i<2000;i++)t.tick()
 assert.equal(t.run('lot.part'),2)
 doSteps('collect','pickup:1','visit:bench','fix:1')
 for(let i=0;i<10;i++){
  const tool=t.run('NeededTool(lot)'),zone=t.run('NeededZone(lot)')
  doSteps('select:'+tool)
  if(i===9)for(let k=0;k<200&&t.run('Math.abs(needle-CalTarget(lot))>Tolerance(run,lot)');k++)t.tick()
  doSteps('zone:'+zone)
  assert.equal(t.run('lot.work'),(i+1)%10)
 }
 doSteps('test:6','ad:1')
 t.type('ask','10400');t.type('description','Честная Xperia')
 doSteps('post')
 t.run('pass(60)');assert.equal(t.run('Live(run,lot)'),false)
 for(let i=0;i<4000&&!t.run('Live(run,lot)');i++)t.tick()
 assert.ok(t.run('Live(run,lot)'))
 const cash=t.run('run.cash+lot.offer')
 doSteps('meet','pause','save','menu')
 t=loadVM(webgl)
 doSteps('saves','load1','visit:guest','sell')
 assert.equal(t.run('run.cash'),cash);assert.equal(t.run('run.profit'),cash-15000)
 assert.ok(t.elements.ui.innerHTML.includes('Сделка закрыта'))
 doSteps('market','close','map','pin:0','travel:0','map','visit:pc')
 assert.equal(t.run('view'),'boot')
 doSteps('close','pause','stats','back','world')
 if(webgl){
  t.handlers.keydown({target:{},code:'KeyW'})
  for(let i=0;i<120;i++)t.tick()
  t.handlers.keyup({code:'KeyW'})
  assert.ok(t.run('run.z>-1.35 && run.z<2.71'))
 }
 doSteps('map','pin:4','travel:4')
 if(webgl)doSteps('use')
 doSteps('ring','close','map','filter:boss','travel:6')
 if(webgl)doSteps('use')
 doSteps('ring','ring','ring','ring','ring')
 assert.equal(t.run('run.boss'),1)
 doSteps('peace:1','resume')
 assert.ok(t.run('run.slippers'))
 doSteps('map','filter:all','pin:16','travel:16')
 if(webgl)doSteps('use')
 assert.ok(t.run('run.wheel'))
 t.handlers.keydown({target:{},code:'KeyW'})
 for(let i=0;i<60;i++)t.tick()
 t.handlers.keyup({code:'KeyW'});assert.ok(t.run('run.parkX>7'))
 doSteps('exitCar')
 t.run("save();save()")
 mem.set('orenburg56-ch1-v2-0','NOT JSON')
 t=loadVM(webgl);doSteps('load0')
 assert.equal(t.run('run.cash'),cash-150)
 console.log('PASS UI simulated DOM, mock GL='+webgl+', market, chat, purchase, tools, listing, reload, sale, stats, PC and backup slot')
}
mem.clear()
{
 let t=loadVM(true)
 const doSteps=(...keys)=>keys.forEach(k=>t.click(k))
 doSteps('profile','new','accept','map')
 for(const name of ['Дом Санака','Дом Мельникова','Дом Егора','Дом Глеба','Дом Соломы','Дом Лёньки'])assert.ok(t.elements.ui.innerHTML.includes(name))
 doSteps('filter:friend','pin:7','track:7','pause')
 let seconds=t.run('run.seconds')
 for(let i=0;i<170;i++)t.tick()
 assert.equal(t.run('run.seconds'),seconds)
 doSteps('world','map','pin:7','travel:7','use','ring','close')
 assert.equal(t.run('run.coupon'),1)
 t.run("act('lead');act('reserve');visit('guest');act('test:6');act('buy');act('fix:1');act('order:2')")
 for(let i=0;i<500;i++)t.tick()
 doSteps('close','pause','save','menu')
 const remain=t.run('readSlot(1).lots[0].eta-readSlot(1).seconds')
 assert.ok(remain>0)
 t=loadVM(true);doSteps('saves','load1','bag')
 assert.equal(t.run('run.lots[0].eta-run.seconds'),remain)
 for(let i=0;i<(remain+1)*56;i++)t.tick()
 doSteps('collect','pickup:1','visit:bench','fix:1','select:0')
 doSteps('zone:'+t.run('NeededZone(lot)'),'close','pause','save','menu')
 t=loadVM(true);doSteps('saves','load1','bag','fix:1')
 assert.equal(t.run('lot.work'),1)
 const legacy=JSON.parse(t.run('JSON.stringify(Start(db,cfg,317,"Импорт",1))'))
 legacy.version=1;legacy.intro=false;delete legacy.seconds;delete legacy.wheel
 for(const entry of legacy.lots){delete entry.part;delete entry.work;delete entry.budget}
 mem.clear();mem.set('orenburg56-ch1-v1-0',JSON.stringify(legacy))
 t=loadVM(true);doSteps('load0')
 assert.equal(t.run('run.version'),2);assert.equal(t.run('run.name'),'Импорт');assert.equal(t.run('run.lots[0].part'),0)
 assert.equal(JSON.parse(mem.get('orenburg56-ch1-v1-0')).version,1)
 console.log('PASS marker names, pause, saved transit, assembly checkpoint, legacy slot preserved')
}


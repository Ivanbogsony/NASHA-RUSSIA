const $=id=>document.getElementById(id)
const root=$('ui'),canvas=$('scene')
let draw=null
try{draw=renderer(canvas,mesh,layout,vshader,fshader)}catch(error){console.warn(error)}
let run=null,view='menu',lot=null,pc=false,nickname='Иван',coat=1
let cheap=false,fav=false,messages=false,sort=0,query='',page=0
let asking='',copy='',honest=true
let prev='',clock=0,bootTimer,noticeTimer,lastTick=0,lastDraw=-1,dialogState=''
let sound=true,sens=1,quality=1,ac=null,held={},drag=null,inMemory={},saveWarn=false
const key=i=>'orenburg56-ch1-v2-'+i
try{
 const prefs=JSON.parse(localStorage.getItem('orenburg56-settings'))
 if(prefs){sound=!!prefs.sound;quality=+prefs.quality||1;sens=+prefs.sens||1}
}catch(e){}
function prefs(){try{localStorage.setItem('orenburg56-settings',JSON.stringify({sens,quality,sound}))}catch(e){}}
function tone(hz=420,length=.065,vol=.029,delay=0){
 if(!sound)return
 try{
  ac=ac||new (window.AudioContext||window.webkitAudioContext)()
  if(ac.state==='suspended')ac.resume()
  let o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+delay
  o.type='sine';o.frequency.value=hz;o.connect(gain);gain.connect(ac.destination)
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.start(t);o.stop(t+length+.02)
 }catch(e){}
}
function notice(text){
 $('message').textContent=text;$('message').className='show'
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('message').className='',3100)
}
function decode(raw){
 let s=JSON.parse(raw)
 if(!s||![1,2].includes(s.version)||typeof s.name!=='string'||!s.name.length||s.name.length>20||
 !Number.isSafeInteger(s.cash)||s.cash<0||!Number.isInteger(s.minute)||!Number.isFinite(s.x)||!Number.isFinite(s.z)||!Number.isFinite(s.pitch)||!Number.isFinite(s.yaw)||!Array.isArray(s.lots)||s.lots.length<cfg.slots||s.lots.length>20000)throw Error('Формат')
 if(s.lots.some(p=>!p||!Number.isInteger(p.id)||!p.model||typeof p.model.name!=='string'||typeof p.model.brand!=='string'||typeof p.model.memory!=='string'||p.model.parts?.length!==6||!Number.isInteger(p.model.value)||p.model.value<1||!Number.isInteger(p.stage)||p.stage<0||p.stage>5||!Array.isArray(p.chat)||p.chat.some(x=>typeof x!=='string')||!Number.isInteger(p.price)||p.price<1||!Number.isInteger(p.speaker)||!cfg.names[p.speaker]||!Number.isInteger(p.buyer)||!cfg.names[p.buyer]||!Number.isInteger(p.hue)||!colors[p.hue]))throw Error('Предмет')
 if(new Set(s.lots.map(p=>p.id)).size!==s.lots.length||s.lots.filter(p=>p.stage==1||p.stage==4).length>1)throw Error('Бронь')
 for(const field of ['refresh','serial','profit','seed','reputation','skill','sold','jacket'])if(!Number.isSafeInteger(s[field]))throw Error('Состояние')
 if(s.refresh<s.minute-30||s.refresh>s.minute+30||!coats[s.jacket])throw Error('Время')
 s=Object.assign(new Run(),s)
 s.lots=s.lots.map(p=>Object.assign(new Lot(),p))
 Upgrade(s)
 if(!Number.isSafeInteger(s.seconds)||s.seconds<0||s.lots.some(p=>![0,1,2,3].includes(p.part)||!Number.isSafeInteger(p.work)||p.work<0||p.work>9||p.fault>5||p.fault< -1))throw Error('Сохранение')
 return s
}
function readSlot(i){
 for(const k of [key(i),key(i).replace('v2-','v1-')])for(const suffix of ['','-bak']){
  try{const raw=inMemory[k+suffix]||localStorage.getItem(k+suffix);if(raw)return decode(raw)}catch(e){}
 }
 return null
}
function save(i=0){
 if(!run)return false
 const raw=JSON.stringify(run)
 inMemory[key(i)]=raw
 try{
  const old=localStorage.getItem(key(i))
  if(old){try{decode(old);localStorage.setItem(key(i)+'-bak',old)}catch(e){}}
  localStorage.setItem(key(i),raw);return true
 }catch(e){
  if(i||!saveWarn)notice('Память браузера недоступна. Скачай сохранение через паузу.')
  saveWarn=true;return false
 }
}
function load(s){
 if(!s){notice('Сохранение недоступно');return}
 Restore(s,layout);run=s;secondBank=0;lot=null;pc=false;query='';page=sort=0;cheap=fav=messages=false;clock=0
 save();go(s.intro?'call':'world')
}
function go(next,remember=false){
 if(remember)prev=view
 if(next==='world'||next==='menu')pc=false
 if(next==='pause'||next==='world')save()
 if(next!=='boot')clearTimeout(bootTimer)
 view=next;musicSync();drag=null;held={};lastDraw=-1;render()
}
function render(){
 let content
 switch(view){
  case 'menu':content=home();break
  case 'world':content=worldHud();break
  case 'market':content=market();break
  case 'detail':content=detail(lot);break
  case 'inspect':case 'fix':content=inspect(lot,view==='fix');break
  case 'ad':content=ad(lot);break
  case 'inbox':content=inbox(lot);break
  case 'settle':case 'done':content=settle(lot,view==='done');break
  default:content=other()
 }
 root.innerHTML=content
 if(view==='market')results()
 if(view==='calc')calcNet()
 if($('feed'))$('feed').scrollTop=$('feed').scrollHeight
 if(!draw){
  const name=!run?'menu':run.yard?Appointment(run)?'meeting':'menu':'home'
  canvas.style.backgroundImage='url("data:image/jpeg;base64,'+fallback[name]+'")'
 }
 if(view==='world')pins(viewCam(0))
}
function back(){
 if(view==='menu')return
 if(!run){go('menu');return}
 if(view==='call'){act('accept');return}
 if(view==='world'){go('pause');return}
 if(['saves','stats','settings'].includes(view)){go(['phone','bag'].includes(prev)?prev:'pause');return}
 go(({group:'phone',calc:'phone',detail:'market',fix:'bag',ad:'bag',inbox:'bag',inspect:'world',settle:'world'})[view]||'world')
}
function pass(n){
 const before=run.minute
 Advance(run,db,cfg,n)
 if(view==='detail'&&!Active(run,lot)){go('market');notice('Лот забрал другой покупатель.');return}
 if(view==='market'&&Math.floor(run.minute/30)!==Math.floor(before/30))results()
 if($('clock'))$('clock').textContent=shortClock()
}
function door(){Door(run);pass(2)}
function near(){
 if(run.wheel)return 'car'
 const arr=areaSpots().map(k=>[k,Math.hypot(run.x-spots[k][0],run.z-spots[k][2])]).sort((a,b)=>a[1]-b[1])
 return arr[0][1]<(run.yard?(arr[0][0]==='car'?4.2:3.52):1.88)?arr[0][0]:null
}
function visit(k){
 pc=false
 if(!k)return notice('Подойди ближе или нажми Q')
 if(run.wheel&&k!=='car')return notice('Сначала выйди из УАЗа по E')
 if(!['pc','bench','out','sofa','guest','inside','dad'].includes(k))return enterPlace(k)
 if(k==='out'||k==='inside'){
  if(run.yard!==(k==='out'))door()
  go('world');return
 }
 if(run.yard!==['guest','dad'].includes(k))door()
 const [x,z,a,p]=({pc:[-.58,1.08,-.24,-.26],bench:[2,1.04,0,-.35],guest:[-3.28,-1.47,0,-.16],sofa:[-1.6,-.98,-1.54,-.3],dad:[.28,-4.58,0,-.1]})[k]
 run.x=x;run.z=z;run.yaw=a;run.pitch=p;save()
 if(k==='pc'){
  pc=true;go('boot');tone(350,.35);tone(550,.4,.03,.25)
  bootTimer=setTimeout(()=>{if(view==='boot')go('market')},1300);return
 }
 if(k==='guest'){
  lot=Appointment(run)
  if(!lot){go('world');notice('Назначь встречу в телефоне.');return}
  go(lot.stage===1?'inspect':'settle');return
 }
 if(k==='sofa'){pass(120);go('world');notice('Прошло два часа');return}
 go(k)
}
function act(cmd){
 const [action,arg]=cmd.split(':'),num=Number(arg),find=id=>run.lots.find(p=>p.id===id)
 if(action!=='audio')tone()
 if(districtAct(action,arg,num,find))return
 switch(action){
  case 'back':back();return
  case 'close':go(run?'world':'menu');return
  case 'menu':save();run=null;lot=null;go('menu');return
  case 'new':load(Start(db,cfg,Math.floor(Math.random()*999998)+1,nickname.trim()||'Иван',coat));tone(530,.26);tone(740,.2,.04,.22);return
  case 'load0':case 'load1':load(readSlot(+action.slice(-1)));return
  case 'save':if(save(1))notice('Игра сохранена');if(view==='saves')render();return
  case 'import':$('restore').click();return
  case 'export':{
    const blob=new Blob([JSON.stringify(run)],{type:'application/json'}),url=URL.createObjectURL(blob)
    const a=document.createElement('a');a.href=url;a.download='Orenburg-D'+(Math.floor(run.minute/1440)+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return
  }
  case 'audio':sound=!sound;musicSync();tone(580,.17);prefs();render();return
  case 'quality':quality=num;lastDraw=-1;prefs();render();return
  case 'coat':coat=num;render();return
  case 'accept':run.intro=false;go('world');return
  case 'startMarket':run.intro=false;save();act('lead');return
  case 'lead':if(find(1)?.stage===0&&find(1).patience>0)act('detail:1');else go('market');return
  case 'use':visit(near());return
  case 'visit':visit(arg);return
  case 'wait':pass(30);save();render();return
  case 'shift':
   if(!pc||!Shift(run,db,cfg))notice('Новая смена доступна через полчаса, если у тебя меньше 3 000 ₽.')
   else {save();render();notice('Таблица готова. Получено 900 ₽.')}return
  case 'dialogs':case 'saved':
   query='';cheap=false;messages=action==='dialogs';fav=action==='saved';page=0;go('market');return
  case 'reset':cheap=fav=messages=false;query='';page=sort=0;render();return
  case 'cheap':case 'favorites':case 'messages':
   if(action==='cheap')cheap=!cheap
   if(action==='favorites')fav=!fav
   if(action==='messages')messages=!messages
   page=0;render();return
  case 'next':case 'prev':page+=action==='next'?1:-1;render();return
  case 'star':{
    const p=find(num);if(!p)return
    p.favorite=!p.favorite;save()
    if(view==='market')results();else render()
    return
  }
  case 'detail':lot=find(num);if(!lot||lot.stage>1){go('market');return}go('detail');return
  case 'chat':case 'msg':{
    const text=action==='chat'?$('chat').value.trim():['Что по состоянию?','Есть коробка?','Заберу за '+Pct(lot.price,90)][num]
    if(!text)return
    Reply(run,lot,cfg,text);pass(2);save();render();tone(510,.14,.026,.13);return
  }
  case 'reserve':
   if(!Reserve(run,lot))return notice('Уже есть встреча. Заверши её у лавочки.')
   save();render();notice('Телефон отложен. Тебя ждут во дворе.');return
  case 'cancel':if(Cancel(run,lot)){save();go('market')}return
  case 'test':if(Scan(run,lot,num)){save();render();tone(Known(lot)?240:758,.126)}return
  case 'rebate':if(Rebate(run,lot)){save();render();notice('Новая цена '+rub(lot.price))}return
  case 'buy':
   if(!Buy(run,lot,db,cfg))return notice('Недостаточно денег или встреча уже закрыта.')
   save();go('bag');notice('Куплено за '+rub(lot.paid));return
  case 'fix':{
   const p=find(num);if(p?.stage!==2)return
   lot=p;toolID=0;visit('bench');go('fix');return
  }
  case 'ad':
   lot=find(num);if(!lot||![2,3].includes(lot.stage))return
   asking=lot.ask||Value(cfg,lot);copy=lot.text||'Встреча во дворе. Дам всё проверить.';honest=lot.disclosed;go('ad');return
  case 'honest':honest=!!num;render();return
  case 'post':
   if(!Number.isSafeInteger(+asking)||!Post(run,lot,cfg,+asking,honest,copy))return notice('Укажи целую цену от 50 до 5 000 000 ₽.')
   save();go('inbox');return
  case 'inbox':lot=find(num);if(lot?.stage===3)go('inbox');return
  case 'withdraw':if(Withdraw(run,lot)){save();go('bag')}return
  case 'meet':
   if(Meet(run,lot)){save();go('world');notice('Договорились. Покупатель ждёт у лавочки.')}
   else notice('Сначала заверши встречу у лавочки.')
   return
  case 'keep':if(Cancel(run,lot)){Withdraw(run,lot);save();go('bag')}return
  case 'sell':
   if(!Sell(run,lot))return
   run.achieved=run.achieved||run.cash>=cfg.target
   pass(10);save();go('done')
   ;[392,494,587,784].forEach((f,i)=>tone(f,.29,.032,.088*i));return
  default:go(action,['settings','saves','stats'].includes(action));return
 }
}
root.addEventListener('click',e=>{const btn=e.target.closest('button[data-a]');if(btn)act(btn.dataset.a)})
root.addEventListener('input',e=>{
 const v=e.target.value
 switch(e.target.id){
  case 'calc0':case 'calc1':case 'calc2':calcNet();break
  case 'nickname':nickname=v;$('avatar').textContent=v.slice(0,1).toUpperCase();break
  case 'search':query=v;page=0;results();break
  case 'sort':sort=+v;page=0;results();break
  case 'sens':sens=+v;prefs();break
  case 'spin':root.querySelector('.phoneShape').style.setProperty('--spin',v+'deg');break
  case 'description':copy=v;break
  case 'ask':asking=v;$('margin').textContent=plus((+v||0)-lot.paid-lot.spent);$('margin').className=+v<lot.paid+lot.spent?'red':'green';break
 }
})
$('restore').addEventListener('change',async e=>{
 try{
  const file=e.target.files[0];if(!file)return
  if(file.size>16000000)throw Error()
  load(decode(await file.text()));notice('Сохранение загружено')
 }catch(e){notice('Не удалось открыть сохранение первой главы.')}
 finally{$('restore').value=''}
})
function keyDown(e){
 if(e.code==='Escape'){if(!e.repeat)back();return}
 if(e.target.tagName==='INPUT'){
  if(e.code==='Enter'&&e.target.id==='chat')act('chat')
  if(e.code==='Enter'&&e.target.id==='nickname')act('new')
  return
 }
 if(view==='fix'&&lot.work===9&&e.code==='Space'){e.preventDefault();if(!e.repeat)act('zone:12');return}
 if(view==='map'&&e.code==='KeyQ'&&!e.repeat){back();return}
 if(view!=='world')return
 if(e.code==='Tab'||e.code==='Space')e.preventDefault()
 if(e.repeat)return
 held[e.code]=true
 if(run.boss===1){if(e.code==='KeyG')act('peace:1');if(e.code==='KeyH')act('peace:2');return}
 if(run.wheel&& !['KeyQ','KeyP','KeyE'].includes(e.code))return
 const action={Tab:'phone',KeyM:'market',KeyE:'use',KeyQ:'map',KeyI:'bag',KeyP:'pause'}[e.code]
 if(action)act(action)
}
window.addEventListener('keydown',keyDown)
window.addEventListener('keyup',e=>held[e.code]=false)
window.addEventListener('blur',()=>{held={};drag=null;save()})
window.addEventListener('pagehide',()=>save())
document.addEventListener('visibilitychange',()=>{held={};lastTick=0;musicSync();if(document.hidden)save()})
root.addEventListener('pointerdown',e=>{
 const k=e.target.dataset.key
 if(k){e.target.setPointerCapture(e.pointerId);held[k]=true;e.preventDefault()}
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,e=>{if(e.target.dataset.key)held[e.target.dataset.key]=false})
canvas.addEventListener('pointerdown',e=>{
 if(view==='world'){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
})
canvas.addEventListener('pointermove',e=>{
 if(drag&&view==='world'&&draw){
  run.yaw+=(e.clientX-drag[0])*.005*sens
  run.pitch=Math.max(-1.28,Math.min(1.22,run.pitch-(e.clientY-drag[1])*.005*sens))
  drag=[e.clientX,e.clientY]
 }
})
canvas.addEventListener('lostpointercapture',()=>drag=null)
const axis=(a,b)=>Number(!!held[a])-Number(!!held[b])
function walk(dt){
 if(run.wheel)return Drive(run,layout,dt,axis('KeyW','KeyS'),axis('KeyD','KeyA'),!!held.Space)
 if(run.boss===1&&run.chaseMs<3700)return
 run.yaw+=axis('ArrowRight','ArrowLeft')*dt*2
 run.pitch=Math.max(-1.28,Math.min(1.22,run.pitch+axis('ArrowUp','ArrowDown')*dt*2))
 let u=axis('KeyD','KeyA'),v=axis('KeyW','KeyS')
 if(!u&&!v)return
 const step=dt*((held.ShiftLeft||held.ShiftRight)?(run.unlocked?6.16:5.5):3.1)/Math.hypot(u,v)
 const dx=(u*Math.cos(run.yaw)+v*Math.sin(run.yaw))*step,dz=(v*Math.cos(run.yaw)-u*Math.sin(run.yaw))*step
 Move(run,layout,dx,dz)
}
function viewCam(t){
 if(!run)return camera(.26*Math.sin(t*.21),1.43,-7.65,innerWidth<innerHeight?.22:-.035,.112,innerWidth<innerHeight?1.32:1.77,false)
 if(run.wheel){
  let r=7.6
  for(let d=2;d<=7.6;d+=.3)if(layout.yard.some(b=>Math.abs(run.x-Math.sin(run.carYaw)*d-b.x)<b.w/2+.24&&Math.abs(run.z-Math.cos(run.carYaw)*d-b.z)<b.d/2+.24)){r=Math.max(2.4,d-.46);break}
  return camera(run.x-r*Math.sin(run.carYaw),3.7+(7.6-r)*.36,run.z-r*Math.cos(run.carYaw),run.carYaw,-.254-(7.6-r)*.094,1.52,false,!!Appointment(run))
 }
 if(run.boss===1&&run.chaseMs<3700)return camera(-45,1.37,23+Math.min(4,run.chaseMs*.0017),0,.06,2.1,false)
 if(pc)return camera(-.94,1.296,1.59,0,-.103,1.96,true)
 return camera(run.x,1.58,run.z,run.yaw,run.pitch,1.43,!run.yard,!!Appointment(run))
}
function pins(cam){
 if(run.boss===1)return chaseUI()
 refreshNav()
 if(run.wheel)return
 for(const key of areaSpots()){
  const elem=$('pin-'+key),pt=project(cam,...spots[key].slice(0,3))
  if(!elem)continue
  if(!draw||!pt||run.yard&&Math.hypot(run.x-spots[key][0],run.z-spots[key][2])>13||pt[0]<63||pt[0]>innerWidth-63||pt[1]<120||pt[1]>innerHeight-115)elem.style.display='none'
  else {elem.style.display='block';elem.style.left=pt[0]+'px';elem.style.top=pt[1]+'px'}
 }
 const spot=near()
 if($('use'))$('use').textContent=spot?'E  ·  '+spots[spot][3]:''
}
function frame(ms){
 const elapsed=lastTick&&!document.hidden?Math.min((ms-lastTick)*.001,1):0;lastTick=ms
 const dt=Math.min(.09,elapsed)
 if(run&&!['pause','settings','saves','stats','call','done','outcome'].includes(view)){
  clock+=elapsed;secondBank+=elapsed
  if(secondBank>=1){secondBank-=1;tickDistrict()}
  if(clock>=4){clock-=4;pass(1);if(run.minute%6===0)save()}
 }
 if(view==='fix'&&lot.work===9&&$('needle')){
  needle=Math.round(50+48*Math.sin(ms*.0033))
  $('needle').style.left=needle+'%'
 }
 if(view==='world'){
  walk(dt)
  if(run.boss===1&&Pursue(run,Math.round(dt*1000))!==1)finishChase()
 }
 const period=view==='world'?1000/65:!run?1000/30:1000/10
 if(lastDraw<0||ms-lastDraw>=period){
  const cam=viewCam(ms/1000)
  if(draw)draw(cam,ms*.001,quality)
  if(view==='world')pins(cam)
  lastDraw=ms
 }
 requestAnimationFrame(frame)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;render();notice('Графика переключена на режим без WebGL.')})
render();requestAnimationFrame(frame)

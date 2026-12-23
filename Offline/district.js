let focusPoint=6,focusFilter='all',targetDoor=null,doorReply='',toolID=0,secondBank=0,needle=0
let bgTrack=null,trackID=''
const colorsMap={boss:'#ff795d',friend:'#7de3bd',service:'#ffca44',base:'#9bcaff',park:'#86d4f4'}
const getPOIs=()=>[...layout.points,{id:'car',name:'УАЗ Патриот',shortName:'УАЗ',kind:'service',info:'W и S — газ и задний ход, A и D — руль. Пробел — тормоз. E — выйти.',x:run.parkX,z:run.parkZ,label:'Сесть за руль'}]
const townX=()=>run.yard?run.x:-3,townZ=()=>run.yard?run.z:-9.3
const distText=p=>Math.round(Math.hypot(p.x-townX(),p.z-townZ()))+' м'
const poiByID=k=>getPOIs().find(p=>p.id===k)
const wx=x=>4*(x+97),wz=z=>4*(83-z)
function roadPlan(){
 return `<rect width="776" height="604" rx="8" fill="#192732"/><path d="M0 568 L776 568 V604 H0Z" fill="#214358"/>
 <path stroke="#46768c" stroke-width="2" d="M0 569 H776"/>
 <g stroke="#354655" stroke-width="31">${layout.roadsX.map(x=>`<path d="M${wx(x)} 0V565"/>`).join('')}${layout.roadsZ.map(z=>`<path d="M0 ${wz(z)}H776"/>`).join('')}</g>
 <g stroke="#617283" stroke-width="1.2" stroke-dasharray="6 7">${layout.roadsX.map(x=>`<path d="M${wx(x)} 0V565"/>`).join('')}${layout.roadsZ.map(z=>`<path d="M0 ${wz(z)}H776"/>`).join('')}</g>
 <g fill="#455668" stroke="#718192" stroke-width="1.5">${layout.yard.filter(b=>b.w>=.8).map(q=>`<rect x="${wx(q.x-q.w/2)}" y="${wz(q.z+q.d/2)}" width="${4*q.w}" height="${4*q.d}" rx="2"/>`).join('')}</g>
 <g fill="#293f3c">${layout.yard.filter(b=>b.w<.8).map(q=>`<circle cx="${wx(q.x)}" cy="${wz(q.z)}" r="8"/>`).join('')}</g>
 <text x="620" y="592" fill="#84c2d7" font-size="13" letter-spacing="5">УРАЛ</text>`
}
const plan=roadPlan()
function mapPage(){
 const places=getPOIs(),p=places[focusPoint]||places[6]
 const filter=focusFilter,visible=places.map((q,i)=>({...q,i})).filter(q=>filter==='all'||filter===q.kind)
 let connectors='',dots=''
 for(const q of visible){
   const x=wx(q.x),y=wz(q.z),c=colorsMap[q.kind],chosen=q.id===p.id
   const [dx,dz]=({inside:[-55,34],guest:[-60,-23],dad:[64,-34],car:[58,19],parts:[0,12],gleb:[0,-6],river:[0,-9],san:[3,0],sol:[-3,0]})[q.id]||[0,0]
   const X=Math.max(50,Math.min(726,x+dx)),Y=Math.max(47,Math.min(553,y+dz))
   connectors+=`<path stroke="${c}" stroke-width="1.5" d="M${x} ${y}L${X} ${Y}"/><circle cx="${x}" cy="${y}" r="4.3" fill="${c}"/>`
   dots+=b('pin:'+q.i,q.shortName,'mark '+(chosen?'selected':''),`style="--glow:${c};left:${X/7.76}%;top:${Y/6.04}%" aria-label="${q.name}"`)
 }
 const playerX=wx(townX()),playerY=wz(townZ())
 return win(`<div class="atlas"><div class="citymap"><svg viewBox="0 0 776 604">${plan}
 <path d="M${playerX} ${playerY}L${wx(p.x)} ${wz(p.z)}" stroke="#fff1b7" stroke-width="2.3" stroke-dasharray="4 6"/>
 ${connectors}<g transform="translate(${playerX} ${playerY}) rotate(${run.yaw*57.2958})"><circle r="11" fill="#515dff" stroke="white" stroke-width="2"/><path d="M0 -9L6 6L0 3L-6 6Z" fill="#ffffff"/></g></svg>${dots}</div>
 <div class="stack legend"><div class="caps gold">Оренбург · 56</div>
 <div class="switches">${[['all','Все'],['friend','Друзья'],['boss','Гамлет'],['service','Сервисы'],['base','Двор'],['park','Прогулка']].map(([id,t])=>b('filter:'+id,t,filter===id?'active':'')).join('')}</div>
 <div class="block stack"><div class="spread"><b style="color:${colorsMap[p.kind]}">${distText(p)}</b><small>${run.yard?'На улице':'Ты дома'}</small></div><h3>${p.name}</h3><span class="muted">${p.info}</span>
 ${run.wheel?primary('use','Выйти из машины'):primary('travel:'+places.indexOf(p),p.id==='inside'?'Зайти домой':'Перейти к месту')}${b('track:'+focusPoint,run.target===focusPoint?'Убрать метку':'Поставить метку')}</div>
 <div class="switches">${run.wheel?'':[['pc','ПК'],['bench','Верстак'],['sofa','Отдых'],['out','Во двор']].map(([k,t])=>b('visit:'+k,t)).join('')}</div>
 <small>Белая стрелка — ты. Выбери светящуюся точку. У двери нажми E.</small></div></div>`,'mapwin','КАРТА РАЙОНА')
}
function mapFocus(id){focusFilter='all';focusPoint=getPOIs().findIndex(p=>p.id===id);go('map')}
function warp(p,interact=false){
 if(!p||run.wheel||run.boss===1)return
 if(['inside','guest','dad'].includes(p.id)){visit(p.id);return}
 run.yard=true
 for(const [x,z] of [[0,-2.14],[0,2.4],[-2.8,0],[2.8,0],[0,-3.6],[-1.85,-1.85],[1.85,1.85]]){
  if(Free(run,layout,p.x+x,p.z+z)){
    run.x=p.x+x;run.z=p.z+z;run.pitch=-.085;run.yaw=Math.atan2(-x,-z)
    if(p.id==='river')run.yaw=Math.PI
    run.target=-1;pass(2);go('world')
    if(interact||!draw)visit(p.id)
    return
  }
 }
 notice('Место занято. Поставь метку и подойди немного сбоку.')
}
function enterPlace(k){
 if(k==='car'){
  if(Ride(run,layout)){go('world');notice(run.wheel?'УАЗ · Пробел — тормоз, E — выйти':'Машина на карте')}
  else notice('Подойди к УАЗу ближе.')
  return
 }
 const h=poiByID(k)
 if(!h)return
 if(!Near(run,h.x,h.z,4.2))return mapFocus(k)
 targetDoor=h;doorReply=''
 go(k==='parts'?'parts':'place')
}
function housePage(){
 const p=targetDoor
 return win(`<div class="caps gold">${p.kind==='friend'?'Свои во дворе':'Район · 56'}</div><h2>${p.name}</h2><p class="muted">${p.info}</p>
 ${p.id==='len'?`<div class="spread"><b>Звонки</b><span class="gold">${run.knocks} / 5</span></div><div class="path">${Array.from({length:5},(_,i)=>`<span class="${i<run.knocks?'done':''}"></span>`).join('')}</div>`:''}
 ${doorReply?`<p class="intro bodytext">${esc(doorReply)}</p>`:''}
 ${primary('ring',p.label)}${p.id==='len'&&run.slippers?b('rematch','Повторить погоню без награды'):''}${p.id==='mel'&&run.danceUntil>run.seconds?b('world','Посмотреть танец'):''}
 ${b('map','Карта района','quiet')}`,'smallwin','В ГОСТЯХ')
}
function ordersPage(){
 const orders=run.lots.filter(p=>p.part===1||p.part===2)
 return win(`<h2>Пункт выдачи</h2>${orders.map(p=>`<div class="stack block"><div class="spread"><b>${esc(p.model.name)}</b><small>№ ${p.id}</small></div>${cfg.parts[p.fault]} · ${p.partGrade===1?'Аналог':'Оригинал'} · ${rub(p.service)}
 ${p.part===1?`<span class="gold">Курьер в пути · <span id="eta${p.id}">${p.eta-run.seconds}</span> с</span>`:primary('pickup:'+p.id,'Забрать деталь')}</div>`).join('')||'<p class="muted">Нет заказов. Сделай диагностику телефона на верстаке и выбери деталь.</p>'}
 ${b('visit:bench','К верстаку')}`,'smallwin','ДЕТАЛИ · 56')
}
function orderBox(p){
 if(p.part===1)return `<div class="block stack"><b>${cfg.parts[p.fault]} оплачено · ${rub(p.service)}</b><p class="muted">До ПВЗ осталось <span class="gold" id="eta${p.id}">${p.eta-run.seconds}</span> с. Займись другими делами, я сообщу о доставке.</p>${b('locate:parts','ПВЗ на карте')}</div>`
 if(p.part===2)return `<div class="block stack"><b class="green">Заказ № ${p.id} приехал!</b>${primary('collect','К пункту выдачи')}</div>`
 return `<div class="stack block"><b>${cfg.parts[p.fault]} · заказать</b><div class="half">${[1,2].map(g=>b('order:'+g,`${g===1?'Аналог':'Оригинал'} · ${Transit(run,p,g)} с<br>${rub(PartPrice(run,cfg,p,g))}`)).join('')}</div>
 <small>Оплата сразу. После доставки забери деталь в ПВЗ. Аналог снижает оценку на ${cfg.analogDiscount}%. Оригинал проще калибровать.</small>
 <span class="green">${run.coupon?'Мельников · −20% ':''}${run.ride?'Солома · вдвое быстрее':''}</span></div>`
}
const toolNames=['Отвёртка','Пинцет','Присоска','Новая деталь','Клей','Тестер'],screw='ABCD'
function workPage(p){
 const z=NeededZone(p),i=p.work,t=CalTarget(p),w=Tolerance(run,p)
 const task=i<4?'Выкрути винт '+screw[z]:['Отсоедини шлейф','Сними старый модуль','Установи новый модуль','Подключи шлейф','Нанеси клей по периметру','Останови маркер в зелёной зоне'][i-4]
 const chips=['Экран','АКБ','Камера','Корпус','Динамик','Порт']
 const screws=[0,1,2,3].map(q=>b('zone:'+q,NeededScrews(p).includes(q)?'✓':screw[q],'screw s'+q+(q===z?' now':''))).join('')
 return win(`<div class="workgrid"><div class="pcb">
 ${screws}<div class="circuit">${chips.map((n,j)=>b('zone:'+(5+j),j===p.fault&&i===6?'Пусто':n,'chip c'+j+(5+j===z?' now':''))).join('')}</div>
 ${b('zone:4',i>=5&&i<=7?'Шлейф снят':'Шлейф','flexc'+(z===4?' now':''))}${b('zone:11','Уплотнение','seal'+(z===11?' now':''))}</div>
 <div class="stack"><div class="spread"><b>${esc(p.model.name)}</b><b class="gold">${i+1} / 10</b></div>
 <div class="progressbar"><i style="width:${i*10}%"></i></div><h3>${task}</h3>
 <p class="muted">Выбери инструмент «${toolNames[NeededTool(p)]}», затем нажми на ${i===9?'кнопку калибровки.':'выделенный узел.'}</p>
 <div class="half">${toolNames.map((t,j)=>b('select:'+j,t,toolID===j?'active':'')).join('')}</div>
 ${i===9?`<div class="meter"><div style="left:${t-w}%;width:${2*w}%"></div><i id="needle"></i></div>${primary('zone:12','Калибровать · Пробел')}`:`<div class="block">Замена · ${cfg.parts[p.fault]}<br><small>${p.partGrade===2?'Оригинал':'Аналог'} · оплачено ${rub(p.service)}</small></div>`}
 <small>Ошибки снижают оценку по 2%, максимум на 12%. Сейчас −${p.errors*2}%. ${run.bonus?'Есть страховка от Самфинга.':''} Прогресс сохраняется.</small></div></div>`,'','ВЕРСТАК')
}
function NeededScrews(p){return Array.from({length:Math.min(p.work,4)},(_,work)=>NeededZone({...p,work}))}
function salePage(p){
 const live=Live(run,p)
 return win(`<div class="spread"><h2>Отклики</h2><span class="pill">Просмотры · <span id="views">${p.views}</span></span></div>${specs(p)}
 <div class="block"><div class="spread"><b>Моя цена</b><b>${rub(p.ask)}</b></div><p class="muted">${esc(p.text)}</p></div>
 ${live?`<div class="stack intro"><div class="spread"><strong>${cfg.names[p.buyer]}</strong><span>Ждёт <b id="timer">${p.expires-run.seconds}</b> с</span></div><p class="muted">${BuyerNote(p)}</p><p class="bodytext">«${p.ask>p.offer?'Могу дать '+rub(p.offer)+'. Подойдёт?':'Заберу за '+rub(p.offer)+'. Выходишь?' }»</p>
 <div class="spread"><small>После расходов</small><span class="${p.offer<p.paid+p.spent?'red':'green'} lead">${plus(p.offer-p.paid-p.spent)}</span></div></div>
 ${primary('meet','Договориться о встрече')}<div class="half">${!p.haggled&&p.ask>p.offer?b('counter','Попросить больше'):''}${b('decline','Ждать другого')}</div>`:
 `<div class="callout">${p.response?`Торг · ждём ответа <b id="timer">${p.response-run.seconds}</b> с`:High(p)?`<b class="red">Цена отпугивает покупателей.</b> Попробуй снизить до ${rub(p.ceiling)} ₽ или близко к этому.`:`Покупатели сравнивают цены. Следующая проверка спроса через <b id="timer">${Math.max(0,p.ready-run.seconds)}</b> с.`}</div><small>Можешь гулять по району или искать следующий телефон. Отклик действует 55 секунд.</small>${b('world','Вернуться в игру')}`}
 <div class="row">${b('ad:'+p.id,'Изменить','grow')+b('withdraw','Снять с продажи','quiet grow')}</div>`,'smallwin','МОЯ ПРОДАЖА')
}
function districtAct(key,arg,n,find){
 switch(key){
  case 'pin':focusPoint=n;render();break
  case 'locate':mapFocus(arg);break
  case 'travel':warp(getPOIs()[n]);break
  case 'track':run.target=run.target===n?-1:n;go('world');break
  case 'filter':focusFilter=arg;focusPoint=Math.max(0,getPOIs().findIndex(p=>arg==='all'||p.kind===arg));render();break
  case 'rematch':StartChase(run);go('world');break
  case 'ring':
   doorReply=targetDoor.id==='len'?Knock(run):VisitFriend(run,targetDoor)
   tone(780,.18);tone(570,.32,.034,.2)
   if(run.boss===1){pc=false;go('world')}
   else{save();render()}
   break
  case 'peace':if(Peace(run,n))finishChase();break
  case 'retry':run.boss=0;warp(poiByID('len'),true);break
  case 'resume':run.boss=0;go('world');break
  case 'collect':warp(poiByID('parts'),true);break
  case 'pickup':
   if(Pickup(run,find(n))){save();render();notice('Деталь в рюкзаке. Можно приступать к сборке.')}
   break
  case 'order':
   if(!Order(run,lot,cfg,n))notice('Не хватает денег или заказ уже оформлен.')
   else {save();render();notice('Заказ принят. Таймер идёт, пока ты играешь.')}
   break
  case 'select':toolID=n;render();break
  case 'zone':{
   const result=Work(run,lot,toolID,n,needle)
   if(result===-1)notice('Нужны деталь и домашний верстак.')
   if(result===0){tone(190,.16);notice('Проверь инструмент, узел и точность. Текущий штраф '+lot.errors*2+'%.')}
   if(result===2){pass(25);notice('Собрано! Сделай повторную диагностику.')}
   save();render();break
  }
  case 'counter':Counter(run,lot);save();render();break
  case 'decline':PassBuyer(run,lot);save();render();break
  case 'exitCar':Ride(run,layout);go('world');break
  default:return false
 }
 return true
}
function tickDistrict(){
 Pulse(run,cfg)
 let refresh=false
 const putText=(id,text)=>{if($(id))$(id).textContent=text}
 for(const p of run.lots){
  if(p.stage===2&&p.part===1)putText('eta'+p.id,p.eta-run.seconds)
  if(p.part===2&&p.eta===run.seconds){
   notice('ПВЗ · '+p.model.name+' — деталь приехала!');tone(794,.24);refresh=true
  }
  if(p.stage!==3)continue
  if(p.offer>0&&p.expires===run.seconds+55){
   notice(cfg.names[p.buyer]+' предлагает '+rub(p.offer));tone(660,.21);tone(880,.16,.03,.13);refresh=true
  }
  if(view==='inbox'&&lot===p){
   putText('views',p.views)
   putText('timer',Math.max(0,(p.response||p.expires||p.ready)-run.seconds))
   if(p.offer&&p.haggled&&p.expires===run.seconds+45||!p.offer&&p.ready>run.seconds&&!High(p)&&$('ui').innerHTML.includes('data-a="meet"'))refresh=true
   if(!p.response&&p.offer===0&&$('ui').innerHTML.includes('Торг ·'))refresh=true
  }
 }
 if(refresh){
  save()
  if(['inbox','parts','bag','bench','phone'].includes(view)||view==='fix'&&lot.part===2||view==='world'&&!run.wheel&&run.boss!==1)render()
 }
}
function musicSync(){
 const id=sound&&view!=='pause'&&!document.hidden&&run?.yard?(run.boss===1?'chase':'street'):''
 if(id===trackID)return
 trackID=id
 try{
  if(bgTrack)bgTrack.pause()
  if(!id)return
  bgTrack=new Audio('data:audio/mpeg;base64,'+(id==='chase'?chaseMP3:streetMP3))
  bgTrack.loop=true;bgTrack.volume=id==='chase'?.58:.33;bgTrack.play().catch(()=>{trackID=''})
 }catch{}
}
const controls=()=>`<div class="stick">${['W','A','S','D'].map((k,i)=>`<button data-key="Key${k}">${['↑','←','↓','→'][i]}</button>`).join('')}<button data-key="ShiftLeft">Бег</button></div>`
function radar(){
 return `<button class="radar" data-a="map" aria-label="Открыть карту"><svg viewBox="0 0 196 196"><g id="radarField">${plan}${getPOIs().map(p=>`<circle cx="${wx(p.x)}" cy="${wz(p.z)}" r="5" fill="${colorsMap[p.kind]}" stroke="#16232d" stroke-width="1"/>`).join('')}</g><path id="pointer" d="M98 85L106 108L98 104L90 108Z" fill="#fff" stroke="#28496b" stroke-width="2"/></svg><span>Q</span></button>`
}
function navLayer(){
 return (run.yard?radar():'')+`<div id="route" class="route"></div>`
}
function refreshNav(){
 if(!run)return
 const dest=getPOIs()[run.target]
 if($('radarField')){
  $('radarField').setAttribute('transform',`translate(${98-wx(run.x)} ${98-wz(run.z)})`)
  $('pointer').setAttribute('transform',`rotate(${run.yaw*57.2958},98,98)`)
 }
 if($('route')&&dest){
  const angle=Math.atan2(dest.x-townX(),dest.z-townZ())-run.yaw
  $('route').innerHTML=`<span style="transform:rotate(${angle}rad)">↑</span>${dest.shortName} · ${distText(dest)}${!run.yard?' · выйди во двор':''}`
 }
 if($('speed'))$('speed').textContent=Math.round(Math.abs(run.speed)*3.6)+' км/ч   ·   '+run.gas+' л'
}
function driveHUD(){
 return navLayer()+`<div class="hud topLeft"><div class="caps gold">УАЗ Патриот</div><div class="money" id="speed"></div></div><div class="tip">W / S — ход &nbsp; · &nbsp; A / D — руль &nbsp; · &nbsp; Пробел — тормоз</div><nav class="dock hud">${b('exitCar','E · Выйти')+b('map','Q · Карта')+b('pause','Esc · Пауза')}</nav>`+controls()
}
function chaseHUD(){
 return `<div class="bossBar hud"><div class="spread"><b>ГАМЛЕТ</b><span id="remain">30 с</span></div><div class="progressbar"><i id="rage"></i></div><div id="attack">Хранитель двора Лёньки</div></div>
 <div id="cinema"><div>ПРОБУЖДЕНИЕ</div><strong>ГАМЛЕТ</strong><small>ХРАНИТЕЛЬ ДВОРА ЛЁНЬКИ</small></div>
 <div class="pursuit"><svg viewBox="0 0 320 200"><rect x="10" y="10" width="300" height="180" rx="8" fill="#131623e0" stroke="#edbe80" stroke-width="2"/><circle id="hunts" r="11" fill="#ff6956"/><path id="runner" d="M0 -12L9 10L0 6L-9 10Z" fill="#7efdd0"/></svg><small>Ты — зелёная стрелка</small></div>
 <nav class="dock hud">${run.snacks?b('peace:1','G · Угостить'):''}${run.invitation?b('peace:2','H · Позвать в гости'):''}${b('pause','Esc · Пауза')}</nav>
 <div class="tip">Держись 30 секунд · Shift + WASD — беги по кругу, не выходя из двора</div>`+controls()
}
function chaseUI(){
 if(!$('remain'))return
 let m=run.chaseMs
 $('cinema').style.display=m<3700?'block':'none'
 $('rage').style.width=(1-m/30000)*100+'%'
 $('remain').textContent=Math.ceil((30000-m)/1000)+' с'
 $('attack').textContent=m<3700?'Приготовься бежать!':m%7100>5600?'Легендарный спринт':m>22500?'Сейчас позвоню родителям!':m>12000?'Я всё вижу!':'Уходи от Гамлета!'
 const x=v=>10+10*(60+v),z=v=>10+10*(36-v)
 $('runner').setAttribute('transform',`translate(${x(run.x)} ${z(run.z)}) rotate(${run.yaw*57.3})`)
 $('hunts').setAttribute('cx',x(run.hunterX));$('hunts').setAttribute('cy',z(run.hunterZ))
}
function finishChase(){save();go('outcome')}
function outcome(){
 const won=run.boss===2
 return win(`<div class="caps gold">Двор Лёньки · Попытка ${run.tries}</div><h2>${won?'Гамлет повержен!':'Гамлет догнал тебя'}</h2><p class="bodytext">${won?'«Ну ладно, заходи. Только не спамь в звонок».':'«Я же сказал, Лёнька занят!»'}</p>
 ${won?'<div class="block stack"><h3 class="green">Авторитет двора</h3>Легендарные тапочки · за первую победу +10 к доверию<br>Теперь можно спокойно заходить к Лёньке.</div>':`<small>Осталось продержаться ${Math.ceil((30000-run.chaseMs)/1000)} с. Попробуй бежать вдоль границ. Можно купить Газяву и Хрумку или зайти к Глебу.</small>${primary('retry','Снова к двери')}${b('locate:shop','Показать магазин')}`}
 ${b('resume','Продолжить игру')}`,'smallwin','ГАМЛЕТ',false)
}

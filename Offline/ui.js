const paths={
  phone:'M8 2h8q3 0 3 3v14q0 3-3 3H8q-3 0-3-3V5q0-3 3-3 M10 18h4',
  bag:'M4 8h16l1 13H3L4 8zm4 1V6a4 4 0 0 1 8 0v3',
  place:'M12 22S4.5 14.5 4.5 9.5a7.5 7.5 0 0 1 15 0C19.5 14.5 12 22 12 22z M15 9.5a3 3 0 1 1-6 0a3 3 0 0 1 6 0',
  menu:'M4 6h16M4 12h16M4 18h16',arrow:'M3 12h17m-6-6 6 6-6 6',back:'M21 12H4m6-6-6 6 6 6',
  computer:'M3 4h18v13H3z M12 17v4 M7 21h10',cross:'M6 6l12 12M18 6 6 18',down:'M4 8l8 8 8-8',
  tools:'M12 8a6 6 0 0 1 7-6l-4 4 3 3 4-4a6 6 0 0 1-7 7l-9 9a2 2 0 1 1-3-3l9-9z',
  star:'m12 2 3.2 6.5 7.3 1-5.3 5.1 1.3 7.2-6.5-3.4-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z',
  chart:'M4 20V10m8 10V4m8 16v-7',save:'M3 3h14l4 4v14H3zM8 3v6h8V3M7 21v-8h10v8',
  settings:'M3 6h6m4 0h8M3 17h11m4 0h3M9 4h4v4H9zM14 15h4v4h-4z',
  speaker:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  muted:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',play:'M6 3l14 9-14 9z',
  add:'M12 4v16M4 12h16',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  home:'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7',
  check:'M4 13l5 5L20 6',chat:'M3 4h18v13H9l-6 4zM7 9h10M7 13h7'
}
const ic=key=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`
const b=(act,title,cls='',attrs='')=>`<button type="button" class="${cls}" data-a="${act}" ${attrs}>${title}</button>`
const primary=(a,t)=>b(a,t,'primary')
const closeButton=(a,i,label)=>b(a,ic(i),'icon',`aria-label="${label}" title="${label}"`)
const esc=x=>String(x??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[k])
const rub=x=>new Intl.NumberFormat('ru-RU').format(x)+' ₽'
const plus=x=>(x>0?'+':'')+rub(x)
const timeText=n=>`${String(Math.floor(n/60)%24).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`
const shortClock=()=>`День ${Math.floor(run.minute/1440)+1} · ${timeText(run.minute)}`
const colors=['#343748','#b7b0a7','#87b4a9','#9b7aaf','#5382bd','#c66b53','#bb985e','#75545d']
const coats=['#f7b939','#77afff','#74d9b7']
const photo=(p,large=false,badge='')=>{
 const style=p.model.brand=='Apple'?'dual':p.model.brand=='Sony'?'':p.id%2?'rounded':'dual'
 return `<div class="photo ${large?'large':''}" style="--h:${(199+p.hue*29+p.id*47)%360};--finish:${colors[p.hue]};--angle:${large?'-6':(p.id%2?'-13':'13')}deg">
 <div class="phoneShape"><div class="backplate"><div class="lenses ${style}"><i></i><i></i><i></i></div>${esc(p.model.brand.toUpperCase())}</div><div class="glass">${timeText(run.minute)}</div></div>
 ${badge?`<span class="badge">${badge}</span>`:''}</div>`
}
const win=(body,cl='',name='СВОИ',back=true)=>`<div class="full back"><section class="window ${cl}">
 <header class="bar">${back?closeButton('back','back','Назад'):''}<span class="brand">${name}</span>
 ${run?`<span class="small device">${pc?'Домашний ПК':'Смартфон'}</span><div class="right"><span class="small clock" id="clock">${shortClock()}</span><strong class="gold">${rub(run.cash)}</strong></div>`:'<div class="grow"></div>'}
 ${back?closeButton('close','cross','Закрыть'):''}</header><div class="content stack">${body}</div></section></div>`
function home(){
 const auto=readSlot(0)
 return `<div class="menu full"><div class="menuBody">
 <div class="row"><span class="plate">56</span><span class="caps">Оренбург · Россия</span></div>
 <h1>НАША<br><span class="gold">РАША</span></h1>
 <p>От разбитого телефона до&nbsp;собственного миллиарда</p>
 <div class="stack menuActions">
 ${auto?primary('load0',ic('play')+' Продолжить игру <span class="end">'+ic('arrow')+'</span>'):''}
 ${b('profile',ic(auto?'add':'play')+' Новая игра <span class="end">'+ic('arrow')+'</span>',auto?'':'primary')}
 ${b('saves',ic('save')+' Сохранения')}
 ${b('settings',ic('settings')+' Настройки')}
 </div>
 ${auto?`<small>${esc(auto.name)} &nbsp;·&nbsp; День ${Math.floor(auto.minute/1440)+1} &nbsp;·&nbsp; ${rub(auto.cash)}</small>`:''}
 </div>${b('audio',ic(sound?'speaker':'muted'),'sound','aria-label="Звук"')}
 <div class="stamp">Глава 01 &nbsp; / &nbsp; v0.1<b>ПЕРВАЯ СДЕЛКА</b></div></div>`
}
function profile(){
 return win(`<div class="caps gold">Глава 01 · Первая сделка</div><h2>Кто ты, бизнесмен?</h2>
 <div class="inline"><div id="avatar" class="round" style="background:${coats[coat]};color:#20222b">${esc(nickname.slice(0,1).toUpperCase())}</div><input id="nickname" value="${esc(nickname)}" placeholder="Твоё имя" aria-label="Имя" maxlength="20"></div>
 <div><p class="muted">Цвет куртки в профиле</p></div>
 <div class="row">${coats.map((a,i)=>b('coat:'+i,`<span style="color:${a}">●</span> ${['Охра','Синий','Мята'][i]}${coat==i?' ✓':''}`,'grow')).join('')}</div>
 <div class="block"><div class="caps">Задача на старте</div><div class="kpi gold">15 000 ₽ → 30 000 ₽</div><p class="muted">Найди недооценённый телефон, проверь его и продай с прибылью.</p></div>
 ${readSlot(0)?'<p class="small">Начало игры заменит автосохранение. Ручной слот останется.</p>':''}
 ${primary('new','Начать утро &nbsp;'+ic('arrow'))}`,'smallwin','ПЕРСОНАЖ')
}
function call(dad=false){
 return win(`<div class="intro stack"><div class="row"><div class="round">ДД</div><div><div class="caps gold">${dad?'У гаража':'Входящий звонок'}</div><h3>Батя Дим-Димыч</h3></div></div>
 <p class="bodytext">${dad?'«Масло подлил. Пока тут в моторе целый оркестр, пешком походи. И помни, выручка и прибыль — разные вещи. Учитывай цену деталей».':'«Ну чё, бизнесмен, проснулся? Я тебе Патриот подогнал. Старенький, с характером, пока у гаража постоит. Юра тут нашёл недорогую Xperia. Только глянь, сколько там батареи осталось!»'}</p></div>
 <p class="muted">${dad?'Патриот пока на ремонте. За руль сядем в следующей главе.':'Сосед просит 6 400 ₽. Можешь поторговаться или поискать другой вариант. Встречи проходят у лавочки во дворе.'}</p>
 ${primary('accept',dad?'Увидимся, батя':'Спасибо, батя!')}
 ${dad?'':b('startMarket','Посмотреть объявление Юры','quiet')}`,'smallwin','СВЯЗЬ',false)
}
function goal(){
 const p=Appointment(run)
 if(p)return [p.stage==1?'Осмотри телефон':'Передай телефон',cfg.names[p.stage==1?p.speaker:p.buyer]+' ждёт на встрече во дворе.','visit:guest','К лавочке']
 const own=run.lots.find(x=>x.stage===2)
 if(own)return [own.tests===63&&!Known(own)||own.quality?'Пора продавать':'Загляни на верстак',own.model.name,own.tests===63&&!Known(own)||own.quality?'ad:'+own.id:'fix:'+own.id,own.tests===63&&!Known(own)||own.quality?'Выставить':'Проверить и починить']
 const sale=run.lots.find(x=>x.stage===3)
 if(sale)return ['Проверь отклики',sale.model.name,'inbox:'+sale.id,'К объявлению']
 if(run.cash<3000)return ['Нужны деньги?','Разбери базу объявлений за ПК.','visit:pc','К компьютеру']
 if(!run.sold&&!run.lots.some(x=>x.id===1&&x.stage===0&&x.patience>0))return ['Первая сделка','Сравни цены в свежей подборке.','market','К рынку']
 return [run.achieved?'Цель достигнута':run.sold?'На пути к 30 000 ₽':'Первая сделка',run.sold?'Чистая прибыль '+plus(run.profit):'Юра нашёл Xperia 10 IV за 6 400 ₽.',run.sold?'market':'lead',run.sold?'Открыть рынок':'Смотреть Xperia']
}
const spots={
 pc:[-.94,1.58,2.52,'Компьютер','computer'],bench:[2.15,1.47,2.33,'Верстак','tools'],out:[3.41,1.53,-.52,'Во двор','place'],sofa:[-2.84,1.15,-.91,'Отдохнуть','clock'],
 guest:[-3.28,2.04,.43,'Лавочка','chat'],inside:[-3,1.7,-10.07,'Домой','home'],dad:[.28,2.04,-2.58,'Дим-Димыч','chat']
}
const areaSpots=()=>run.yard?['guest','inside','dad']:['pc','bench','out','sofa']
function worldHud(){
 const [title,sub,act,label]=goal()
 const dock=(act,ico,label,key)=>b(act,`${ic(ico)}${label}<kbd>${key}</kbd>`)
 return `<div id="tags">${areaSpots().map(key=>b('visit:'+key,ic(spots[key][4])+' '+spots[key][3],'pin','id="pin-'+key+'" style="display:none"')).join('')}</div>
 <div class="topLeft hud"><div class="inline small">${ic('place')} ${run.yard?'Двор':'Квартира'} &nbsp;·&nbsp; 56</div>
 <div class="money">${rub(run.cash)}</div><small id="clock">${shortClock()}</small></div>
 <div class="quest hud"><div class="caps gold">${title}</div><p>${esc(sub)}</p>${primary(act,label+' &nbsp;'+ic('arrow'))}</div>
 <span class="aim"></span><button class="proximity primary" data-a="use" id="use"></button>
 <div class="tip">${draw?'WASD — ходить &nbsp; · &nbsp; Зажми мышь для обзора &nbsp; · &nbsp; Е — действие':'Режим без WebGL · Переходи через «Места»'}</div>
 <nav class="dock hud">${dock('phone','phone','Телефон','Tab')+dock('bag','bag','Мои вещи','I')+dock('map','place','Места','Q')+dock('pause','menu','Пауза','Esc')}</nav>
 ${draw?'<div class="stick">'+['W','A','S','D'].map((k,i)=>`<button data-key="Key${k}">${['↑','←','↓','→'][i]}</button>`).join('')+'</div>':''}`
}
function market(){
 const a=Appointment(run)
 return win(`<div class="spread titleRow"><h2>Рынок телефонов</h2><div class="row">${b('bag',ic('bag')+' Мои вещи')+b('wait','+30 мин','quiet')}</div></div>
 ${pc?`<div class="spread block"><small>i5-3470 &nbsp; / &nbsp; 8 ГБ DDR3 &nbsp; / &nbsp; GTX 750 Ti &nbsp; / &nbsp; HDD 500 ГБ</small>${run.cash<3000?b('shift','Подработка · 900 ₽','primary'):''}</div>`:''}
 ${a?primary('visit:guest','Назначена встреча · '+esc(a.model.name)+' &nbsp;'+ic('arrow')):''}
 <div class="inline"><input id="search" aria-label="Поиск по названию" placeholder="Модель или бренд" maxlength="60" value="${esc(query)}">${closeButton('reset','cross','Сбросить фильтры')}</div>
 <div class="spread chips">${b('cheap','По карману',cheap?'active':'')+b('favorites',ic('star')+' Избранное',fav?'active':'')+b('messages',ic('chat')+' Диалоги',messages?'active':'')}
 <select aria-label="Сортировка" id="sort">${['Подборка','Сначала дешевле','Сначала новые','Больше скидка'].map((title,i)=>`<option value="${i}" ${sort===i?'selected':''}>${title}</option>`).join('')}</select><span class="small" id="count"></span></div>
 <div class="marketGrid" id="results"></div><div id="paging" class="spread"></div>`)
}
function results(){
 const q=query.toLowerCase().trim().replace('айфон','iphone').replace('самсунг','samsung').replace('сяоми','xiaomi').replace('сони','sony').replace('редми','redmi')
 const list=run.lots.filter(p=>p.stage<=1&&(!cheap||p.price<=run.cash)&&(!fav||p.favorite)&&(!messages||p.chat.length)&&p.model.name.toLowerCase().includes(q))
 if(sort===1)list.sort((a,b)=>a.price-b.price)
 if(sort===2)list.sort((a,b)=>b.id-a.id)
 if(sort===3)list.sort((a,b)=>a.price/a.model.value-b.price/b.model.value)
 const last=Math.max(0,Math.ceil(list.length/12)-1)
 page=Math.max(0,Math.min(last,page))
 $('count').textContent=list.length+' из '+cfg.slots
 $('results').innerHTML=list.slice(page*12,page*12+12).map(p=>`<div class="product">
 ${b('detail:'+p.id,photo(p,false,p.stage===1?'Бронь':p.id===1?'От Юры':p.price<p.model.value*.78?'Срочно':'')+`<div class="details"><div class="price">${rub(p.price)}</div><span>${esc(p.model.name)}</span><small>${esc(cfg.districts[p.district])} · ${timeText(p.born)}</small></div>`)}
 ${b('star:'+p.id,p.favorite?'★':ic('star'),'heart '+(p.favorite?'gold':''),'aria-label="Избранное"')}</div>`).join('')||'<p class="muted" style="grid-column:1/-1">Совпадений нет. Попробуй сбросить фильтры или подождать полчаса.</p>'
 $('paging').innerHTML=(page?b('prev',ic('back')+' Назад'):'<span></span>')+`<span class="small">${page+1} / ${last+1}</span>`+(page<last?b('next','Дальше '+ic('arrow')):'<span></span>')
}
function specs(p){
 const m=p.model
 return `<div class="stack"><div class="spread"><h3>${esc(m.name)}</h3><span class="pill">${esc(m.memory.replace('GB',' ГБ'))}</span></div>
 <p class="small">${esc([m.chip,m.screen,m.mah?m.mah+' мА·ч':''].filter(x=>x&&x!='—').join(' · '))}</p>
 <div class="spread"><small>Цена исправного</small><b class="green">${rub(m.value)}</b></div></div>`
}
function detail(p){
 const who=cfg.names[p.speaker]
 return win(`<div class="columns"><div class="stack">${photo(p,true)+specs(p)}
 <div class="spread"><div class="kpi">${rub(p.price)}</div>${b('star:'+p.id,ic('star')+(p.favorite?' Убрать':' Сохранить'),p.favorite?'active':'')}</div>
 <p>${esc(cfg.styles[p.style])} ${esc(Condition(p,cfg))}</p>
 <div class="callout stack"><b class="gold">Bogsony AI</b><p>${esc(Advice(p,cfg))}</p></div></div>
 <div class="stack"><div class="row"><div class="round">${who[0]}</div><div><h3>${who}</h3><small>${cfg.districts[p.district]} · Встреча у подъезда</small></div></div>
 <div class="feed" id="feed">${p.chat.map(x=>`<div class="bubble ${x.startsWith('›')?'mine':''}">${esc(x.replace(/^› /,''))}</div>`).join('')||'<p class="muted">Напиши продавцу или выбери реплику.</p>'}</div>
 ${p.stage===1?primary('visit:guest','К лавочке '+ic('arrow'))+b('cancel','Отменить встречу','quiet'):p.patience===0?b('market','Вернуться к поиску'):
 `<div class="chips">${b('msg:0','Что по состоянию?')+b('msg:1','Есть коробка?')+b('msg:2','Заберу за '+rub(Pct(p.price,90)))}</div>
 <div class="inline"><input id="chat" placeholder="Сообщение или цена в ₽" maxlength="140">${closeButton('chat','arrow','Отправить')}</div>
 ${primary('reserve','Назначить встречу')}<small>Проверишь товар перед оплатой. Бронь бесплатная.</small>`}
 </div></div>`)
}
function bag(bench=false){
 const own=run.lots.filter(p=>p.stage>=2&&p.stage<=4)
 return win(`<div class="spread"><h2>${bench?'Верстак':'Мои вещи'}</h2>${b('market',ic('phone')+' Рынок')}</div>
 ${own.map(p=>`<div class="block stack"><div class="spread"><h3>${esc(p.model.name)}</h3><span class="pill">${['В наличии','На продаже','У лавочки'][p.stage-2]}</span></div>
 <div class="spread"><p class="muted">Вложено ${rub(p.paid+p.spent)}</p><span class="small">${p.quality?'Ремонт выполнен':Known(p)?cfg.faults[p.fault]:p.tests==63?'Всё работает':'Проверка не окончена'}</span></div>
 ${p.stage===2?`<div class="row">${b('fix:'+p.id,ic('tools')+' Проверить и починить','grow')+b('ad:'+p.id,'Выставить','primary grow')}</div>`:p.stage===3?primary('inbox:'+p.id,run.minute>=p.ready?'Отклик от '+cfg.names[p.buyer]:'Перейти к объявлению'):primary('visit:guest','К покупателю')}</div>`).join('')||'<div class="block muted">Пока пусто. Договорись с продавцом и забери телефон у лавочки.</div>'}
 ${Appointment(run)?primary('visit:guest','Назначена встреча · К лавочке'):''}
 ${b('stats','История сделок','quiet')}`,'mid',bench?'МАСТЕРСКАЯ':'ИНВЕНТАРЬ')
}
function inspect(p,fix=false){
 const fault=Known(p),full=p.tests===63
 const check=cfg.checks.map((t,i)=>{
  const checked=!!(p.tests&(1<<i)),fail=checked&&p.fault===i
  return b('test:'+i,'<span>'+t+'</span><span>'+(fail?'Дефект':checked?i==1?p.health+'%':ic('check'):'—')+'</span>','check '+(fail?'failed':checked?'passed':''))
 }).join('')
 let tools=''
 if(fix&&fault){
  if(grade===0)tools=`<div class="stack block"><b>${cfg.parts[p.fault]} · выбери деталь</b><div class="half">${b('grade:1','Аналог<br>'+rub(Cost(cfg,p,1)))+b('grade:2','Оригинал<br>'+rub(Cost(cfg,p,2)))}</div><small>Аналог снизит цену при продаже на ${cfg.analogDiscount}%. Спишем деньги после сборки. ${p.model.parts[p.fault]?'Цена по прайсу деталей.':'Цена по игровой оценке.'}</small></div>`
  else{
   const tasks=['Открой корпус','Установи деталь','Проверь сборку']
   tools=`<div class="stack callout"><div class="path">${tasks.map((v,i)=>`<span class="${i<=step?'done':''}"></span>`).join('')}</div>
   <div class="spread"><b>${step+1}/3 · ${tasks[step]}</b><span class="gold">${rub(Cost(cfg,p,grade))}</span></div>
   <div class="tools">${tasks.map((_,i)=>{let j=(i+p.id)%3;return b('tool:'+j,['Корпус','Деталь','Тестер'][j])}).join('')}</div>${b('grade:0','Сменить деталь','quiet')}</div>`
  }
 }
 return win(`<div class="columns"><div class="stack">${photo(p,true)+specs(p)}
 <div class="inline"><label for="spin" class="small">Повернуть</label><input id="spin" type="range" min="-170" max="190" value="-24"></div>
 <div class="spread"><span>${fix?'Вложено':'Цена продавца'}</span><b class="lead gold">${rub(fix?p.paid+p.spent:p.price)}</b></div>
 <small>${p.boxed?'Коробка и чек в комплекте':'Без коробки'} · ${p.quality?['','Аналог','Оригинал'][p.quality]:'Устройство № '+p.id}</small></div>
 <div class="stack"><div class="spread"><h2>${fix?'Верстак':'Осмотр'}</h2><span class="pill">${fix?'Дома':cfg.names[p.speaker]}</span></div>
 <div class="half">${check}</div>
 ${!full?b('test:6','Проверить всё'):''}
 ${fault?`<div class="callout"><strong class="gold">${cfg.faults[p.fault]}</strong><p>${fix?'Можешь заменить деталь или продать как есть.':'Ремонт от '+rub(Cost(cfg,p,1))+'. '+(p.admitted?'Продавец предупреждал.':'В объявлении об этом ни слова.')}</p></div>`:full?'<p class="green">Все шесть проверок пройдены.</p>':'<p class="small">Нажми на узел, чтобы проверить его.</p>'}
 ${fix?tools+primary('ad:'+p.id,'Выставить на продажу'):`${fault&&!p.discount?b('rebate','Снизить цену за дефект'):''}
 ${p.discount?'<span class="green">Продавец согласился снизить цену.</span>':''}
 ${primary('buy','Купить за '+rub(p.price))+b('cancel','Отказаться от встречи','quiet')}`}
 </div></div>`,'',fix?'РЕМОНТ':'ВСТРЕЧА')
}
function ad(p){
 const hint=Known(p)?cfg.faults[p.fault]:p.quality?'Менялась деталь · '+cfg.parts[p.originalFault]:p.tests===63?'Проверка без замечаний':'Не все функции проверены'
 return win(`<h2>${p.stage===3?'Изменить объявление':'Продать телефон'}</h2>${specs(p)}
 <div class="block stack"><div class="spread"><span class="muted">Покупка и ремонт</span><strong>${rub(p.paid+p.spent)}</strong></div><div class="spread"><span>Если купят по этой цене</span><strong id="margin" class="green">${plus(asking-p.paid-p.spent)}</strong></div></div>
 <label>Моя цена, ₽<input id="ask" type="number" step="50" min="50" max="5000000" value="${esc(asking)}"></label>
 <label>Описание<input id="description" value="${esc(copy)}" maxlength="145"></label>
 <p class="muted">${hint}</p>
 <div class="half">${b('honest:1','Указать состояние',honest?'active':'')+b('honest:0','Умолчать',honest?'':'active')}</div>
 <small>${honest?'Отчёт о состоянии увидит покупатель.':'На встрече покупатель проверит товар. Рискуешь скидкой и репутацией.'}</small>
 ${primary('post','Опубликовать')}`,'smallwin','ОБЪЯВЛЕНИЕ')
}
function inbox(p){
 const wait=p.ready-run.minute
 return win(`<h2>Отклики</h2>${specs(p)}
 <div class="block"><div class="spread"><b>Моя цена</b><b>${rub(p.ask)}</b></div><p class="muted">${esc(p.text)}</p></div>
 ${wait>0?`<p>Объявление опубликовано. Покупатели сравнивают цены.</p>${primary('waitOffer','Подождать отклика · '+wait+' мин')}`:
 `<div class="stack intro"><div class="inline"><span class="round">${cfg.names[p.buyer][0]}</span><b>${cfg.names[p.buyer]}</b></div>
 <p class="bodytext">${p.ask>p.offer?'Дороговато. Могу дать '+rub(p.offer)+'. Подойдёт?':'Заберу за '+rub(p.offer)+'. Могу выйти прямо сейчас.'}</p>
 <div class="spread"><small>После расходов</small><span class="${p.offer<p.paid+p.spent?'red':'green'} lead">${plus(p.offer-p.paid-p.spent)}</span></div></div>
 ${primary('meet','Встретиться у лавочки')}`}
 <div class="row">${b('ad:'+p.id,'Изменить','grow')+b('withdraw','Снять с продажи','quiet grow')}</div>`,'smallwin','МОЯ ПРОДАЖА')
}
function settle(p,done=false){
 const received=done?p.offer:FinalBid(p),net=received-p.paid-p.spent
 return win(`<div class="caps gold">${esc(p.model.name)}</div><h2>${done?'Сделка закрыта':'Покупатель на месте'}</h2>
 ${!done?`<div class="block"><b>${cfg.names[p.buyer]}</b>
 <p class="bodytext">${Misled(p)?'«Есть несоответствие с объявлением. Без скидки не возьму».':'«Всё совпало с описанием. Держи деньги». '}</p>
 ${Misled(p)?'<small class="red">Если согласишься, доверие снизится на 12.</small>':''}</div>`:''}
 <div class="stack block"><div class="spread"><span>Покупка</span><b>−${rub(p.paid)}</b></div>
 <div class="spread"><span>Ремонт</span><b>−${rub(p.spent)}</b></div><div class="spread"><span>Продажа</span><b>${rub(received)}</b></div><hr>
 <div class="spread"><strong>Чистая прибыль</strong><span class="kpi ${net>=0?'green':'red'}">${plus(net)}</span></div></div>
 ${done?`<div class="spread"><b>${run.achieved?'Цель достигнута!':'Капитал'}</b><b>${rub(run.cash)} / 30 000 ₽</b></div>
 <div class="load" style="background:linear-gradient(to right,#7de3bd ${Math.min(100,run.cash/cfg.target*100)}%,#303540 0);margin:0"></div>
 ${primary('market','Искать следующий телефон')+b('visit:inside','Вернуться домой','quiet')}`:primary('sell','Передать телефон за '+rub(received))+b('keep','Оставить себе','quiet')}`,'smallwin','РАСЧЁТ',!done)
}
function other(){
 switch(view){
 case 'phone':return smartphone()
 case 'calc':return calculator()
 case 'group':return chatGroup()
 case 'profile':return profile()
 case 'call':return call()
 case 'dad':return call(true)
 case 'bag':return bag()
 case 'bench':return bag(true)
 case 'boot':return win(`<div class="splash stack"><h2>Доброе утро, ${esc(run.name)}</h2><div class="load"></div><small>Core i5-3470 · 8 ГБ DDR3 · GTX 750 Ti · HDD 500 ГБ</small></div>`,'smallwin','ЗАПУСК ПК')
 case 'map':return win(`<h2>Куда пойдём?</h2><p class="muted">При переходе между квартирой и двором пройдёт две игровые минуты.</p>
 <div class="stack">${['pc','bench',run.yard?'inside':'out','guest','dad','sofa'].map(k=>b('visit:'+k,ic(spots[k][4])+' &nbsp;'+spots[k][3],k==='guest'&&Appointment(run)?'primary':'')).join('')}</div>`,'smallwin','МЕСТА')
 case 'pause':return win(`<div class="inline"><div class="round" style="color:#201e22;background:${coats[run.jacket]}">${esc(run.name[0])}</div><h2>${esc(run.name)}</h2></div>
 ${primary('world','Продолжить игру')+b('save','Сохранить вручную')+b('saves','Сохранения')+b('stats','Статистика и достижения')+b('settings','Настройки')+b('menu','Сохранить и выйти в меню','quiet')}`,'smallwin','ПАУЗА')
 case 'saves':return win(`<h2>Сохранения</h2>${[0,1].map(i=>{
    const f=readSlot(i)
    return `<div class="block stack"><b>${i?'Ручное':'Автоматическое'}</b>${f?`<span>${esc(f.name)} · День ${Math.floor(f.minute/1440)+1} · ${rub(f.cash)}</span>${primary('load'+i,'Загрузить')}`:'<small>Слот свободен</small>'}</div>`
 }).join('')}
 ${run?b('save','Записать в ручной слот')+b('export','Скачать сохранение (.json)'):''}
 ${b('import','Загрузить из файла','quiet')}<p class="small">Слоты привязаны к этому файлу и браузеру. Перед переносом игры скачай своё сохранение через меню паузы.</p>`,'smallwin','ПРОФИЛЬ')
 case 'settings':return win(`<h2>Настройки</h2>
 ${b('audio',ic(sound?'speaker':'muted')+(sound?' Звук включён':' Звук выключен'))}
 <label>Чувствительность обзора<input id="sens" type="range" min=".25" max="2.5" step=".05" value="${sens}"></label>
 <label>Разрешение 3D</label><div class="row">${[.65,1,1.5].map((x,i)=>b('quality:'+x,['Эконом','Обычное','Высокое'][i],x===quality?'active grow':'grow')).join('')}</div>
 <div class="block stack"><b>Управление</b><p class="muted">WASD или экранные стрелки — движение. Тяни мышью или пальцем для обзора. E — действие рядом, Tab — телефон, I — вещи, Q — переходы, Esc — назад. Метки в мире можно нажимать.</p>
 <small>${draw?'WebGL 2 · Трёхмерная сцена':'Без WebGL · Статичные виды и переходы по меткам'}</small></div>${primary('back','Готово')}`,'smallwin','НАША РАША')
 case 'stats':return win(`<h2>Дела идут</h2><div class="half">${[['Продажи',run.sold],['Прибыль',plus(run.profit)],['Ремонты',run.skill],['Доверие',run.reputation+'/100']].map(([k,v])=>`<div class="block"><small>${k}</small><div class="lead">${v}</div></div>`).join('')}</div>
 <div class="caps gold">Достижения</div>
 ${[['Первая сделка',run.sold],['Сам себе мастер',run.skill],['Двойной старт · 30 000 ₽',run.achieved]].map(([k,v])=>`<b class="${v?'green':'muted'}">${v?'✓':'○'} &nbsp; ${k}</b>`).join('')}<hr>
 ${run.lots.filter(x=>x.stage===5).reverse().map(p=>`<div class="spread"><span>${esc(p.model.name)}</span><b>${plus(p.offer-p.paid-p.spent)}</b></div>`).join('')}`,'smallwin','СТАТИСТИКА')
 }
}
function smartphone(){
 const n=run.lots.filter(p=>p.stage===3&&p.ready<=run.minute).length
 const plan=Appointment(run)
 const app=(a,i,t)=>b(a,`<span>${ic(i)}</span>${t}`,'appIcon')
 return win(`<div class="wall stack">
 <div class="spread"><div><div class="caps">Оренбург · День ${Math.floor(run.minute/1440)+1}</div><div class="kpi" style="font-size:45px">${timeText(run.minute)}</div></div><b class="pill">4G ▰▰▰</b></div>
 ${plan?primary('visit:guest',ic('place')+' Встреча у подъезда'):n?primary('bag',ic('chat')+' Новые отклики · '+n):''}
 <div class="apps">
 ${app('market','bag','Рынок')+app('dialogs','chat','Диалоги')+app('saved','star','Избранное')+app('bag','phone','Мои вещи')+app('map','place','Места')+app('calc','add','Калькулятор')+app('stats','chart','Статистика')+app('group','speaker','Свои')+app('settings','settings','Настройки')}
 </div></div>
 <small>Зажми мышь и веди по сцене, чтобы оглядеться. Для быстрого перехода к рынку нажми M.</small>`,'smallwin','СМАРТФОН')
}
function chatGroup(){
 const a=run.lots.find(x=>x.stage===2)
 return win(`<h2>Гараж 56</h2>
 <div class="bubble"><b class="gold">Дим-Димыч</b><p>Ключи пока у меня. Заодно заглядывай в гараж. Там у ребят опять телефон без экрана работает.</p></div>
 <div class="bubble"><b class="green">Самфинг</b><p>Зачем ты говоришь «без экрана»? Он отдельно лежит, отдыхает.</p></div>
 <div class="bubble"><b class="gold">Юра Волков</b><p>${run.sold?'Через знакомых могу найти ещё варианты. Глянь, что появилось, я бы начал с максимальной скидки.':'Пацаны, есть одна темка. Сосед с утра продаёт Xperia. Если забирать сегодня, двигается по цене.'}</p></div>
 <div class="bubble"><b class="green">Bogsony AI</b><p>${a?esc(Advice(a,cfg)):'Камеры у Xperia я, конечно, люблю. Но с включённым автофокусом люблю больше. Обязательно проверь его до покупки.'}</p></div>
 ${b('lead','Посмотреть предложения Юры','primary')+b('visit:dad','К Дим-Димычу')}`,'smallwin','СВОИ')
}
function calculator(){
 const p=run.lots.find(a=>a.stage>=2&&a.stage<=4)
 return win(`<h2>Расчёт сделки</h2><p class="muted">${p?'Подставил суммы для '+esc(p.model.name)+'.':'Прикинь расходы до покупки.'} Значения не влияют на баланс.</p>
 ${[['Покупка',p?.paid??6400],['Ремонт',p?.spent??950],['Продажа',p?.offer||p?.model.value||10400]].map(([k,v],i)=>`<label>${k}, ₽<input type="number" id="calc${i}" min="0" max="5000000" value="${v}"></label>`).join('')}
 <div class="block spread"><b>Прибыль</b><b id="net" class="kpi green"></b></div>${primary('phone','На главный экран')}`,'smallwin','КАЛЬКУЛЯТОР')
}
function calcNet(){
 const [a,b,c]=[0,1,2].map(i=>Number($('calc'+i).value))
 const v=c-a-b
 $('net').className='kpi '+(v<0?'red':'green')
 $('net').textContent=[a,b,c].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=5000000)?plus(v):'Проверь суммы'
}

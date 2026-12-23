function pulse(s,sec){for(let i=0;i<sec;i++)Pulse(s,r)}
function collect(s,p){
 s.yard=true;s.x=42;s.z=22
 assert.ok(!Pickup(s,p));assert.ok(!Post(s,p,r,400,true,''))
 Advance(s,c,r,120);assert.ok(!Pickup(s,p));pulse(s,p.eta-s.seconds);assert.equal(p.part,2)
 s.x=-20;assert.ok(!Pickup(s,p));s.x=42
 assert.ok(Pickup(s,p));assert.ok(!Pickup(s,p))
 assert.equal(Work(s,p,0,NeededZone(p),0),-1)
 s.yard=false;s.x=2;s.z=1.1
 for(let k=0;k<10;k++){
  if(k===9){assert.equal(Work(s,p,5,12,0),0);assert.equal(p.errors,1)}
  assert.equal(Work(s,p,NeededTool(p),NeededZone(p),CalTarget(p)),k===9?2:1)
 }
 assert.equal(p.fault,-1)
}
function arrive(s){s.yard=true;s.x=-3.28;s.z=-1.2}
const s=Start(c,r,56,'Иван',1);
assert.equal(s.cash,15000);assert.equal(s.lots.length,128);assert.ok(new Set(s.lots.map(p=>p.model.code)).size>100)
const p=s.lots[0],other=s.lots[1];
assert.equal(p.model.name,'Sony Xperia 10 IV')
assert.ok(Reply(s,p,r,'За 5800 сегодня заберу').includes('5800'))
assert.equal(p.price,5800);assert.ok(Reserve(s,p));assert.ok(!Reserve(s,other));
assert.ok(!Buy(s,p,c,r));arrive(s);
assert.ok(Scan(s,p,0));assert.ok(!Known(p));assert.ok(Scan(s,p,1));assert.ok(Known(p))
assert.ok(Rebate(s,p));assert.ok(!Rebate(s,p));assert.ok(Buy(s,p,c,r));assert.ok(!Buy(s,p,c,r));
assert.ok(Order(s,p,r,2));assert.ok(!Order(s,p,r,2));collect(s,p);assert.ok(!Order(s,p,r,2));
assert.ok(!Post(s,p,r,-20,true,''));assert.ok(Post(s,p,r,10400,true,'Тест'));assert.ok(!Meet(s,p));
Advance(s,c,r,60);assert.ok(!Meet(s,p));pulse(s,p.ready-s.seconds)
assert.ok(Live(s,p));assert.ok(PassBuyer(s,p));assert.ok(!Live(s,p))
pulse(s,p.ready-s.seconds);assert.ok(Live(s,p));pulse(s,55);assert.ok(!Meet(s,p))
pulse(s,p.ready-s.seconds);assert.ok(Meet(s,p));assert.ok(!Sell(s,p));arrive(s);
let loaded=JSON.parse(JSON.stringify(s)),saved=Appointment(loaded)
assert.equal(saved.id,1);assert.ok(Sell(loaded,saved));assert.ok(!Sell(loaded,saved));
assert.equal(loaded.cash,15000+loaded.profit);assert.ok(loaded.profit>0);
console.log('PASS cycle',saved.paid,saved.spent,saved.offer,loaded.profit,loaded.cash)
const t=Start(c,r,651,'Тест',0);
let count=0;
for(let i=0;i<500;i++){
 const a=t.lots.find(x=>x.stage===0&&x.price<=t.cash&&x.price<=x.model.value*.86);
 if(!a){Advance(t,c,r,60);continue}
 const before=t.cash;
 assert.ok(Reserve(t,a));arrive(t);assert.ok(Scan(t,a,6));Rebate(t,a);
 assert.ok(Buy(t,a,c,r));t.yard=false;
 if(Known(a)&&i%3===0&&Order(t,a,r,i%2+1))collect(t,a);
 assert.ok(Post(t,a,r,Value(r,a),i%4!==0,'Рынок'));
 Advance(t,c,r,34);pulse(t,a.ready-t.seconds);assert.ok(Meet(t,a));arrive(t);
 assert.ok(Sell(t,a));assert.ok(!Sell(t,a));
 assert.equal(t.cash,before-a.paid-a.spent+a.offer);
 assert.equal(t.cash,r.initial+t.profit);
 assert.equal(t.lots.filter(l=>l.stage===0).length,r.slots);
 count++
}
assert.ok(count>100);assert.equal(t.lots.length,new Set(t.lots.map(a=>a.id)).size);
const u=Start(c,r,572,'Б',2),a=u.lots[0];u.cash=0;assert.ok(Reserve(u,a));arrive(u);
assert.ok(!Buy(u,a,c,r));assert.ok(Cancel(u,a));u.yard=false;assert.ok(Shift(u,c,r));assert.ok(!Shift(u,c,r));
console.log('PASS',count,'sales, duplicate transactions, offline save, debt and cooldown');
const rj=Start(c,r,794,'Проверка',1)
const orig=rj.lots[0]
for(let j=0;j<4;j++)Reply(rj,orig,r,'За 1000 заберу')
assert.equal(orig.patience,0);assert.ok(!Reserve(rj,orig))
Advance(rj,c,r,30)
assert.ok(!Active(rj,orig));assert.equal(rj.lots.length,128)
const lie=Start(c,r,356,'Репутация',2),bad=lie.lots[0]
assert.ok(Reserve(lie,bad));arrive(lie);assert.ok(Buy(lie,bad,c,r))
assert.ok(Post(lie,bad,r,10300,false,'Всё отлично'))
assert.ok(!Meet(lie,bad));Advance(lie,c,r,60);if(High(bad))Post(lie,bad,r,Value(r,bad),false,'скрыт')
pulse(lie,bad.ready-lie.seconds);assert.ok(Meet(lie,bad))
assert.ok(Misled(bad));assert.ok(FinalBid(bad)<bad.offer);assert.ok(Sell(lie,bad));assert.equal(lie.reputation,38)
console.log('PASS seller refusal, replacement of retired lot, undisclosed fault and reputation loss')
for(let f=0;f<6;f++){
 const z=Start(c,r,f+1,'Все узлы',0),q=z.lots[0]
 q.fault=q.originalFault=f
 assert.ok(Reserve(z,q));arrive(z)
 assert.ok(Scan(z,q,(f+1)%6));assert.ok(!Known(q));assert.ok(Scan(z,q,f));assert.ok(Known(q))
 assert.ok(Buy(z,q,c,r));z.yard=false;assert.ok(Order(z,q,r,1));collect(z,q);assert.equal(q.quality,1)
 assert.equal(q.fault,-1);assert.equal(q.tests,0)
 assert.ok(Post(z,q,r,10300,true,'Тест'));assert.ok(Withdraw(z,q))
 assert.ok(!Meet(z,q))
}
console.log('PASS six diagnostics, six part replacements and withdrawal')
// An overpriced listing cannot be accelerated by shifting the city clock.
const econ=Start(c,r,1364,'Рынок',1),ad=econ.lots[0]
arrive(econ);assert.ok(Reserve(econ,ad)&&Buy(econ,ad,c,r))
assert.ok(Post(econ,ad,r,999999,true,'дорого'))
pulse(econ,125);assert.ok(High(ad));assert.ok(ad.views>0);assert.ok(!Live(econ,ad))
assert.ok(Post(econ,ad,r,ad.ceiling+400,true,'новая цена'))
Advance(econ,c,r,690);assert.ok(!Meet(econ,ad))
pulse(econ,ad.ready-econ.seconds)
assert.ok(Counter(econ,ad));assert.ok(!Counter(econ,ad));assert.ok(!Meet(econ,ad))
pulse(econ,6);assert.ok(!ad.response)
const old=JSON.parse(JSON.stringify(econ));old.version=1;old.lots[0].offer=7650
Upgrade(old);assert.equal(old.version,2);assert.equal(old.lots[0].ceiling,7650);assert.equal(old.lots[0].ready,16);assert.equal(old.gas,35)
console.log('PASS price ceiling, counter, no time skip, migration v1')
// Traverse the actual collision map at one metre resolution from the yard entrance.
const walker=Start(c,r,700,'Двор',2);Door(walker)
const queue=[[-3,-3]],seen=new Set(['-3,-3'])
for(let i=0;i<queue.length;i++){
 const [x,z]=queue[i]
 for(const [a,b] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
  const k=[a,b].join(',')
  if(seen.has(k)||!Free(walker,l,a,b)||!Free(walker,l,(x+a)/2,(z+b)/2))continue
  seen.add(k);queue.push([a,b])
 }
}
for(const h of l.points)assert.ok(queue.some(([x,z])=>Math.hypot(x-h.x,z-h.z)<2.6),h.name)
assert.ok(queue.length>15000)
walker.x=7;walker.z=-7;assert.ok(Ride(walker,l))
for(let i=0;i<180;i++)Drive(walker,l,.016,1,0,false)
assert.ok(walker.x>12);assert.ok(Ride(walker,l));assert.ok(Free(walker,l,walker.x,walker.z))
console.log('PASS',l.points.length,'reachable map points,',queue.length,'m² on grid, driving and exiting')
const kid=Start(c,r,804,'Движение',1)
kid.yard=true;kid.x=-45;kid.z=34
for(let i=0;i<5;i++) Knock(kid)
assert.equal(kid.boss,1);assert.ok(!Peace(kid,0));assert.ok(!Peace(kid,1))
for(let t=0;t<400;t++)Pursue(kid,25)
assert.equal(kid.boss,3)
function retry(){kid.x=-45;kid.z=34;kid.boss=0;kid.knocks=4;Knock(kid)}
retry()
const gift=JSON.parse(JSON.stringify(kid))
gift.snacks=1;assert.ok(Peace(gift,1));assert.ok(gift.slippers);assert.ok(!Peace(gift,1));assert.equal(gift.snacks,0)
const invite=JSON.parse(JSON.stringify(kid));invite.invitation=1;assert.ok(Peace(invite,2));assert.equal(invite.reputation,60)
const turns=[[-57,21],[-57,34],[-33,34],[-33,21]]
let to=0
for(let t=0;t<1200&&kid.boss===1;t++){
 if(kid.chaseMs>=3700){
  let [x,z]=turns[to],dx=x-kid.x,dz=z-kid.z,d=Math.hypot(dx,dz)
  if(d<.2)to=(to+1)%4
  else Move(kid,l,.1375*dx/d,.1375*dz/d)
 }
 Pursue(kid,25)
}
assert.equal(kid.boss,2);assert.ok(kid.slippers);assert.equal(kid.chaseMs,30000)
console.log('PASS chase, caught, repeat, survival, gift, invitation and one-time reward')

const rep=kid.reputation
kid.x=-45;kid.z=34;StartChase(kid);kid.snacks=1
assert.ok(Peace(kid,1));assert.equal(kid.reputation,rep)
const district=Start(c,r,507,'Друзья',0),device=district.lots[0]
function stopAt(id){
 const h=l.points.find(p=>p.id===id);assert.ok(h)
 district.yard=true;district.x=h.x;district.z=h.z-1
 return VisitFriend(district,h)
}
stopAt('san');const balance=district.cash;stopAt('san');assert.equal(balance,district.cash)
stopAt('mel');stopAt('sol');stopAt('gleb');stopAt('egor');stopAt('samy')
assert.ok(district.invitation&&district.haggler&&district.bonus);assert.equal(district.visitMask,31)
arrive(district);assert.ok(Reserve(district,device));assert.ok(device.price<6400)
assert.ok(Buy(district,device,c,r));assert.ok(Scan(district,device,6))
assert.ok(PartPrice(district,r,device,2)<Cost(r,device,2))
const beforeOrder=district.cash;assert.ok(Order(district,device,r,2));assert.equal(district.cash,beforeOrder-device.service)
assert.ok(device.eta<=20);assert.equal(district.ride+district.coupon,0)
const stored=JSON.parse(JSON.stringify(district));Restore(stored,l)
const owned=stored.lots[0]
pulse(stored,owned.eta-stored.seconds);stored.x=42;stored.z=23;assert.ok(Pickup(stored,owned));Door(stored)
stored.x=2;stored.z=1;assert.equal(Work(stored,owned,1,1,10),0);assert.equal(owned.errors,0);assert.equal(stored.bonus,0)
assert.equal(Work(stored,owned,1,1,10),0);assert.equal(owned.errors,1)
stored.x=2;stored.z=2.3;Restore(stored,l);assert.ok(Free(stored,l,stored.x,stored.z))
console.log('PASS five homes, courier, coupon, audio lesson, discounts, saved delivery and protected repair')


const s=Start(c,r,56,'Иван',1);
assert.equal(s.cash,15000);assert.equal(s.lots.length,128);assert.ok(new Set(s.lots.map(p=>p.model.code)).size>100)
const p=s.lots[0],other=s.lots[1];
assert.equal(p.model.name,'Sony Xperia 10 IV')
assert.ok(Reply(s,p,r,'За 5800 сегодня заберу').includes('5800'))
assert.equal(p.price,5800);assert.ok(Reserve(s,p));assert.ok(!Reserve(s,other));
assert.ok(!Buy(s,p,c,r));s.yard=true;
assert.ok(Scan(s,p,0));assert.ok(!Known(p));assert.ok(Scan(s,p,1));assert.ok(Known(p))
assert.ok(Rebate(s,p));assert.ok(!Rebate(s,p));assert.ok(Buy(s,p,c,r));assert.ok(!Buy(s,p,c,r));
assert.ok(!Repair(s,p,r,2));s.yard=false;assert.ok(Repair(s,p,r,2));assert.ok(!Repair(s,p,r,2));
assert.ok(!Post(s,p,r,-20,true,''));assert.ok(Post(s,p,r,10400,true,'Тест'));assert.ok(!Meet(s,p));
Advance(s,c,r,60);assert.ok(Meet(s,p));assert.ok(!Sell(s,p));s.yard=true;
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
 assert.ok(Reserve(t,a));t.yard=true;assert.ok(Scan(t,a,6));Rebate(t,a);
 assert.ok(Buy(t,a,c,r));t.yard=false;
 if(Known(a)&&i%3===0)Repair(t,a,r,i%2+1);
 assert.ok(Post(t,a,r,a.model.value,i%4!==0,'Рынок'));
 Advance(t,c,r,34);assert.ok(Meet(t,a));t.yard=true;
 assert.ok(Sell(t,a));assert.ok(!Sell(t,a));
 assert.equal(t.cash,before-a.paid-a.spent+a.offer);
 assert.equal(t.cash,r.initial+t.profit);
 assert.equal(t.lots.filter(l=>l.stage===0).length,r.slots);
 count++
}
assert.ok(count>100);assert.equal(t.lots.length,new Set(t.lots.map(a=>a.id)).size);
const u=Start(c,r,572,'Б',2),a=u.lots[0];u.cash=0;assert.ok(Reserve(u,a));u.yard=true;
assert.ok(!Buy(u,a,c,r));assert.ok(Cancel(u,a));u.yard=false;assert.ok(Shift(u,c,r));assert.ok(!Shift(u,c,r));
console.log('PASS',count,'sales, duplicate transactions, offline save, debt and cooldown');
const rj=Start(c,r,794,'Проверка',1)
const orig=rj.lots[0]
for(let j=0;j<4;j++)Reply(rj,orig,r,'За 1000 заберу')
assert.equal(orig.patience,0);assert.ok(!Reserve(rj,orig))
Advance(rj,c,r,30)
assert.ok(!Active(rj,orig));assert.equal(rj.lots.length,128)
const lie=Start(c,r,356,'Репутация',2),bad=lie.lots[0]
assert.ok(Reserve(lie,bad));lie.yard=true;assert.ok(Buy(lie,bad,c,r))
assert.ok(Post(lie,bad,r,10300,false,'Всё отлично'))
assert.ok(!Meet(lie,bad));Advance(lie,c,r,60);assert.ok(Meet(lie,bad))
assert.ok(Misled(bad));assert.ok(FinalBid(bad)<bad.offer);assert.ok(Sell(lie,bad));assert.equal(lie.reputation,38)
console.log('PASS seller refusal, replacement of retired lot, undisclosed fault and reputation loss')
for(let f=0;f<6;f++){
 const z=Start(c,r,f+1,'Все узлы',0),q=z.lots[0]
 q.fault=q.originalFault=f
 assert.ok(Reserve(z,q));z.yard=true
 assert.ok(Scan(z,q,(f+1)%6));assert.ok(!Known(q));assert.ok(Scan(z,q,f));assert.ok(Known(q))
 assert.ok(Buy(z,q,c,r));z.yard=false;assert.ok(Repair(z,q,r,1));assert.equal(q.quality,1)
 assert.equal(q.fault,-1);assert.equal(q.tests,0)
 assert.ok(Post(z,q,r,10300,true,'Тест'));assert.ok(Withdraw(z,q))
 assert.ok(!Meet(z,q))
}
console.log('PASS six diagnostics, six part replacements and withdrawal')

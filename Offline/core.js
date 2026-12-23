// Generated from Assets/Scripts/Core. Edit the C# source.
const Root=Math.sqrt, Sin=Math.sin, Cos=Math.cos, TravelUnits=f=>Math.round(f*100);

    class Lot
    {
        id = 0;
        model = null;
        // 0 витрина, 1 бронь, 2 у игрока, 3 объявление игрока, 4 договорились, 5 продано
        part = 0;
        partGrade = 0;
        eta = 0;
        work = 0;
        errors = 0;
        posted = 0;
        budget = 0;
        ceiling = 0;
        wave = 0;
        expires = 0;
        response = 0;
        views = 0;
        service = 0;
        haggled = false;
        stage = 0;
        price = 0;
        floor = 0;
        paid = 0;
        spent = 0;
        ask = 0;
        offer = 0;
        ready = 0;
        born = 0;
        fault = -1;
        originalFault = -1;
        tests = 0;
        health = 100;
        speaker = 0;
        district = 0;
        style = 0;
        patience = 4;
        hue = 0;
        buyer = 0;
        quality = 0;
        admitted = false;
        boxed = false;
        favorite = false;
        discount = false;
        disclosed = true;
        text = "";
        chat = [];
    }
    
    class Run
    {
        seconds = 0;
        chaseMs = 0;
        boss = 0;
        hunterX = 0;
        hunterZ = 0;
        speed = 0;
        knocks = 0;
        tries = 0;
        snacks = 0;
        coupon = 0;
        ride = 0;
        bonus = 0;
        visitMask = 0;
        boxAfter = 0;
        choreAfter = 0;
        gas = 0;
        target = 0;
        danceUntil = 0;
        invitation = 0;
        carTicks = 0;
        slippers = false;
        boxWon = false;
        glebBeat = false;
        melDance = false;
        haggler = false;
        wheel = false;
        unlocked = false;
        parkX = 0;
        parkZ = 0;
        carYaw = 0;
        version = 2;
        cash = 0;
        seed = 0;
        serial = 0;
        minute = 450;
        refresh = 480;
        profit = 0;
        sold = 0;
        reputation = 50;
        skill = 0;
        shifts = 0;
        lastShift = -1;
        name = "";
        jacket = 0;
        yard = false;
        intro = true;
        achieved = false;
        x = 0;
        z = 0;
        yaw = 0;
        pitch = 0;
        lots = [];
    }
function Div(n,d) { return Math.trunc(n / d); }
        function Round50(value) { return Math.max(50, Div(value + 25,50)*50); }
        function Pct(price,pct) { return Round50(Div(price*pct,100)); }
        function Roll(s,n)
        {
            s.seed = (s.seed*173 + 13849) % 1000003;
            return s.seed % n;
        }
        function Start(c,r,seed,name,jacket)
        {
            let s = new Run();
            s.cash = r.initial;
            s.gas=35;
            s.parkX=7;
            s.parkZ=-4;
            s.carYaw=1.5708;
            s.target=-1;
            s.seed = seed % 1000003;
            s.name = name;
            s.jacket = jacket;
            s.x = 0.1;
            s.z = -1.35;
            s.pitch = -0.13;
            for (let i=0; i<r.slots; i++) Add(s,c,r);
            return s;
        }
        function Add(s,c,r)
        {
            let p = new Lot();
            p.id = ++s.serial;
            p.born = s.minute;
            let m = c.models[Roll(s,c.models.length)];
            if (p.id<=r.favorites.length)
            {
                for (const alt of c.models)
                {
                    if (alt.name==r.favorites[p.id-1]) { m=alt; break; }
                }
            }
            p.model=m;
            p.speaker=Roll(s,r.names.length);
            p.buyer=(p.speaker+3+Roll(s,r.names.length-4))%r.names.length;
            p.district=Roll(s,r.districts.length);
            p.style=Roll(s,r.styles.length);
            p.hue=Roll(s,8);
            p.boxed=Roll(s,3)>0;
            let x=Roll(s,100);
            let bucket=0;
            while (bucket<r.weights.length-1 && x>=r.weights[bucket])
            {
                x-=r.weights[bucket];
                bucket++;
            }
            let rate=r.low[bucket]+Roll(s,r.high[bucket]-r.low[bucket]+1);
            p.fault=Roll(s,100)<(bucket>=3 ? 68 : 31) ? Roll(s,6) : -1;
            p.admitted=p.fault>=0 && Roll(s,100)<56;
            if (p.admitted) rate=Math.max(30,rate-r.loss[p.fault]);
            p.price=Pct(m.value,rate);
            p.floor=Pct(p.price, p.style==0 ? 80 : 85+Roll(s,16));
            if (p.id==1 && m.name==r.starter)
            {
                p.fault=1;
                p.admitted=false;
                p.price=r.openingPrice;
                p.floor=p.price-800;
                p.style=0;
                p.district=0;
                p.speaker=0;
                p.hue=2;
                p.boxed=true;
            }
            p.originalFault=p.fault;
            p.health=p.fault==1 ? 56+Roll(s,17) : 82+Roll(s,19);
            s.lots.push(p);
        }
        function Appointment(s)
        {
            for (const l of s.lots) if (l.stage==1 || l.stage==4) return l;
            return null;
        }
        function Active(s,p)
        {
            return p!=null && s.lots.includes(p) && p.stage!=5;
        }
        function Advance(s,c,r,minutes)
        {
            s.minute+=minutes;
            while (s.minute>=s.refresh)
            {
                s.refresh+=30;
                for (let idx=s.lots.length-1;idx>=0;idx--)
                {
                    if(s.lots[idx].stage==0 && s.lots[idx].patience<=0)
                    {
                        s.lots.splice(idx,1);
                        Add(s,c,r);
                    }
                }
                for (let k=0;k<4;k++)
                {
                    let start=Roll(s,s.lots.length);
                    for (let j=0;j<s.lots.length;j++)
                    {
                        let i=(start+j)%s.lots.length;
                        let p=s.lots[i];
                        if (p.stage==0 && p.id>1 && !p.favorite && p.chat.length==0)
                        {
                            s.lots.splice(i,1);
                            Add(s,c,r);
                            break;
                        }
                    }
                }
            }
        }
        function Shift(s,c,r)
        {
            if(s.yard || s.minute<s.lastShift || s.cash>=3000) return false;
            s.shifts++;
            s.cash+=900;
            Advance(s,c,r,120);
            s.lastShift=s.minute+30;
            return true;
        }
function Known(p)
        {
            return p.fault>=0 && (p.tests & (1<<p.fault))!=0;
        }
        function Reserve(s,p)
        {
            if (!Active(s,p) || p.stage!=0 || Appointment(s)!=null || p.patience<=0) return false;
            if(s.haggler){
                p.price=Pct(p.price,95);
                p.floor=Math.min(p.floor,p.price);
                s.haggler=false;
                p.chat.push("Егор поручился за тебя. Скину ещё пять процентов.");
            }
            p.stage=1;
            p.chat.push("Встречаемся у лавочки во дворе. Дам всё проверить.");
            return true;
        }
        function Cancel(s,p)
        {
            if(!Active(s,p) || (p.stage!=1 && p.stage!=4)) return false;
            p.stage=p.stage==1 ? 0 : 3;
            return true;
        }
        function Scan(s,p,index)
        {
            if(!Active(s,p) || (p.stage!=2 && !(p.stage==1 && AtMeeting(s))) || index<0 || index>6) return false;
            p.tests |= index==6 ? 63 : (1<<index);
            return true;
        }
        function Rebate(s,p)
        {
            if(!Active(s,p) || p.stage!=1 || !AtMeeting(s) || p.discount || !Known(p)) return false;
            p.discount=true;
            p.price=Pct(p.price,p.admitted ? 96 : 88);
            p.chat.push("Ладно, за дефект скину. Тогда "+p.price+" ₽.");
            return true;
        }
        function Buy(s,p,c,r)
        {
            if (!Active(s,p) || p.stage!=1 || !AtMeeting(s) || p.price>s.cash || p.price<1) return false;
            s.cash-=p.price;
            p.paid=p.price;
            p.stage=2;
            Add(s,c,r);
            Advance(s,c,r,10);
            return true;
        }
        function Cost(r,p,grade)
        {
            if(p.fault<0 || grade<1 || grade>2) return 0;
            let quote=p.model.parts[p.fault];
            if(quote<=0) quote=Pct(p.model.value,r.repairPercent[p.fault]);
            return grade==1 ? Math.max(100,Pct(quote,64)) : Math.max(150,Round50(quote));
        }
        function Value(r,p)
        {
            let pct=100+(p.boxed ? 2 : 0)-(p.quality==1 ? r.analogDiscount : 0);
            if(p.fault>=0) pct-=r.loss[p.fault];
            pct-=Math.min(12,p.errors*2);
            return Pct(p.model.value,pct);
        }
        function Post(s,p,r,ask,disclose,description)
        {
            if (!Active(s,p) || (p.stage!=2 && p.stage!=3) || ask<50 || ask>5000000) return false;
            if(p.part>0 || p.work>0) return false;
            p.ask=ask;
            p.disclosed=disclose;
            p.text=description;
            p.stage=3;
            p.posted=s.seconds;
            p.wave=0;
            p.views=0;
            p.offer=0;
            p.expires=0;
            p.response=0;
            p.haggled=false;
            let value=Value(r,p);
            p.ceiling=Pct(value,89+Div(p.model.demand,10)+Div(s.reputation,10)+(p.tests==63 ? 2 : 0));
            p.ready=s.seconds+LeadTime(s,p);
            return true;
        }
        function Withdraw(s,p)
        {
            if(!Active(s,p) || p.stage!=3) return false;
            p.stage=2;
            p.offer=0;p.response=0;p.expires=0;
            return true;
        }
        function Meet(s,p)
        {
            if(!Active(s,p) || !Live(s,p) || Appointment(s)!=null) return false;
            p.stage=4;
            return true;
        }
        function Misled(p) { return !p.disclosed && (p.fault>=0 || p.quality!=0); }
        function FinalBid(p) { return Misled(p) ? Pct(p.offer,82) : p.offer; }
        function Sell(s,p)
        {
            if(!Active(s,p) || p.stage!=4 || !AtMeeting(s) || p.offer<1 || s.cash>2000000000) return false;
            p.offer=FinalBid(p);
            s.cash+=p.offer;
            s.profit+=p.offer-p.paid-p.spent;
            s.sold++;
            if(s.cash>=30000)s.achieved=true;
            s.reputation=Math.max(0,Math.min(100,s.reputation+(Misled(p) ? -12 : 4)));
            p.stage=5;
            return true;
        }
function Condition(p,r)
        {
            if(p.admitted && p.fault>=0) return r.faults[p.fault]+". Остальное работает.";
            return p.style%2==0 ? "Всё работает, можно проверить." : "Вроде без проблем. В ремонте не был.";
        }
        function Reply(s,p,r,line)
        {
            if (!Active(s,p) || p.stage>1) return "Уже продано.";
            if(p.patience<=0) return "Больше не торгуюсь.";
            let t=line.trim().toLowerCase();
            if(t.length==0 || t.length>160) return "Напиши покороче.";
            p.chat.push("› "+line);
            let bid=0;
            let digits="0123456789";
            for (const ch of t.replaceAll(" ",""))
            {
                let digit=digits.indexOf(ch);
                if(digit>=0 && bid<1000000) bid=bid*10+digit;
                else if(bid>0) break;
            }
            if (bid>0 && bid<500 && (t.includes("тыс") || t.includes("к") || t.includes("000"))) bid*=1000;
            let a=p.style==0 ? "Да, ещё продаю. Если сегодня, обсудим цену." : "Здравствуйте! Пока в продаже. Что интересует?";
            if (t.includes("обмен")) a="Только деньги. Меняю телефон на квартплату.";
            else if(t.includes("комплект") || t.includes("короб") || t.includes("документ")) a=p.boxed ? "Есть коробка и чек, кабель тоже отдам." : "Только телефон. Коробка потерялась при переезде.";
            else if(t.includes("фото")) a="Фото в объявлении. Лучше проверь всё сам на месте.";
            else if(t.includes("сост") || t.includes("ремонт") || t.includes("дефект") || t.includes("батар") || t.includes("экран") || t.includes("аккум")) a=Condition(p,r);
            else if (bid>=50 && p.stage==0)
            {
                if(bid>=p.floor)
                {
                    p.price=Math.min(p.price,bid);
                    a="Договорились на "+p.price+" ₽. Когда подъедешь?";
                }
                else
                {
                    p.patience--;
                    p.price=Math.min(p.price,Math.max(p.floor,Pct(p.price,97)));
                    a=p.patience==0 ? "Всё, передумал. Удачи." : "Маловато. За "+p.price+" ₽ отдам сегодня.";
                }
            }
            else if(t.includes("встрет") || t.includes("приед") || t.includes("где") || t.includes("адрес")) a="Я рядом. Подтверди встречу, выйду к лавочке у подъезда.";
            else if(t.includes("торг") || t.includes("скин") || t.includes("цен")) a="Предлагай цену в рублях. Только без обмена.";
            p.chat.push(a);
            return a;
        }
        function Advice(p,r)
        {
            let start=p.model.brand=="Sony" ? "Xperia! Сердце говорит «бери», а кошелёк просит диагностику. " : "Даже у идеального с виду телефона бывают сюрпризы. ";
            if(Known(p)) return start+"За деталь по полной цене отдашь "+Cost(r,p,2)+" ₽. Сначала пересчитай маржу.";
            if(p.price>=p.model.value) return start+"На старте цена уже не ниже рынка. Попробуй торг.";
            return start+"До расходов запас "+(p.model.value-p.price)+" ₽. Проверь аккумулятор, камеру и дисплей.";
        }
// Время ожидания измеряется секундами активной сессии. Перевод часов города его не сокращает.
        function LeadTime(s,p)
        {
            let extra=p.ask>p.ceiling ? 12 : 0;
            let baseTime=12+Div(100-p.model.demand,4)+extra;
            return Math.max(10,baseTime+Roll(s,8)-(p.tests==63 ? 5 : 0)-Div(s.reputation,14)-(p.ask*10<p.ceiling*9 ? 5 : 0));
        }
        function High(p){return p.ask*100>p.ceiling*132;}
        function Live(s,p)
        {
            return p.stage==3 && p.offer>0 && s.seconds<p.expires && p.response==0;
        }
        function BuyerNote(p)
        {
            if(p.buyer%4==0)return p.boxed ? "Беру в подарок. За коробку готов доплатить." : "Ищу в подарок. Жаль, что нет коробки.";
            if(p.buyer%4==1)return p.health>=90 ? "Батарея хорошая. Почти на весь день хватит?" : "Мне в дорогу. За батарею придётся скинуть.";
            if(p.buyer%4==2)return p.tests==63 ? "Вижу все шесть проверок. Так спокойнее." : "Без полной проверки боюсь переплатить.";
            return "Для перепродажи беру. Мне тоже нужно заработать.";
        }
        function Budget(p)
        {
            if(p.buyer%4==0)return Pct(p.ceiling,p.boxed ? 102 : 98);
            if(p.buyer%4==1)return Pct(p.ceiling,p.health>=90 ? 103 : 96);
            if(p.buyer%4==2)return Pct(p.ceiling,p.tests==63 ? 102 : 98);
            return Pct(p.ceiling,93);
        }
        function Counter(s,p)
        {
            if(!Active(s,p)||!Live(s,p)||p.haggled||p.offer>=p.ask)return false;
            p.haggled=true;
            p.response=s.seconds+6;
            p.expires=p.response+45;
            return true;
        }
        function PassBuyer(s,p)
        {
            if(!Active(s,p)||!Live(s,p))return false;
            p.ready=s.seconds+12+Roll(s,13);
            p.offer=0;p.expires=0;p.response=0;
            return true;
        }
        function Pulse(s,r)
        {
            s.seconds++;
            for (const p of s.lots)
            {
                if(p.stage==2 && p.part==1 && s.seconds>=p.eta) p.part=2;
                if(p.stage!=3)continue;
                if((s.seconds-p.posted)%5==0) p.views+=1+Roll(s,3);
                if(p.response>0 && s.seconds>=p.response)
                {
                    p.response=0;
                    if(Roll(s,100)<(p.buyer%4==3?35:18) && s.reputation<65)
                    {
                        p.offer=0;p.expires=0;p.ready=s.seconds+17;
                    }
                    else p.offer=Math.min(p.ask,Math.min(p.budget,p.offer+Math.max(50,Pct(p.offer,4))));
                }
                if(p.offer>0 && s.seconds>=p.expires)
                {
                    p.offer=0;p.ready=s.seconds+11+Roll(s,14);p.expires=0;
                }
                if(p.offer==0 && s.seconds>=p.ready && !High(p))
                {
                    p.wave++;
                    p.buyer=(p.buyer+1+Roll(s,r.names.length-1))%r.names.length;
                    p.haggled=false;
                    let rate=p.wave%3==1 ? 89+Roll(s,6) : 95+Roll(s,6);
                    p.budget=Budget(p);
                    p.offer=Math.min(p.ask,Math.min(p.budget,Pct(p.budget,rate)));
                    p.expires=s.seconds+55;
                }
            }
        }
        function PartPrice(s,r,p,grade)
        {
            let fee=Cost(r,p,grade);
            return s.coupon>0 && fee>0 ? Pct(fee,80) : fee;
        }
        function Transit(s,p,grade)
        {
            let baseTime=(grade==1?18:32)+(p.fault==0?8:0)+p.id%7;
            return s.ride>0 ? Div(baseTime,2) : baseTime;
        }
        function Order(s,p,r,grade)
        {
            if(!Active(s,p)||p.stage!=2||p.part!=0||!Known(p)||grade<1||grade>2)return false;
            let cost=PartPrice(s,r,p,grade);
            if(cost<=0||s.cash<cost)return false;
            p.spent+=cost;s.cash-=cost;
            p.eta=s.seconds+Transit(s,p,grade);
            p.partGrade=grade;
            p.part=1;
            p.service=cost;
            s.coupon=0;s.ride=0;
            return true;
        }
        function Pickup(s,p)
        {
            if(!Active(s,p)||p.stage!=2 || p.part!=2 || s.seconds<p.eta || !Near(s,42,23,4))return false;
            p.part=3;
            return true;
        }
        // 0..3 — углы шасси, 4 — шлейф, 5..10 — слоты компонентов, 11 — уплотнение.
        function NeededZone(p)
        {
            let start=(p.id+p.originalFault)%4;
            if(p.work<4)return (start+(p.work==1?2:p.work==2?1:p.work))%4;
            if(p.work==4 || p.work==7)return 4;
            if(p.work==5 || p.work==6)return 5+p.fault;
            if(p.work==8)return 11;
            return 12;
        }
        function NeededTool(p)
        {
            if(p.work<4)return 0;
            if(p.work==4 || p.work==7)return 1;
            if(p.work==5)return 2;
            if(p.work==6)return 3;
            if(p.work==8)return 4;
            return 5;
        }
        function AtBench(s)
        {
            return !s.yard && Math.abs(s.x-2.1)<1.9 && Math.abs(s.z-2.2)<1.8;
        }
        function CalTarget(p){return 22+(p.id*17+p.originalFault*13)%57;}
        function Tolerance(s,p){return 8+Math.min(7,s.skill)+(p.partGrade==2?3:0);}
        function Work(s,p,tool,zone,needle)
        {
            if(!Active(s,p)||p.stage!=2||!AtBench(s)||p.part!=3||!Known(p))return -1;
            if(tool!=NeededTool(p)||zone!=NeededZone(p)||(p.work==9 && Math.abs(needle-CalTarget(p))>Tolerance(s,p)))
            {
                if(s.bonus>0)s.bonus=0;else p.errors=Math.min(6,p.errors+1);
                return 0;
            }
            p.work++;
            if(p.work<10)return 1;
            p.quality=p.partGrade;
            if(p.fault==1)p.health=p.quality==2 ? 100 : 91;
            p.fault=-1;p.tests=0;p.part=0;p.work=0;p.partGrade=0;
            s.skill++;
            return 2;
        }
        function Upgrade(s)
        {
            if(s.version!=1)return;
            s.version=2;s.seconds=0;s.target=-1;s.gas=35;s.parkX=7;s.parkZ=-4;s.carYaw=1.5708;
            for (const p of s.lots)
            {
                if(p.stage!=3)continue;
                p.ceiling=Math.max(50,p.offer);
                p.ready=16;p.offer=0;p.posted=0;
            }
        }
function Near(s,x,z,radius)
        {
            return s.yard && (s.x-x)*(s.x-x)+(s.z-z)*(s.z-z)<=radius*radius;
        }
        function AtMeeting(s){return Near(s,-3.28,0.44,3.8);}
        function VisitFriend(s,h)
        {
            if(!Near(s,h.x,h.z,4.2)||s.wheel||s.boss==1)return "Подойди ближе.";
            let k=h.id;
            if(k=="san")s.visitMask|=1;
            if(k=="mel")s.visitMask|=2;
            if(k=="egor")s.visitMask|=4;
            if(k=="gleb")s.visitMask|=8;
            if(k=="sol")s.visitMask|=16;
            if(k=="mel"){
                s.melDance=true;s.danceUntil=s.seconds+19;
                if(s.coupon>0)return "У тебя уже есть мой промокод!";
                s.coupon=1;return "Мельников нашёл промокод. Следующая деталь на 20% дешевле.";
            }
            if(k=="egor"){
                if(s.haggler)return "Звонок продавцу уже готов.";
                s.haggler=true;return "Егор сбросит 5% при следующей брони.";
            }
            if(k=="sol"){
                if(s.ride>0)return "Уже жду твоего заказа.";
                s.ride=1;return "Следующий заказ привезу в ПВЗ вдвое быстрее!";
            }
            if(k=="san"){
                if(s.seconds<s.boxAfter)return "Новая коробка через "+(s.boxAfter-s.seconds)+" с.";
                if(s.cash<500)return "Нужно 500 ₽ для участия.";
                s.boxAfter=s.seconds+180;
                let take=Roll(s,100)<45 ? 150+Roll(s,220) : 600+Roll(s,700);
                s.cash+=take-500;s.boxWon=true;
                return "В коробке нашлись запчасти на "+take+" ₽. Списано 500 ₽ за вход.";
            }
            if(k=="gleb"){
                if(s.glebBeat)return "Глеб уже дал тебе наушники для проверки звука.";
                s.glebBeat=true;s.skill++;s.invitation=1;
                return "ОН НЕ СОВРАЛ?! Барабаны и комп за 200 тысяч! Глеб научил проверять звук. Навык +1. Глеб передал приглашение от Лёньки.";
            }
            if(k=="vanya"){
                if(s.seconds<s.choreAfter)return "Следующая работа через "+(s.choreAfter-s.seconds)+" с.";
                s.cash+=550;s.choreAfter=s.seconds+150;
                return "Помог Ване перенести доски. Получено 550 ₽.";
            }
            if(k=="bryz"){
                if(s.unlocked)return "Кроссовки уже у тебя.";
                s.unlocked=true;return "Новые кроссовки! Теперь спринт на 12% быстрее.";
            }
            if(k=="samy"){
                if(s.bonus>0)return "Набор уже у тебя.";
                s.bonus=1;return "Самфинг дал набор медиаторов. Следующая ошибка ремонта без штрафа.";
            }
            if(k=="shop"){
                if(s.snacks>0)return "Газява и Хрумка уже в рюкзаке.";
                if(s.cash<150)return "Нужно 150 ₽.";
                s.snacks=1;s.cash-=150;return "Взял Газяву и Хрумку за 150 ₽. Гамлет любит такой набор.";
            }
            if(k=="gas"){
                if(s.gas>=70)return "Бак полный.";
                if(s.cash<120)return "Не хватает 120 ₽.";
                s.gas=Math.min(70,s.gas+10);s.cash-=120;return "Топливо для УАЗа получено. Остаток "+s.gas+" л.";
            }
            return h.info;
        }
        function Knock(s)
        {
            if(!Near(s,-45,36,4.2) || s.wheel || s.boss==1)return "Подойди к дому Лёньки.";
            if(s.slippers)return "Гамлет машет тебе рукой. Авторитет двора!";
            s.knocks++;
            if(s.knocks==1)return "Кто там?";
            if(s.knocks==2)return "Пацаны, я знаю, что это вы!";
            if(s.knocks==3)return "ДА Я ВООБЩЕ-ТО ВИДЕО МОНТИРУЮ!";
            if(s.knocks==4)return "Я ЩАС ГАМЛЕТА ПОЗОВУ!";
            return StartChase(s);
        }
        function StartChase(s)
        {
            if(!Near(s,-45,36,4.2)||s.wheel||s.boss==1||s.knocks<5)return "Сначала позвони в дверь.";
            s.boss=1;s.tries++;s.chaseMs=0;s.x=-45;s.z=23;s.yaw=0;s.pitch=0;
            s.hunterX=-45;s.hunterZ=32;s.target=-1;
            return "Пробуждение Гамлета";
        }
        function Peace(s,method)
        {
            if(s.boss!=1)return false;
            if(method==1 && s.snacks>0)s.snacks--;
            else if(method==2 && s.invitation>0)s.invitation--;
            else if(method!=0 || s.chaseMs<30000)return false;
            if(!s.slippers)s.reputation=Math.min(100,s.reputation+10);
            s.slippers=true;s.boss=2;s.knocks=5;
            return true;
        }
        function Pursue(s,ms)
        {
            if(s.boss!=1 || ms<=0)return s.boss;
            s.chaseMs+=Math.min(ms,100);
            if(s.chaseMs>=30000){Peace(s,0);return 2;}
            if(s.chaseMs<3700)return 1;
            let dx=s.x-s.hunterX;
            let dz=s.z-s.hunterZ;
            let d=Root(dx*dx+dz*dz);
            if(d<1.28){
                s.boss=3;s.knocks=s.slippers ? 5 : 4;
                return 3;
            }
            let chaseSpeed=s.chaseMs%7100>5600 ? 6.35 : 3.04+s.chaseMs*0.000024;
            let stride=chaseSpeed*Math.min(ms,100)*0.001/d;
            s.hunterX+=dx*stride;s.hunterZ+=dz*stride;
            return 1;
        }
function Free(s,layout,x,z)
        {
            let pad=s.wheel?1.66:0.23;
            if(s.yard ? (Math.abs(x)>89-pad || z < -59+pad || z>78-pad) : (Math.abs(x)>3.27 || Math.abs(z)>2.7)) return false;
            if(s.boss==1 && (x<-60 || x>-30 || z<18 || z>36))return false;
            for (const b of (s.yard ? layout.yard : layout.flat))
                if(Math.abs(x-b.x)<b.w*0.5+pad && Math.abs(z-b.z)<b.d*0.5+pad)return false;
            if (s.yard && Appointment(s)!=null && Math.abs(x+3.28)<0.5+pad && Math.abs(z-0.44)<0.55+pad) return false;
            if(s.yard && !s.wheel && s.boss!=1 && (s.parkX-x)*(s.parkX-x)+(s.parkZ-z)*(s.parkZ-z)<1.86)return false;
            return true;
        }
        function Restore(s,l)
        {
            if(s.boss==1){
                s.wheel=false;s.yard=true;
                if(!Free(s,l,s.x,s.z)){s.x=-45;s.z=23;}
                return;
            }
            if(s.wheel){s.yard=true;s.x=s.parkX;s.z=s.parkZ;}
            if(Free(s,l,s.x,s.z))return;
            if(s.wheel){s.parkX=7;s.parkZ=-4;s.x=7;s.z=-4;s.speed=0;return;}
            s.x=s.yard ? -3 : 0.1;
            s.z=s.yard ? -3.15 : -1.35;
            if(s.yard && !Free(s,l,s.x,s.z)){s.x=-7;s.z=-4;}
        }
        function Move(s,l,dx,dz)
        {
            if(Free(s,l,s.x+dx,s.z)) s.x+=dx;
            if(Free(s,l,s.x,s.z+dz)) s.z+=dz;
        }
        function Door(s)
        {
            if(s.wheel || s.boss==1)return;
            s.yard=!s.yard;
            s.x=s.yard ? -3 : 0.1;
            s.z=s.yard ? -3.15 : -1.35;
            s.yaw=0;s.pitch=-0.13;
        }
        function Ride(s,l)
        {
            if(s.boss==1 || !Near(s,s.parkX,s.parkZ,4.2))return false;
            if(s.wheel){
                s.wheel=false;s.speed=0;
                for(let i=0;i<8;i++){
                    let a=0.7854*i;
                    let x=s.parkX+Sin(a)*3.1;
                    let z=s.parkZ+Cos(a)*3.1;
                    if(Free(s,l,x,z)){s.x=x;s.z=z;s.yaw=a+3.14159;s.pitch=-0.2;return true;}
                }
                s.wheel=true;return false;
            }
            s.wheel=true;s.x=s.parkX;s.z=s.parkZ;s.yaw=s.carYaw;s.pitch=-0.14;s.speed=0;
            return true;
        }
        function Drive(s,l,dt,throttle,steer,brake)
        {
            if(!s.wheel)return;
            let drag=brake ? 13 : 1.6;
            s.speed+=Math.min(Math.abs(s.speed),drag*dt)*(s.speed>0 ? -1 : 1);
            if(s.gas>0 && !brake)s.speed=Math.max(-5,Math.min(15,s.speed+throttle*dt*7));
            s.carYaw+=steer*dt*Math.min(1.7,Math.abs(s.speed)*0.32)*(s.speed<0?-1:1);
            s.yaw=s.carYaw;
            let x=s.x+Sin(s.carYaw)*s.speed*dt;
            let z=s.z+Cos(s.carYaw)*s.speed*dt;
            if(!Free(s,l,x,z)){s.speed=0;return;}
            s.x=x;s.z=z;s.parkX=x;s.parkZ=z;
            s.carTicks+=TravelUnits(Math.abs(s.speed)*dt);
            if(s.carTicks>=6900){s.carTicks-=6900;s.gas=Math.max(0,s.gas-1);}
        }

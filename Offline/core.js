// Generated from Assets/Scripts/Core. Edit the C# source.

    class Lot
    {
        id = 0;
        model = null;
        // 0 витрина, 1 бронь, 2 у игрока, 3 объявление игрока, 4 договорились, 5 продано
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
        version = 1;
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
            if(!Active(s,p) || (p.stage!=2 && !(p.stage==1 && s.yard)) || index<0 || index>6) return false;
            p.tests |= index==6 ? 63 : (1<<index);
            return true;
        }
        function Rebate(s,p)
        {
            if(!Active(s,p) || p.stage!=1 || !s.yard || p.discount || !Known(p)) return false;
            p.discount=true;
            p.price=Pct(p.price,p.admitted ? 96 : 88);
            p.chat.push("Ладно, за дефект скину. Тогда "+p.price+" ₽.");
            return true;
        }
        function Buy(s,p,c,r)
        {
            if (!Active(s,p) || p.stage!=1 || !s.yard || p.price>s.cash || p.price<1) return false;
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
        function Repair(s,p,r,grade)
        {
            if (!Active(s,p) || p.stage!=2 || s.yard || !Known(p)) return false;
            let cost=Cost(r,p,grade);
            if (cost<=0 || cost>s.cash) return false;
            s.cash-=cost;
            p.spent+=cost;
            p.quality=grade;
            if(p.fault==1) p.health=grade==2 ? 100 : 91;
            p.fault=-1;
            p.tests=0;
            s.skill++;
            return true;
        }
        function Value(r,p)
        {
            let pct=100+(p.boxed ? 2 : 0)-(p.quality==1 ? r.analogDiscount : 0);
            if(p.fault>=0) pct-=r.loss[p.fault];
            return Pct(p.model.value,pct);
        }
        function Post(s,p,r,ask,disclose,description)
        {
            if (!Active(s,p) || (p.stage!=2 && p.stage!=3) || ask<50 || ask>5000000) return false;
            p.ask=ask;
            p.disclosed=disclose;
            p.text=description;
            p.stage=3;
            let value=Value(r,p);
            let maxBid=Pct(value,90+Div(p.model.demand,10)+Div(s.reputation,10));
            p.offer=Math.min(ask,maxBid);
            p.ready=s.minute+2+Div(100-p.model.demand,15)+(ask>maxBid ? 10 : 0);
            return true;
        }
        function Withdraw(s,p)
        {
            if(!Active(s,p) || p.stage!=3) return false;
            p.stage=2;
            p.offer=0;
            return true;
        }
        function Meet(s,p)
        {
            if(!Active(s,p) || p.stage!=3 || p.ready>s.minute || Appointment(s)!=null) return false;
            p.stage=4;
            return true;
        }
        function Misled(p) { return !p.disclosed && (p.fault>=0 || p.quality!=0); }
        function FinalBid(p) { return Misled(p) ? Pct(p.offer,82) : p.offer; }
        function Sell(s,p)
        {
            if(!Active(s,p) || p.stage!=4 || !s.yard || p.offer<1 || s.cash>2000000000) return false;
            p.offer=FinalBid(p);
            s.cash+=p.offer;
            s.profit+=p.offer-p.paid-p.spent;
            s.sold++;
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

using System;

namespace Orenburg
{
    public static partial class Trade
    {
        // @logic
        // Время ожидания измеряется секундами активной сессии. Перевод часов города его не сокращает.
        public static int LeadTime(Run s,Lot p)
        {
            int extra=p.ask>p.ceiling ? 12 : 0;
            int baseTime=12+Div(100-p.model.demand,4)+extra;
            return Math.Max(10,baseTime+Roll(s,8)-(p.tests==63 ? 5 : 0)-Div(s.reputation,14)-(p.ask*10<p.ceiling*9 ? 5 : 0));
        }
        public static bool High(Lot p){return p.ask*100>p.ceiling*132;}
        public static bool Live(Run s,Lot p)
        {
            return p.stage==3 && p.offer>0 && s.seconds<p.expires && p.response==0;
        }
        public static string BuyerNote(Lot p)
        {
            if(p.buyer%4==0)return p.boxed ? "Беру в подарок. За коробку готов доплатить." : "Ищу в подарок. Жаль, что нет коробки.";
            if(p.buyer%4==1)return p.health>=90 ? "Батарея хорошая. Почти на весь день хватит?" : "Мне в дорогу. За батарею придётся скинуть.";
            if(p.buyer%4==2)return p.tests==63 ? "Вижу все шесть проверок. Так спокойнее." : "Без полной проверки боюсь переплатить.";
            return "Для перепродажи беру. Мне тоже нужно заработать.";
        }
        public static int Budget(Lot p)
        {
            if(p.buyer%4==0)return Pct(p.ceiling,p.boxed ? 102 : 98);
            if(p.buyer%4==1)return Pct(p.ceiling,p.health>=90 ? 103 : 96);
            if(p.buyer%4==2)return Pct(p.ceiling,p.tests==63 ? 102 : 98);
            return Pct(p.ceiling,93);
        }
        public static bool Counter(Run s,Lot p)
        {
            if(!Active(s,p)||!Live(s,p)||p.haggled||p.offer>=p.ask)return false;
            p.haggled=true;
            p.response=s.seconds+6;
            p.expires=p.response+45;
            return true;
        }
        public static bool PassBuyer(Run s, Lot p)
        {
            if(!Active(s,p)||!Live(s,p))return false;
            p.ready=s.seconds+12+Roll(s,13);
            p.offer=0;p.expires=0;p.response=0;
            return true;
        }
        public static void Pulse(Run s, Rules r)
        {
            s.seconds++;
            foreach (var p in s.lots)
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
                    else p.offer=Math.Min(p.ask,Math.Min(p.budget,p.offer+Math.Max(50,Pct(p.offer,4))));
                }
                if(p.offer>0 && s.seconds>=p.expires)
                {
                    p.offer=0;p.ready=s.seconds+11+Roll(s,14);p.expires=0;
                }
                if(p.offer==0 && s.seconds>=p.ready && !High(p))
                {
                    p.wave++;
                    p.buyer=(p.buyer+1+Roll(s,r.names.Length-1))%r.names.Length;
                    p.haggled=false;
                    int rate=p.wave%3==1 ? 89+Roll(s,6) : 95+Roll(s,6);
                    p.budget=Budget(p);
                    p.offer=Math.Min(p.ask,Math.Min(p.budget,Pct(p.budget,rate)));
                    p.expires=s.seconds+55;
                }
            }
        }
        public static int PartPrice(Run s,Rules r, Lot p,int grade)
        {
            int fee=Cost(r,p,grade);
            return s.coupon>0 && fee>0 ? Pct(fee,80) : fee;
        }
        public static int Transit(Run s,Lot p,int grade)
        {
            int baseTime=(grade==1?18:32)+(p.fault==0?8:0)+p.id%7;
            return s.ride>0 ? Div(baseTime,2) : baseTime;
        }
        public static bool Order(Run s,Lot p,Rules r,int grade)
        {
            if(!Active(s,p)||p.stage!=2||p.part!=0||!Known(p)||grade<1||grade>2)return false;
            int cost=PartPrice(s,r,p,grade);
            if(cost<=0||s.cash<cost)return false;
            p.spent+=cost;s.cash-=cost;
            p.eta=s.seconds+Transit(s,p,grade);
            p.partGrade=grade;
            p.part=1;
            p.service=cost;
            s.coupon=0;s.ride=0;
            return true;
        }
        public static bool Pickup(Run s,Lot p)
        {
            if(!Active(s,p)||p.stage!=2 || p.part!=2 || s.seconds<p.eta || !Near(s,42,23,4))return false;
            p.part=3;
            return true;
        }
        // 0..3 — углы шасси, 4 — шлейф, 5..10 — слоты компонентов, 11 — уплотнение.
        public static int NeededZone(Lot p)
        {
            int start=(p.id+p.originalFault)%4;
            if(p.work<4)return (start+(p.work==1?2:p.work==2?1:p.work))%4;
            if(p.work==4 || p.work==7)return 4;
            if(p.work==5 || p.work==6)return 5+p.fault;
            if(p.work==8)return 11;
            return 12;
        }
        public static int NeededTool(Lot p)
        {
            if(p.work<4)return 0;
            if(p.work==4 || p.work==7)return 1;
            if(p.work==5)return 2;
            if(p.work==6)return 3;
            if(p.work==8)return 4;
            return 5;
        }
        public static bool AtBench(Run s)
        {
            return !s.yard && Math.Abs(s.x-2.1f)<1.9f && Math.Abs(s.z-2.2f)<1.8f;
        }
        public static int CalTarget(Lot p){return 22+(p.id*17+p.originalFault*13)%57;}
        public static int Tolerance(Run s,Lot p){return 8+Math.Min(7,s.skill)+(p.partGrade==2?3:0);}
        public static int Work(Run s,Lot p,int tool,int zone,int needle)
        {
            if(!Active(s,p)||p.stage!=2||!AtBench(s)||p.part!=3||!Known(p))return -1;
            if(tool!=NeededTool(p)||zone!=NeededZone(p)||(p.work==9 && Math.Abs(needle-CalTarget(p))>Tolerance(s,p)))
            {
                if(s.bonus>0)s.bonus=0;else p.errors=Math.Min(6,p.errors+1);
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
        public static void Upgrade(Run s)
        {
            if(s.version!=1)return;
            s.version=2;s.seconds=0;s.target=-1;s.gas=35;s.parkX=7;s.parkZ=-4;s.carYaw=1.5708f;
            foreach (var p in s.lots)
            {
                if(p.stage!=3)continue;
                p.ceiling=Math.Max(50,p.offer);
                p.ready=16;p.offer=0;p.posted=0;
            }
        }
        // @end
    }
}

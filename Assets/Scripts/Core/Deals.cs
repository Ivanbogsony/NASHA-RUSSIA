using System;
namespace Orenburg
{
    public static partial class Trade
    {
        // @logic
        public static bool Known(Lot p)
        {
            return p.fault>=0 && (p.tests & (1<<p.fault))!=0;
        }
        public static bool Reserve(Run s,Lot p)
        {
            if (!Active(s,p) || p.stage!=0 || Appointment(s)!=null || p.patience<=0) return false;
            p.stage=1;
            p.chat.Add("Встречаемся у лавочки во дворе. Дам всё проверить.");
            return true;
        }
        public static bool Cancel(Run s,Lot p)
        {
            if(!Active(s,p) || (p.stage!=1 && p.stage!=4)) return false;
            p.stage=p.stage==1 ? 0 : 3;
            return true;
        }
        public static bool Scan(Run s,Lot p,int index)
        {
            if(!Active(s,p) || (p.stage!=2 && !(p.stage==1 && s.yard)) || index<0 || index>6) return false;
            p.tests |= index==6 ? 63 : (1<<index);
            return true;
        }
        public static bool Rebate(Run s,Lot p)
        {
            if(!Active(s,p) || p.stage!=1 || !s.yard || p.discount || !Known(p)) return false;
            p.discount=true;
            p.price=Pct(p.price,p.admitted ? 96 : 88);
            p.chat.Add("Ладно, за дефект скину. Тогда "+p.price+" ₽.");
            return true;
        }
        public static bool Buy(Run s,Lot p,Catalog c,Rules r)
        {
            if (!Active(s,p) || p.stage!=1 || !s.yard || p.price>s.cash || p.price<1) return false;
            s.cash-=p.price;
            p.paid=p.price;
            p.stage=2;
            Add(s,c,r);
            Advance(s,c,r,10);
            return true;
        }
        public static int Cost(Rules r,Lot p,int grade)
        {
            if(p.fault<0 || grade<1 || grade>2) return 0;
            int quote=p.model.parts[p.fault];
            if(quote<=0) quote=Pct(p.model.value,r.repairPercent[p.fault]);
            return grade==1 ? Math.Max(100,Pct(quote,64)) : Math.Max(150,Round50(quote));
        }
        public static bool Repair(Run s,Lot p,Rules r,int grade)
        {
            if (!Active(s,p) || p.stage!=2 || s.yard || !Known(p)) return false;
            int cost=Cost(r,p,grade);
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
        public static int Value(Rules r,Lot p)
        {
            int pct=100+(p.boxed ? 2 : 0)-(p.quality==1 ? r.analogDiscount : 0);
            if(p.fault>=0) pct-=r.loss[p.fault];
            return Pct(p.model.value,pct);
        }
        public static bool Post(Run s,Lot p,Rules r,int ask,bool disclose,string description)
        {
            if (!Active(s,p) || (p.stage!=2 && p.stage!=3) || ask<50 || ask>5000000) return false;
            p.ask=ask;
            p.disclosed=disclose;
            p.text=description;
            p.stage=3;
            int value=Value(r,p);
            int maxBid=Pct(value,90+Div(p.model.demand,10)+Div(s.reputation,10));
            p.offer=Math.Min(ask,maxBid);
            p.ready=s.minute+2+Div(100-p.model.demand,15)+(ask>maxBid ? 10 : 0);
            return true;
        }
        public static bool Withdraw(Run s,Lot p)
        {
            if(!Active(s,p) || p.stage!=3) return false;
            p.stage=2;
            p.offer=0;
            return true;
        }
        public static bool Meet(Run s,Lot p)
        {
            if(!Active(s,p) || p.stage!=3 || p.ready>s.minute || Appointment(s)!=null) return false;
            p.stage=4;
            return true;
        }
        public static bool Misled(Lot p) { return !p.disclosed && (p.fault>=0 || p.quality!=0); }
        public static int FinalBid(Lot p) { return Misled(p) ? Pct(p.offer,82) : p.offer; }
        public static bool Sell(Run s,Lot p)
        {
            if(!Active(s,p) || p.stage!=4 || !s.yard || p.offer<1 || s.cash>2000000000) return false;
            p.offer=FinalBid(p);
            s.cash+=p.offer;
            s.profit+=p.offer-p.paid-p.spent;
            s.sold++;
            s.reputation=Math.Max(0,Math.Min(100,s.reputation+(Misled(p) ? -12 : 4)));
            p.stage=5;
            return true;
        }
        // @end
    }
}

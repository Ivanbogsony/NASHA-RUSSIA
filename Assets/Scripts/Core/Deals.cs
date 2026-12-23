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
            if(s.haggler){
                p.price=Pct(p.price,95);
                p.floor=Math.Min(p.floor,p.price);
                s.haggler=false;
                p.chat.Add("Егор поручился за тебя. Скину ещё пять процентов.");
            }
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
            if(!Active(s,p) || (p.stage!=2 && !(p.stage==1 && AtMeeting(s))) || index<0 || index>6) return false;
            p.tests |= index==6 ? 63 : (1<<index);
            return true;
        }
        public static bool Rebate(Run s,Lot p)
        {
            if(!Active(s,p) || p.stage!=1 || !AtMeeting(s) || p.discount || !Known(p)) return false;
            p.discount=true;
            p.price=Pct(p.price,p.admitted ? 96 : 88);
            p.chat.Add("Ладно, за дефект скину. Тогда "+p.price+" ₽.");
            return true;
        }
        public static bool Buy(Run s,Lot p,Catalog c,Rules r)
        {
            if (!Active(s,p) || p.stage!=1 || !AtMeeting(s) || p.price>s.cash || p.price<1) return false;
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
        public static int Value(Rules r,Lot p)
        {
            int pct=100+(p.boxed ? 2 : 0)-(p.quality==1 ? r.analogDiscount : 0);
            if(p.fault>=0) pct-=r.loss[p.fault];
            pct-=Math.Min(12,p.errors*2);
            return Pct(p.model.value,pct);
        }
        public static bool Post(Run s,Lot p,Rules r,int ask,bool disclose,string description)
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
            int value=Value(r,p);
            p.ceiling=Pct(value,89+Div(p.model.demand,10)+Div(s.reputation,10)+(p.tests==63 ? 2 : 0));
            p.ready=s.seconds+LeadTime(s,p);
            return true;
        }
        public static bool Withdraw(Run s,Lot p)
        {
            if(!Active(s,p) || p.stage!=3) return false;
            p.stage=2;
            p.offer=0;p.response=0;p.expires=0;
            return true;
        }
        public static bool Meet(Run s,Lot p)
        {
            if(!Active(s,p) || !Live(s,p) || Appointment(s)!=null) return false;
            p.stage=4;
            return true;
        }
        public static bool Misled(Lot p) { return !p.disclosed && (p.fault>=0 || p.quality!=0); }
        public static int FinalBid(Lot p) { return Misled(p) ? Pct(p.offer,82) : p.offer; }
        public static bool Sell(Run s,Lot p)
        {
            if(!Active(s,p) || p.stage!=4 || !AtMeeting(s) || p.offer<1 || s.cash>2000000000) return false;
            p.offer=FinalBid(p);
            s.cash+=p.offer;
            s.profit+=p.offer-p.paid-p.spent;
            s.sold++;
            if(s.cash>=30000)s.achieved=true;
            s.reputation=Math.Max(0,Math.Min(100,s.reputation+(Misled(p) ? -12 : 4)));
            p.stage=5;
            return true;
        }
        // @end
    }
}

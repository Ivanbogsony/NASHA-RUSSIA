using System;
namespace Orenburg
{
    public static partial class Trade
    {
        // @logic
        public static int Div(int n, int d) { return n / d; }
        public static int Round50(int value) { return Math.Max(50, Div(value + 25,50)*50); }
        public static int Pct(int price, int pct) { return Round50(Div(price*pct,100)); }
        public static int Roll(Run s,int n)
        {
            s.seed = (s.seed*173 + 13849) % 1000003;
            return s.seed % n;
        }
        public static Run Start(Catalog c, Rules r, int seed, string name, int jacket)
        {
            var s = new Run();
            s.cash = r.initial;
            s.gas=35;
            s.parkX=7;
            s.parkZ=-4;
            s.carYaw=1.5708f;
            s.target=-1;
            s.seed = seed % 1000003;
            s.name = name;
            s.jacket = jacket;
            s.x = 0.1f;
            s.z = -1.35f;
            s.pitch = -0.13f;
            for (int i=0; i<r.slots; i++) Add(s,c,r);
            return s;
        }
        public static void Add(Run s,Catalog c,Rules r)
        {
            var p = new Lot();
            p.id = ++s.serial;
            p.born = s.minute;
            var m = c.models[Roll(s,c.models.Length)];
            if (p.id<=r.favorites.Length)
            {
                foreach (var alt in c.models)
                {
                    if (alt.name==r.favorites[p.id-1]) { m=alt; break; }
                }
            }
            p.model=m;
            p.speaker=Roll(s,r.names.Length);
            p.buyer=(p.speaker+3+Roll(s,r.names.Length-4))%r.names.Length;
            p.district=Roll(s,r.districts.Length);
            p.style=Roll(s,r.styles.Length);
            p.hue=Roll(s,8);
            p.boxed=Roll(s,3)>0;
            int x=Roll(s,100);
            int bucket=0;
            while (bucket<r.weights.Length-1 && x>=r.weights[bucket])
            {
                x-=r.weights[bucket];
                bucket++;
            }
            int rate=r.low[bucket]+Roll(s,r.high[bucket]-r.low[bucket]+1);
            p.fault=Roll(s,100)<(bucket>=3 ? 68 : 31) ? Roll(s,6) : -1;
            p.admitted=p.fault>=0 && Roll(s,100)<56;
            if (p.admitted) rate=Math.Max(30,rate-r.loss[p.fault]);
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
            s.lots.Add(p);
        }
        public static Lot Appointment(Run s)
        {
            foreach (var l in s.lots) if (l.stage==1 || l.stage==4) return l;
            return null;
        }
        public static bool Active(Run s,Lot p)
        {
            return p!=null && s.lots.Contains(p) && p.stage!=5;
        }
        public static void Advance(Run s,Catalog c,Rules r,int minutes)
        {
            s.minute+=minutes;
            while (s.minute>=s.refresh)
            {
                s.refresh+=30;
                for (int idx=s.lots.Count-1;idx>=0;idx--)
                {
                    if(s.lots[idx].stage==0 && s.lots[idx].patience<=0)
                    {
                        s.lots.RemoveAt(idx);
                        Add(s,c,r);
                    }
                }
                for (int k=0;k<4;k++)
                {
                    int start=Roll(s,s.lots.Count);
                    for (int j=0;j<s.lots.Count;j++)
                    {
                        int i=(start+j)%s.lots.Count;
                        var p=s.lots[i];
                        if (p.stage==0 && p.id>1 && !p.favorite && p.chat.Count==0)
                        {
                            s.lots.RemoveAt(i);
                            Add(s,c,r);
                            break;
                        }
                    }
                }
            }
        }
        public static bool Shift(Run s,Catalog c,Rules r)
        {
            if(s.yard || s.minute<s.lastShift || s.cash>=3000) return false;
            s.shifts++;
            s.cash+=900;
            Advance(s,c,r,120);
            s.lastShift=s.minute+30;
            return true;
        }
        // @end
    }
}

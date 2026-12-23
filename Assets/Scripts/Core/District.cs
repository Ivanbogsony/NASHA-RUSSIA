using System;
namespace Orenburg
{
    [Serializable] public class Place
    {
        public string id,name,shortName,kind,info,label;
        public float x,z;
    }
    public static partial class Trade
    {
        // @logic
        public static bool Near(Run s,float x,float z,float radius)
        {
            return s.yard && (s.x-x)*(s.x-x)+(s.z-z)*(s.z-z)<=radius*radius;
        }
        public static bool AtMeeting(Run s){return Near(s,-3.28f,0.44f,3.8f);}
        public static string VisitFriend(Run s,Place h)
        {
            if(!Near(s,h.x,h.z,4.2f)||s.wheel||s.boss==1)return "Подойди ближе.";
            string k=h.id;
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
                int take=Roll(s,100)<45 ? 150+Roll(s,220) : 600+Roll(s,700);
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
                s.gas=Math.Min(70,s.gas+10);s.cash-=120;return "Топливо для УАЗа получено. Остаток "+s.gas+" л.";
            }
            return h.info;
        }
        public static string Knock(Run s)
        {
            if(!Near(s,-45,36,4.2f) || s.wheel || s.boss==1)return "Подойди к дому Лёньки.";
            if(s.slippers)return "Гамлет машет тебе рукой. Авторитет двора!";
            s.knocks++;
            if(s.knocks==1)return "Кто там?";
            if(s.knocks==2)return "Пацаны, я знаю, что это вы!";
            if(s.knocks==3)return "ДА Я ВООБЩЕ-ТО ВИДЕО МОНТИРУЮ!";
            if(s.knocks==4)return "Я ЩАС ГАМЛЕТА ПОЗОВУ!";
            return StartChase(s);
        }
        public static string StartChase(Run s)
        {
            if(!Near(s,-45,36,4.2f)||s.wheel||s.boss==1||s.knocks<5)return "Сначала позвони в дверь.";
            s.boss=1;s.tries++;s.chaseMs=0;s.x=-45;s.z=23;s.yaw=0;s.pitch=0;
            s.hunterX=-45;s.hunterZ=32;s.target=-1;
            return "Пробуждение Гамлета";
        }
        public static bool Peace(Run s,int method)
        {
            if(s.boss!=1)return false;
            if(method==1 && s.snacks>0)s.snacks--;
            else if(method==2 && s.invitation>0)s.invitation--;
            else if(method!=0 || s.chaseMs<30000)return false;
            if(!s.slippers)s.reputation=Math.Min(100,s.reputation+10);
            s.slippers=true;s.boss=2;s.knocks=5;
            return true;
        }
        public static int Pursue(Run s,int ms)
        {
            if(s.boss!=1 || ms<=0)return s.boss;
            s.chaseMs+=Math.Min(ms,100);
            if(s.chaseMs>=30000){Peace(s,0);return 2;}
            if(s.chaseMs<3700)return 1;
            float dx=s.x-s.hunterX;
            float dz=s.z-s.hunterZ;
            float d=Root(dx*dx+dz*dz);
            if(d<1.28f){
                s.boss=3;s.knocks=s.slippers ? 5 : 4;
                return 3;
            }
            float chaseSpeed=s.chaseMs%7100>5600 ? 6.35f : 3.04f+s.chaseMs*0.000024f;
            float stride=chaseSpeed*Math.Min(ms,100)*0.001f/d;
            s.hunterX+=dx*stride;s.hunterZ+=dz*stride;
            return 1;
        }
        // @end
        public static float Root(float f){return (float)Math.Sqrt(f);}
    }
}

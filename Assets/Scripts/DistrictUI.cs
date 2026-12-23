using System;
using System.Linq;
using UnityEngine;
using static Orenburg.Trade;

namespace Orenburg
{
    public sealed partial class Game
    {
        Place selected;
        int marker=6;
        string doorReply="";
        static readonly string[] ToolsList={"Отвёртка","Пинцет","Присоска","Новая деталь","Клей","Тестер"};
        static readonly string[] Nodes={"Винт A","Винт B","Винт C","Винт D","Шлейф","Экран","АКБ","Камера","Корпус","Динамик","Порт","Уплотнение","Калибровка"};
        string SpotTitle(Place h){
            if(h.id=="inside")return "Домой";
            if(h.id=="dad")return "Дим-Димыч";
            if(h.id=="guest")return "Лавочка";
            return h.name;
        }
        Place PointAt(int i){
            if(i<world.layout.points.Length)return world.layout.points[i];
            return new Place{id="car",kind="service",x=s.parkX,z=s.parkZ,name="УАЗ Патриот",shortName="УАЗ",info="Здесь припаркована твоя машина. E — сесть или выйти."};
        }
        void Warp(int i)
        {
            if(s.boss==1 || s.wheel)return;
            var h=PointAt(i);s.target=-1;pc=false;device="Телефон";
            if(i<3){Visit(SpotTitle(h));return;}
            s.yard=true;
            foreach(var d in new[]{new Vector2(0,-2.14f),new Vector2(0,2.4f),new Vector2(-2.8f,0),new Vector2(2.8f,0),new Vector2(0,-3.6f),new Vector2(1.9f,1.9f)}){
                if(!Free(s,world.layout,h.x+d.x,h.z+d.y))continue;
                s.x=h.x+d.x;s.z=h.z+d.y;
                s.yaw=h.id=="river"?Mathf.PI:Mathf.Atan2(-d.x,-d.y);s.pitch=-.085f;
                Tick(2);Persist();Go("world");return;
            }
            Say("Место занято. Поставь метку и подойди сбоку.");
        }
        Color MarkerColor(Place h){
            if(h.kind=="friend")return mint;
            if(h.kind=="boss")return new Color32(255,111,85,255);
            if(h.kind=="service")return accent;
            return new Color32(134,191,255,255);
        }
        void Dot(float x,float y,float radius, Color c){
            Fill(new Rect(x-radius,y-radius,2*radius,2*radius),c);
        }
        void Plan(Rect rect,float cx,float cz,float k,bool full)
        {
            float X(float x)=>rect.center.x+(x-cx)*k;
            float Z(float z)=>rect.center.y+(cz-z)*k;
            Fill(rect,new Color32(26,41,53,255));
            Color roads=new Color32(59,76,94,255);
            foreach(int x in world.layout.roadsX) Fill(new Rect(X(x-3.8f),rect.y,7.6f*k,rect.height),roads);
            foreach(int z in world.layout.roadsZ) Fill(new Rect(rect.x,Z(z+3.8f),rect.width,7.6f*k),roads);
            foreach(var w in world.layout.yard)Fill(new Rect(X(w.x-w.w*.5f),Z(w.z+w.d*.5f),w.w*k,w.d*k),new Color32(77,94,107,255));
            Fill(new Rect(rect.x,Z(-59),rect.width,130*k),new Color32(31,83,103,255));
            for(int i=0;i<=world.layout.points.Length;i++){
                var h=PointAt(i);float x=X(h.x),y=Z(h.z);Color shade=MarkerColor(h);
                var halo=shade;halo.a=.15f;
                Dot(x,y,(full?12:6)+Mathf.Sin(Time.time*3)*2,halo);
                Dot(x,y,full?4:2.6f,shade);
                if(!full)continue;
                float dx=i==0?-55:i==1?-67:i==2?67:i==world.layout.points.Length?57:0;
                float dy=i==0?31:i==1?-34:i==2?-43:i==world.layout.points.Length?20:-24;
                float w=Mathf.Max(65,h.shortName.Length*10+12);
                var box=new Rect(Mathf.Clamp(x+dx-w/2,rect.x+3,rect.xMax-w-3),y+dy-13,w,27);
                Fill(box,i==marker?shade:ink);
                GUI.Label(box,h.shortName,Style(14,i==marker?ink:shade,bold,TextAnchor.MiddleCenter));
                if(GUI.Button(box,"",GUIStyle.none)||GUI.Button(new Rect(x-7,y-7,14,14),"",GUIStyle.none))marker=i;
            }
            float px=X(s.yard?s.x:-3),py=Z(s.yard?s.z:-9.3f);
            Dot(px,py,6,Color.white);Dot(px,py,4,new Color32(52,106,223,255));
            Dot(px+Mathf.Sin(s.yaw)*10,py-Mathf.Cos(s.yaw)*10,2.6f,Color.white);
        }
        void Radar(){
            GUI.BeginGroup(new Rect(27,H-260,178,177));
            Plan(new Rect(0,0,178,177),s.x,s.z,3.8f,false);GUI.EndGroup();
        }
        void DistrictMap()
        {
            Fill(new Rect(0,0,W,H),new Color(.035f,.055f,.092f,.91f));
            var area=new Rect(W/2-522,H/2-293,751,586);
            GUI.BeginGroup(area);Plan(new Rect(0,0,751,586),0,8,3.89f,true);GUI.EndGroup();
            GUILayout.BeginArea(new Rect(area.xMax+16,area.y,282,area.height));
            Heading("КАРТА  /  56");
            var h=PointAt(marker);
            Tag(h.name,21,MarkerColor(h),bold);
            Tag(h.info,16,pale);Gap();
            if(s.wheel){
                if(B("Выйти из машины")){Ride(s,world.layout);Go("world");}
            }else if(B("Перейти к месту",true))Warp(marker);
            if(B(s.target==marker?"Убрать метку":"Поставить метку")){s.target=s.target==marker?-1:marker;Go("world");}
            Gap();
            if(!s.wheel){
                Row();if(B("Верстак"))Visit("Верстак");if(B("Компьютер"))Visit("Компьютер");End();
                Row();if(B("Лавочка"))Visit("Лавочка");if(B(s.yard?"Домой":"Во двор"))Visit(s.yard?"Домой":"Во двор");End();
            }
            Tag("Выбери подпись на карте. У двери нажми E.",15,pale);
            if(B("Закрыть   Q"))Go("world");
            GUILayout.EndArea();
        }
        void House()
        {
            var h=selected;
            Heading(h.name);Tag(h.info,18,pale);Gap();
            if(h.id=="len")Tag("Звонки   "+s.knocks+" / 5",21,accent,bold);
            if(doorReply!="")Tag(doorReply,19,mint);
            if(B(h.label,true)){
                doorReply=h.id=="len"?Knock(s):VisitFriend(s,h);
                Persist();
                if(s.boss==1)Go("world");
            }
            if(h.id=="len" && s.slippers && B("Повторить погоню без награды")){StartChase(s);Persist();Go("world");}
            if(B("Выйти"))Go("world");
        }
        void ChaseHud()
        {
            var r=new Rect(W/2-295,35,590,96);
            Fill(r,ink);Fill(new Rect(r.x+18,r.y+45,554,7),card);
            Fill(new Rect(r.x+18,r.y+45,554*(1-s.chaseMs/30000f),7),new Color32(252,98,72,255));
            GUI.Label(new Rect(r.x,r.y,r.width,42),"ГАМЛЕТ   /   "+Mathf.CeilToInt((30000-s.chaseMs)*.001f)+" с",Style(24,accent,display,TextAnchor.MiddleCenter));
            string attack=s.chaseMs%7100>5600?"Легендарный спринт":s.chaseMs>22500?"Сейчас позвоню родителям!":s.chaseMs>12000?"Я всё вижу!":"Уходи от Гамлета!";
            GUI.Label(new Rect(r.x,r.y+54,r.width,39),s.chaseMs<3700?"ПРОБУЖДЕНИЕ • ХРАНИТЕЛЬ ДВОРА ЛЁНЬКИ":attack,Style(17,Color.white,bold,TextAnchor.MiddleCenter));
            var track=new Rect(27,H-242,260,164);Fill(track,ink);
            Dot(track.x+10+8*(60+s.x),track.y+10+8*(36-s.z),6,mint);
            Dot(track.x+10+8*(60+s.hunterX),track.y+10+8*(36-s.hunterZ),8,Color.red);
            var legend=new Rect(W/2-450,H-70,900,50);Fill(legend,ink);
            GUI.Label(legend,"Беги по кругу на Shift + WASD   •   Ты зелёная точка"+(s.snacks>0?"   •   G угостить":"")+(s.invitation>0?"   •   H в гости":""),Style(17,Color.white,bold,TextAnchor.MiddleCenter));
        }
        void Outcome()
        {
            if(s.boss==2){
                Heading("Гамлет повержен!");
                Tag("Авторитет двора   /   Легендарные тапочки   /   За первую победу +10 к доверию",18,mint);
            }else{
                Heading("Гамлет догнал тебя");
                Tag("Беги по периметру или принеси Газяву и Хрумку. Глеб может дать приглашение.");
                if(B("К двери Лёньки",true)){s.boss=0;Warp(6);}
            }
            if(B("Вернуться в район")){s.boss=0;Go("world");}
        }
        void OrdersPanel()
        {
            Heading("ПУНКТ ВЫДАЧИ");
            if(!s.lots.Any(p=>p.part==1 || p.part==2))Tag("Посылок нет. Закажи деталь на верстаке.");
            foreach(var p in s.lots.Where(q=>q.part==1||q.part==2).ToArray()){
                Tag("№ "+p.id+"   "+p.model.name+"   /   "+rules.parts[p.fault],18,accent);
                if(p.part==1)Tag("В пути, ещё "+(p.eta-s.seconds)+" с");
                else if(B("Забрать",true) && Pickup(s,p)){Persist();Say("Деталь получена");}
            }
            if(B("К верстаку"))Visit("Верстак");
        }
        void OrderPanel(Lot p)
        {
            if(p.part==1){Tag("Заказ в пути, ещё "+(p.eta-s.seconds)+" с. Придёт уведомление.",18,mint);return;}
            if(p.part==2){if(B("Деталь приехала. К ПВЗ",true))Warp(3);return;}
            Tag("Оплата сразу. Аналог снижает оценку на "+rules.analogDiscount+"%. Оригинал проще калибровать.",16,pale);
            Row();
            for(int g=1;g<3;g++){
                if(B((g==1?"Аналог":"Оригинал")+"    "+Rub(PartPrice(s,rules,p,g))+"    •    "+Transit(s,p,g)+" с")){
                    if(Order(s,p,rules,g)){Persist();Say("Заказ принят");}else Say("Не хватает денег или заказ уже оформлен");
                }
            }End();
        }
        int Needle()=>Mathf.RoundToInt(50+48*Mathf.Sin(Time.unscaledTime*3.3f));
        void Hit(Lot p,int node)
        {
            int result=Work(s,p,toolID,node,Needle());
            if(result<0)Say("Для ремонта нужны верстак и деталь");
            else if(result==0)Say("Проверь инструмент и узел. Штраф "+p.errors*2+"%");
            else if(result==2){Tick(25);Say("Ремонт закончен. Повтори проверку.");}
            Persist();
        }
        void RepairPanel(Lot p)
        {
            int node=NeededZone(p),tool=NeededTool(p);
            Tag(p.model.name+"   /   Шаг "+(p.work+1)+" из 10",21,accent,bold);
            string action=p.work<4?"Выкрути винт":new[]{"Отсоедини шлейф","Сними старый модуль","Поставь новый модуль","Подключи шлейф","Нанеси клей","Останови маркер в зелёной зоне"}[p.work-4];
            Tag(action+"   •   "+ToolsList[tool]+"   /   "+Nodes[node],18,mint);
            Tag("Инструменты",15,pale);
            for(int j=0;j<2;j++){Row();for(int i=j*3;i<j*3+3;i++)if(B(ToolsList[i],i==toolID))toolID=i;End();}
            Gap();
            if(p.work<9){
                Tag("Узлы телефона",15,pale);
                for(int j=0;j<3;j++){Row();for(int i=j*4;i<j*4+4;i++)if(B(Nodes[i],i==node))Hit(p,i);End();}
            }else{
                var meter=GUILayoutUtility.GetRect(100,33,GUILayout.ExpandWidth(true));Fill(meter,card);
                int t=CalTarget(p),w=Tolerance(s,p);
                Fill(new Rect(meter.x+(t-w)*meter.width/100,meter.y,2*w*meter.width/100,meter.height),mint);
                Fill(new Rect(meter.x+Needle()*meter.width/100,meter.y,4,meter.height),Color.white);
                if(B("Калибровать   /   Пробел",true))Hit(p,12);
            }
            Tag("Каждая ошибка снижает оценку на 2%, максимум на 12%. Сейчас −"+p.errors*2+"%.",16,pale);
        }
    }
}

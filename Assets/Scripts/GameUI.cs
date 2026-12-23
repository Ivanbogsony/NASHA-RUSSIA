using System;
using System.Globalization;
using System.Linq;
using UnityEngine;
using static Orenburg.Trade;
namespace Orenburg
{
    public sealed partial class Game
    {
        Font normal,bold,display;
        Color ink=new Color32(20,25,34,252),card=new Color32(46,53,64,255),accent=new Color32(255,194,61,255),pale=new Color32(192,202,210,255),mint=new Color32(119,229,182,255);
        float W,H;
        void SetFonts()
        {
            normal=Resources.Load<Font>("Inter_400Regular");bold=Resources.Load<Font>("Inter_700Bold");display=Resources.Load<Font>("Oswald_700Bold");
        }
        static string Rub(int x)=>x.ToString("N0",CultureInfo.GetCultureInfo("ru-RU"))+" ₽";
        string TimeText()=>"День "+(s.minute/1440+1)+"    "+((s.minute/60)%24).ToString("00")+":"+(s.minute%60).ToString("00");
        GUIStyle Style(int size,Color color,Font face=null,TextAnchor anchor=TextAnchor.MiddleLeft)
        {
            var st=new GUIStyle(GUI.skin.label){font=face??normal,fontSize=size,alignment=anchor,wordWrap=true,richText=false,padding=new RectOffset(5,5,4,4)};
            st.normal.textColor=color;return st;
        }
        void Fill(Rect area,Color color)
        {
            GUI.color=color;GUI.DrawTexture(area,Texture2D.whiteTexture);GUI.color=Color.white;
        }
        void Tag(string t,int size=17,Color? c=null,Font f=null){GUILayout.Label(t,Style(size,c??Color.white,f));}
        void Heading(string t){Tag(t,32,Color.white,display);GUILayout.Space(9);}
        void Gap(){GUILayout.Space(10);}
        bool B(string title,bool hot=false)
        {
            var st=Style(16,hot?ink:Color.white,bold,TextAnchor.MiddleCenter);
            st.margin=new RectOffset(3,3,3,3);st.padding=new RectOffset(12,12,10,10);
            st.normal.background=Texture2D.whiteTexture;st.hover.background=Texture2D.whiteTexture;st.active.background=Texture2D.whiteTexture;
            st.hover.textColor=st.active.textColor=st.normal.textColor;
            GUI.backgroundColor=hot?accent:card;
            bool fired=GUILayout.Button(title,st,GUILayout.MinHeight(43),GUILayout.ExpandWidth(true));GUI.backgroundColor=Color.white;
            return fired;
        }
        string Field(string value,int length)
        {
            var st=new GUIStyle(GUI.skin.textField){font=normal,fontSize=18,padding=new RectOffset(11,10,8,7)};
            return GUILayout.TextField(value,length,st,GUILayout.MinHeight(42));
        }
        void Row(){GUILayout.BeginHorizontal();}
        void End(){GUILayout.EndHorizontal();}
        void OnGUI()
        {
            float k=Mathf.Clamp(Mathf.Min(Screen.width/1110f,Screen.height/710f),.28f,2.85f);
            W=Screen.width/k;H=Screen.height/k;
            GUI.matrix=Matrix4x4.Scale(new Vector3(k,k,1));
            if(screen=="menu"){HomeMenu();return;}
            if(screen=="world"){if(s.boss==1)ChaseHud();else Hud();Notice();return;}
            if(screen=="map"){DistrictMap();Notice();return;}
            bool inspect=screen=="inspect" || screen=="fix";
            Fill(new Rect(0,0,W,H),new Color(.025f,.038f,.062f,inspect ? .10f:.56f));
            float width=Mathf.Min(W-36,(screen=="market"||pc)?992:750);
            if(inspect)width=Mathf.Min(width,W*.647f);
            var frame=new Rect(inspect?W-width-28:(W-width)/2,28,width,H-56);
            Fill(frame,ink);Fill(new Rect(frame.x,28,width,4),accent);
            GUILayout.BeginArea(new Rect(frame.x+24,47,width-48,H-92));
            Row();
            Tag(s==null?"НАША РАША":device+"     /     "+TimeText()+"     /     "+Rub(s.cash),17,accent,bold);
            GUILayout.FlexibleSpace();
            if(B("Назад   Esc"))ClosePanel();
            End();Gap();scroll=GUILayout.BeginScrollView(scroll);
            Content();
            GUILayout.EndScrollView();GUILayout.EndArea();Notice();
        }
        void Notice()
        {
            if(noticeEnd<=Time.unscaledTime)return;
            var a=new Rect(W*.5f-350,H-84,700,54);
            Fill(a,accent);GUI.Label(a,feedback,Style(17,ink,bold,TextAnchor.MiddleCenter));
        }
        void HomeMenu()
        {
            Fill(new Rect(0,0,W*.414f,H),new Color(.042f,.052f,.082f,.83f));
            GUILayout.BeginArea(new Rect(W*.053f,H*.088f,W*.31f,H*.89f));
            Tag("ОРЕНБУРГ     /     РОССИЯ     56",16,accent,bold);
            Tag("НАША РАША",Mathf.Min(88,Mathf.RoundToInt(W*.065f)),Color.white,display);
            Tag("От разбитого телефона до собственного миллиарда",18,pale);
            GUILayout.Space(34);
            if(automatic!=null && B("Продолжить игру",true))LoadRun(automatic);
            if(B("Новая игра",automatic==null))Go("profile");
            if(manual!=null && B("Загрузить ручное сохранение"))LoadRun(manual);
            if(automatic!=null && B("Статистика и достижения"))Go("stats");
            if(B("Настройки"))Go("options");
            if(B("Выход")){
                Application.Quit();
                #if UNITY_EDITOR
                UnityEditor.EditorApplication.isPlaying=false;
                #endif
            }
            GUILayout.FlexibleSpace();Tag("ГЛАВА 02     /     ДЕЛА РАЙОНА     •     0.2",13,pale,bold);
            GUILayout.EndArea();
        }
        void Hud()
        {
            Fill(new Rect(24,22,360,87),ink);
            GUI.Label(new Rect(40,28,338,37),(s.yard?"ДВОР":"КВАРТИРА")+"    /    "+TimeText(),Style(16,pale,bold));
            GUI.Label(new Rect(40,56,333,48),Rub(s.cash)+"     •     "+s.reputation+" доверие",Style(22,accent,bold));
            Fill(new Rect(W-452,22,427,88),ink);GUI.Label(new Rect(W-434,27,394,78),Objective(),Style(17,Color.white));
            Fill(new Rect(W/2-3,H/2-3,6,6),Color.white);
            if(s.yard)Radar();
            if(s.wheel){
                var speed=new Rect(W*.5f-127,H-152,254,64);Fill(speed,ink);
                GUI.Label(speed,Mathf.RoundToInt(Mathf.Abs(s.speed)*3.6f)+" км/ч    •    "+s.gas+" л",Style(24,accent,bold,TextAnchor.MiddleCenter));
            }
            if(s.target>=0 && s.target<=world.layout.points.Length){
                Place h=PointAt(s.target);
                float diff=Mathf.DeltaAngle(s.yaw*Mathf.Rad2Deg,Mathf.Atan2(h.x-s.x,h.z-s.z)*Mathf.Rad2Deg);
                string direction=!s.yard?"Выйди во двор":Mathf.Abs(diff)<20?"Впереди":Mathf.Abs(diff)>153?"Позади":diff>0?"Справа":"Слева";
                var dst=new Rect(W/2-181,123,362,49);Fill(dst,ink);
                GUI.Label(dst,direction+"   "+h.shortName+"   "+Mathf.RoundToInt(Dist(h.x,h.z))+" м",Style(16,mint,bold,TextAnchor.MiddleCenter));
            }
            var at=s.wheel?"Выйти из УАЗа":Nearest();
            if(at!=""){
                var r=new Rect(W/2-158,H*.63f,316,49);Fill(r,accent);GUI.Label(r,"E     "+at,Style(18,ink,bold,TextAnchor.MiddleCenter));
            }
            var bar=new Rect(W/2-474,H-63,948,41);Fill(bar,ink);GUI.Label(bar,"WASD   Ходить      Мышь   Обзор      E   Действие      Q   Карта      Tab   Телефон      I   Мои вещи      Esc   Пауза",Style(15,Color.white,bold,TextAnchor.MiddleCenter));
        }
        void Content()
        {
            switch(screen){
                case "profile":
                    Heading("НОВАЯ ИГРА");Tag("Как тебя зовут?");player=Field(player,20);Gap();
                    Tag("Цвет куртки в профиле");Row();
                    for(int i=0;i<3;i++)if(B(new[]{"Охра","Синий","Мята"}[i],coat==i))coat=i;
                    End();Gap();Tag("В кармане 15 000 ₽. Твоя первая цель — удвоить капитал.",18,pale);
                    if(automatic!=null)Tag("Новый старт заменит автосохранение. Ручной слот останется.",16,accent);
                    if(B("Начать утро",true)){LoadRun(Start(catalog,rules,UnityEngine.Random.Range(1,999999),player.Trim()==""?"Иван":player.Trim(),coat));Persist();}
                    break;
                case "call":case "father":
                    Heading("ДИМ-ДИМЫЧ");
                    Tag(screen=="call"?"«Ну чё, бизнесмен, проснулся? Патриот мой забирай. Свой я чиню, твой припаркован у гаражей. А ты с малого начни. Юра видел у соседа Xperia по дешёвке.»":"«Под капотом один оркестр. Прокатись на своём УАЗе. У тебя-то как? Записывай расходы, а то вечно будешь путать выручку с прибылью».",21);
                    Gap();Tag("Tab — телефон. Q — быстрый переход. Встречи у лавочки во дворе, ремонт в комнате за верстаком.",18,pale);
                    if(B(screen=="call"?"Спасибо, батя":"Увидимся",true))ClosePanel();
                    break;
                case "parts":OrdersPanel();break;
                case "place":House();break;
                case "outcome":Outcome();break;
                case "pause":
                    Heading("ПАУЗА    /    "+s.name);
                    if(B("Вернуться",true))Go("world");
                    if(B("Сохранить вручную")){if(Persist(1))Say("Ручное сохранение");}
                    if(manual!=null && B("Загрузить ручное сохранение"))LoadRun(manual);
                    if(B("Статистика и достижения"))Go("stats");
                    if(B("Настройки"))Go("options");
                    if(B("Сохранить и выйти в меню") && Persist())Go("menu");
                    break;
                case "stats":
                    var a=s??automatic;
                    if(a!=null){
                        Heading(a.name+"    /    ИТОГИ");
                        Tag("Продано "+a.sold+"     •     Прибыль "+Rub(a.profit)+"     •     Ремонтов "+a.skill,20,mint);
                        Tag("Куртка — "+new[]{"охра","синяя","мятная"}[a.jacket]);
                        Tag((a.visitMask==31?"✓":"○")+"  Свои на связи • Побывай у Санака, Мельникова, Егора, Глеба и Соломы");
                        Tag((a.slippers?"✓":"○")+"  Авторитет двора • Гамлет");
                        Tag((a.glebBeat?"✓":"○")+"  ОН НЕ СОВРАЛ?!");
                        Tag((a.melDance?"✓":"○")+"  Танец Мельникова");
                        Tag((a.boxWon?"✓":"○")+"  Коробка Санака");
                        Tag((a.sold>0?"✓":"○")+"  Первая сделка");
                        Tag((a.achieved?"✓":"○")+"  Двойной старт  /  30 000 ₽");
                        foreach(var p in a.lots.Where(x=>x.stage==5).Reverse())Tag(p.model.name+"     "+Rub(p.offer-p.paid-p.spent));
                    }break;
                case "options":
                    Heading("НАСТРОЙКИ");Tag("Чувствительность мыши");
                    if(B(sounds.muted?"Включить звук":"Выключить звук"))sounds.Mute();
                    sensitivity=GUILayout.HorizontalSlider(sensitivity,.25f,3);
                    Row();if(B("30 кадр/с"))Application.targetFrameRate=30;if(B("60 кадр/с"))Application.targetFrameRate=60;if(B("Без лимита"))Application.targetFrameRate=-1;End();
                    if(B("Применить",true)){PlayerPrefs.SetFloat("sensitivity",sensitivity);PlayerPrefs.Save();ClosePanel();}
                    break;
                case "boot":
                    Heading("ЗАПУСК СИСТЕМЫ…");Tag("Core i5-3470   •   8 ГБ DDR3   •   GTX 750 Ti   •   HDD 500 ГБ");break;
                case "phone":
                    Heading("СМАРТФОН");Tag("Оренбург · "+TimeText(),16,pale);
                    Row();if(B("Рынок",true)){conversations=favorites=false;Go("market");}
                    if(B("Диалоги")){query="";page=0;conversations=true;afford=favorites=false;Go("market");}
                    if(B("Избранное")){query="";page=0;favorites=true;afford=conversations=false;Go("market");}End();
                    Row();if(B("Мои вещи"))Go("bag");if(B("Карта"))Go("map");if(B("Калькулятор"))Go("calculator");End();
                    Gap();Tag("Гараж 56",20,accent,bold);
                    Tag("Юра Волков   /   Пацаны, есть одна темка. Кто первый напишет продавцу, того и скидка.");
                    Tag("Самфинг   /   А у меня и без экрана работает. Просто экран отдельно отдыхает.");
                    Tag("Bogsony AI   /   Прежде чем брать Xperia, проверь автофокус и аккумулятор.",17,mint);
                    if(Appointment(s)!=null && B("К лавочке",true))Visit("Лавочка");
                    break;
                case "calculator":
                    Heading("КАЛЬКУЛЯТОР");
                    Tag("Покупка, ₽");calcA=Field(calcA,7);Tag("Ремонт, ₽");calcB=Field(calcB,7);Tag("Продажа, ₽");calcC=Field(calcC,7);
                    if(int.TryParse(calcA,out int buy) && int.TryParse(calcB,out int repair) && int.TryParse(calcC,out int sell) && buy>=0 && repair>=0 && sell>=0)
                        Tag("Прибыль "+Rub(sell-buy-repair),24,mint,bold);
                    else Tag("Введи три неотрицательные суммы.");
                    if(B("Вернуться в телефон"))Go("phone");
                    break;
                case "market":MarketPanel();break;
                case "bag":case "bench":Bag();break;
                case "detail":Detail();break;
                case "inspect":case "fix":CheckPhone();break;
                case "ad":case "inbox":case "settle":TradePanel();break;
            }
        }
    }
}

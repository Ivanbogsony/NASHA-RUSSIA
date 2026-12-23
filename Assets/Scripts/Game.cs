using System;
using System.Linq;
using UnityEngine;
using static Orenburg.Trade;
namespace Orenburg
{
    public sealed partial class Game : MonoBehaviour
    {
        Catalog catalog;
        Rules rules;
        WorldView world;
        GameAudio sounds;
        float angle=-18;
        bool conversations=false;
        string calcA="6400",calcB="950",calcC="10400";
        Run s,automatic,manual;
        Lot current;
        string screen="menu",feedback="",device="Телефон",query="",bid="",description="",player="Иван";
        bool honest=true,afford=false,favorites=false,pc=false;
        int coat=0,sort=0,toolID=0,page=0;
        float lastSave,noticeEnd,clock,boot,sensitivity=1;
        Vector2 scroll;
        void Awake()
        {
            var content=GameContent.Load();catalog=content.Phones();sounds=gameObject.AddComponent<GameAudio>();
            rules=content.Parameters();
            world=gameObject.AddComponent<WorldView>();world.Setup();
            automatic=SaveStore.Load(0); manual=SaveStore.Load(1);
            sensitivity=PlayerPrefs.GetFloat("sensitivity",1);
            Application.targetFrameRate=60;
            SetFonts();
        }
        void Say(string line){ sounds.Play(1.33f);feedback=line;noticeEnd=Time.unscaledTime+3.6f; }
        bool Persist(int slot=0)
        {
            if(s==null)return false;
            try{
                SaveStore.Save(slot,s);
                if(slot==0) automatic=SaveStore.Load(0);else manual=SaveStore.Load(1);
                lastSave=Time.unscaledTime;return true;
            }catch(Exception e){Say("Не удалось записать игру");Debug.LogWarning(e.Message);return false;}
        }
        void LoadRun(Run value)
        {
            if(value==null)return;
            s=JsonUtility.FromJson<Run>(JsonUtility.ToJson(value));
            Restore(s,world.layout);
            current=null;clock=0;secondBank=0;query="";page=0;sort=0;afford=false;favorites=false;conversations=false;
            Go(s.intro?"call":"world");
        }
        void Go(string to)
        {
            screen=to;scroll=Vector2.zero;
            if(to=="world" || to=="menu"){pc=false;device="Телефон";}
            if(to=="menu")s=null;
            Cursor.lockState=to=="world"?CursorLockMode.Locked:CursorLockMode.None;
            Cursor.visible=to!="world";
            if(to=="inspect" || to=="fix")angle=-18;
            if(to=="call" || to=="boot")sounds.Play(1.5f);
        }
        void ClosePanel()
        {
            if(screen=="call"){s.intro=false;Persist();Go("world");}
            else if(screen=="menu")return;
            else if(screen=="world"){Persist();Go("pause");}
            else if(screen=="profile" || screen=="options" || screen=="stats")Go(s==null?"menu":"pause");
            else if(screen=="detail")Go("market");
            else if(screen=="fix" || screen=="ad" || screen=="inbox")Go("bag");
            else Go("world");
        }
        void OnApplicationQuit(){Persist();}
        void OnApplicationPause(bool paused){if(paused)Persist();}
        void Tick(int minutes)
        {
            Advance(s,catalog,rules,minutes);
        }
        float secondBank;
        void Seconds()
        {
            Pulse(s,rules);
            foreach(var p in s.lots){
                if(p.stage==3 && p.offer>0 && p.expires==s.seconds+55) Say(rules.names[p.buyer]+" предлагает "+Rub(p.offer));
                if(p.part==2 && p.eta==s.seconds)Say("ПВЗ • Заказ № "+p.id+" приехал");
            }
        }
        void Update()
        {
            sounds.Ambience(s,screen=="pause");
            if(s==null)return;
            if(Input.GetKeyDown(KeyCode.Escape)){ClosePanel();return;}
            if(screen=="pause" || screen=="call" || screen=="options" || screen=="stats" || screen=="outcome" || !Application.isFocused)return;
            secondBank+=Time.unscaledDeltaTime;
            clock+=Time.unscaledDeltaTime;
            if(secondBank>=1){Seconds();secondBank-=1;}
            if(clock>=4){Tick(1);clock-=4;}
            if(Time.unscaledTime-lastSave>25)Persist();
            if(screen=="map" && Input.GetKeyDown(KeyCode.Q)){Go("world");return;}
            if(screen=="fix" && current.work==9 && Input.GetKeyDown(KeyCode.Space))Hit(current,12);
            if(screen=="boot" && Time.unscaledTime>boot)Go("market");
            if(screen!="world")return;
            float dt=Mathf.Min(Time.deltaTime,.06f);
            if(s.wheel){
                Drive(s,world.layout,dt,Axis(KeyCode.W,KeyCode.S),Axis(KeyCode.D,KeyCode.A),Input.GetKey(KeyCode.Space));
                if(Input.GetKeyDown(KeyCode.E)){Ride(s,world.layout);Persist();}
                else if(Input.GetKeyDown(KeyCode.Q))Go("map");
                return;
            }
            if(s.boss==1){
                if(Input.GetKeyDown(KeyCode.G))Peace(s,1);
                if(Input.GetKeyDown(KeyCode.H))Peace(s,2);
                if(Pursue(s,Mathf.RoundToInt(dt*1000))!=1){Persist();Go("outcome");return;}
                if(s.chaseMs<3700)return;
            }
            s.yaw+=Input.GetAxisRaw("Mouse X")*.035f*sensitivity+Axis(KeyCode.RightArrow,KeyCode.LeftArrow)*dt*2;
            s.pitch=Mathf.Clamp(s.pitch+Input.GetAxisRaw("Mouse Y")*.035f*sensitivity+Axis(KeyCode.UpArrow,KeyCode.DownArrow)*dt,-1.28f,1.22f);
            var v=Vector2.ClampMagnitude(new Vector2(Axis(KeyCode.D,KeyCode.A),Axis(KeyCode.W,KeyCode.S)),1)*dt*(Input.GetKey(KeyCode.LeftShift)?(s.unlocked?6.16f:5.5f):3.1f);
            float sn=Mathf.Sin(s.yaw),cs=Mathf.Cos(s.yaw);
            Move(s,world.layout,v.x*cs+v.y*sn,v.y*cs-v.x*sn);
            if(s.boss==1)return;
            if(Input.GetKeyDown(KeyCode.E))Use(Nearest());
            else if(Input.GetKeyDown(KeyCode.Tab))Go("phone");
            else if(Input.GetKeyDown(KeyCode.M))Go("market");
            else if(Input.GetKeyDown(KeyCode.I))Go("bag");
            else if(Input.GetKeyDown(KeyCode.F5)){if(Persist(1))Say("Ручное сохранение");}
            else if(Input.GetKeyDown(KeyCode.Q))Go("map");
        }
        static int Axis(KeyCode a,KeyCode b)=>(Input.GetKey(a)?1:0)-(Input.GetKey(b)?1:0);
        void LateUpdate(){world.Frame(s,s==null,pc,screen=="inspect" || screen=="fix" ? current : null,angle);}
        float Dist(float x,float z)=>Vector2.Distance(new Vector2(s.x,s.z),new Vector2(x,z));
        string Nearest()
        {
            if(s.yard)
            {
                float best=3.55f; string title="";
                foreach(var h in world.layout.points){
                    float distance=Dist(h.x,h.z);
                    if(distance<best){best=distance;title=SpotTitle(h);}
                }
                if(Dist(s.parkX,s.parkZ)<(title==""?4.2f:best))return "УАЗ";
                return title;
            } else {
                if(Dist(3.41f,-.52f)<1.76f)return "Во двор";
                if(Dist(-.94f,2.13f)<1.82f)return "Компьютер";
                if(Dist(2.07f,2.18f)<1.72f)return "Верстак";
                if(Dist(-2.87f,-.91f)<1.59f)return "Диван";
            }
            return "";
        }
        void Use(string spot)
        {
            switch(spot){
                case "Во двор":case "Домой":Door(s);Tick(2);Persist();Go("world");break;
                case "Компьютер":pc=true;device="Домашний ПК";boot=Time.unscaledTime+1.6f;Go("boot");break;
                case "Верстак":Go("bench");break;
                case "Диван":Tick(120);Say("Два часа спустя");Go("world");break;
                case "Лавочка":
                    current=Appointment(s);
                    if(current==null){Go("world");Say("Пока никто не пришёл. Договорись о встрече.");}
                    else Go(current.stage==1?"inspect":"settle");
                    break;
                case "Дим-Димыч":Go("father");break;
                case "УАЗ":if(Ride(s,world.layout)){Go("world");Persist();}break;
                default:
                    var match=world.layout.points.FirstOrDefault(h=>SpotTitle(h)==spot);
                    if(match!=null){selected=match;doorReply="";Go(match.id=="parts"?"parts":"place");}
                    else Say("Подойди поближе или нажми Q");
                    break;
            }
        }
        void Visit(string at)
        {
            if(s.wheel || s.boss==1)return;
            bool outside=at=="Лавочка" || at=="Дим-Димыч" || at=="Домой";
            if(outside!=s.yard){Door(s);Tick(2);}
            s.pitch=-.16f;s.yaw=0;
            switch(at){
                case "Компьютер":s.x=-.58f;s.z=1.09f;break;
                case "Верстак":s.x=2;s.z=1.11f;break;
                case "Лавочка":s.x=-3.27f;s.z=-1.05f;break;
                case "Дим-Димыч":s.x=.28f;s.z=-4.5f;break;
                case "Во двор":s.x=2.57f;s.z=-.52f;break;
                case "Домой":s.x=-3;s.z=-9;break;
            }
            pc=false;device="Телефон";Use(at);
        }
        string Objective()
        {
            if(s.wheel)return "W/S газ и задний ход • A/D руль • Пробел тормоз • E выйти";
            if(s.lots.Any(p=>p.part==2))return "Деталь приехала. Забери её в ПВЗ [ Q ].";
            if(s.lots.Any(p=>Live(s,p)))return "Покупатель написал. Проверь отклики [ I ].";
            var a=Appointment(s);
            if(a!=null)return "У лавочки ждёт "+rules.names[a.stage==1?a.speaker:a.buyer]+". Нажми Q для перехода.";
            if(s.lots.Any(p=>p.stage==3))return "Открой свои объявления [ I ]. Проверь отклики покупателей.";
            if(s.lots.Any(p=>p.stage==2))return "Проверь телефон на верстаке [ Q ] или выставь его [ I ].";
            return s.sold>0?"Собери "+Rub(rules.target)+". Новые объявления каждые полчаса.":"Найди первый телефон на рынке [ M ]. Попробуй начать с Xperia.";
        }
    }
}

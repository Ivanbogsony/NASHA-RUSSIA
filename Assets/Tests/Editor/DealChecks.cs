using System;
using System.Linq;
using UnityEditor;
using UnityEngine;
using static Orenburg.Trade;
namespace Orenburg.EditorTools
{
    public static class DealChecks
    {
        static void Check(bool ok,string label) { if(!ok)throw new InvalidOperationException(label); }
        [MenuItem("Tools/Nasha Rasha/Run smoke tests")]
        public static void RunAll()
        {
            var c=JsonUtility.FromJson<Catalog>(Resources.Load<TextAsset>("Catalog").text);
            var r=JsonUtility.FromJson<Rules>(Resources.Load<TextAsset>("Rules").text);
            var l=JsonUtility.FromJson<Layout>(Resources.Load<TextAsset>("Layout").text);
            Check(c.models.Length>=30 && r.slots>=100 && r.weights.Sum()==100,"База");
            Check(l.groups.Sum(x=>x.count)*10==Resources.Load<TextAsset>("World").bytes.Length,"Модель сцены");
            Check(Resources.Load<Shader>("Orenburg")!=null,"Шейдер");
            var s=Start(c,r,56,"Иван",1);var p=s.lots[0];
            Check(s.cash==15000 && s.lots.Count>=100 && Free(s,l,s.x,s.z),"Старт");
            Check(Reply(s,p,r,"За 5800 заберу").Contains("5800") && Reserve(s,p),"Торг");
            Check(!Buy(s,p,c,r) && !Reserve(s,s.lots[1]),"Бронь");
            Door(s);Check(Scan(s,p,1) && Known(p) && Rebate(s,p) && !Rebate(s,p),"Диагностика");
            Check(Buy(s,p,c,r) && !Buy(s,p,c,r) && s.cash==9900,"Покупка");
            Door(s);Check(Repair(s,p,r,2) && !Repair(s,p,r,2),"Ремонт");
            Check(!Post(s,p,r,-1,true,"") && Post(s,p,r,10400,true,"Состояние проверено"),"Объявление");
            Advance(s,c,r,60);Check(Meet(s,p),"Покупатель");
            s=JsonUtility.FromJson<Run>(JsonUtility.ToJson(s));SaveStore.Validate(s);
            Door(s);p=Appointment(s);Check(Sell(s,p) && !Sell(s,p) && s.profit==4350 && s.cash==19350,"Продажа");
            Debug.Log("НАША РАША — тесты пройдены, остаток 19 350 ₽.");
        }
    }
}

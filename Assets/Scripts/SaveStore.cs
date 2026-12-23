using System;
using System.IO;
using System.Linq;
using UnityEngine;
namespace Orenburg
{
    public static class SaveStore
    {
        public static string PathFor(int slot) => Path.Combine(Application.persistentDataPath, "orenburg_v2_"+slot+".json");
        public static void Validate(Run s)
        {
            if (s==null || s.version!=2 || s.lots==null || s.cash<0 || s.lots.Count<1 || s.lots.Any(p=>p==null || p.model==null || p.stage<0 || p.stage>5 || p.model.parts==null || p.model.parts.Length!=6 || p.chat==null)
                || s.lots.Select(p=>p.id).Distinct().Count()!=s.lots.Count || s.lots.Count(p=>p.stage==1||p.stage==4)>1) throw new InvalidDataException("Проверь версию и целостность сохранения");
        }
        public static void Save(int slot, Run s)
        {
            Validate(s);
            var file=PathFor(slot);
            Directory.CreateDirectory(Application.persistentDataPath);
            File.WriteAllText(file+".tmp",JsonUtility.ToJson(s));
            Validate(JsonUtility.FromJson<Run>(File.ReadAllText(file+".tmp")));
            if (File.Exists(file))
            {
                if(ReadFile(file)!=null) File.Copy(file,file+".bak",true);
                File.Delete(file);
            }
            File.Move(file+".tmp",file);
        }
        static Run ReadFile(string file)
        {
            try {
                if (!File.Exists(file)) return null;
                Run state=JsonUtility.FromJson<Run>(File.ReadAllText(file)); Trade.Upgrade(state); Validate(state);return state;
            }
            catch(Exception e) {Debug.LogWarning(e.Message);return null;}
        }
        public static Run Load(int slot)
        {
            string f=PathFor(slot);
            return ReadFile(f) ?? ReadFile(f+".tmp") ?? ReadFile(f+".bak") ?? ReadFile(f.Replace("orenburg_v2_","orenburg_v1_"));
        }
    }
}

using UnityEngine;
namespace Orenburg
{
    [CreateAssetMenu(menuName="Nasha Rasha/Набор данных")]
    public sealed class GameContent : ScriptableObject
    {
        public TextAsset database,settings;
        public Catalog Phones()=>JsonUtility.FromJson<Catalog>(database.text);
        public Rules Parameters()=>JsonUtility.FromJson<Rules>(settings.text);
        public static GameContent Load()
        {
            var content=Resources.Load<GameContent>("DataSet");
            if(content && content.database && content.settings)return content;
            content=CreateInstance<GameContent>();
            content.database=Resources.Load<TextAsset>("Catalog");
            content.settings=Resources.Load<TextAsset>("Rules");
            return content;
        }
    }
}

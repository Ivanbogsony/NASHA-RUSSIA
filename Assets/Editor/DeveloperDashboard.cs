using System;
using System.IO;
using System.Reflection;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build.Reporting;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
namespace Orenburg.EditorTools
{
    [InitializeOnLoad]
    public sealed class DeveloperDashboard : EditorWindow
    {
        const string Entry="Assets/Scenes/Start.unity";
        const string Profile="Assets/Settings/OrenburgURP.asset";
        static DeveloperDashboard()
        {
            EditorApplication.delayCall+=FirstImport;
        }
        static void FirstImport()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode || EditorApplication.isCompiling)return;
            if(!AssetDatabase.LoadAssetAtPath<GameContent>("Assets/Resources/DataSet.asset")){
                var content=GameContent.Load();
                if(content && content.database && content.settings)AssetDatabase.CreateAsset(content,"Assets/Resources/DataSet.asset");
            }
            if(GraphicsSettings.defaultRenderPipeline==null){
                try{SetupURP();}catch(Exception e){Debug.LogError("Не настроен URP. Открой Tools → Nasha Rasha → Developer Dashboard. "+e);}
            }
            var scene=EditorSceneManager.GetActiveScene();
            if(!Application.isBatchMode && string.IsNullOrEmpty(scene.path) && !scene.isDirty && scene.rootCount<=2)
                EditorSceneManager.OpenScene(Entry);
        }
        [MenuItem("Tools/Nasha Rasha/Developer Dashboard")]
        public static void Open() { GetWindow<DeveloperDashboard>("НАША РАША"); }
        public static void SetupURP()
        {
            if(!AssetDatabase.IsValidFolder("Assets/Settings"))AssetDatabase.CreateFolder("Assets","Settings");
            var asset=AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(Profile);
            if(!asset){
                string rdPath="Assets/Settings/SceneRenderer.asset";
                var data=AssetDatabase.LoadAssetAtPath<UniversalRendererData>(rdPath);
                if(!data){
                    data=CreateInstance<UniversalRendererData>();
                    AssetDatabase.CreateAsset(data,rdPath);
                }
                var factory=typeof(UniversalRenderPipelineAsset).GetMethod("Create",BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Static,null,new Type[]{typeof(ScriptableRendererData)},null);
                if(factory!=null)asset=(UniversalRenderPipelineAsset)factory.Invoke(null,new object[]{data});
                if(!asset){
                    asset=CreateInstance<UniversalRenderPipelineAsset>();
                    var serialized=new SerializedObject(asset);
                    var list=serialized.FindProperty("m_RendererDataList");
                    if(list==null)throw new InvalidOperationException("Создай URP Asset with Universal Renderer через меню Assets → Create → Rendering.");
                    list.arraySize=1;list.GetArrayElementAtIndex(0).objectReferenceValue=data;
                    serialized.ApplyModifiedPropertiesWithoutUndo();
                }
                AssetDatabase.CreateAsset(asset,Profile);
            }
            GraphicsSettings.defaultRenderPipeline=asset;
            QualitySettings.renderPipeline=asset;
            AssetDatabase.SaveAssets();
        }
        void OnGUI()
        {
            EditorGUILayout.LabelField("Оренбург   /   Глава 01",EditorStyles.boldLabel);
            EditorGUILayout.LabelField("Профиль",GraphicsSettings.currentRenderPipeline?GraphicsSettings.currentRenderPipeline.name:"Не назначен");
            if(GUILayout.Button("Подготовить URP"))SetupURP();
            if(GUILayout.Button("Открыть стартовую сцену") && EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())EditorSceneManager.OpenScene(Entry);
            if(GUILayout.Button("Перечитать данные и модели")){AssetDatabase.Refresh();DealChecks.RunAll();}
            if(GUILayout.Button("Тесты сделок, геометрии и сохранения"))DealChecks.RunAll();
            if(GUILayout.Button("Открыть настройки рынка"))Selection.activeObject=Resources.Load<TextAsset>("Rules");
            if(GUILayout.Button("Папка локальных сохранений"))EditorUtility.RevealInFinder(Application.persistentDataPath);
            if(GUILayout.Button("Собрать Windows x64"))BuildWindows();
            EditorGUILayout.HelpBox("Новые XLSX импортируй скриптом Tools/import_catalog.py. Генератор сцены — Tools/build_world.py. Инструкция в README.md.",MessageType.Info);
        }
        public static void BuildWindows()
        {
            SetupURP();DealChecks.RunAll();
            Directory.CreateDirectory("Builds/Win64");
            PlayerSettings.productName="НАША РАША";
            PlayerSettings.companyName="Orenburg56";
            var report=BuildPipeline.BuildPlayer(new BuildPlayerOptions{
                scenes=new[]{Entry},locationPathName="Builds/Win64/NashaRasha.exe",target=BuildTarget.StandaloneWindows64,options=BuildOptions.None});
            if(report.summary.result!=BuildResult.Succeeded)throw new Exception("Сборка остановлена. См. Unity Console.");
        }
    }
}

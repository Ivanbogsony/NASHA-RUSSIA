using System;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build.Reporting;
using UnityEngine;
using UnityEngine.Rendering;
namespace Orenburg.EditorTools
{
    [InitializeOnLoad]
    public sealed class DeveloperDashboard : EditorWindow
    {
        const string Entry="Assets/Scenes/Start.unity";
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
            var scene=UnityEngine.SceneManagement.SceneManager.GetActiveScene();
            if(!Application.isBatchMode && string.IsNullOrEmpty(scene.path) && !scene.isDirty && scene.rootCount<=2)
                EditorSceneManager.OpenScene(Entry);
        }
        [MenuItem("Tools/Nasha Rasha/Developer Dashboard")]
        public static void Open() { GetWindow<DeveloperDashboard>("НАША РАША"); }
        void OnGUI()
        {
            EditorGUILayout.LabelField("Оренбург   /   Глава 01",EditorStyles.boldLabel);
            EditorGUILayout.LabelField("Профиль",GraphicsSettings.currentRenderPipeline?GraphicsSettings.currentRenderPipeline.name:"Built-in");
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
            DealChecks.RunAll();
            Directory.CreateDirectory("Builds/Win64");
            PlayerSettings.productName="НАША РАША";
            PlayerSettings.companyName="Orenburg56";
            var report=BuildPipeline.BuildPlayer(new BuildPlayerOptions{
                scenes=new[]{Entry},locationPathName="Builds/Win64/NashaRasha.exe",target=BuildTarget.StandaloneWindows64,options=BuildOptions.None});
            if(report.summary.result!=BuildResult.Succeeded)throw new Exception("Сборка остановлена. См. Unity Console.");
        }
    }
}

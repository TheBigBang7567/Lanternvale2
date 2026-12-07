using UnityEditor;
using UnityEngine;

namespace LanternVale.SignatureCombat.Editor
{
    public static class RiposteProfileFactory
    {
        [MenuItem("Lantern Vale/Combat/Create Missing Riposte Profiles")]
        public static void Create()
        {
            const string folder = "Assets/_Project/ScriptableObjects/Combat";
            System.IO.Directory.CreateDirectory(folder);
            AssetDatabase.Refresh();
            Make(folder, CounterWeapon.TwinDaggers, "Riposte_Daggers", 18, 2, 1.8f, 0.75f);
            Make(folder, CounterWeapon.Greatsword, "Riposte_Greatsword", 48, 1, 2.6f, 1.3f);
            Make(folder, CounterWeapon.IronSpear, "Riposte_Spear", 35, 1, 3.2f, 0.8f);
            Make(folder, CounterWeapon.LanternStaff, "Riposte_Staff", 32, 1, 2.5f, 1f);
            Make(folder, CounterWeapon.Longbow, "Riposte_Bow", 24, 1, 1.5f, 0.7f);
            AssetDatabase.SaveAssets();
        }
        private static void Make(string folder, CounterWeapon weapon, string state, float damage, int hits, float reach, float duration)
        {
            string path = folder + "/" + state + ".asset";
            if (AssetDatabase.LoadAssetAtPath<Object>(path) != null) return;
            var profile = ScriptableObject.CreateInstance<RiposteProfile>();
            profile.weapon = weapon; profile.attackState = "Base Layer." + state;
            profile.damagePerImpact = damage; profile.maximumImpacts = hits;
            profile.reach = reach; profile.duration = duration;
            AssetDatabase.CreateAsset(profile, path);
        }
    }
}

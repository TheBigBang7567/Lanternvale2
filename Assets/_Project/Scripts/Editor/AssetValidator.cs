#if UNITY_EDITOR
using System.Collections.Generic;
using LanternVale.Equipment;
using UnityEditor;
using UnityEngine;

namespace LanternVale.Editor
{
    /// <summary>
    /// Editor validation for Lantern Vale asset integration.
    /// Run via: Lantern Vale &gt; Validate Assets.
    /// Checks active loaded scene attachments, nonempty socket names and Animator Avatars.
    /// Does not inspect unopened prefabs, validate Humanoid bone maps or test gameplay.
    /// </summary>
    public static class AssetValidator
    {
        [MenuItem("Lantern Vale/Validate Assets")]
        public static void ValidateAll()
        {
            int errors = 0;
            int warnings = 0;

            foreach (var attachment in Object.FindObjectsOfType<WeaponAttachment>())
            {
                if (attachment.Data == null)
                {
                    Debug.LogWarning($"[AssetValidator] {attachment.name}: no WeaponData assigned.", attachment);
                    warnings++;
                }
                else if (attachment.Data.prefab == null)
                {
                    Debug.LogError($"[AssetValidator] {attachment.name}: WeaponData '{attachment.Data.displayName}' has no prefab.", attachment);
                    errors++;
                }
            }

            foreach (var socket in Object.FindObjectsOfType<EquipmentSocket>())
            {
                if (string.IsNullOrEmpty(socket.SlotName))
                {
                    Debug.LogError($"[AssetValidator] {socket.name}: SlotName is empty.", socket);
                    errors++;
                }
            }

            foreach (var animator in Object.FindObjectsOfType<Animator>())
            {
                if (animator.avatar == null)
                {
                    Debug.LogWarning($"[AssetValidator] {animator.name}: Animator has no Avatar assigned.", animator);
                    warnings++;
                }
            }

            Debug.Log($"[AssetValidator] Done. Errors: {errors}, Warnings: {warnings}.");
        }
    }
}
#endif

using System.Collections.Generic;
using LanternVale.Equipment;
using UnityEngine;

namespace LanternVale.Systems
{
    /// <summary>
    /// Central registry of asset references (character prefabs, weapon data,
    /// environment prefabs, VFX). Designers assign assets here once; gameplay
    /// code reads from this config instead of hardcoding scene lookups.
    /// Create via: Assets &gt; Create &gt; Lantern Vale &gt; Asset Config.
    /// </summary>
    [CreateAssetMenu(fileName = "AssetConfig", menuName = "Lantern Vale/Asset Config")]
    public class AssetConfig : ScriptableObject
    {
        [Header("Characters")]
        [Tooltip("Player character prefab (e.g. KayKit Rogue_Hooded).")]
        public GameObject playerPrefab;

        [Tooltip("Enemy prefabs (e.g. KayKit Skeleton_Warrior, Skeleton_Minion).")]
        public List<GameObject> enemyPrefabs = new List<GameObject>();

        [Header("Equipment")]
        [Tooltip("All weapon data assets available to the player.")]
        public List<WeaponData> weaponData = new List<WeaponData>();

        [Header("Environment")]
        [Tooltip("Lantern prefab (Kenney lantern + LanternController).")]
        public GameObject lanternPrefab;

        [Tooltip("Chest prefab (KayKit chest + ChestInteractable).")]
        public GameObject chestPrefab;

        [Tooltip("Door prefab (KayKit wall_doorway / Kenney wall-door + DoorInteractable).")]
        public GameObject doorPrefab;

        [Header("VFX")]
        [Tooltip("Generic hit VFX prefab (pooled via ObjectPool).")]
        public GameObject hitVfxPrefab;

        [Tooltip("Generic pickup VFX prefab (pooled via ObjectPool).")]
        public GameObject pickupVfxPrefab;
    }
}

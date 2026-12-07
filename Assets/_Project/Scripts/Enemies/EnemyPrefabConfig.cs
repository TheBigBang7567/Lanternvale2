using UnityEngine;

namespace LanternVale.Enemies
{
    /// <summary>
    /// Per-enemy-type configuration (health, damage, speed, Animator
    /// overrides). Attach the data asset to enemy prefabs so each enemy
    /// type (Skeleton_Warrior, Skeleton_Minion, future Quaternius monsters)
    /// can be tuned without code changes.
    /// Create via: Assets &gt; Create &gt; Lantern Vale &gt; Enemy Prefab Config.
    /// </summary>
    [CreateAssetMenu(fileName = "EnemyPrefabConfig", menuName = "Lantern Vale/Enemy Prefab Config")]
    public class EnemyPrefabConfig : ScriptableObject
    {
        [Tooltip("Display name, e.g. 'Skeleton Warrior'.")]
        public string displayName = "Unnamed Enemy";

        [Tooltip("Enemy model prefab (GLB/FBX import).")]
        public GameObject prefab;

        [Tooltip("Animator Controller override for this enemy (null = default).")]
        public RuntimeAnimatorController animatorOverride;

        [Header("Stats")]
        public float maxHealth = 50f;
        public float damage = 10f;
        public float moveSpeed = 3f;

        [Header("Behaviour")]
        [Tooltip("Distance at which the enemy starts chasing.")]
        public float aggroRange = 12f;

        [Tooltip("Distance at which the enemy attacks.")]
        public float attackRange = 2f;

        [Tooltip("Seconds between attacks.")]
        public float attackCooldown = 1.2f;
    }
}

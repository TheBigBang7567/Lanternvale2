using UnityEngine;

namespace LanternVale.Equipment
{
    /// <summary>
    /// Data asset describing a weapon/equipment item. Keeps asset references
    /// (prefab, VFX, audio) separate from gameplay logic so designers can
    /// rebalance or swap models without touching code.
    /// Create via: Assets &gt; Create &gt; Lantern Vale &gt; Weapon Data.
    /// </summary>
    [CreateAssetMenu(fileName = "WeaponData", menuName = "Lantern Vale/Weapon Data")]
    public class WeaponData : ScriptableObject
    {
        [Header("Identity")]
        [Tooltip("Display name, e.g. 'Twin Daggers'.")]
        public string displayName = "Unnamed Weapon";

        [Tooltip("Socket slot this weapon attaches to (must match EquipmentSocket.SlotName).")]
        public string socketSlot = "RightHand";

        [Header("Prefab")]
        [Tooltip("Weapon model prefab (FBX import or built prefab).")]
        public GameObject prefab;

        [Header("Combat")]
        [Tooltip("Base damage applied on hit.")]
        public float damage = 10f;

        [Tooltip("Attack range in metres (used by CombatHitbox).")]
        public float range = 2f;

        [Tooltip("Seconds between attacks.")]
        public float cooldown = 0.6f;

        [Tooltip("Animator state/trigger used for this weapon's light attack.")]
        public string attackTrigger = "Attack";

        [Header("Presentation")]
        [Tooltip("Optional swing VFX prefab (trail, arc).")]
        public GameObject swingVfx;

        [Tooltip("Optional swing audio clip.")]
        public AudioClip swingAudio;

        [Tooltip("Optional hit audio clip.")]
        public AudioClip hitAudio;
    }
}

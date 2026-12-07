using UnityEngine;

namespace LanternVale.Equipment
{
    /// <summary>
    /// An attachment point on a character rig (e.g. KayKit <c>handslot.r</c>,
    /// <c>handslot.l</c>, or a custom lantern mount). Weapons and props are
    /// parented to this transform at runtime by <see cref="WeaponAttachment"/>.
    /// Place one socket per attachable slot on the character prefab.
    /// </summary>
    public class EquipmentSocket : MonoBehaviour
    {
        [Tooltip("Logical slot name, e.g. RightHand, LeftHand, Back, Lantern.")]
        [SerializeField] private string slotName = "RightHand";

        [Tooltip("Local offset applied to attached equipment (position).")]
        [SerializeField] private Vector3 localOffset = Vector3.zero;

        [Tooltip("Local rotation applied to attached equipment (Euler degrees).")]
        [SerializeField] private Vector3 localRotationEuler = Vector3.zero;

        [Tooltip("Uniform scale applied to attached equipment.")]
        [SerializeField] private float localScale = 1f;

        public string SlotName => slotName;

        /// <summary>Attach a prefab instance to this socket with the configured transform.</summary>
        public GameObject Attach(GameObject prefab)
        {
            if (prefab == null)
            {
                Debug.LogWarning($"[EquipmentSocket:{slotName}] Attach called with null prefab.", this);
                return null;
            }

            var instance = Instantiate(prefab, transform, false);
            instance.transform.localPosition = localOffset;
            instance.transform.localRotation = Quaternion.Euler(localRotationEuler);
            instance.transform.localScale = Vector3.one * localScale;
            return instance;
        }

        /// <summary>Remove all children attached to this socket.</summary>
        public void Clear()
        {
            for (int i = transform.childCount - 1; i >= 0; i--)
            {
                Destroy(transform.GetChild(i).gameObject);
            }
        }
    }
}

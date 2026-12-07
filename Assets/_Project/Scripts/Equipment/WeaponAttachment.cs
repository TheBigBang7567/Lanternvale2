using UnityEngine;

namespace LanternVale.Equipment
{
    /// <summary>
    /// Attaches a <see cref="WeaponData"/> prefab to the matching
    /// <see cref="EquipmentSocket"/> on the same character. One component
    /// per weapon slot; <see cref="CharacterEquipmentManager"/> coordinates
    /// multi-slot loadouts.
    /// </summary>
    public class WeaponAttachment : MonoBehaviour
    {
        [Tooltip("Weapon data to attach on Awake.")]
        [SerializeField] private WeaponData weaponData;
        [SerializeField] private EquipmentSocket socket;

        public string SlotName => socket != null ? socket.SlotName : string.Empty;

        [Tooltip("If true, attach automatically on Awake.")]
        [SerializeField] private bool attachOnAwake = true;

        /// <summary>The currently attached weapon instance (null if none).</summary>
        public GameObject CurrentInstance { get; private set; }

        public WeaponData Data => weaponData;

        private void Awake()
        {
            if (attachOnAwake && weaponData != null)
            {
                Equip(weaponData);
            }
        }

        /// <summary>Equip the given weapon, replacing any current instance.</summary>
        public void Equip(WeaponData data)
        {
            if (data == null || data.prefab == null)
            {
                Debug.LogWarning($"[WeaponAttachment] Cannot equip: missing data or prefab on {name}.", this);
                return;
            }

            if (socket == null || socket.SlotName != data.socketSlot)
            {
                Debug.LogWarning($"[WeaponAttachment] No socket '{data.socketSlot}' found on {name}.", this);
                return;
            }

            Unequip();
            CurrentInstance = socket.Attach(data.prefab);
            weaponData = data;
        }

        /// <summary>Remove the currently attached weapon instance.</summary>
        public void Unequip()
        {
            if (CurrentInstance != null)
            {
                Destroy(CurrentInstance);
                CurrentInstance = null;
            }
        }

    }
}

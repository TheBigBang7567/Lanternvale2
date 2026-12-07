using System.Collections.Generic;
using LanternVale.Equipment;
using UnityEngine;

namespace LanternVale.Characters
{
    /// <summary>
    /// Coordinates equipment across multiple <see cref="WeaponAttachment"/>
    /// slots on one character (e.g. right-hand dagger + left-hand dagger,
    /// or sword + lantern staff). Assign attachments in the Inspector;
    /// call <see cref="EquipAll"/> or equip individually at runtime.
    /// </summary>
    public class CharacterEquipmentManager : MonoBehaviour
    {
        [Tooltip("One WeaponAttachment per slot (RightHand, LeftHand, Lantern, Back…).")]
        [SerializeField] private List<WeaponAttachment> attachments = new List<WeaponAttachment>();

        /// <summary>Equip every attachment from its configured WeaponData.</summary>
        public void EquipAll()
        {
            foreach (var a in attachments)
            {
                if (a != null && a.Data != null)
                {
                    a.Equip(a.Data);
                }
            }
        }

        /// <summary>Equip a weapon into the attachment matching its socket slot.</summary>
        public bool Equip(WeaponData data)
        {
            if (data == null)
            {
                return false;
            }

            foreach (var a in attachments)
            {
                if (a != null && a.SlotName == data.socketSlot && data.prefab != null)
                {
                    a.Equip(data);
                    return a.CurrentInstance != null;
                }
            }

            Debug.LogWarning($"[CharacterEquipmentManager] No slot for '{data.socketSlot}' on {name}.", this);
            return false;
        }

        /// <summary>Unequip all slots.</summary>
        public void UnequipAll()
        {
            foreach (var a in attachments)
            {
                a?.Unequip();
            }
        }
    }
}

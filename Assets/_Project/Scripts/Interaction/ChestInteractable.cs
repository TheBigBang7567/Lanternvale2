using UnityEngine;

namespace LanternVale.Interaction
{
    /// <summary>
    /// KayKit <c>chest</c> / <c>chest_gold</c> interaction: opens once,
    /// spawns loot (via a pooled pickup prefab), and plays an open
    /// animation if one is assigned. The chest mesh itself is static;
    /// the lid animation is optional and data-driven.
    /// </summary>
    public class ChestInteractable : Interactable
    {
        [Tooltip("Optional lid Animator (plays 'Open' trigger).")]
        [SerializeField] private Animator lidAnimator;

        [Tooltip("Loot prefab spawned on open (pooled by the spawner).")]
        [SerializeField] private GameObject lootPrefab;

        [Tooltip("Offset above the chest where loot spawns.")]
        [SerializeField] private Vector3 lootOffset = new Vector3(0f, 0.8f, 0f);

        /// <summary>True after the chest has been opened.</summary>
        public bool IsOpen { get; private set; }

        public override void Interact(GameObject interactor)
        {
            if (IsOpen)
            {
                return;
            }

            IsOpen = true;
            prompt = "Opened";

            if (lidAnimator != null)
            {
                lidAnimator.SetTrigger("Open");
            }

            if (lootPrefab != null)
            {
                Instantiate(lootPrefab, transform.position + lootOffset, Quaternion.identity);
            }
        }
    }
}

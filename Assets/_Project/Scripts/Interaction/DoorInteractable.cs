using UnityEngine;

namespace LanternVale.Interaction
{
    /// <summary>
    /// Door interaction for KayKit <c>wall_doorway</c> and Kenney
    /// <c>wall-door</c> / <c>gate</c> prefabs. Toggles a door collider
    /// and optionally plays an open animation. Locked doors require a
    /// key item id (e.g. KayKit <c>key</c> pickup) before opening.
    /// </summary>
    public class DoorInteractable : Interactable
    {
        [Tooltip("Door collider to enable/disable (blocks passage when closed).")]
        [SerializeField] private Collider doorCollider;

        [Tooltip("Optional door Animator (plays 'Open'/'Close' triggers).")]
        [SerializeField] private Animator doorAnimator;

        [Tooltip("If true, the door starts closed and blocks passage.")]
        [SerializeField] private bool startClosed = true;

        [Tooltip("Key id required to open (empty = unlocked).")]
        [SerializeField] private string requiredKeyId = "";

        /// <summary>True while the door is closed.</summary>
        public bool IsClosed { get; private set; }

        private void Awake()
        {
            IsClosed = startClosed;
            ApplyState();
        }

        public override void Interact(GameObject interactor)
        {
            if (IsClosed && !string.IsNullOrEmpty(requiredKeyId))
            {
                // Key check is delegated to the inventory system via a message.
                // If the interactor has no key, stay closed and show the prompt.
                var inventory = interactor != null ? interactor.GetComponentInChildren<LanternVale.Systems.IKeyInventory>() : null;
                if (inventory == null || !inventory.HasKey(requiredKeyId))
                {
                    prompt = $"Locked (needs {requiredKeyId})";
                    return;
                }
            }

            IsClosed = !IsClosed;
            prompt = IsClosed ? "Open Door" : "Close Door";
            ApplyState();
        }

        private void ApplyState()
        {
            if (doorCollider != null)
            {
                doorCollider.enabled = IsClosed;
            }

            if (doorAnimator != null)
            {
                doorAnimator.SetTrigger(IsClosed ? "Close" : "Open");
            }
        }
    }
}

using UnityEngine;

namespace LanternVale.Interaction
{
    /// <summary>
    /// Base class for interactable objects (chests, doors, lanterns, shrines).
    /// The player controller calls <see cref="Interact"/> when the player is
    /// in range and presses the interact key. Subclasses override behaviour;
    /// range/line-of-sight checks live in the player controller, not here.
    /// </summary>
    public abstract class Interactable : MonoBehaviour
    {
        [Tooltip("Prompt shown to the player, e.g. 'Open Chest'.")]
        [SerializeField] protected string prompt = "Interact";

        [Tooltip("Seconds the player must hold interact (0 = instant).")]
        [SerializeField] protected float holdTime;

        /// <summary>Display prompt for the HUD.</summary>
        public string Prompt => prompt;

        /// <summary>Called when the player interacts. Override in subclasses.</summary>
        public abstract void Interact(GameObject interactor);
    }
}

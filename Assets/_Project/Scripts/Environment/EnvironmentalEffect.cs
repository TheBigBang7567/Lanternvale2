using UnityEngine;

namespace LanternVale.Environment
{
    /// <summary>
    /// Trigger volume that enables/disables an environmental effect
    /// (fog density change, particle system, audio, light) when the
    /// player enters. Use for shrine auras, cave darkness, or forest
    /// atmosphere shifts without coupling to gameplay logic.
    /// Requires a trigger collider on the same GameObject.
    /// </summary>
    public class EnvironmentalEffect : MonoBehaviour
    {
        [Tooltip("Effect root to enable/disable (particles, lights, audio…).")]
        [SerializeField] private GameObject effectRoot;

        [Tooltip("Only react to this tag (usually 'Player').")]
        [SerializeField] private string triggerTag = "Player";

        private void Reset()
        {
            var col = GetComponent<Collider>();
            if (col != null)
            {
                col.isTrigger = true;
            }
        }

        private void OnTriggerEnter(Collider other)
        {
            if (other.CompareTag(triggerTag) && effectRoot != null)
            {
                effectRoot.SetActive(true);
            }
        }

        private void OnTriggerExit(Collider other)
        {
            if (other.CompareTag(triggerTag) && effectRoot != null)
            {
                effectRoot.SetActive(false);
            }
        }
    }
}

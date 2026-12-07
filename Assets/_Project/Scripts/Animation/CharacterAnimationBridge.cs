using UnityEngine;

namespace LanternVale.Animation
{
    /// <summary>
    /// Bridges character movement state to Animator parameters. Movement code
    /// sets <see cref="Speed"/>, <see cref="IsGrounded"/>, etc.; this component
    /// translates them into the parameter names expected by the KayKit-based
    /// Animator Controller (Speed, Grounded, Attack, Block, Dodge, Hit, Death).
    /// Separated from movement logic so controllers can be swapped per character.
    /// </summary>
    public class CharacterAnimationBridge : MonoBehaviour
    {
        [Header("Animator")]
        [Tooltip("Animator on the character model. Assigned automatically if empty.")]
        [SerializeField] private Animator animator;

        [Header("Parameter names (must match the Animator Controller)")]
        [SerializeField] private string speedParam = "Speed";
        [SerializeField] private string groundedParam = "Grounded";
        [SerializeField] private string attackParam = "Attack";
        [SerializeField] private string blockParam = "Block";
        [SerializeField] private string dodgeParam = "Dodge";
        [SerializeField] private string hitParam = "Hit";
        [SerializeField] private string deathParam = "Death";

        [Header("Movement state (set by the character controller)")]
        [Tooltip("Horizontal speed in m/s.")]
        public float Speed;

        [Tooltip("True when the character is on the ground.")]
        public bool IsGrounded = true;

        private void Awake()
        {
            if (animator == null)
            {
                animator = GetComponentInChildren<Animator>();
            }
        }

        private void Update()
        {
            if (animator == null)
            {
                return;
            }

            animator.SetFloat(speedParam, Speed);
            animator.SetBool(groundedParam, IsGrounded);
        }

        /// <summary>Trigger a light/heavy attack. <paramref name="heavy"/> selects the heavy variant.</summary>
        public void PlayAttack(bool heavy = false)
        {
            if (animator != null)
            {
                animator.SetTrigger(attackParam);
                animator.SetBool("HeavyAttack", heavy);
            }
        }

        /// <summary>Set blocking state (KayKit Blocking / Block clips).</summary>
        public void SetBlocking(bool blocking)
        {
            if (animator != null)
            {
                animator.SetBool(blockParam, blocking);
            }
        }

        /// <summary>Trigger a dodge in the given direction (KayKit Dodge_* clips).</summary>
        public void PlayDodge(Vector2 direction)
        {
            if (animator == null)
            {
                return;
            }

            animator.SetFloat("DodgeX", direction.x);
            animator.SetFloat("DodgeY", direction.y);
            animator.SetTrigger(dodgeParam);
        }

        /// <summary>Trigger a hit reaction (KayKit Hit_A / Hit_B).</summary>
        public void PlayHit()
        {
            if (animator != null)
            {
                animator.SetTrigger(hitParam);
            }
        }

        /// <summary>Trigger death (KayKit Death_A / Death_B).</summary>
        public void PlayDeath()
        {
            if (animator != null)
            {
                animator.SetTrigger(deathParam);
            }
        }
    }
}

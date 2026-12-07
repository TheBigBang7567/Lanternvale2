using System.Collections.Generic;
using UnityEngine;

namespace LanternVale.Combat
{
    /// <summary>
    /// Melee hit detection driven by <see cref="Animation.AnimationEventHandler"/>
    /// hit frames. Attach to the attacker; assign the handler and the layer(s)
    /// that count as targets. Uses a sphere overlap at the hit frame so timing
    /// stays in the animation clip, not in code.
    /// </summary>
    public class CombatHitbox : MonoBehaviour
    {
        [Tooltip("Animation event source on the same character.")]
        [SerializeField] private LanternVale.Animation.AnimationEventHandler eventHandler;

        [Tooltip("Layers that can be hit (e.g. Enemy).")]
        [SerializeField] private LayerMask targetLayers;

        [Tooltip("Hit sphere radius in metres.")]
        [SerializeField] private float hitRadius = 1.2f;

        [Tooltip("Forward offset of the hit sphere from the attacker.")]
        [SerializeField] private float hitForwardOffset = 1f;

        [Tooltip("Damage applied per hit (configure explicitly; WeaponData is not auto-bound).")]
        [SerializeField] private float damage = 10f;

        [Tooltip("Prevent the same target being hit twice in one swing.")]
        [SerializeField] private bool hitOncePerSwing = true;

        private readonly HashSet<IDamageable> hitThisSwing = new HashSet<IDamageable>();

        private void OnEnable()
        {
            if (eventHandler != null)
            {
                eventHandler.HitFrame += OnHitFrame;
                eventHandler.SwingStart += OnSwingStart;
            }
        }

        private void OnDisable()
        {
            if (eventHandler != null)
            {
                eventHandler.HitFrame -= OnHitFrame;
                eventHandler.SwingStart -= OnSwingStart;
            }
        }

        private void OnSwingStart()
        {
            hitThisSwing.Clear();
        }

        private void OnHitFrame()
        {
            Vector3 centre = transform.position + transform.forward * hitForwardOffset;
            var hits = Physics.OverlapSphere(centre, hitRadius, targetLayers);
            foreach (var hit in hits)
            {
                if (hit == null || hit.gameObject == gameObject)
                {
                    continue;
                }

                if (hit.transform == transform || hit.transform.IsChildOf(transform)) continue;
                var damageable = hit.GetComponentInParent<IDamageable>();
                if (damageable != null && (!hitOncePerSwing || hitThisSwing.Add(damageable)))
                {
                    damageable.TakeDamage(damage, transform.position);
                }
            }
        }
    }

    /// <summary>Implemented by anything that can take damage (enemies, destructibles).</summary>
    public interface IDamageable
    {
        void TakeDamage(float amount, Vector3 fromPosition);
    }
}

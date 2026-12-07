using System.Collections.Generic;
using UnityEngine;

namespace LanternVale.SignatureCombat
{
    /// <summary>Optional attack-event source for actors using SignatureCombatant. Do not also enable CombatHitbox for the same swing.</summary>
    public sealed class SignatureAttackEmitter : MonoBehaviour
    {
        [SerializeField] private SignatureCombatant attacker;
        [SerializeField] private Transform origin;
        [SerializeField] private LayerMask targets;
        [SerializeField, Min(0)] private float damage = 10;
        [SerializeField, Min(0.01f)] private float radius = 1;
        [SerializeField, Min(0.01f)] private float maximumSwingDuration = 2;
        [SerializeField] private bool parryable = true;
        private readonly HashSet<SignatureCombatant> hit = new HashSet<SignatureCombatant>();
        private bool swinging;
        private float expires;
        public void BeginSwing()
        {
            if (attacker == null || attacker.ActionLocked) return;
            hit.Clear(); swinging = true; expires = Time.time + maximumSwingDuration;
        }
        public void Impact()
        {
            if (!swinging || Time.time >= expires || attacker == null || attacker.ActionLocked || origin == null) return;
            foreach (var collider in Physics.OverlapSphere(origin.position, radius, targets, QueryTriggerInteraction.Ignore))
            {
                var target = collider.GetComponentInParent<SignatureCombatant>();
                if (target == null || target == attacker || !hit.Add(target)) continue;
                target.ReceiveAttack(attacker, damage, parryable);
                if (attacker.ActionLocked) { EndSwing(); break; }
            }
        }
        public void EndSwing() { swinging = false; hit.Clear(); }
        private void OnDisable() { EndSwing(); }
    }
}

using UnityEngine;

namespace LanternVale.SignatureCombat
{
    public sealed class CombatReactionBridge : MonoBehaviour
    {
        [SerializeField] private SignatureCombatant actor;
        [SerializeField] private Animator animator;
        private void OnEnable() { if (actor != null) { actor.Damaged += Hit; actor.Staggered += Stagger; actor.Died += Death; } }
        private void OnDisable() { if (actor != null) { actor.Damaged -= Hit; actor.Staggered -= Stagger; actor.Died -= Death; } }
        private void Play(string state) { if (animator != null && animator.HasState(0, Animator.StringToHash(state))) animator.CrossFadeInFixedTime(state, 0.04f); }
        private void Hit() { if (actor.IsAlive) Play("Base Layer.Hit"); }
        private void Stagger() { Play("Base Layer.Stagger"); }
        private void Death() { Play("Base Layer.Death"); }
    }
}

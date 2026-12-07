using UnityEngine;

namespace LanternVale.SignatureCombat
{
    /// <summary>Explicit boss-only opt-in. Boss logic opens vulnerability; health alone is insufficient.</summary>
    public sealed class BossJudgmentTarget : MonoBehaviour
    {
        [SerializeField] private SignatureCombatant combatant;
        [SerializeField] private Transform playerAnchor;
        [SerializeField] private Animator animator;
        public bool HasJudgmentAnimation => animator != null && animator.HasState(0, Animator.StringToHash("Base Layer.Lantern_Judgment_Victim"));
        public void PlayJudgment() { animator.CrossFadeInFixedTime("Base Layer.Lantern_Judgment_Victim", 0.08f); }
        [SerializeField, Range(0, 1)] private float maximumHealthFraction = 0.15f;
        private float vulnerableUntil;
        public SignatureCombatant Combatant => combatant;
        public Transform PlayerAnchor => playerAnchor;
        public bool IsVulnerable => isActiveAndEnabled && combatant != null && combatant.IsAlive && !combatant.Reserved && combatant.HealthFraction <= maximumHealthFraction && Time.time < vulnerableUntil;
        public void OpenVulnerability(float seconds) { vulnerableUntil = Time.time + Mathf.Max(0, seconds); }
        public void CloseVulnerability() { vulnerableUntil = 0; }
        private void OnDisable() { CloseVulnerability(); }
    }
}

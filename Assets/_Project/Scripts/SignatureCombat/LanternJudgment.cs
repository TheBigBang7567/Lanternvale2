using System;
using UnityEngine;

namespace LanternVale.SignatureCombat
{
    /// <summary>Boss-exclusive synchronized execution. Impact comes from an authored animation event, never a timer kill.</summary>
    public sealed class LanternJudgment : MonoBehaviour
    {
        [SerializeField] private SignatureCombatant player;
        [SerializeField] private LanternPower lantern;
        [SerializeField] private Animator playerAnimator;
        [SerializeField] private Camera cinematicCamera;
        [SerializeField] private Light lanternLight;
        [SerializeField, Min(0)] private float cost = 50;
        [SerializeField, Min(0.1f)] private float maximumRange = 3;
        [SerializeField, Min(0.1f)] private float timeout = 8;
        [SerializeField, Min(0)] private float earliestImpact = 0.4f;
        [SerializeField] private LayerMask obstructionLayers;
        private BossJudgmentTarget boss;
        private float began;
        private float spent;
        private bool impacted;
        private bool previousCameraEnabled;
        private float previousIntensity;
        public bool IsExecuting { get; private set; }
        public event Action Started;
        public event Action Impact;
        public event Action<bool> Finished;

        public bool TryBegin(BossJudgmentTarget target)
        {
            if (IsExecuting || player == null || player.ActionLocked || lantern == null || target == null || !target.IsVulnerable || !target.HasJudgmentAnimation || target.Combatant == player || target.PlayerAnchor == null) return false;
            if (Vector3.Distance(player.transform.position, target.transform.position) > maximumRange || Vector3.Distance(player.transform.position, target.PlayerAnchor.position) > maximumRange) return false;
            if (Physics.Linecast(player.transform.position + Vector3.up, target.PlayerAnchor.position + Vector3.up, obstructionLayers, QueryTriggerInteraction.Ignore)) return false;
            // Require an actual configured cinematic state. No placeholder sequence can kill a boss.
            if (playerAnimator == null || !playerAnimator.HasState(0, Animator.StringToHash("Base Layer.Lantern_Judgment"))) return false;
            if (!player.TryReserve()) return false;
            if (!target.Combatant.TryReserve()) { player.Release(); return false; }
            float charge = Mathf.Max(0, cost);
            if (!lantern.TrySpend(charge)) { player.Release(); target.Combatant.Release(); return false; }
            spent = charge;
            boss = target;
            target.CloseVulnerability();
            target.PlayJudgment();
            impacted = false;
            began = Time.time;
            IsExecuting = true;
            player.transform.SetPositionAndRotation(target.PlayerAnchor.position, target.PlayerAnchor.rotation);
            if (cinematicCamera != null) { previousCameraEnabled = cinematicCamera.enabled; cinematicCamera.enabled = true; }
            if (lanternLight != null) { previousIntensity = lanternLight.intensity; lanternLight.intensity = previousIntensity * 2; }
            playerAnimator.CrossFadeInFixedTime("Base Layer.Lantern_Judgment", 0.08f);
            Started?.Invoke();
        
            return true;
        }
        public void JudgmentImpact()
        {
            if (!IsExecuting || player == null || !player.IsAlive || !player.Reserved || impacted || Time.time - began < earliestImpact || Time.time - began >= timeout || boss == null || boss.Combatant == null || !boss.isActiveAndEnabled || !boss.Combatant.IsAlive || !boss.Combatant.Reserved) return;
            impacted = true;
            boss.Combatant.ExecuteReserved();
            Impact?.Invoke();
        }
        public void JudgmentComplete() { if (IsExecuting) Finish(impacted); }
        public void Cancel() { if (IsExecuting) Finish(impacted); }
        private void Update()
        {
            if (!IsExecuting) return;
            if (player == null || !player.IsAlive || boss == null || !boss.isActiveAndEnabled || boss.Combatant == null || !boss.Combatant.isActiveAndEnabled || Time.time - began >= timeout) Finish(impacted);
        }
        private void Finish(bool success)
        {
            IsExecuting = false;
            if (!success && lantern != null) lantern.Restore(spent);
            spent = 0;
            if (player != null) player.Release();
            if (boss != null && boss.Combatant != null) boss.Combatant.Release();
            boss = null;
            if (cinematicCamera != null) cinematicCamera.enabled = previousCameraEnabled;
            if (lanternLight != null) lanternLight.intensity = previousIntensity;
            Finished?.Invoke(success);
        }
        private void OnDisable() { Cancel(); }
    }
}

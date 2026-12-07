using System;
using UnityEngine;

namespace LanternVale.SignatureCombat
{
    public sealed class RiposteController : MonoBehaviour
    {
        public enum Phase { Ready, Parrying, Recovery, Counterattack }
        [SerializeField] private SignatureCombatant owner;
        [SerializeField] private Animator animator;
        [SerializeField] private RiposteProfile profile;
        [SerializeField, Min(0.01f)] private float activeWindow = 0.18f;
        [SerializeField, Min(0)] private float failedRecovery = 0.45f;
        [SerializeField, Min(0.01f)] private float counterWindow = 0.85f;
        [SerializeField, Min(0)] private float staggerDuration = 1.2f;
        [SerializeField, Range(0, 180)] private float parryAngle = 75;
        private readonly CounterWindow opportunity = new CounterWindow();
        private SignatureCombatant counterTarget;
        private float phaseEnds;
        private int impacts;
        public Phase State { get; private set; }
        public bool ActionLocked => State != Phase.Ready;
        public CounterWeapon Weapon => profile != null ? profile.weapon : CounterWeapon.IronSpear;
        public bool CounterAvailable => opportunity.Available(Time.time) && opportunity.Peek(Time.time) is SignatureCombatant t && t != null && t.IsAlive && !t.Reserved;
        public event Action Parried;
        public event Action CounterImpact;
        public event Action<bool> AvailabilityChanged;
        private bool wasAvailable;

        public bool TrySetProfile(RiposteProfile next)
        {
            if (State != Phase.Ready || next == null) return false;
            opportunity.Clear();
            profile = next;
            NotifyAvailability();
            return true;
        }

        public bool BeginParry()
        {
            if (owner == null || owner.ActionLocked || State != Phase.Ready) return false;
            opportunity.Clear();
            State = Phase.Parrying;
            phaseEnds = Time.time + activeWindow;
            Play("Base Layer.Parry");
            return true;
        }
        public bool TryDeflect(SignatureCombatant attacker)
        {
            if (owner == null || owner.ActionLocked || attacker == null || attacker == owner || !attacker.IsAlive || attacker.Reserved || State != Phase.Parrying || Time.time >= phaseEnds) return false;
            Vector3 delta = attacker.transform.position - transform.position;
            delta.y = 0;
            if (Vector3.Angle(transform.forward, delta) > parryAngle) return false;
            attacker.Interrupt(staggerDuration);
            opportunity.Open(attacker, Time.time, counterWindow);
            State = Phase.Ready;
            Parried?.Invoke();
            NotifyAvailability();
            return true;
        }
        public bool BeginRiposte()
        {
            if (owner == null || owner.ActionLocked || State != Phase.Ready || profile == null || !CounterAvailable) return false;
            if (animator == null || !animator.HasState(0, Animator.StringToHash(profile.attackState))) return false;
            var target = opportunity.Peek(Time.time) as SignatureCombatant;
            if (!CanReach(target) || !opportunity.Consume(target, Time.time)) return false;
            counterTarget = target;
            impacts = 0;
            State = Phase.Counterattack;
            phaseEnds = Time.time + Mathf.Max(0.05f, profile.duration);
            Play(profile.attackState);
            NotifyAvailability();
            return true;
        }
        // Animation event on each authored impact frame. Daggers may use two events;
        // other weapons use their own profile and clip, never a shared forced motion.
        public void RiposteImpact()
        {
            if (State != Phase.Counterattack || Time.time >= phaseEnds || owner == null || owner.ActionLocked || impacts >= profile.maximumImpacts || !CanReach(counterTarget)) return;
            impacts++;
            if (counterTarget.ReceiveAttack(owner, profile.damagePerImpact, false)) CounterImpact?.Invoke();
        }
        private bool CanReach(SignatureCombatant target)
        {
            if (target == null || !target.IsAlive || target.Reserved) return false;
            Vector3 delta = target.transform.position - transform.position;
            if (delta.magnitude > profile.reach || Vector3.Angle(transform.forward, delta) > profile.facingAngle) return false;
            return !Physics.Linecast(transform.position + Vector3.up, target.transform.position + Vector3.up, profile.obstructionLayers, QueryTriggerInteraction.Ignore);
        }
        private void Update()
        {
            if (owner == null || owner.ActionLocked) { Cancel(); return; }
            if (Time.time >= phaseEnds)
            {
                if (State == Phase.Parrying) Recover(failedRecovery);
                else if (State == Phase.Counterattack) Recover(profile.recovery);
                else if (State == Phase.Recovery) State = Phase.Ready;
            }
            NotifyAvailability();
        }
        private void Recover(float seconds) { State = Phase.Recovery; phaseEnds = Time.time + seconds; Play("Base Layer.Riposte_Recovery"); }
        private void Play(string state)
        {
            if (animator != null && animator.HasState(0, Animator.StringToHash(state))) animator.CrossFadeInFixedTime(state, 0.05f);
        }
        private void NotifyAvailability() { bool value = CounterAvailable; if (value != wasAvailable) { wasAvailable = value; AvailabilityChanged?.Invoke(value); } }
        public void Cancel() { opportunity.Clear(); counterTarget = null; State = Phase.Ready; NotifyAvailability(); }
        private void OnDisable() { Cancel(); }
    }
}

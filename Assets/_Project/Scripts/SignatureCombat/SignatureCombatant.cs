using System;
using UnityEngine;

namespace LanternVale.SignatureCombat
{
    /// <summary>Optional combat endpoint. Attack sources must call ReceiveAttack (not raw health mutation).</summary>
    public sealed class SignatureCombatant : MonoBehaviour
    {
        [SerializeField, Min(1)] private float maximumHealth = 100;
        [SerializeField] private RiposteController parry;
        public float Health { get; private set; }
        public float HealthFraction => Health / Mathf.Max(1, maximumHealth);
        public bool IsAlive => isActiveAndEnabled && Health > 0;
        public bool Reserved { get; private set; }
        public bool Interrupted => Time.time < interruptedUntil;
        public bool ActionLocked => Reserved || Interrupted || !IsAlive;
        private float interruptedUntil;
        public event Action Damaged;
        public event Action Staggered;
        public event Action Died;
        private void Awake() { Health = Mathf.Max(1, maximumHealth); }

        public bool ReceiveAttack(SignatureCombatant source, float damage, bool parryable = true)
        {
            if (!IsAlive || Reserved || damage <= 0 || float.IsNaN(damage) || float.IsInfinity(damage)) return false;
            if (parryable && parry != null && parry.TryDeflect(source)) return false;
            Health = Mathf.Max(0, Health - damage);
            parry?.Cancel();
            Damaged?.Invoke();
            if (!IsAlive) { parry?.Cancel(); Died?.Invoke(); }
            return true;
        }
        public void Interrupt(float duration)
        {
            if (!IsAlive || Reserved) return;
            interruptedUntil = Mathf.Max(interruptedUntil, Time.time + Mathf.Max(0, duration));
            parry?.Cancel();
            Staggered?.Invoke();
        }
        public bool TryReserve()
        {
            if (!IsAlive || Reserved) return false;
            Reserved = true;
            parry?.Cancel();
            return true;
        }
        public void Release() { Reserved = false; }
        public void ExecuteReserved()
        {
            if (!Reserved || !IsAlive) return;
            Health = 0;
            Died?.Invoke();
        }
        private void OnDisable() { Reserved = false; parry?.Cancel(); }
    }
}

using UnityEngine;

namespace LanternVale.SignatureCombat
{
    public sealed class LanternPower : MonoBehaviour
    {
        [SerializeField, Min(0)] private float startingPower = 100;
        public float Power { get; private set; }
        private void Awake() { Power = Mathf.Max(0, startingPower); }
        public bool TrySpend(float amount)
        {
            if (amount < 0 || float.IsNaN(amount) || float.IsInfinity(amount) || Power < amount) return false;
            Power -= amount;
            return true;
        }
        public void Restore(float amount) { if (amount > 0 && !float.IsInfinity(amount)) Power += amount; }
    }
}

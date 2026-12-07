namespace LanternVale.SignatureCombat
{
    /// <summary>Deterministic, one-use counter window. Caller supplies scaled game time.</summary>
    public sealed class CounterWindow
    {
        private object target;
        private double expires;
        public void Open(object attacker, double now, double duration)
        {
            target = attacker;
            expires = now + System.Math.Max(0, duration);
        }
        public bool Available(double now) => target != null && now < expires;
        public object Peek(double now) => Available(now) ? target : null;
        public bool Consume(object expected, double now)
        {
            if (!Available(now) || !ReferenceEquals(expected, target)) return false;
            Clear();
            return true;
        }
        public void Clear() { target = null; expires = 0; }
    }
}

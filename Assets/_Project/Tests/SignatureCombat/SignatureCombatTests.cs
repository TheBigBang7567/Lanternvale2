using NUnit.Framework;
using UnityEngine;
using LanternVale.SignatureCombat;

public sealed class SignatureCombatTests
{
    [Test] public void CounterExpiresAtBoundary()
    {
        var window = new CounterWindow(); var attacker = new object();
        window.Open(attacker, 10, 0.5);
        Assert.IsTrue(window.Available(10.49));
        Assert.IsFalse(window.Available(10.5));
        Assert.IsFalse(window.Consume(attacker, 10.5));
    }
    [Test] public void CounterIsBoundToAttackerAndConsumedOnce()
    {
        var window = new CounterWindow(); var attacker = new object();
        window.Open(attacker, 0, 1);
        Assert.IsFalse(window.Consume(new object(), 0.2));
        Assert.IsTrue(window.Consume(attacker, 0.2));
        Assert.IsFalse(window.Consume(attacker, 0.2));
    }
    [Test] public void ClearingCounterRemovesOpportunity()
    {
        var window = new CounterWindow(); window.Open(new object(), 0, 1); window.Clear();
        Assert.IsNull(window.Peek(0));
    }
    [Test] public void ZeroDurationDoesNotOpenCounter()
    {
        var window = new CounterWindow(); window.Open(new object(), 0, 0);
        Assert.IsFalse(window.Available(0));
    }
    [Test] public void MissingBossAndPlayerCannotStartExecution()
    {
        var go = new GameObject("JudgmentTest");
        try { Assert.IsFalse(go.AddComponent<LanternJudgment>().TryBegin(null)); }
        finally { Object.DestroyImmediate(go); }
    }
}

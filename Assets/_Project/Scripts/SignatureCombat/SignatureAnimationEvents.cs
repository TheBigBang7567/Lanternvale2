using UnityEngine;

namespace LanternVale.SignatureCombat
{
    /// <summary>Place on the Animator GameObject; wire the root-level controllers explicitly.</summary>
    public sealed class SignatureAnimationEvents : MonoBehaviour
    {
        [SerializeField] private RiposteController riposte;
        [SerializeField] private LanternJudgment judgment;
        public void RiposteImpact() { if (riposte != null) riposte.RiposteImpact(); }
        public void JudgmentImpact() { if (judgment != null) judgment.JudgmentImpact(); }
        public void JudgmentComplete() { if (judgment != null) judgment.JudgmentComplete(); }
    }
}

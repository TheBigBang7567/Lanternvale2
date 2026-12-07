using UnityEngine;
using UnityEngine.Events;

namespace LanternVale.SignatureCombat
{
    /// <summary>Local animation hit-stop only; never changes global Time.timeScale.</summary>
    public sealed class SignatureFeedback : MonoBehaviour
    {
        [SerializeField] private RiposteController riposte;
        [SerializeField] private LanternJudgment judgment;
        [SerializeField] private AudioSource audioSource;
        [SerializeField] private AudioClip parrySound;
        [SerializeField] private AudioClip counterSound;
        [SerializeField] private AudioClip judgmentSound;
        [SerializeField] private ParticleSystem parryEffect;
        [SerializeField] private ParticleSystem counterEffect;
        [SerializeField] private ParticleSystem judgmentEffect;
        [SerializeField] private GameObject counterIndicator;
        [SerializeField] private Animator hitStopAnimator;
        [SerializeField, Range(0, 0.08f)] private float hitStopSeconds = 0.035f;
        [SerializeField] private UnityEvent onJudgmentStarted = new UnityEvent();
        [SerializeField] private UnityEvent onJudgmentFinished = new UnityEvent();
        private bool stopped;
        private float resumeAt;
        private float originalSpeed;
        private void OnEnable()
        {
            if (riposte != null) { riposte.Parried += Parry; riposte.CounterImpact += Counter; riposte.AvailabilityChanged += ShowCounter; ShowCounter(riposte.CounterAvailable); }
            if (judgment != null) { judgment.Started += JudgmentStart; judgment.Impact += JudgmentHit; judgment.Finished += JudgmentEnd; }
        }
        private void Parry() { Present(parrySound, parryEffect); StopBriefly(); }
        private void Counter() { Present(counterSound, counterEffect); StopBriefly(); }
        private void JudgmentStart() { onJudgmentStarted.Invoke(); }
        private void JudgmentHit() { Present(judgmentSound, judgmentEffect); StopBriefly(); }
        private void JudgmentEnd(bool success) { onJudgmentFinished.Invoke(); }
        private void Present(AudioClip clip, ParticleSystem effect) { if (audioSource != null && clip != null) audioSource.PlayOneShot(clip); if (effect != null) effect.Play(); }
        private void ShowCounter(bool show) { if (counterIndicator != null) counterIndicator.SetActive(show); }
        private void StopBriefly()
        {
            if (hitStopAnimator == null || hitStopSeconds <= 0) return;
            if (!stopped) originalSpeed = hitStopAnimator.speed;
            hitStopAnimator.speed = 0;
            stopped = true;
            resumeAt = Time.unscaledTime + hitStopSeconds;
        }
        private void Update() { if (stopped && Time.unscaledTime >= resumeAt) Restore(); }
        private void Restore() { if (stopped && hitStopAnimator != null) hitStopAnimator.speed = originalSpeed; stopped = false; }
        private void OnDisable()
        {
            if (riposte != null) { riposte.Parried -= Parry; riposte.CounterImpact -= Counter; riposte.AvailabilityChanged -= ShowCounter; }
            if (judgment != null) { judgment.Started -= JudgmentStart; judgment.Impact -= JudgmentHit; judgment.Finished -= JudgmentEnd; }
            Restore(); ShowCounter(false);
        }
    }
}

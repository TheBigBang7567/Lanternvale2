using UnityEngine;

namespace LanternVale.Environment
{
    /// <summary>
    /// Subtle flame flicker for lantern/torch/candle lights. Modulates
    /// intensity with layered sine noise so the warm lantern glow feels
    /// alive without per-frame allocations. Attach to any lantern,
    /// torch (<c>torch_lit</c>), or candle (<c>candle_lit</c>) prefab.
    /// </summary>
    public class LanternLightFlicker : MonoBehaviour
    {
        [Tooltip("Light to flicker. Assigned from LanternController or manually.")]
        public Light TargetLight;

        [Tooltip("Base intensity the flicker oscillates around.")]
        public float BaseIntensity = 2.5f;

        [Tooltip("Flicker depth as a fraction of BaseIntensity (0-1).")]
        [Range(0f, 1f)]
        public float FlickerAmount = 0.12f;

        [Tooltip("Flicker speed multiplier.")]
        public float FlickerSpeed = 6f;

        private float seed;

        private void Awake()
        {
            seed = Random.Range(0f, 100f);
            if (TargetLight == null)
            {
                TargetLight = GetComponentInChildren<Light>();
            }
        }

        private void Update()
        {
            if (TargetLight == null)
            {
                return;
            }

            float t = Time.time * FlickerSpeed + seed;
            float noise = Mathf.Sin(t * 1.7f) * 0.5f + Mathf.Sin(t * 3.1f) * 0.3f + Mathf.Sin(t * 7.3f) * 0.2f;
            TargetLight.intensity = BaseIntensity * (1f + noise * FlickerAmount);
        }
    }
}

using UnityEngine;

namespace LanternVale.Interaction
{
    /// <summary>
    /// Controls a Lantern Vale lantern (player lantern staff, shrine lantern,
    /// or Kenney Fantasy Town lantern prop). Pairs a warm Point Light with
    /// <see cref="LanternVale.Environment.LanternLightFlicker"/> for the
    /// golden-vs-cool lighting contrast. Interacting toggles the lantern
    /// on/off; the light itself is the gameplay-relevant output.
    /// </summary>
    public class LanternController : Interactable
    {
        [Header("Light")]
        [Tooltip("Warm point light at the lantern flame. Assigned automatically if empty.")]
        [SerializeField] private Light lanternLight;

        [Tooltip("Light colour (warm golden).")]
        [SerializeField] private Color lightColor = new Color(1f, 0.72f, 0.35f);

        [Tooltip("Light intensity when lit.")]
        [SerializeField] private float litIntensity = 2.5f;

        [Tooltip("Light range in metres.")]
        [SerializeField] private float lightRange = 12f;

        [Header("State")]
        [Tooltip("Whether the lantern starts lit.")]
        [SerializeField] private bool startLit = true;

        /// <summary>True while the lantern is lit.</summary>
        public bool IsLit { get; private set; }

        private LanternVale.Environment.LanternLightFlicker flicker;

        private void Awake()
        {
            if (lanternLight == null)
            {
                lanternLight = GetComponentInChildren<Light>();
            }

            flicker = GetComponent<LanternVale.Environment.LanternLightFlicker>();
            if (flicker == null)
            {
                flicker = gameObject.AddComponent<LanternVale.Environment.LanternLightFlicker>();
            }

            flicker.TargetLight = lanternLight;
            ApplyState(startLit);
        }

        public override void Interact(GameObject interactor)
        {
            SetLit(!IsLit);
        }

        /// <summary>Set the lantern on/off and update the light.</summary>
        public void SetLit(bool lit)
        {
            ApplyState(lit);
        }

        private void ApplyState(bool lit)
        {
            IsLit = lit;
            if (lanternLight != null)
            {
                lanternLight.enabled = lit;
                lanternLight.color = lightColor;
                lanternLight.intensity = litIntensity;
                lanternLight.range = lightRange;
            }

            if (flicker != null)
            {
                flicker.BaseIntensity = litIntensity;
                flicker.enabled = lit;
            }
        }
    }
}

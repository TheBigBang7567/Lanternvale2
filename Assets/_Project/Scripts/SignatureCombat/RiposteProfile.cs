using UnityEngine;

namespace LanternVale.SignatureCombat
{
    public enum CounterWeapon { TwinDaggers, Greatsword, IronSpear, LanternStaff, Longbow }

    [CreateAssetMenu(menuName = "Lantern Vale/Combat/Riposte Profile")]
    public sealed class RiposteProfile : ScriptableObject
    {
        public CounterWeapon weapon;
        [Tooltip("Full Animator state path, e.g. Base Layer.Riposte_Spear")]
        public string attackState = "Base Layer.Riposte_Spear";
        [Min(0.01f)] public float damagePerImpact = 25;
        [Min(1)] public int maximumImpacts = 1;
        [Min(0.1f)] public float reach = 2.5f;
        [Min(0.05f)] public float duration = 0.9f;
        [Min(0)] public float recovery = 0.2f;
        [Range(0, 180)] public float facingAngle = 75;
        public LayerMask obstructionLayers;
    }
}

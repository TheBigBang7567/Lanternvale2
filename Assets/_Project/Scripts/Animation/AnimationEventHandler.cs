using System;
using UnityEngine;

namespace LanternVale.Animation
{
    /// <summary>
    /// Receives Unity Animation Events from character clips (e.g. KayKit
    /// <c>1H_Melee_Attack_Chop</c>, <c>Dualwield_Melee_Attack_Stab</c>) and
    /// forwards them as C# events. Attach to the character root; add
    /// Animation Events in the clip editor pointing at these methods.
    /// Keeps combat timing data-driven instead of hardcoded in Animator states.
    /// </summary>
    public class AnimationEventHandler : MonoBehaviour
    {
        /// <summary>Fired at the frame where the weapon should deal damage.</summary>
        public event Action HitFrame;

        /// <summary>Fired at the start of a swing (for VFX/audio).</summary>
        public event Action SwingStart;

        /// <summary>Fired when a footstep should play (optional).</summary>
        public event Action Footstep;

        // --- Animation Event entry points (names must match clip events) ---

        public void OnHitFrame() => HitFrame?.Invoke();

        public void OnSwingStart() => SwingStart?.Invoke();

        public void OnFootstep() => Footstep?.Invoke();
    }
}

/** Pure checks; adapters must supply measured facts, not renderer objects. */
export function executionAvailability(s, profile) {
  const deny = (reason) => ({ allowed: false, reason });
  if (!s || !profile) return deny("No matching choreography.");
  if (
    ![
      profile.threshold,
      profile.minimumDistance,
      profile.range,
      profile.energyCost,
      profile.duration,
    ].every(Number.isFinite) ||
    profile.threshold <= 0 ||
    profile.threshold > 1 ||
    profile.minimumDistance < 0 ||
    profile.range < profile.minimumDistance ||
    profile.energyCost < 0 ||
    profile.duration <= 0
  )
    return deny("Invalid execution configuration.");
  if (profile.ready !== true)
    return deny("Anatomy-specific performance is not ready.");
  if (!s.player?.alive || !s.player.validState || !s.player.grounded)
    return deny("Player must be grounded and ready.");
  const t = s.target;
  if (!t?.alive || !t.boss || typeof t.instanceId !== "string" || !t.instanceId)
    return deny("A live boss instance is required.");
  if (t.reserved || t.transitioning)
    return deny("Boss is already reserved or transitioning.");
  if (
    profile.bossId !== t.bossId ||
    profile.anatomy !== t.anatomy ||
    profile.characterId !== s.player.characterId ||
    profile.weapon !== s.player.weapon ||
    profile.direction !== s.direction
  )
    return deny("Choreography does not match the participants.");
  if (
    !Number.isFinite(t.healthFraction) ||
    t.healthFraction <= 0 ||
    t.healthFraction > profile.threshold
  )
    return deny("Boss is above the execution threshold.");
  if (
    !Number.isFinite(s.now) ||
    !Number.isFinite(t.vulnerableUntil) ||
    s.now >= t.vulnerableUntil ||
    !t.grounded ||
    !t.staggered ||
    !t.postureBroken ||
    !t.disrupted
  )
    return deny("Ground the boss, break poise and disrupt its resistance.");
  if (
    !Number.isFinite(s.distance) ||
    s.distance < profile.minimumDistance ||
    s.distance > profile.range ||
    !s.clearLine ||
    !s.safeAnchor ||
    !s.animationsReady
  )
    return deny("No safe animation contact. Reposition.");
  if (!Number.isFinite(s.facingDot) || s.facingDot < 0.25)
    return deny("Face the exposed boss.");
  if (!Number.isFinite(s.player.energy) || s.player.energy < profile.energyCost)
    return deny("Insufficient lantern power.");
  return { allowed: true, reason: "Lantern’s Judgement available" };
}

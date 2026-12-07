/** Pure measured combat rules, separate from animation and renderer ownership. */
export function canCommitAction({
  alive,
  grounded,
  attacking,
  now,
  busyUntil,
  recoveryUntil,
}) {
  return (
    alive === true &&
    grounded === true &&
    !attacking &&
    [now, busyUntil, recoveryUntil].every(Number.isFinite) &&
    now >= busyUntil &&
    now >= recoveryUntil
  );
}
export function meleeContact({
  attacker,
  target,
  heading,
  reach,
  halfAngle = Math.PI / 2,
  maxVertical = 1.4,
  clearLine,
}) {
  if (
    !attacker ||
    !target ||
    clearLine !== true ||
    ![
      attacker.x,
      attacker.y,
      attacker.z,
      target.x,
      target.y,
      target.z,
      heading,
      reach,
      halfAngle,
      maxVertical,
    ].every(Number.isFinite) ||
    reach <= 0 ||
    halfAngle <= 0 ||
    halfAngle > Math.PI ||
    maxVertical < 0
  )
    return false;
  const x = target.x - attacker.x,
    z = target.z - attacker.z;
  const range = Math.hypot(x, z);
  if (range > reach || Math.abs(target.y - attacker.y) > maxVertical)
    return false;
  if (range < 0.001) return true;
  return (
    (x * Math.sin(heading) + z * Math.cos(heading)) / range >=
    Math.cos(halfAngle) - 1e-9
  );
}
export const sentinelAttacks = Object.freeze([
  Object.freeze({
    id: "sweep",
    label: "WIDE SWEEP",
    clip: "1H_Melee_Attack_Slice_Horizontal",
    windup: 1.05,
    recovery: 1.2,
    reach: 2.7,
    halfAngle: Math.PI * 0.43,
    damage: 18,
  }),
  Object.freeze({
    id: "thrust",
    label: "STRAIGHT THRUST",
    clip: "1H_Melee_Attack_Stab",
    windup: 0.85,
    recovery: 1.45,
    reach: 3.1,
    halfAngle: Math.PI * 0.19,
    damage: 18,
  }),
]);
/** Training-only telegraphs. NOT a Minokawa attack model. */
export function sentinelAttack(index, bossPhaseTwo = false) {
  const source =
    sentinelAttacks[Math.abs(Math.trunc(index)) % sentinelAttacks.length];
  return { ...source, windup: source.windup * (bossPhaseTwo ? 0.85 : 1) };
}
export function staminaAfterFrame({
  stamina,
  dt,
  now,
  lastSpentAt,
  sprinting = false,
  committed = false,
}) {
  if (![stamina, dt, now, lastSpentAt].every(Number.isFinite) || dt < 0)
    return stamina;
  return Math.min(
    100,
    Math.max(
      0,
      stamina +
        (!sprinting && !committed && now - lastSpentAt >= 0.65 ? dt * 17 : 0),
    ),
  );
}
export function deflectionReward(now, startedAt) {
  const perfect =
    Number.isFinite(now) &&
    Number.isFinite(startedAt) &&
    now >= startedAt &&
    now - startedAt <= 0.08 + 1e-9;
  return {
    perfect,
    counterSeconds: perfect ? 1.5 : 1.1,
    lanternPower: perfect ? 8 : 0,
  };
}
/** Repeated training posture breaks must not leave Judgement gated on perfect parries. */
export function postureBreakPower(power) {
  return Number.isFinite(power) ? Math.min(100, Math.max(0, power) + 15) : 0;
}

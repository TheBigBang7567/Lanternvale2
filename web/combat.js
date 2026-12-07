export const profiles = Object.freeze({
  daggers: { name: 'Twin daggers', damage: 19, impacts: [.15, .32], duration: .65, reach: 2.5, clip: 'Dualwield_Melee_Attack' },
  greatsword: { name: 'Greatsword', damage: 45, impacts: [.6], duration: 1.05, reach: 3, clip: '2H_Melee_Attack' },
  spear: { name: 'Iron spear', damage: 34, impacts: [.19], duration: .65, reach: 3.5, clip: '1H_Melee_Attack_Stab' },
  staff: { name: 'Lantern staff', damage: 36, impacts: [.4], duration: .85, reach: 3, clip: 'Spellcast_Shoot' },
  bow: { name: 'Bow close counter', damage: 30, impacts: [.2], duration: .65, reach: 2.3, clip: 'Unarmed_Melee_Attack' },
});
export class CounterWindow {
  target = null; expires = 0;
  open(target, now, duration = .9) { this.target = target; this.expires = now + Math.max(0, duration); }
  available(target, now) { return target != null && target === this.target && now < this.expires; }
  consume(target, now) { if (!this.available(target, now)) return false; this.clear(); return true; }
  clear() { this.target = null; this.expires = 0; }
}
export function canParry(now, until, facingDot, parryable = true) { return parryable && now < until && facingDot >= Math.cos(75 * Math.PI / 180); }
export function judgmentEligible({boss, health, vulnerableUntil, now, distance, power}) { return boss && health > 0 && health <= 25 && now < vulnerableUntil && distance <= 3.2 && power >= 50; }

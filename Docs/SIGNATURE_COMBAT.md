> **Historical Unity reference:** superseded by the Babylon.js migration. C# components described below have been removed. See `BABYLON_MIGRATION.md` and the root README for the active JavaScript application.

# Riposte & Lantern's Judgment — implementation and authoring contract

## Status and scope
New isolated C# runtime/editor/test assemblies implement the mechanics. Existing combat, assets and gameplay systems are unchanged. **No Unity import, compilation, scene integration, rendered animation, audio or playtest has run.** Character customization remains unstarted. Previous asset-download changes on this branch are preserved.

The provided Judgment brief stops at its core concept. The following are configurable provisional rules, not claimed final design: explicit boss opt-in, <=15% HP AND a boss-authored timed vulnerability window, 3m activation/anchor range, 50 lantern power, 8s watchdog, earliest kill event 0.4s. Balance in actual playtests.

## Components and integration
- `SignatureCombatant`: optional health/damage endpoint; parry interception before damage, interruption, death and execution reservations. Do not run two health authorities on one actor.
- `RiposteController`: call `BeginParry()` from input, `BeginRiposte()` for the counter. Active window 0.18s; failure recovery 0.45s; one-use attacker-bound counter 0.85s. Checks facing, life, range, obstruction and expiry. Counter animation must exist to begin. Targets receive an interruption on parry and cannot attack via the provided emitter until it ends.
- `SignatureAttackEmitter`: opt-in attack source with BeginSwing/Impact/EndSwing animation-event methods. Set attacker, origin, target mask and damage; unblockable attacks use parryable=false. Hits route through ReceiveAttack and are deduplicated across colliders. **Disable the old CombatHitbox on any swing migrated to this emitter** to prevent duplicate damage. No automatic migration was performed.
- `RiposteProfile`: weapon-specific state, impact damage/count, reach, recovery, duration and occlusion mask. Editor menu **Lantern Vale > Combat > Create Missing Riposte Profiles** creates five non-overwriting presets; this menu has not been executed here. Increased counter damage is explicit per-impact damage, not silently derived from WeaponData.
- `BossJudgmentTarget`: put only on actual bosses. Assign combatant, victim Animator and player anchor. Boss logic calls `OpenVulnerability(seconds)` when its designed vulnerable state occurs. Health alone never unlocks execution. Ordinary enemies without this component cannot be selected.
- `LanternPower`: separately tracks expendable power (no automatic connection to LanternController). Judgment costs power atomically; aborted sequences before impact refund it. Completed kills keep the cost.
- `LanternJudgment`: call `TryBegin(selectedBoss)` from input. Requires both cinematic states, reserves both actors against duplicate executions and external damage, aligns player at the authored anchor, starts both animations and enables the optional cinematic camera/boosts optional lantern light. `JudgmentImpact()` performs exactly one reserved boss kill; `JudgmentComplete()` releases locks. Cancellation, disable, missing actors or watchdog expiry always clean up and restore camera/light. Missing impact never creates a timer-based kill. Cancel after impact retains the completed kill and cost.
- `SignatureAnimationEvents`: **same GameObject as the player Animator**, serialized references to root controllers; expose RiposteImpact, JudgmentImpact, JudgmentComplete to clips.
- `SignatureFeedback`: serialized VFX/audio, counter-ready indicator and optional local Animator hit-stop (default 35ms, max 80ms). Uses unscaled time to restore speed; never changes global timeScale. Wire separate metallic/supernatural sounds and staff/lantern effects per loadout. No sound or effect assets are fabricated.
- `CombatReactionBridge`: drives Hit, Stagger and Death states from combatant events.

Movement, normal attack input, AI, equipment switching and targeting must honor `SignatureCombatant.ActionLocked` **and** `RiposteController.ActionLocked`. Reservations are a contract, not a replacement movement controller. Physics displacement, root motion, navigation, light flicker and other camera controllers must not overwrite cinematic transforms/light/camera during execution. Wire Started/Finished feedback events to suspend/resume them, preserving prior state. Use a dedicated cinematic light if necessary. Configure cinematic camera priority/depth for your render pipeline; enabling a Camera alone is not a complete camera-director system.

For animation events on child Animators, use the relay for counters/judgment; add a project-specific relay to SignatureAttackEmitter if it is not on that Animator. Profile duration and actor interruption run on scaled game time; local animation hit-stop does not freeze physics or those clocks.

## Animation authoring specification — NOT fabricated clips
Use actual authored animations with distinct weapon motion; no empty .anim placeholders were generated:

| Weapon | State / clip | Counter design | Preset reward |
|---|---|---|---|
| Twin daggers | Riposte_Daggers | Short alternating precision strikes, two impact events | 18 x 2 |
| Greatsword | Riposte_Greatsword | Committed heavy finishing swing | 48 x 1 |
| Iron spear | Riposte_Spear | Fast aligned piercing thrust | 35 x 1 |
| Lantern staff | Riposte_Staff | Staff counter with lantern-energy burst | 32 x 1 |
| Longbow | Riposte_Bow | Close-range defensive counter, not a simulated projectile | 24 x 1 |

Create the requested phase clips `Riposte_Start`, `Riposte_Attack`, `Riposte_Impact`, `Riposte_Recovery`. The weapon-specific attack state can contain the appropriate authored attack/impact phases; do not force all five onto one clip. BeginRiposte crossfades directly into the weapon-specific state for responsiveness; configure its start/attack/impact transitions in the controller. Recovery state is entered by the runtime. Add one/two relay RiposteImpact events at contact frames, within the profile duration; maximumImpacts guards duplicates. Ensure recovery fits actual motion; do not add damage events to recovery.

Additional required Animator states: `Parry`, `Hit`, `Stagger`, `Death`, `Lantern_Judgment` (player), `Lantern_Judgment_Victim` (boss), all on Base Layer. Victim motion must match the actual boss skeleton; do not use humanoid retargeting on an arbitrary monster. JudgmentImpact only on the lantern release frame; JudgmentComplete on recovery end. Author a golden-lantern buildup, release and subdued aftermath with cool environmental contrast. No gore or camera shake is required for readability.

The downloaded 46-clip UAL Standard has **no verified bespoke riposte or synchronized execution**. Existing sword/punch clips can be evaluated as working-copy starting material, not relabeled final animations. No suitable boss or cinematic performance is claimed to be acquired by this implementation.

## Verification
Tests added in `Assets/_Project/Tests/SignatureCombat/`: deterministic counter expiry, correct attacker, one-use consumption, clear/zero duration and missing-reference execution rejection. Requires Unity Test Framework. **Tests were authored, not run here** (no Unity/C# compiler installed).

Required Unity acceptance tests before approval:
- Parry just before/at/after expiry; rear and unblockable attacks; failure recovery cannot be bypassed.
- Multi-collider target only hit once per impact/swing; dagger two hits; wrong/distant/dead target; counter expiry and re-parry.
- Stagger cancels attack emission; normal systems obey action locks; damage/death interrupts counter.
- Each of five actual weapon clips retargets, contacts, recovers and feels distinct; sprint/locomotion does not interfere.
- Ordinary enemy, healthy boss, expired vulnerability, insufficient power, occupied boss, missing clip and obstructed anchor all reject Judgment without spending power.
- Simultaneous execution requests: one winner. Duplicate/early/late impact ignored; exactly one boss death.
- Abort before/after impact, disable either actor, scene unload, pause and watchdog: locks/camera/light restore; only pre-impact abort refunds power.
- Counter indicator, assigned sound/VFX, reaction states and brief local hit-stop work without global slowdown.

Offline checks cannot certify any of the above runtime behavior. Do not mark integration Tested until actual Unity tests pass.

# Lantern’s Judgement — implementation milestone

## Delivered and boundary

A single-player, boss-only execution coordinator is integrated into the **existing Babylon.js training prototype**. This is not an implementation of the proposed open-world Minokawa fight. No new assets, sword equipment, networking, currencies, inventory rewards, or kill statistics were added. Existing saves and binding IDs remain compatible (`judgment` internally; **Judgement** in the new presentation).

The runtime has five existing disciplines: daggers, greatsword, spear, staff and bow-close-counter. Each uses a distinct licensed source clip, duration, energy-trail treatment and camera-side selection. These are visibly disclosed **source-motion training blockouts**, not bespoke paired cinematics or certified weapon-to-skeleton contact. Greatsword uses a chop; spear uses a stab; daggers use a stab source, **not yet a bespoke rapid multi-hit performance**. A single-handed sword sweep/thrust profile requires a supported weapon and authored clip before enabling it.

## Module boundaries

- `web/judgement/availability.js`: renderer-free eligibility with denial reasons, exact character/weapon/anatomy/direction matching and fail-closed numeric validation.
- `choreography.js`: five training profiles and five **disabled** Minokawa direction specifications. A production avian sequence cannot fall back to humanoid motion.
- `execution-system.js`: reservation, payment, ordered marker validation, interruption/watchdog handling, commit boundary and finalization.
- `animation-driver.js`: Babylon cloned animation groups/events; shared imported animation data is not modified. Event frame positions are provisional normalized source-clip cues, **not final authored contact events**.
- `camera-director.js`: input detachment, participant midpoint framing, two restrained framing regimes, brief animation-only slowdown, exact camera restoration. Reduced motion disables slowdown and orbit changes.
- `effects.js`: pooled amber energy rings/trails, restrained ambient-light response, synthesized placeholder audio hooks. No global time-scale changes or repeated allocations per frame.
- `presentation.js` / `judgement.css`: lantern availability card, letterboxing, stage captions, progress, pause, optional post-impact recovery skip and truthful training-result presentation.
- `defeat-service.js`: synchronous per-instance defeat transaction guard. Production reward persistence belongs in a save/quest adapter, not a renderer callback.
- `babylon-adapter.js`: current flat-arena alignment, obstruction rays, imported-clip preflight, contact-range recheck, callbacks into tutorial/save runtime.

## Availability and activation

Low health alone never qualifies. Current training rules require:

1. Live boss instance at or below 25% health, current stagger and unexpired vulnerability.
2. Both posture break and lantern disruption (boss parry or shrine channel) within their current **10-second primer windows**. Tutorial completion history does not substitute for current vulnerability. Parry/stagger vulnerability still expires after 3 seconds.
3. Living grounded player, no attack/dodge/busy/recovery state, facing the exposed target, at least 50 lantern power.
4. Matching ready choreography, required animation clips, distance 0.8–3.2m, clear ray to boss, and clear route to a flat-arena alignment anchor within arena bounds.
5. Explicit bound Judgement input (default F).

On activation the boss instance is reserved, power is spent once, keys/counter/attack are cleared, ordinary actions suspend, camera control detaches and a 1.5m front anchor is used. This reposition is a **blockout snap**, not a root-motion approach blend. Neither ray tests nor flat-floor checks are a production swept capsule/navmesh/giant-wing clearance solver.

## Five-stage flow

1. **Available:** distinctive lantern card, bind-aware key and normal gameplay.
2. **Activation:** reserve/pay, input/camera handoff, disclosed cinematic overlay.
3. **Manifestation:** energy rings, weapon-category trail, buildup and resistance reaction.
4. **Finishing blow:** the ordered `strike` animation event revalidates participants, line and range, then atomically commits training boss defeat once. No timer or low-health poll can commit defeat.
5. **Resolution:** collapse source motion and effect fade, post-impact skip, cleanup, restored camera, tutorial progression and save attempt after execution releases its save guard.

Only a **post-impact** recovery can be skipped as success. Pre-impact cancellation refunds exactly the cost and leaves the boss alive. Post-impact interruption preserves committed defeat and cost. Missing animation markers, invalid actors or timeline timeout abort safely; stale callbacks and duplicate inputs cannot trigger another strike. Cleanup invalidates callbacks before calling presentation/release hooks. Pause uses the existing game pause path. Reset, load/new-game and screen transitions cancel safely. No QTE or repeated input is involved.

The training reward is tutorial progression / existing `guardian-echo-training` completion persistence, not loot. There is no Minokawa reward claim here. Save failures still follow the existing save UI behavior; this is not a transactional network inventory system.

## Minokawa: dedicated, deliberately unavailable

Minokawa remains the first major regional boss. Its design reflects an enormous **avian** celestial eclipse creature, associated with Bagobo tradition per the project brief, not a humanoid or dragon replacement.

The separate profiles require a left-underwing approach/contact, outside-beak/talon clearance and a grounded exit anchor. Planned beats are supported crash/exposure → lantern buildup → wing resistance → weapon-appropriate anatomical contact → celestial release → feather/collapse settle. Spear, greatsword, daggers, staff and bow have distinct contact descriptions. They retain the regional **12% threshold / 50 energy / 3.5m** contract, not the 25% training threshold. Current regional requirements (grounded posture break, current disruption, explicit input, clear line, 5-second window and ordinary combat defeat) remain unchanged.

**Missing:** approved giant-avian rig/model, world/arena, exposure anchors, supported crash and wing-fold motion, synchronized victim/player performances, safe beak/talon/wing clearance, celestial feather dissipation and authored contact/reaction sounds. All Minokawa profiles have `ready: false`; production use must supply clips/markers and validation before changing this. Co-op is not supported and no multi-participant contract is implied.

## Renderer portability

The repository is actively Babylon.js, following the earlier authorized migration. It was not replaced by Three.js. Availability/data/coordinator/defeat modules contain no renderer imports and can be driven by a Three.js adapter. A future Unity port would mirror the state/data contracts in C# and use animation events, reservations, camera/effects and save adapters. **Neither adapter nor a C# implementation has been built or tested.**

## Verification

- `npm test`: **35 tests pass** (24 prior + 11 new coordinator/availability/defeat tests).
- `npm run build`: production build passes; the existing large main-bundle warning remains.
- Real Chromium/WebGL fixture: all five training profiles reached ordered strike → complete, charged 50 power, and committed once. Pre-impact abort refunded 50, committed zero defeats and released participants. No page exceptions.
- Existing browser smoke: menu, slots, opening skip, controls, save, overwrite cancellation, settings, credits, reload/Continue and pause/resume pass without page exceptions.
- Fixture is development-only at `/Tools/judgement-harness.html`; not imported by the game or production bundle. It uses real imported GLBs and the same adapter but supplies simulated encounter facts. It does **not** prove full tutorial combat traversal, final animation/contact quality, Minokawa playability, accessibility or performance certification.

Optional browser reproduction (temporary dependencies, not committed):

```sh
npm install --no-save --package-lock=false playwright-core @sparticuz/chromium
node Tools/judgement-smoke.mjs
node Tools/browser_smoke.mjs
```

Run a Vite dev server on port 4173 first; `PREVIEW_URL` and `BROWSER_EXECUTABLE` can override defaults. Linux may require Chromium shared libraries (the sandbox validation used bundled al2023 libraries through `LD_LIBRARY_PATH`). Standard install remains `npm ci`.

## Next acceptance gate

Manually traverse the boss tutorial, tune primer/vulnerability overlap and execute each discipline under real AI pressure. Review source-motion contact/framing (including reduced motion and small screens), replace the alignment snap with collision-safe approach/blends, then approve bespoke paired weapon performances. Only after the first-region arena and an approved avian rig exist should Minokawa's dedicated choreography be authored, validated and enabled. Do not treat the fixture results as that production approval.

# Development Milestone 01 — Connected Region 01: World Foundation

Date: 2026-12-07. Overall status: **PARTIAL — implemented connected graybox, not an approved finished region.**

## Audit and scope

The preimplementation review found a Babylon.js 8 / JavaScript ES modules / Vite prototype with functioning combat, lantern, Judgement, opening, menu and slot saves. `web/main.js` owned much of gameplay; a flat floor/radius constrained movement and position saves. The seven-location design graph was not a physical region. Existing licensed skeleton rigs were usable for testing, but no approved distinct regional creature or Minokawa assets existed. The earlier `REGION01_AUDIT.md` describes that baseline, not the current implementation.

No engine migration, multiplayer, monster counter, character customization, Minokawa production, or Region 02 work was added. No new runtime dependencies or third-party art were acquired. Existing licensed oak and skeleton assets are reused with their existing provenance; the skeleton is NOT approved final creature art.

## Implemented files and behavior

- `web/region/layout.js`: continuous bounded heightfield, seven physical location anchors, ten authored connecting route polylines, elevation, hamlet walls, cave passage/ceiling, ruin steps and optional root passage. Runtime layout is a compressed graybox, not the complete world-design graph in `web/world/region-data.js`.
- `web/region/world-manager.js`: heightfield mesh with triangle-matched collision samples and upward normals, route surfaces, structures, checkpoint markers, persistent mechanisms/bridge, regional HUD, reused forest instances and trunk collision. Routes remain continuous; this is not polished environmental art or a completed open-world content density target.
- `web/region/character-controller.js`: substepped cylinder/heightfield/AABB support, sliding, slopes, steps, ceilings, jump/gravity, bounds and safe restoration. Space remains jump; no dodge or jump invulnerability. This is not a general mesh/rigid-body physics solver.
- `web/region/camera-controller.js`: five-ray obstruction checks against opted-in terrain/structure/tree geometry; immediate contraction, eased expansion, suspension for existing execution/cinematic framing.
- `web/region/progression.js`: validated checkpoint/discovery/interaction snapshots.
- `web/starting/save-manager.js`: version 2, version 1 migration without rewriting the original on read, regional position/state validation. `experience.js` no longer overwrites actual saved location. Main integrates actual Y/position, checkpoint and candidate defeat state. Discovery saves retry when temporarily unsafe; checkpoint messages distinguish successful local storage from pending saves.
- Three one-time lantern discoveries: reed essence restores 30 power; river inscription unfolds an optional crossing; root seal opens a passage. Existing roads remain alternative routes, so the crossing does not trap progression.
- `web/region/creature-encounter.js`: lazy-loaded provisional Reed Scavenger using existing Skeleton_Minion, fixed-heading 1.1-second lunge tell, ordinary movement avoidance, lantern interruption, stagger/death and grounded/leashed navigation. Main integrates ordinary hits, parry/counter, lock-on and defeat snapshot. **Does not satisfy distinct approved creature art acceptance.**
- `web/main.js`: practical integration; old flat movement/radius assumptions removed; training enemy remains in its clearing. Existing combat implementation is not fully extracted; incremental separation rather than a risky rewrite.
- `web/region/qa-driver.js` and `Tools/region_foundation_smoke.mjs`: development-only `?qa` instrumentation and accelerated same-controller traversal. QA is dynamically loaded only in development. No teleporting is used by the route test.

Existing light/heavy/combo/stamina/lock-on/parry/perfect/riposte/stagger/lantern/Judgement implementation is retained. Training Judgement remains a clearing-specific interaction, not a new regional execution or Minokawa encounter.

## Verification

- `npm test`: **71/71 PASS**. Includes every route in both directions, elevation/interpolation, cylinder wall sliding, jump/landing, steps/ceilings, regional save transactions/version migration, real Babylon terrain-normal and obstruction tests, and candidate telegraph/sidestep/lantern/defeat-state tests.
- `npm run build`: **PASS**. Vite main bundle about 2.10 MB / 528 KB gzip; code splitting/bundle size remains an optimization opportunity.
- `git diff --check`: PASS.
- `Tools/browser_smoke.mjs`: PASS after correcting startup camera initialization; menu, slot selection, opening skip, controls, settings, save/cancellation, credits, reload/Continue and pause/resume. This run preceded the final shadow-budget and save-notification changes.
- `Tools/combat_refinement_smoke.mjs`: PASS after final gameplay changes; zero-health load stays dead until explicit reset; legacy perfect-only tutorial migration, readable tell, ordinary movement avoids attack and progression saves.
- Final `Tools/region_foundation_smoke.mjs`: **PASS**, no page errors. Continuous controller traversal entered all seven locations, opened root seal/crossing, collected essence, activated reed checkpoint, saved actual position, reloaded and restored 7 locations / 3 completed interactions / checkpoint. Lazy encounter asset loaded. Travel segment update counts: 800, 1224, 1219, 1899, 958, 78. This accelerates updates, so it is NOT a human playthrough or normal-time gameplay benchmark.
- Screenshot manually inspected: terrain is visible after fixing inverted normals; HUD labels the connected graybox and provisional creature. Checkpoint marker reduced to a small support pedestal instead of a tall luminous column through the player. Visual finish remains graybox.
- One later browser invocation was interrupted by a shell/process error after two segments; orphan browser was stopped and the complete final smoke rerun passed.

### Measured performance — NOT certification

Headless Chromium, 1280×720, SwiftShader software renderer. QA profile reset after accelerated traversal; approximately five seconds of normal render callbacks sampled at Hollow Marsh with candidate loaded. Only nine frames were captured, so the p95 below is effectively the slowest sample, not a robust percentile.

| Measurement | Before shadow budget | Final |
|---|---:|---:|
| Samples | 9 | 9 |
| Mean frame interval | 546.52 ms | 497.17 ms |
| p95 frame interval | 930.30 ms | 1055.30 ms |
| Mean scene CPU instrumentation | 12.42 ms | 12.43 ms |
| Maximum draw calls/frame | 254 | 169 |
| Maximum active meshes | 73 | 73 |
| Approx. used JS heap | 157 MB | 167 MB |

Added Babylon SceneInstrumentation to reset the engine draw-call counter every frame: the earlier accelerated run's 20,597 counter was cumulative and is NOT a per-frame result. Reused forest instances, lazy encounter loading and 35-unit distance-capped shadow casters reduce unnecessary rendering. The short software samples do **not** establish a frame-time improvement: the tail got worse and heap readings fluctuate. The scene CPU figure is not total frame cost; do not infer hardware FPS by subtracting it from the frame interval. Software playback is very slow. No GPU hardware benchmark, long-session heap stability, per-subsystem terrain/enemy timing, full-region load-time measurement or mid-range-PC certification has been completed.

## Acceptance status and remaining work

| Area | Status | Qualification |
|---|---|---|
| Seven connected locations / alternative routes / elevation | PARTIAL | Physical graybox and automated traversal verified; complete human exploration and art/identity pass outstanding. |
| Movement / world collision | PARTIAL | Authored route and important primitive edge cases tested; comprehensive manual corner/slope/bridge stress tests remain. |
| Obstruction camera | PARTIAL | Real-mesh wall contraction test passes; cave/combat/orbit/scroll manual coverage incomplete. |
| Checkpoint and discovery persistence | COMPLETE for implemented transactions | Real save/reload verifies position, checkpoint, seven discoveries and all three mechanisms; human restart/death-return stress coverage remains. |
| Distinct approved regional creature | BLOCKED | No approved distinct asset; provisional skeleton behavior is not fulfillment. Browser combat/parry/riposte/defeat-save stress coverage remains incomplete. |
| Incremental architectural separation | PARTIAL | New world/controller/camera/progression/encounter modules exist; main retains combat ownership. |
| Performance/regression validation | PARTIAL | Unit/build/two browser regressions and region smoke pass; software performance poor, hardware and long-duration checks outstanding. |
| Minokawa / Region 02 | NOT STARTED | Deliberately outside this milestone. |

### Priorities

- **P0:** No known reproducible startup failure, save corruption or route-blocking regression in the exercised paths. This is limited test evidence, not a guarantee.
- **P1:** Obtain explicit approval and licensed distinct regional creature art; integrate its actual rig/animations and validate ordinary combat, parry/riposte, lock-on, wall occlusion and saved defeat in-browser. Do not promote the skeleton candidate to approved status.
- **P1:** Complete human exploration including cave camera, bridge/steps, jumping at cliffs/ceilings, checkpoint returns and loading saves near geometry. Do not declare the region complete based on accelerated traversal.
- **P1:** Real GPU profiling on target hardware; investigate software-renderer cost, long-session memory, subsystem timing and loading before setting a performance acceptance claim.
- **P2:** Expand seven-location visual identity/environmental storytelling beyond terrain and primitive structures; improve path/bridge naturalness and checkpoint placement. Graybox is not final semi-realistic faceted art.
- **P2:** Further incremental combat/input extraction; encounter asset failure currently reports an error and may retry while nearby, so a bounded retry policy is advisable.
- **P3:** HUD presentation, signposting, sparse graybox detail and bundle splitting.

**Next work is finishing and verifying this foundation, not beginning Minokawa or Region 02.**

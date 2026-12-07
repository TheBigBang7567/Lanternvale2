# Region 01 audit and incremental refinement

## Authority and scope

**Lantern Vale remains a Babylon.js 8 / JavaScript ES module / Vite, 3D open-world fantasy action-adventure project.** Region 01 is a connected open-world milestone, not a linear tutorial chapter. No engine migration, replacement framework, new dependency, currency, kill statistics or character customization is introduced.

This audit distinguishes the intended region from the current runtime. **The seven-location region is not yet playable.** The current playable scene is a roughly 20m-diameter Forgotten Path practice arena. Documentation and graph tests do not turn it into an implemented open world.

**Minokawa is Region 01's major boss/progression milestone, not the game's final boss.** Its giant-avian asset, arena, AI, intro, phases, authored attack/contact motions and production execution are missing. Existing skeleton combat and Judgement are training proxies. No substitute has been promoted to Minokawa or to a production Forgotten Guardian.

## 1. Inspection before implementation

Inspected `web/main.js`, combat rules/tests, starting/menu/loading/save/tutorial modules, Judgement availability/animation adapter, `web/world/region-data.js`, world tests, asset clip tests, build configuration and regional/opening documentation. No pre-existing working-tree edits were present.

### Actual feature status at audit start

| System | Status | Evidence / limits |
|---|---|---|
| PC controls, settings and menu | Implemented within prototype | Menu navigation, controls remapping, persisted settings, live independent 3D title; browser regression available |
| Local save/load | Implemented for practice scene; incomplete for region | Three validated version-1 slots/backups; location restricted to Forgotten Path and coordinates ±30m; enemy combat state is reset on load |
| Journey loader and awakening | Implemented source-motion foundation | Real preparation tasks/retry, shared skip/watch handoff; not bespoke final cinematography |
| Movement/jump | Partial | Camera-relative movement, sprint/vertical jump and radial boundary; no general character/world collision, slopes, ledges or climbing |
| Combat | Partial but playable | Timed strikes, combos, stamina, target lock, parry, riposte, hit/stagger reactions; single proxy, approximate hit checks, no final paired weapon animation |
| Lantern | Partial | Hip-mounted prop/light, roadside essence revelation, shrine-channel disruption and Judgement energy; not a regional clue/mechanism system |
| Judgement | Implemented guarded coordinator; partial performance | Animation-marker strike commit/reservation/refund/cleanup; training source-motion sequences only; Minokawa profiles fail closed |
| Region connectivity | Design/data only | Older seven-zone graph has 11 bidirectional base routes, optional shortcuts and single-edge-closure resilience tests; no runtime terrain/chunks |
| Exploration/rewards | Mostly design-only | One roadside essence transaction; inventory/equipment/quest fields are not full service implementations |
| Enemies | One skeleton training proxy | Not a final first creature or regional roster; no multiple-agent encounter manager |
| Minokawa | Design-only | Distinct avian contract, phases and disabled profiles; no approved rig/animations/arena |
| Settlement, crafting, NPC quests, checkpoints | Design-only | No inhabited settlement/service runtime or regional checkpoint placement |
| Environment/audio | Partial | Licensed decorative low-poly meshes, provisional Foley and synthetic ambience; cohesive final art/audio approval outstanding |

“Implemented” here means a functioning prototype subsystem, not a declaration of finished game quality.

### Bugs / weaknesses observed

- **Progression:** perfect deflection was a mandatory stage-3 goal; a save waiting only on `perfect` remained blocked.
- **Load correctness:** `data.player.health || 100` silently converted a valid zero-health save to full health.
- **Action ownership:** jump was handled before committed-action checks and could overwrite attack/recovery animation; airborne movement selected running/idle.
- **Hit detection:** player strikes used distance/facing only; enemy strikes used distance only. No obstruction ray or fixed enemy attack cone.
- **Counterplay:** the enemy faced the player every frame through its wind-up and had one timed attack pattern. This weakens ordinary movement as defense, especially since dodge was deliberately removed.
- **Stamina:** regenerated continuously during attacks and sprinting; commitment/resource trade-offs were weak.
- **Lantern:** shrine-channel disruption did not require the lantern to be lit.
- **Saving:** `canSave` allowed airborne/active attack snapshots despite not persisting their transient states.
- **Build:** broad Babylon barrel imports pulled in unnecessary features. Measured baseline main chunk: **6,383.08 kB raw / 1,409.92 kB gzip**, with a >3MB warning.
- **World scope:** earlier local-opening documents imply a sequential chapter; older survey names count sanctuary as a zone and treat Forgotten Path inside outskirts. This does not match the current public-location list.

## 2. Priorities

| Priority | Work | Result this increment |
|---|---|---|
| P0 | Prevent tutorial dead end from mandatory perfect timing | Perfect optional; legacy completion advances without it |
| P0 | Preserve valid loaded vitals and restrict unsafe checkpoint writes | Zero health preserved; dead pose/reset prompt; saves wait for grounded, finished actions |
| P1 | Protect committed action state | Shared grounded/ready checks used for jump and attacks/parry/riposte |
| P1 | Fair hit/counterplay rules | Melee cone/height/reach/line checks; locked enemy wind-up heading; two training attack shapes |
| P1 | Stamina and lantern combat correctness | Delayed, state-aware regeneration; channel requires lit lantern |
| P1 | Region scope/connectivity | Seven canonical locations mapped onto existing survey graph; **runtime connectivity still pending** |
| P1 | Regional collision, checkpoints and Minokawa progression | **Not implemented**; next production gate |
| P2 | Bundle reduction / loading inspection | Explicit module imports and required registrations, build manifest/report tool |
| P2 | Region encounters, exploration rewards and authored animation | **Pending** approved content, terrain and progression services |
| P3 | Additional visual effects and polish | Deliberately deferred rather than masking missing systems |

These fixes address real progression/runtime weaknesses but do not complete the P1 regional milestone.

## 3. Implemented combat refinements

### Pure rules and Babylon adapter

- `web/combat/rules.js`: action readiness, measured melee contact, training attack definitions, stamina recovery and perfect-deflection reward.
- `web/combat/line-of-sight.js`: torso obstruction ray, excluding both participants and expressly non-occluding decorations.
- `web/main.js`: integration with existing attack/counter/stagger/Judgement state; no rewrite of those systems.

**Action readiness:** jump, parry and weapon actions now require a living, grounded player with no active attack, busy commitment or hit/parry recovery. The existing Space jump binding is retained. **No dodge or invulnerability is restored.** Jump is not permitted as a free cancel out of a committed action.

**Hits:** attacks check horizontal reach, angular cone, height difference and clear torso ray at their existing impact cues. Same predicate structure is used for both sides. Participant equipment and known VFX do not block their own hits; decorative imported foliage is explicitly non-occluding. Solid pickable world geometry can stop a melee ray.

This is **not** swept weapon collision, a physics capsule or world navigation. It does not prevent walking through all decorative rocks/structures. Source animation poses can still diverge from the analytic strike volume. These limits require authored collision/contact work rather than larger hitboxes.

**Training enemy variety:** deterministic alternation, not two allegedly new enemy species:

| Action | Wind-up | Reach | Half-angle | Recovery |
|---|---:|---:|---:|---:|
| Wide sweep | 1.05s | 2.7m | 77.4° | 1.20s |
| Straight thrust | 0.85s | 3.1m | 34.2° | 1.45s |

Phase-II training timing uses 85% of these wind-ups (minimum about 0.72s). The enemy locks its facing during the tell. A wind-up meter and attack label communicate release; moving out of range/cone provides an alternative to parrying. Both attacks use verified existing source clips, with a stable block-pose telegraph. **Damage is still resolved at analytic release, not a newly authored weapon-contact animation event.** Visual alignment and balance need playtesting. Minokawa does not use these profiles.

**Perfect deflection:** normal parry opens a 1.1-second riposte; a valid ≤80ms perfect deflection opens 1.5 seconds and restores up to 8 lantern power, capped at 100. It is no longer required to finish the defense lesson. Legacy stage-3 saves containing `parry`/`riposte` advance without `perfect`. Regional ordinary-enemy AI is not delivered here, and the optional training progression still explicitly teaches parry/riposte.

**Stamina:** retain existing costs (light 12, heavy 28, parry 10, sprint 27/sec), but recover at 17/sec only after 0.65 seconds without spending, with no recovery during attack/parry/recovery or active sprint input. Reset clears combo/timing state so it cannot leak into another attempt. No claim is made that these numbers are final balanced values.

**Lantern:** existing shrine disruption now requires a lit lantern. Training posture breaks restore up to 15 power (capped at 100), providing an offensive way to rebuild spent Judgement energy without requiring perfect timing or a new currency. Judgement guards, anatomy matching and one-time strike commit remain unchanged. No global scan or regional puzzle system is invented.

## 4. Region 01 world contract

The public-location mapping in `region.locations` preserves older area IDs and graph references rather than breaking consumers:

| Public location | Existing survey reference | Identity / next physical-layout acceptance |
|---|---|---|
| Forest Outskirts | `outskirts` | Boundary lights, safe reconnaissance and routes that visibly branch |
| Forgotten Path | `outskirts` ↔ `hamlet`, `verge-hearth` corridor | Readable road landmark with an alternate forest return route, not a one-way chapter |
| Forgotten Hamlet | `hamlet` | Community history, shelter and optional preparation/services |
| Whispering River | `river` | River/falls navigation, ford/bridge alternatives and a waterline alcove |
| Hollow Marsh | `marsh` | Raised dry routes, concealed lantern clues and a return ridge |
| Overgrown Ruins | `ruins` | Terraced vertical exploration, maintained stairs and optional repair shortcut |
| Ancient Grove | `grove` + `shrine` subsite | Canopy landmark and Minokawa sanctuary arena approached from multiple routes |

The sanctuary is a **boss subsite of Ancient Grove**, not an eighth required location or a separate final-game realm. The mapping changes no runtime world geometry or save locations. Existing graph tests continue to assert reachability from every zone, resilience to any one base-route closure, and no quest-gated base routes. New tests assert the requested seven names and valid survey/route references.

### Open-world weaknesses still unresolved

- No physical routes, collision-safe height transitions, playable caves, streamable cells or regional navigation.
- No regional enemy placement/AI budgets; populating the arena with repeated proxies is not a solution.
- No discoverable-item/shortcut persistence beyond existing essence data.
- No real checkpoint network, resource balance, equipment/crafting or NPC service transactions.
- No runtime regional day/night ecosystem. Existing schedules are data specifications only.
- No approved art/audio/interaction set for all location identities.

Regional reasons to revisit should come from optional repairs, changing threats, previously understood lantern clues and preparation—not mandatory respawning collectible grind. Existing first-region resource/recipe data needs service implementation and playtesting before it constitutes progression. Keep all base paths traversable without a Guardian quest chain, crafting tour or required perfect parry.

## 5. Boss and production-content limitations

Minokawa remains a giant celestial **avian** boss associated with Bagobo tradition in the project brief. Do not retarget the skeleton's humanoid execution onto a bird or replace it with a dragon. Existing phase/grounded-disruption/12%-vitality execution design is preserved as design, not runtime.

Next encounter implementation needs: approved rig and clips; authored arena/flight envelope; crash/exposure/wing/beak/talon anchors; multiple fair attack patterns; normal-combat defeat; lantern influence that is useful without requiring one defensive technique; intro/retry/checkpoint behavior; synchronized, anatomy-specific optional execution; and once-only persisted rewards. Ordinary movement and offensive punish windows must remain viable.

The earlier Forgotten Guardian opening concept is **not a new mandatory Region 01 progression gate**. Its production encounter is not implemented. This scope supersedes linear-chapter implications in previous opening documents.

## 6. Performance and technical debt

### Measured build result

- Before import refinement: main entry **6,383.08 kB raw / 1,409.92 kB gzip**.
- After explicit Babylon imports and required shadow/glow scene registrations: main entry **2,077,820 bytes raw / 521,584 bytes gzip** (about **67% / 63% smaller**, respectively).
- All emitted JS: **3,188,855 bytes in 154 files**, including lazy shaders/material loaders. This is not the initial request payload and excludes GLBs/audio/CSS.
- Existing 3,000kB chunk-warning threshold is unchanged; the warning no longer fires for the main entry. It was not hidden by raising the threshold.
- Full glTF loader/extension support retained. No selective-loader compatibility gamble or decoder CDN change was introduced.

`vite.config.js` now emits the standard build manifest. Reproduce actual current sizes using `npm run build && node Tools/report_bundle.mjs`. Chunk names/sizes can change with subsequent content.

Direct imports require side-effect registrations: the first production browser check exposed missing `ShadowGeneratorSceneComponent`; shadow/glow components were explicitly imported and production browser checks subsequently passed. This is why a successful bundle alone is not runtime acceptance.

### Remaining technical risks

- `main.js` still coordinates too much scene/combat/session behavior. New rule helpers reduce coupling, but broader encounter/world adapters should be extracted incrementally, not via a rewrite.
- Asset downloads and parsed GLBs remain substantial despite JS reduction. No mid-range hardware FPS, memory, draw-call or GPU certification was performed.
- Static environment clones and per-frame vector allocations should be profiled before a region is populated; consider instancing only where material/animation compatibility is measured.
- General collision/slope/step handling, camera obstruction and AI navigation are missing.
- Current save validation intentionally accepts only the practice location and small coordinate range. A **versioned migration and actual regional state model** must precede loading regional positions into it. Do not merely widen coordinates and call that regional persistence.
- Current saves restore a fresh training opponent, not transient combat health/phase. Saving now requires grounded/inactive player action state, but this remains a practice checkpoint convention, not production encounter persistence.
- Legacy zero-health saves remain dead with an explicit reset prompt rather than receiving a silent heal. Normal gameplay still refuses to write new dead-player saves.
- Enemy source-motion release and player time-based impact cues are still not full skeletal contact-event authoring.
- Broad/browser/mobile accessibility, assist settings and remapping need continued testing. PC keyboard/mouse remains primary.

## 7. Tests and verification

**Automated:** 63 tests pass (54 prior + 8 combat/action/collision/progression tests + 1 canonical-location mapping test). Real GLB tests additionally verify the exact sweep, thrust and jump clips used. Tests cover:

- Grounded/busy/recovery/active-attack rejection.
- Melee reach, fixed heading, angular counterplay, height and clear-line requirement.
- Real Babylon NullEngine obstruction ray and participant/decoration exclusion.
- Distinct sweep/thrust attack shapes and bounded phase-II telegraphs.
- Stamina cooldown and committed-state recovery suppression; posture-break power recovery without a perfect parry.
- Optional perfect bonus, normal riposte availability and legacy perfect-gate migration.
- Valid zero-health save data remaining zero, rather than a falsy default.
- Current seven public region locations mapping into the tested survey graph.

**Production Chromium/WebGL:**

- Existing menu smoke passes: slots, opening skip, controls, save, overwrite cancellation, settings, credits, reload/Continue and pause/resume, with no page exceptions. Updated script waits for a safe save point after jumping rather than attempting an airborne save.
- New `Tools/combat_refinement_smoke.mjs` passes: valid zero-health save remains dead until explicit reset; legacy perfect-only stage migrates; wind-up meter/label displays; ordinary sprint/backward movement avoids a real enemy strike without parrying; progressed tutorial state saves without `perfect`. No debug game APIs are exposed by the fixture.
- No full tutorial-to-Judgement traversal, production Minokawa fight, regional exploration, long-session memory or hardware performance certification is claimed.

Production build and `git diff --check` pass. The browser tests use optional Playwright/Chromium packages, not committed production dependencies. Sandbox Chromium required bundled al2023 libraries through `LD_LIBRARY_PATH`. Run the scripts against a production preview on port 4173 (or set `PREVIEW_URL`).

## 8. Recommended next milestone

**R1 — connected Region 01 collision/navigation graybox**, not another linear prologue:

1. Implement one reusable terrain/route/collision representation and a checkpoint/save migration fixture.
2. Build all seven named locations with at least two independent regional loops; place the Minokawa sanctuary inside Ancient Grove.
3. Verify every base route in both directions with actual character traversal, including meaningful slopes/ledges, camera clearance and one optional cave/shortcut. Do not substitute graph reachability for movement tests.
4. Add a small authored discovery/lantern interaction set with unique IDs and meaningful, once-only persisted rewards; no collectible padding.
5. Stage one approved regional creature and distinct encounter behavior before adding density.
6. Profile CPU/GPU/memory/asset loads on a defined mid-range PC; establish actual budgets before enabling streaming/population.
7. Only then build Minokawa's production encounter with approved avian assets and multi-technique counterplay.

Acceptance is a genuinely explorable, connected regional graybox with reliable collision and save/return behavior—not final art, a completed campaign or a supposedly finished boss.

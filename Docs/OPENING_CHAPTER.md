> **Region 01 scope correction:** The open world is not a linear chapter. This document concerns local onboarding/proposed content only; any implied mandatory Guardian-to-settlement chain is superseded by [the Region 01 audit](REGION01_AUDIT.md). Minokawa remains a regional milestone, not the final game boss.

> **Asset follow-up:** Walking/landing now use a provisional official-source CC0 Kenney recording subset, and existing perimeter vegetation has been expanded. See [the asset acquisition report](OPENING_ASSET_ACQUISITION.md). Other production-content/audio limitations below still apply.

# Lantern Vale — complete opening direction and staged implementation

## Status and authority

This document translates the revised **Complete Game Opening & Introduction Master Prompt** into a production direction. It distinguishes implemented behavior from planned content. It does **not** certify a finished 20–35 minute introduction.

Current engine: Babylon.js / JavaScript. Future direction: Unity / C#. Pure timeline, loading and presentation-rule modules avoid renderer dependencies; no Unity project or C# port is delivered here.

Continuity interpretation: **the Forgotten Guardian is the introductory shrine boss**. **Minokawa remains the first major regional boss of the Veiled Watershed**, with its separate avian anatomy and execution contract. The existing skeleton guardian echo remains a labeled training proxy, not either production boss. This interpretation preserves the established regional plan while accommodating the newly requested prologue guardian; final naming/classification can be revised with the project owner.

## 1. Player-facing sequence

| Beat | Player experience | Approximate authored-content budget | Current delivery |
|---|---|---:|---|
| Launch/title | Live forest ruins, distant wanderer, amber lantern; New/Continue/settings/credits/exit | Player controlled | Existing live 3D title retained; hip prop standardized |
| Journey loading | Same live forest composition behind a dedicated loading layout, real task progress, tips and version | Asset readiness only | Implemented; task count, not fake download percent |
| Awakening | Darkness, wind-like ambience, distant bell; wanderer lies beside the path and rises | About 10 seconds | Source-animation implementation; not bespoke cinematography |
| Forgotten Forest | Safe movement space, an optional exploration loop and first useful finds | 4–6 minutes | Existing compact practice space only; expansion planned |
| First creature | One manageable hostile with readable attacks and space to retreat | 3–5 minutes | Skeleton training proxy only; final small-creature encounter planned |
| Forgotten Shrine | Lantern-reactive inscriptions, a short environmental puzzle and an optional cache | 4–6 minutes | Roadside essence interaction exists; post-fight shrine complex planned |
| Forgotten Guardian | Distinct ward mechanic, two phases, fair defense opportunities and conditional execution | 5–8 minutes | Training echo only; production encounter planned |
| Road to Last Hearth | Pressure falls away; smoke, water and human activity lead to safety | 1–3 minutes | Planned |
| First settlement | A greeting, essential services and one self-directed choice | 3–5 minutes | Planned |
| Open world | Several routes, no mandatory tour or quest gate to Minokawa | Unbounded | Region design/data only |

Budgets are pacing estimates, not countdowns, waiting periods or playtested timings. Experienced players may progress faster. Exploration and accessibility assistance must not be penalized.

## 2. Art and spatial direction

Maintain angular, faceted **stylized semi-realistic low-poly 3D**, muted earth/stone/metal/leather palettes, layered worn clothing and focused amber illumination. Existing KayKit/Kenney assets are licensed blockout sources, not proof that final character proportions and material treatment meet this art target.

Compose the opening as a sequence of readable spaces:

1. **Awakening verge:** sheltered roots beside an old stone path. No immediate damage or attacker. The lantern and road edge establish orientation.
2. **Forest loop:** a visible main route with one optional short return loop. Broken masonry, a shallow cave mouth and overgrown sightline support curiosity; no unseen lethal drops.
3. **Creature clearing:** broad enough to evade and retreat, with no second enemy joining the lesson.
4. **Shrine approach:** the forest opens onto fractured pillars. The newly discovered shrine is distinct from the small roadside tutorial stone.
5. **Guardian court:** clear arena boundary, environmental wards and safe space to read attack wind-ups. A physical blocker belongs to this local prologue, not a global open-world progression gate.
6. **Descent to Last Hearth:** the path widens and wild silhouettes give way to repaired timber, smoke and water channels.

Cave interiors, traversable passages, collision, navmesh, final shadows and LOD/performance budgets require actual implementation and review. Decorative silhouettes are not advertised as playable destinations. Exponential fog currently supplies atmosphere; volumetric lighting is not claimed.

## 3. Launch, title and loading

### Title

Preserve the independent live menu scene, existing three local save slots, overwrite confirmation, settings and credits. Continue selects the latest valid save and preserves backup-recovery behavior. Browser Exit honestly stops the session and tells the player to close the tab; only a future desktop application can reliably quit itself.

### Loading

Gameplay actors and forest enrichment now load **after a journey is selected**, rather than blocking the title. The menu has its own asset load at launch; it is not yet a minimal downloadable boot shell.

The dedicated loading overlay has:

- Top-center typographic logo.
- A live 3D forest background with dark compositional overlays, not generated artwork.
- Bottom-center lantern motif, progress bar, current task and completed-task count.
- Bottom-left rotating gameplay tips from the requested brief.
- Bottom-right actual package version.
- On failure: readable error, retry and return-to-title controls.

The three tasks are actual completed actor/forest preparations. File totals are not consistently available, so **no invented percentage** is shown. Tips advance while loading; the loader never waits for a tip or minimum duration. Already-prepared scenes resume without redundant imports or a forced wait. Import promises await their asset preparation; whole-scene shader readiness is not used as an indefinite blocking gate. Shader stutter and device-specific preparation remain performance work.

Different major-region/dungeon loading compositions belong to their future content definitions; only the Forgotten Path composition exists now.

## 4. Awakening direction and runtime

### Shot language

- **0–2.2 seconds:** black overlay recedes. A weak amber light, filtered-noise wind placeholder and a synthesized distant bell establish presence without revealing history.
- **2.2–4 seconds:** reveal the prone wanderer beside the road. Hold the uncertainty; no narrator explains their identity.
- **4–7.5 seconds:** play the imported `Lie_StandUp` source motion. Ease the camera outward toward the third-person position.
- **7.5–10 seconds:** settle on the path and hand camera/input ownership to gameplay.

Captions are concise and optional: an unfamiliar path, a light still burning, no memory of this place. They are atmosphere text, not claimed voiceover or literal recorded environmental captions.

### Runtime guarantees

`AwakeningSequence` has explicit elapsed, paused and finished state. Watching and skipping call the same idempotent finalizer. Pausing freezes the sequence and actor animation. Escape toggles opening pause; Skip remains a deliberate button. Hiding the page pauses opening/gameplay rather than letting unseen tutorial actions advance.

Reduced motion uses stable gameplay framing while retaining the fade and character performance; it does not silently skip the narrative beat. Cinematic presentation receives elapsed frame time independently of the capped combat-simulation step, preventing slow devices from stretching a ten-second timeline indefinitely. A fresh opening/resume frame does not consume time from the preceding screen.

The handoff sets idle animation, light, camera target/limits, zero camera inertia, cleared input and a saved `world.awakeningSeen` flag. Continue does not replay the opening. Legacy version-1 saves remain accepted; no tutorial stage IDs were reordered.

**Boundaries:** source motions are not a bespoke awakening/look-around performance. Final root contact, cloak/weapon clearance, camera obstruction and animation blending need visual review. The sequence is timed against source motions, not a new authored animation-event handoff contract.

## 5. Forest lessons and interaction rules

Present one outstanding lesson at a time. Event completion remains separate from UI text: being shown a prompt never awards its goal. Remapped keys are used in lesson text. Roadside-stone prompts change based on proximity and lantern state.

Current save-compatible lessons remain movement → roadside lantern/essence → proxy combat → defense → guardian-echo Judgement. **This is not yet the requested production ordering of monster → major shrine → production guardian.** The roadside stone is a small onboarding interaction, not the final Forgotten Shrine discovery.

Production content should introduce:

- Walk, camera, sprint and jump in safe terrain.
- Investigate a tangible landmark, then open one container and collect a useful resource through actual interaction transactions.
- Illuminate a concealed clue only when the lantern can reveal it.
- Use contextual prompts at encounter range, never a full list of every future mechanic.

Current runtime does not have a complete chest, inventory-use or resource-gathering system. Do not add decorative buttons that pretend to perform those operations.

## 6. First monster specification — planned

Choose a single approved small-creature asset with explicit commercial rights and suitable attacks before replacing the skeleton proxy. Creature identity must fit the regional roster; no unreviewed folklore attribution is attached to a generic model.

The encounter should provide two clear actions: a short advancing swipe and a slower committed strike with a visible recovery. Give warning from outside attack range before enabling aggression. The player can retreat into the clearing; the enemy cannot hit through tutorial overlays or during cinematic control loss.

Lessons cover light/heavy attacks, dodge, defense, lantern ability and stagger. **Sustained blocking is not implemented by the current parry button**; it needs its own input/state/stamina rules and tests before a blocking lesson can be enabled. Do not count a parry pose as a working block mechanic. Teaching a perfect parry as a mandatory mastery gate should be reassessed during accessibility and pacing playtests; current legacy training retains that objective.

## 7. Forgotten Shrine puzzle — planned

After the first encounter, reveal the actual shrine complex. Weathered angular statues and fractured pillars frame an unlit central inscription. Symbols are fictional game markings pending cultural/art review.

**Puzzle: the interrupted line.** Three stone fragments surround a broken ring. Lantern light reveals which engraved lines connect. Rotate/align fragments through real interactions; a completed path briefly illuminates the central symbol and opens an optional side passage. Use shape/line continuity as well as amber light so color alone is never the solution.

The player receives no explanation of the symbol's origin. Suggested inscription fragment:

> *For those who return without a name.*

This is fictional writing, not a traditional quotation. The optional cache rewards exploration without providing an item required to beat the guardian. Puzzle completion and cache collection need independent persistent IDs; repeated input/load must not duplicate rewards.

## 8. Forgotten Guardian — production encounter specification, not enabled

**Role:** an introductory construct guarding the shrine threshold, distinct from Minokawa and from the skeleton training echo.

**Identity:** worn stone/bronze layers surrounding a captive amber core. Required model, rig, attacks, death and paired execution motions have not been approved or acquired.

**Unique mechanic: Borrowed Light.** The guardian draws a visible tether from one of the arena's ward pillars. The lantern reveals the live tether and its release point. Disrupting it at a readable recovery moment removes the guardian's temporary ward and produces a punish window. The player can still evade and use ordinary combat openings; no arbitrary total ability lockout is added.

**Phase A — Bound:** deliberate sweep, committed downward strike, ward-tether recovery. Teach the relationship between positioning, lantern revelation and posture.

**Phase B — Fractured:** the exposed core powers an expanding ring with a clearly marked safe gap, followed by a long recovery. Reuse learned timings with one new spatial question; do not merely raise health/damage or erase familiar parry tells.

Entrance: a short framing of falling dust, the core responding to the symbol and the construct rising. Control returns before any damaging action. The boss bar identifies **THE FORGOTTEN GUARDIAN** only once its encounter genuinely exists.

Judgement requires its own ready choreography, valid anatomy/contact anchors, low vitality **and** current stagger/disruption/energy/range/state checks. Reuse the modular execution coordinator, never Minokawa's giant-avian victim animation or the training profile under a new label. Normal combat must also permit defeat; tutorial health floors are not production boss rules.

Persist defeat/reward once, clean up ward effects and unlock the physical descent. Test reload, simultaneous input, interruption and death/retry around every state transition.

## 9. First settlement and open-world handoff — planned

Use **Last Hearth**, consistent with the Veiled Watershed design, rather than creating an unrelated hub economy. It should feel small and inhabited: repaired stone, hanging cloth, an occupied hearth, a water carrier, a distant workbench and a maintained track.

Introduce services gradually:

1. **Arrival:** a local caretaker notices the lantern but does not identify the protagonist. A short optional greeting points out a safe rest place.
2. **Practical need:** one vendor offers basic supplies using a real inventory/currency transaction; prices and stock are content data.
3. **Improvement:** the smith introduces one weapon improvement only when the player has the appropriate resource. Preview costs/effects; confirm once; save atomically.
4. **Crafting:** a small useful recipe follows a resource discovery, not an immediate crafting-menu lecture.
5. **Choice:** one lead toward the watershed, one local side activity and an unexplained route remain available. Nearby dungeon/region entrances are shown as playable only when implemented.

Conversation fragments should preserve uncertainty:

> “That light… keep it covered when the bells stop.”
>
> “If you need a name, someone here will lend you one. It needn't be the old one.”

These are proposed game dialogue, not voiced content. Quest-giver, merchant and smith roles require actual NPC/conversation/service systems; data fields already present in saves are not those implementations.

The settlement is an invitation, not a mandatory tour. All seven connected first-region subareas retain their nonlinear route plan. Reaching Last Hearth is not a quest gate to Minokawa or a forced chain of crafting upgrades.

## 10. Lantern and narrative rules

Every supported playable character carries **exactly one** hip lantern. Menu and gameplay share a socket implementation; the current Rogue rig mounts to its imported `hips` transform and preserves world prop proportions. A clearly marked root fallback exists for unknown rigs; new character rigs require fit approval, not automatic acceptance. No hand-held duplicate is spawned in cinematics.

The lantern reveals traces and connects combat, old architecture and exploration. It does not immediately explain its true nature. Preserve the protagonist's amnesia: no identity/history reveal, named previous life, complete cosmology or opening narrator dump.

Minokawa remains the Bagobo-associated celestial avian regional boss per the separate design guardrails. Do not merge that attribution with generic forest/guardian fiction.

## 11. Audio and interface

Current audio: synthesized drones, filtered-noise wind, a decaying bell placeholder and existing combat/UI tones. Music drones fall silent during awakening; ambient sound remains. These are **not** finished wind recordings, Foley, creature vocals, weapon libraries or settlement audio.

Acquire licensed, cohesive recordings for footsteps, leather/cloth, lantern hardware, branches, creature movements, attacks, ward resonance, boss emergence and inhabited settlement activity. Footsteps must be distance/surface-driven; combat impacts must align with actual contact. Mix music below readable environmental/telegraph cues. Respect per-channel/master gain and audio unlock constraints.

UI: dark metallic/parchment tones, elegant restrained typography and amber highlights. Keep early combat action buttons out of the movement/lantern lessons while retaining access to pause/help. Later UI remains functional; hiding controls is not implementing a mechanic. Expand captions and input accessibility during dedicated testing.

## 12. Technical contracts and future Unity mapping

| Responsibility | Current implementation | Future Unity equivalent |
|---|---|---|
| Journey entry | `experience.js`, injected `api.prepareWorld` | Flow coordinator + async scene service |
| Loading progress | `LoadingSession`, real tasks | AsyncOperation/Addressables adapter; report real progress |
| Cinematic sequence | `AwakeningSequence`, Babylon camera/clip hooks | Sequence state machine + Animator/Timeline adapter |
| Hip lantern | Shared imported-node socket | Rig-approved pelvis socket prefab |
| Tutorial | Existing event goals + pure `tutorialCue` presentation | Event channel + serialized tutorial progress |
| Execution | Existing renderer-independent Judgement core | C# equivalent + animation events/camera/VFX adapters |
| Save/load | Version-1 validated local slots/backups | Versioned storage interface + explicit migration |
| Forest traversal/encounters | Existing flat-arena movement/proxy AI | Character/collision/navmesh controllers |
| NPC/quest/economy | Not implemented | Separate transactional services and content definitions |

Keep cinematic and combat ownership separate. Scene transitions clear input and reserve/release camera control. A future chapter progression system should persist semantic flags and stage IDs, not alter legacy numeric tutorial stages in place. Add versioned migration and fixtures before enabling new locations or widening save validation; current saves deliberately accept only the Forgotten Path.

Loading errors preserve prior saves and allow retry; retries remove imported scene resources and shadow registrations from failed attempts. No credentials, cloud accounts or networking are required. No kill tracking or character customization is added.

## 13. Acceptance gates

### Delivered foundation

- Title before gameplay actor/forest load.
- Async journey loading with honest task count, live 3D backdrop, tips/version and failure/retry/back controls.
- Black-to-amber source-motion awakening, pause/resume/skip and common handoff.
- One hips-mounted lantern for the current playable/menu rig.
- One outstanding tutorial instruction with dynamic bindings and proximity/light-dependent clues.
- Existing version-1 saves and original tutorial stage IDs retained.

### Must pass before calling the introduction complete

- Authored forest traversal/collision and optional cave/loop/container/resource interactions.
- Approved small creature, actual block/ability mechanics, fair telegraphs and accessible combat lesson progression.
- Post-monster shrine puzzle, persistence and no duplicate cache rewards.
- Production Forgotten Guardian with distinct mechanics, phases, entrance, ordinary defeat and authored execution contact.
- Persistent descent to inhabited Last Hearth, dialogue, transactions/upgrades/crafting/quests and nonlinear region exits.
- 20–35 minute pacing study with novice and experienced players; no forced timer.
- Final coherent character/environment assets, Foley/audio mix, camera/prop fitting, reduced-motion/small-screen checks and PC performance profiling.

No imported asset is substituted for an approved final monster or boss without explicit art/license review.

## 14. Verification of this milestone

- **44 automated tests pass:** 35 existing plus 9 loading/timeline/contextual-cue/socket tests.
- **Production Vite build passes**, with the existing large-main-chunk warning. No PC performance certification is implied.
- **Actual Chromium/WebGL opening regression passes:** title before gameplay boss fetch; intentionally failed asset request surfaces failure UI; retry loads successfully; awakening stays paused for more than ten seconds; resume reaches gameplay; watched and skipped openings produce equivalent saved player/tutorial/world state; Continue restores without replay. Expected request failures are deliberate test injections, not uncaught page exceptions.
- **Existing Chromium menu regression passes:** slots, opening skip, controls, local save, overwrite cancellation, settings/credits, reload/Continue and pause/resume, with no page exceptions.
- Visual spot-check of the gameplay handoff confirms a visible current character/hip lantern and a single tutorial cue. It does not approve the existing arena's stylization as final semi-realistic art or certify awakening animation/prop fit across poses.

Browser reproduction:

```sh
npm ci
npm test
npm run build
npm install --no-save --package-lock=false playwright-core @sparticuz/chromium
# Start Vite separately: npm run dev -- --port 4173
node Tools/opening_smoke.mjs
node Tools/browser_smoke.mjs
```

Use `PREVIEW_URL`/`BROWSER_EXECUTABLE` where needed. This sandbox required bundled Chromium al2023 shared libraries through `LD_LIBRARY_PATH`. Optional browser packages are not production dependencies. The full Judgement browser fixture was validated in its earlier milestone; it was not rerun as part of this opening validation.

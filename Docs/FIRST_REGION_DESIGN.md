> **Current location names:** See `region.locations` and [the Region 01 audit](REGION01_AUDIT.md) for the seven public locations. The older survey-zone IDs below are retained for compatibility; the sanctuary is a boss subsite within Ancient Grove, and Forgotten Path is a regional corridor—not a linear world scope.

# LANTERN VALE — Region 01: The Veiled Watershed

**Status: proposed production design and renderer-independent data specification. Not a completed playable open world.**

The existing Forgotten Path browser study remains unchanged. This document describes its expansion into the first connected region. **MINOKAWA is the first major regional boss.** The skeleton guardian in the current tutorial is a training proxy, not a replacement regional boss; it must not be promoted to that role.

## 1. Region identity and lore

### The Veiled Watershed (working English name)

A forested river basin where an interrupted network of lantern shelters once connected a hamlet, wetland crossings and a sanctuary beneath an ancient grove. The river still links everything that the paths no longer do. Begin with the intimate light of the wanderer's lantern; end with a broken circle of sanctuary lights beneath an eclipsed sky.

**Design pillars**
1. Follow recognizable features, not a carpet of markers: water sound, a split-canopy tree, an elevated watch platform and the sanctuary silhouette.
2. Darkness changes relationships and opportunities, not merely exposure settings.
3. A route earns value through the shelter, information, material or shortcut it reveals.
4. Every major threat offers a readable retreat route and an alternative to grinding.
5. The lantern reveals, protects, interrupts and remembers; it is not a permanent scanner that highlights every collectible.

**Proposed game fiction, not a traditional account:** a former community kept the basin's paths lit through reciprocal maintenance. An eclipse interrupted that practice. Minokawa now circles the sanctuary, drawn to a fictional concentration of celestial light beneath it. Neither villagers nor beast initially understand what the remaining lanterns contain. Repairing routes reveals the consequences without a mandatory history lecture.

### Cultural and narrative guardrails

The user's brief identifies Minokawa with the **Bagobo tradition**. Do not relabel it as an exclusively Cebuano or Visayan creature. The wider project can have Visayan/Cebuano inspirations while explicitly distinguishing traditions. This document does not claim that its lantern rites, basin, shrine layouts, celestial material or monster behaviors are authentic folklore.

Before production scripts, carvings, chants or cultural dress are approved: commission appropriate Filipino cultural/historical review, identify the specific community/source behind each reference, keep a bibliography, and obtain permission for material where applicable. Do not invent sacred-looking glyphs or indigenous words and market them as genuine. Current English location/NPC names are placeholders. Wooden, stone, woven and raised-floor forms should follow researched construction logic, not a generic European castle kit given Filipino labels.

## 2. Overall geographical layout

**Graybox target:** roughly 480 × 480 metres, elevation approximately 0–85m. These are production targets, not measured current game dimensions. A 4–6 minute direct walk across the basin before encounters; a proposed first visit of 60–90 minutes with detours. Validate travel times in graybox rather than stretching empty space to hit a number.

- North: high Ancient Grove and open-air sanctuary, visible through a split canopy.
- Centre: Overgrown Ruins on a broken ridge, overlooking the river.
- West: Forest Outskirts and the hamlet's safer terraces.
- East: Whispering River descends into Hollow Marsh.
- South: the Forgotten Path entrance; fallen slopes and deep channels form visible boundaries.
- Water flows from the northern grove through the river falls and into the southern marsh. Vegetation, sediment and ruined bridges should support that geography.

Use a small number of dense, memorable spaces. Distant forest and sanctuary silhouettes need not all be immediately traversable. Do not advertise unreachable scenery as explorable terrain.

## 3. World map and subarea connections

```text
                              NORTH / HIGH GROUND
                     ANCIENT GROVE ─── FORGOTTEN SHRINE
                       /       |          /
             forest ledge   OVERGROWN RUINS
                     /      /       |      \
FOREST OUTSKIRTS ── FORGOTTEN HAMLET ── WHISPERING RIVER
        |                                      |     \
 FORGOTTEN PATH ─── shallow lower crossing ── HOLLOW MARSH
```

Map coordinates, route IDs, risk tiers and data references are in `web/world/region-data.js`. All seven areas belong to a connected bidirectional graph. The hamlet/river/ruins form one loop, outskirts/hamlet/grove another, and river/marsh/ruins a third. These loops prevent a single prescribed order.

**Primary routes:** all major areas can be reached without completing side quests. Climbing-safe slopes, broad footpaths and shallow crossings do not require new traversal powers. Show high danger through destroyed structures, ambient behavior and readable enemy silhouettes, not arbitrary invisible walls.

**Shortcuts:** unbar a rear hamlet gate; lower a river footbridge from the far side; move a fallen obstruction on the ruins' maintenance stair. Shortcuts reduce repeat travel but never provide the only escape from an area. Do not make an opened shortcut the only route to its own unlocking switch.

Minokawa's arena can be approached early. Investigation and shelter restoration provide knowledge and supplies rather than an obligatory checklist gate. A deliberate interaction at the sanctuary starts the fight; crossing the grove should not unexpectedly trap an unprepared explorer.

## 4. Environmental design by subarea

| Area | Identity / landmark | Activities and resources | Encounters and discoveries | Neighbours / story evidence |
|---|---|---|---|---|
| **Forest Outskirts — The Lantern Verge** | Open understorey; a lightning-split tree and leaning trail light | Safe movement practice, fibre and resin; overlooked upper ledge | Passive ground birds; one avoidable hollow scavenger; hidden maintenance cache | Path, hamlet, grove ledge. Repaired lanterns stop abruptly at the older boundary. Lowest risk. |
| **Forgotten Hamlet — The Last Hearth** | Partly abandoned raised-floor homes; one surviving communal shelter and an elevated lookout | Rest, storage, trade, basic crafting; inspect empty workshops | Two fictional survivor NPCs; night warning from the watch platform, not combat inside the lit shelter | Outskirts, river, ruins. Packed belongings and an unfinished bridge repair suggest evacuation, not a generic massacre scene. |
| **Whispering River — The Broken Crossing** | Stepped falls, a severed footbridge and water-polished stone channel | Gather reeds/waterleaf; observe wildlife; cross upstream shallows or restore bridge | Aggressive boar at a feeding patch; nocturnal lantern reflection reveals an optional alcove | Hamlet, ruins, marsh. Missing bridge materials connect the hamlet's repair notes to this location. Never hide a mandatory exit underwater. |
| **Overgrown Ruins — The Rootbound Terrace** | Root-split retaining walls and an open ceremonial terrace, not a medieval fortress | Iron fragments, a weapon-improvement cache, maintenance stair shortcut | Small scavenger groups; an optional terrace elite with a long wind-up; shelter-network evidence | Hamlet, river, marsh, grove, shrine. Repeated repairs show generations of use rather than a single vanished civilisation. |
| **Hollow Marsh — The Drowned Lights** | Shallow floodplain, leaning walkway, clustered reed lights | Potent ingredients, optional rare essence, raised dry rest pockets | A fictional aswang-inspired ambusher at dusk/night; safe reed ridge bypass; a timed nocturnal relic | River, ruins, lower crossing to Path. Flood marks align with abandoned planting beds; night calls come from specific locations, not random jump scares. |
| **Ancient Grove — The Split Canopy** | Huge paired trees framing the sanctuary sky; feather-scored clearings | Lantern-resonant bark already fallen to the ground, wildlife study, protective consumable recipe | A proposed kapre-inspired watcher encounter can end through respectful avoidance; Minokawa flyover signs | Outskirts ledge, ruins, shrine. Disturbed nests and scorched upper branches foreshadow aerial attacks. Do not require cutting an ancient tree for progression. |
| **Forgotten Shrine — The Open Sky Sanctuary** | A broken circular sanctuary, low lantern plinths and an unobstructed sky | Prepare wards, rest outside arena, inspect celestial impact scars | Minokawa only; optional final evidence; boss reward is deterministic | Grove and ruins approach routes. Sanctuary lamps point upward: they were guiding or warning something, not simply lighting a road. Highest danger only after challenge initiation. |

Each area's key resource has at least one alternative source elsewhere. Avoid forcing players to clear every named area or farm a rare night-only enemy.

### Composition rules

Transition visibly between wet ground, rooted terrace and high grove rather than changing biome at a straight border. Concentrate hanging vegetation near moist rock and trees. Place weathered carvings only after visual/cultural approval; grayboxes use explicitly fictional simple route marks. Give settlements a water source, drainage, usable paths and believable sightlines. Approach every large landmark from at least two angles.

## 5. Settlements, shelters and NPCs

**The Last Hearth is the first inhabited shelter**, not an immediately buildable town. Most of the hamlet remains abandoned. The proposal supports modest communal repair, not land ownership, settlement conquest or a city-building subsystem.

Working fictional NPC roles:
- **The Keeper:** maintains the remaining hearth lantern, offers a location-based account and the shelter-network investigation. Never withholds basic healing behind a mandatory exposition tree.
- **The Mender:** repairs equipment and teaches the one introductory enhancement. Has no unlimited demand for meaningless drops.
- **The River Runner:** an optional travelling supplier encountered on the safer hamlet/river route by day; leaves a clear note about sheltering at dusk. Quest completion is not tied to catching a narrow time window.

Initial services: resting/checkpoint, a shared material chest, one crafting bench and a small barter list. Shelter is a world-design safe zone with explicit AI leash/line-of-sight rules, not a claim that every lit patch grants invulnerability.

**Restoration scope:** relight three optional route shelters and repair the river bridge. Rewards: safer routing, a rest/travel node, NPC acknowledgement and a recipe. This does not create a settlement-management economy. No NPC death simulation or raid system in the first implementation.

Fast travel becomes available only between personally visited, restored shelters; no travel during combat, execution, airborne motion or cinematic transitions. Resting respawns designated common enemies/material nodes, never unique relics, quest pickups or Minokawa. Boss completion persists independently of enemy counts.

## 6. Day, dusk and night ecosystem

**Proposed configurable cycle:** 18 minutes day, 4 minutes dusk, 10 minutes night. Sunrise blends into day. Rest can advance to day or dusk, so no player must wait in real time for a quest. Pause stops the world clock; menu scenes do not advance it. Save the normalized clock and current weather seed/state in the future region-save schema.

| State | Behavior, not just light | Opportunities | Fairness rules |
|---|---|---|---|
| **Day** | Passive wildlife forages; scavengers keep short patrols; supplier travels | Basic ingredients, route discovery, hunting or nonlethal observation | Safest main paths remain readable; territorial boar gives warning and can be bypassed. |
| **Dusk** | Birds move to cover; ambusher patrols begin near marsh margins; scavengers investigate lantern noise farther away | Warning calls and lit shelters help preparation; one encounter can be observed before joining its route | At least 30 seconds of audio/sky/lighting warning; no instant aggro multiplier at a clock boundary. |
| **Night** | Supernatural patrols occupy authored routes; watcher may be encountered; some animals shelter; warm light changes detection/hesitation | Reflection alcove and lunar residue become visible, optional high-value ingredient | No spawn within a visible clearance radius or directly behind the player. Main shelter route stays escapable. Night-only rewards have daytime crafted/traded alternatives for progression needs. |

Lighting changes over continuous blends with a readable minimum ambient level. Enemy schedule changes occur offscreen or through visible emergence/retreat, not popping actors into active combat. Already engaged enemies finish their encounter rather than disappearing at dawn.

Weather starts with **dry / light rain**. Rain adds wetness/particle/audio variation and river ambience, not sudden lethal flood geometry. Postpone storms and complex hydrology. Minokawa's Eclipse is an **arena-local encounter state**, not a global time override that resets resource schedules across the basin. Restore previous time/weather presentation after the fight.

## 7. Wildlife and enemy roster

All anatomy/behavior below is proposed fiction and requires suitable models/rigs. Existing skeletons remain graybox stand-ins with labels; they are not final aswang/kapre/tikbalang artwork. No additional creature has been acquired or tested by writing this design.

| Creature / role | Anatomy and habitat | Activity / behavior | Attacks and counterplay | Proposed rewards |
|---|---|---|---|---|
| **Forest ground bird — passive wildlife** | Small, clearly avian silhouette; outskirts/river banks | Day forage, flee from noise; roost at dusk | No forced combat; observe flocks to find safe clearings | Observation clue; optional feather found at roost, not mandatory slaughter |
| **Wild boar — territorial wildlife** | Low centre of mass, clear tusk silhouette; river feeding grounds | Active day/dusk; warns, then charges if crowded | Sidestep charge, punish recovery; retreat outside feeding territory ends chase | Hide/material substitute, meat for optional recovery food; avoidable |
| **Hollow scavenger — common hostile** | Gaunt humanoid with readable reach; outskirts/ruins | Short day patrol, longer dusk investigation | Two light swipes, one delayed heavy; first swipe parryable, heavy clearly flagged | Iron fragments, resin bundle; no unique required drop |
| **Terrace warden — elite** | Armoured silhouette with a weight-bearing posture; ruins | Optional fixed patrol, all times | Slow posture-heavy blows, vulnerable recovery; teaches heavy attacks and stagger | Guaranteed enhancement material and recipe; bypassable route |
| **Reed-stalker — aswang-inspired fictional ambusher** | Low crouched body, elongated grasping forelimbs; marsh margins | Dusk/night; calls from cover before approaching | Feint then lunge, breaks contact under strong lantern burst; lunge can be parried, clearly marked leap cannot | Night residue and reeds; daytime barter substitute |
| **Grove watcher — kapre-inspired encounter proposal** | Large seated/humanoid tree silhouette; ancient grove | Primarily night; initially observes rather than attacks | Territorial warning; optional branch sweep and thrown debris only if provoked. Respectful detour avoids combat | Knowledge/route access through noncombat resolution; no mandatory trophy or body-part farming |
| **Trail deceiver — tikbalang-inspired later candidate** | Equine-headed upright silhouette, long limbs; forest fork | Optional night route disturbance, not a common trash enemy | Audible misleading footfalls; follow lantern-marked landmarks to break its route loop; physical duel deferred | Optional shortcut clue, not random compass malfunction |
| **Minokawa — first major boss** | Unique enormous celestial bird; sanctuary | Deliberate boss encounter; regional signs at dusk/night | Three mechanically distinct phases, see §12 | Unique celestial material, major world-state resolution |

Tiyanak is **not included in the initial playable roster**: do not add infant-horror content merely to tick a folklore checklist. Consider content boundaries and cultural review before any later inclusion. No optional elite is titled a regional boss before Minokawa.

## 8. Exploration activities and discoveries

- **Read the evacuation:** find any two of three independent clues at the hamlet, terrace or river. Each communicates information without a mandatory collectible UI minigame.
- **Relight a shelter:** find a practical fuel supply nearby; use the lantern; unlock a rest/travel node. No arbitrary level requirement.
- **Restore the crossing:** choose fibre/resin from the outskirts or reeds/resin via the river route. The upstream ford remains usable before repair.
- **Follow the reflection:** at night, lantern light reveals a river alcove; by day a visible waterline crack and supplier hint can lead to the same discovery through a longer path.
- **Investigate fallen feathers:** three authored environmental signs suggest Minokawa's size and route; no consumable fetch counter or kill tally.
- **Terrace challenge:** optional elite patrol guards a cache, but sneaking along a maintenance ledge can obtain a different exploration reward.
- **Watcher boundary:** read warnings, choose retreat/avoidance or a future optional encounter. Reward observation, not reflexive killing.

Discovery notifications fire once per stable content ID; discoveries persist in the world map/save. No unexplored enemy icons. Landmark rewards must not repeat on region unload/reload.

## 9. Resource economy and crafting distribution

Numbers are first-pass tunable values, not balanced shipping statistics. Resource IDs/recipes live in the data specification.

| Material | Sources | Meaningful use | Safeguard |
|---|---|---|---|
| Binding fibre | Outskirts plants; river reeds processed at bench | Bridge repair, field dressing | Two subareas; not competing with a unique quest-only object |
| Lantern resin | Fallen wood caches in outskirts/hamlet | Shelter fuel, lantern oil, weapon improvement | No cutting ancient trees; basic reserve available by barter |
| Waterleaf | River/marsh gather nodes | Healing draught | Early safe source before first optional elite |
| Iron fragments | Ruins salvage; common-hostile bundle | First weapon enhancement | Salvage alternative to killing; guaranteed minimum cache |
| Night residue | Night reflection/ambusher; limited supplier barter | Eclipse salve / lantern burst charge | No mandatory nocturnal kill to attempt boss |
| Celestial plume | Minokawa's **one-time** first defeat resolution | First major lantern upgrade / region progression | Never a repeatable random drop; paid once by encounter completion ID |

**Introductory recipes**
- Field dressing: 2 fibre + 1 waterleaf → one small healing item.
- Lantern oil: 2 resin → one energy-restoring item.
- Eclipse salve: 1 waterleaf + 1 night residue → one temporary reduction to Eclipse energy drain; does not remove attack damage or make the player invulnerable.
- Weapon improvement I: 4 iron fragments + 2 resin → one chosen weapon-family improvement, capped at this regional tier.
- Crossing repair: 4 fibre + 2 resin → one permanent bridge world flag.
- Shelter relight: 1 resin → a unique shelter restoration flag.

Consume inputs and create output in one validated transaction. Failed crafting must never remove ingredients. Cap basic gathering stack sizes; resources respawn on a documented rest rule rather than on a rapid menu toggle. Do not put progression behind random drop luck. Hunting is optional; vegetarian/gathered consumable alternatives remain viable.

## 10. Main and side quest structure

### Main thread: A Light Beneath the Eclipse
1. Reach the hamlet or discover the sanctuary directly. Either can start the regional thread.
2. Investigate the shelter network: any two of hamlet/river/ruins evidence explain Minokawa's presence and preparation options. This is a knowledge objective, not a hard arena unlock.
3. Follow the split canopy to the sanctuary. Speak to the Keeper if desired, prepare supplies, or challenge early.
4. Deliberately challenge **Minokawa**. Normal combat defeat and Lantern's Judgment both resolve the same main outcome.
5. Inspect the quiet sanctuary, claim the one-time plume, return to any restored shelter. A route to the next region becomes a later production milestone, not an invented completed level.

### Side threads
- **The Bridge That Remained:** repair the crossing; improves traversal and supplier availability.
- **Three Small Lights:** restore optional shelters in any order; grants a route recipe and visited-node travel network.
- **Under the Waterline:** river alcove discovery and a short account of prior maintenance; exploration reward, no combat requirement.
- **Leave the Roots Uncut:** investigate the grove watcher's boundary without harming its tree; knowledge and an alternate safe approach.

Quest updates follow actions and evidence IDs, not generic slain-monster totals. NPC dialogue references known discoveries but never deletes an earlier conclusion when approached out of order. Main story remains resolvable if every optional quest is skipped.

## 11. Minokawa's regional presence

Build anticipation through authored, restrained events:
- On entering the terrace for the first time, a moving canopy shadow is followed by wildlife falling silent. It does not damage the player.
- A distant call has a consistent sanctuary direction; do not play misleading audio from all compass points.
- At the river, a single enormous feather lies above normal flood height.
- Near dusk in the grove, sky occlusion reveals the silhouette's true wingspan through a gap.
- Sanctuary carvings remain abstract fictional graybox marks until reviewed; environmental damage and feather traces carry the first-pass story.

These signs are capped by persistent encounter flags. No constant random flyovers that ruin navigation or sound readability. Minokawa's motivation remains a game-fiction interpretation: hunger for the sanctuary's stored celestial light, not mindless evil or a claim about the source tradition.

## 12. Minokawa — complete proposed boss design

**Name:** MINOKAWA. **Classification:** Ancient Celestial Beast. **Role:** first major regional boss. **Theme:** eclipse, celestial hunger, darkness. Model must be a gigantic bird, not a dragon, generic humanoid or enlarged skeleton.

### Anatomy and art specification

Hooked beak, layered dark flight feathers, readable shoulder/wing joints, strong weight-bearing legs, long separated talons, a distinctive eye silhouette and restrained amber celestial markings. Design the folded-wing silhouette as carefully as the airborne silhouette. Markings and extra celestial features are Lantern Vale inventions pending art/cultural review. No western dragon horns, membrane wings, quadruped stance or humanoid execution socket.

Target asset workflow: concept/orthographic sheet → avian skeleton/blockout → flight/ground transition tests → low-poly mesh/UV/material passes → actual animation authoring → encounter integration. No suitable verified final model has been acquired in the current library. Keep graybox anatomy labeled until an appropriate asset is commissioned, created or legitimately acquired.

### Combat contract

- Single-player encounter only in the first implementation. No co-op synchronization or networking work is implied.
- Predictable attack selection with distance/cooldown constraints; no consecutive unavoidable dives.
- Melee players receive grounded recovery opportunities after every aerial sequence. Ranged play gains reach, not immunity to the encounter.
- Maintain an authored safe landing corridor and continuous target-lock framing. If the camera loses the boss, preserve warning direction on the HUD.
- Ground talon edges and some beak strikes are parryable; body-mass landings, wing-pressure fields and celestial pulses are not. Use different motion/audio/VFX cues, not color alone.
- Heavy hits during grounded recovery build posture damage; breaking posture exposes an underwing recovery hit zone with increased damage. It is not permanently accessible from the front.
- Lantern disruption is most effective during an explicitly signaled celestial inhale, not every time the player presses the skill button.

### Attack families (initial timing targets)

| Attack | Telegraph / delivery | Counterplay / recovery |
|---|---|---|
| Raking talon pair | Weight shift and raised foot; first rake ~0.65s, second delayed | Parry first rake or dodge laterally; side recovery ~1s |
| Hooked-beak strike | Head withdraws, eye fixes on target; ~0.8s | Parryable tip strike; miss leaves head low ~1.2s |
| Wing shove | Wings spread with audible intake; ~1.1s | Unparryable area pressure; move behind shoulder or dodge outward; never chain instantly into a tracking beak |
| Aerial dive | Shadow/air call establishes line; ~1.5s visible commitment | Exit marked corridor; impact locks steering and grants ~2s grounded recovery |
| Crescent gust | Slow transverse wing sweep while airborne | Cross the edge/gap, not a full-arena wall; no invisible hitbox extending behind gust |
| Celestial inhale | Markings brighten inward and chest contracts; ~1.4s | Lantern burst interrupts if in range; otherwise retreat to stable sanctuary pockets |
| Eclipse sweep / pulse | Alternates grounded talon pressure with a delayed ring wave | Jump or dodge the wave where traversal allows; a non-jump safe gap always remains for accessibility/balance |

These timings must be measured against actual animation and input latency. Do not independently tune the hit timer until it contradicts visible contact.

## 13. Arena, phases and execution

### Open Sky Sanctuary

Proposed fighting footprint: ~55m diameter within a ~75m clearing. Low broken plinths provide navigation cues without obstructing bird wings. Two broad, non-trapping approach exits close only after explicit challenge confirmation. No lethal pit immediately behind the player's starting position.

- Ground plane stays mostly readable; roots and low ledges define lanes rather than snagging dodge capsules.
- A central broken circle communicates the celestial motif; outer safe pockets anchor recovery and temporary energy protection.
- Tall trees frame the sky but do not hide dives. Avoid solid tree collision in required landing paths.
- Collision and navigation are authored separately from feather render meshes. During flight, use aerial waypoints and reserved landing zones rather than trying to run a humanoid navigation agent in the sky.

### Phase 1 — Predator (100–70% vitality target)

Grounded territorial combat: talon pair, beak strike and wing shove. Learn proximity, delayed second hits and punishable recovery. First posture break creates a clear underwing opportunity. Teach bird weight and range, not a generic humanoid sword duel.

### Phase 2 — Aerial Hunter (70–35%)

Gain short airborne sequences: takeoff → gust or committed dive → grounded recovery. Alternate approach direction, not infinitely circling outside melee range. Destroyed plinth fragments can alter one lane, but never all cover/exits. The challenge is camera/space management and reading a committed landing. Phase transitions cannot inflict an untelegraphed free hit.

### Phase 3 — Eclipse (below 35%)

Arena-local sky occlusion, brighter amber markings and alternating inhale/ground combinations. Stable lantern pockets reduce energy pressure; they do not block physical strikes. Disrupting the inhale with a lantern skill grounds Minokawa and creates posture damage. Failed disruption leaves a readable escape pattern. Periodic strain on energy changes resource decisions without emptying the meter instantly or forcing the finishing mechanic.

Threshold transitions latch once. If one attack crosses multiple thresholds, schedule the necessary transition safely rather than starting two cinematics at once. Do not cancel an already committed player hit merely to stage a phase change.

### Lantern's Judgment — boss-only, optional finisher

Proposed eligibility is **all** of:
1. Target is the live Minokawa encounter instance, not wildlife, an elite or an arbitrary low-health enemy.
2. Boss vitality <=12%, grounded and in a confirmed posture-break recovery.
3. A successful signaled lantern disruption has primed the current opportunity; the primer expires when recovery ends.
4. Player is alive, in a clear ~3.5m activation arc, and has at least 50 lantern energy.
5. Neither participant is reserved, transitioning or in another cinematic.

Offer a ~5s input window with a restrained lantern prompt. **Do not auto-execute at the threshold and do not hold production Minokawa at 1 HP.** Players may finish through ordinary combat instead. The old tutorial proxy's training health floor is not a production boss rule.

Execution blockout: Minokawa collapses onto an avian-supported crouch → player approaches outside beak/talon clipping zones → lantern light follows the underwing celestial markings → the eclipse breaks as the beast's light is released → feathers settle, player control returns. This is a proposed fiction/performance requiring a bespoke avian victim animation, not an existing humanoid execution renamed for a bird.

Reserve both participants; align to validated anatomy-specific anchors; suppress nonessential HUD; keep captions, pause and skip access. Animation events commit the defeat exactly once. Deduct energy on successful reservation; refund if interrupted before the committed release. A watchdog/scene unload cleans up camera, controls and reservations. Skipping advances to the same committed result exactly once, not an additional kill/reward.

Checkpoint before encounter, not mid-execution. Defeat/reward/save updates use one encounter-completion transaction. Reload cannot duplicate plume or quest completion. Arena-local eclipse and weather overrides must restore even on defeat, reset or interrupted cinematic. Co-op execution remains **out of scope** until multiplayer is separately authorized and designed.

## 14. First-region progression

Recommended learning route, **not a required corridor**:
Forgotten Path → Lantern Verge → Last Hearth → river or terrace → optional marsh/grove detour → sanctuary.

- Arrival: basic movement/light/dodge/lantern already usable; no required grind for controls.
- First shelter: reliable healing recipe, storage and route information.
- Exploration loop: first enhancement material, bridge/shelter choice, optional night preparation.
- Deeper loop: posture and lantern-disruption encounters, clues about the aerial threat.
- Regional climax: Minokawa; deterministic plume and sanctuary resolution.

Early sanctuary approaches remain possible. Skillful players can attempt Minokawa with base equipment; optional preparation improves resilience and information rather than granting a required key ability. No mandatory wildlife hunting, all-enemy clearing, settlement ownership or slain-monster counters.

## 15. UI and exploration requirements

**Exploration HUD:** vitality/stamina/lantern power; compact current weapon/skill; one consumable quick slot; contextual interaction text; quiet compass based on known landmarks. De-emphasize combat HUD outside threats. Never show a consumable icon with no wired use action.

**World map:** top-down terrain silhouette and river; persistent discovery fog cells; visited landmarks/shelters; player position; visible region boundary. Unknown areas stay approximate. Reveal by traversal or reaching a lookout, not purchasing a complete enemy-icon map. Optional minimap is postponed; a functioning compass/map is preferable to a fake minimap.

**Travel UI:** visited/restored nodes only, with clear failure reason if combat/cinematic prevents travel. Never reset a boss in order to permit travel.

**Discovery toasts:** one per stable ID for area/landmark/relic/passage/creature; short queue and cooldown so entering a rich area does not bury combat telegraphs. Creature discovery is observation/encounter knowledge, not a kill count.

**Combat HUD:** target health, lock direction, posture when relevant, parry and counter feedback, named **MINOKAWA** vitality/phase display and conditional Judgment prompt. Distinguish unparryable attacks with shape/motion/audio as well as color. During execution hide map/quest clutter, not essential accessibility controls.

**Accessibility/performance:** remappable interactions, captioned directional calls, adjustable camera follow, reduced-motion alternatives to flyover/phase camera moves, readable night luminance, large UI option and scalable HUD margins. These are acceptance requirements, not claims of current certification.

## 16. Technical implementation roadmap and acceptance gates

### Engine boundary

The prompt proposes Three.js; the repository currently runs Babylon.js. Do not replace a working renderer under a world-design task. `web/world/region-data.js` contains **renderer-independent JS definitions**, not a second runtime. A Three.js prototype can consume the same IDs/graph/economy in a separately approved adapter. Keep world simulation independent of Three/Babylon scene nodes to preserve a possible future Unity C# migration.

### Phased implementation

| Milestone | Deliverable | Must pass before expanding |
|---|---|---|
| **R0 — design/data (this change)** | Region identity, full seven-area graph, schedules/resources/quests and Minokawa definitions; validation tests | All references resolve; graph connected with alternate routes; recipes have sources; Minokawa remains the first major boss; no fake runtime claims |
| **R1 — connected graybox** | Seven connected spaces at target scale; terrain/collision; compass and discovery map; checkpoint-safe save extension | Traverse all areas in multiple orders; no route/escape softlocks; no save loss; time/travel measurements recorded |
| **R2 — shelters/economy** | Gathering, storage, crafting, one enhancement, optional bridge/shelter repair, two basic NPCs | No item duplication or partial crafting loss; quests survive out-of-order visits; shelter safety and travel restrictions work |
| **R3 — ecosystem** | Continuous day/dusk/night, wildlife, common hostile and one elite, offscreen scheduling | No visible spawn popping; rest/schedule transitions cannot erase combat; day/night rewards have fair alternatives |
| **R4 — Minokawa anatomy graybox** | Clearly avian procedural/blockout boss, arena, three attack families then all three phases | Melee/ranged accessibility, landing safety, camera/telegraph tests; not a skeleton presented as final Minokawa |
| **R5 — execution/progression** | Actual grounded posture/disruption eligibility, bird-specific cinematic anchors, ordinary defeat alternative, one-time rewards | No auto execution, duplicate reward or permanently locked controls; save/reload/skip/abort cases tested |
| **R6 — production review** | Approved art/animations/cultural review, real audio, level polish and target hardware pass | Source/license audit, complete traversal/combat playtests, performance and accessibility report |

### Proposed system boundaries

- **RegionDefinition / SubareaGraph:** stable content IDs, spatial bounds, routes and dependencies.
- **WorldClock / EncounterSchedule:** normalized time and deterministic spawn eligibility; paused/menu/cinematic ownership explicit.
- **DiscoveryState / WorldMap:** persistent found IDs/fog cells, no scene-node references in saves.
- **ResourceNode / Inventory / CraftingTransaction:** deterministic stock and atomic input/output mutations.
- **ShelterService / TravelService:** validated visited/restored nodes, safe landing anchors and combat restrictions.
- **EnemyBrain / EncounterDirector:** idle/forage/patrol/investigate/telegraph/attack/recover/flee/leash states; author caps by subarea.
- **MinokawaController:** phase, grounded/airborne state, posture, landing reservations and attack selection separate from animation/render code.
- **JudgmentCoordinator:** participant reservation, eligibility, cinematic lifecycle and idempotent encounter completion.
- **RegionSaveAdapter:** extend the existing versioned model via explicit migrations/backups. Preserve inventory, profile ID, settings and old tutorial progress. Read unknown future versions without destructive downgrade.

### Scale/performance plan

Start with cell-based visibility/activation, **not** a complex world-streaming service. Load the player's cell plus a neighbour ring; keep distant skyline proxies. Unload only when no active combat/projectile/quest reservation references the cell. Shared materials/instancing for trees/rocks, authored LODs, bounded particle pools, limited shadow-casting lights and centralized simulation ticks. Use simple static colliders plus an authored ground navigation graph initially; add robust navigation tooling before dense settlements.

Initial measurement targets: 60fps at 1080p on a specified mid-range PC, optional 30fps preset, no >100ms traversal hitch. These are **targets, not benchmark results**. Current bundle/GLB size already needs optimization. Measure CPU/GPU frame times, active actors, draw calls and memory during the hardest night/Minokawa scene, not just in the menu.

### Current implementation boundary

This change adds a design and validated data only. It does **not** make the seven subareas, NPCs, day/night simulation, resource economy, map or Minokawa fight playable. The existing browser starting study continues to be the playable build. No new assets are claimed downloaded, no cultural review claimed completed, no Three.js/Unity conversion performed, and no production acceptance criteria claimed passed.


### R0 verification performed

- `npm test`: **24 tests passed**, including eight new region-data tests.
- Validated seven-area reachability, alternate-route resilience, unique IDs, JSON serialization, content references, crafting input sources, optional evidence paths and Minokawa/production-Judgment invariants.
- `npm run build`: passed; the existing large-bundle warning remains. No region data is imported by the active gameplay entry point, so this build is still the prior browser starting study.
- These are **data/build checks**, not open-world traversal, creature animation, economy balance, cultural review or Minokawa gameplay tests.

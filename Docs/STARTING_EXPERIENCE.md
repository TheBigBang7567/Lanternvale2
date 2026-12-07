> **Revision note:** The loading, awakening, hip-lantern mount and tutorial-presentation sections below describe the original milestone. See [the revised opening chapter](OPENING_CHAPTER.md) for current behavior, validation and production-content boundaries.

# The Forgotten Path — starting experience

## Engine decision
Implemented in the active **Babylon.js + JavaScript** project following the user's JavaScript revision and prior explicit engine migration. Repeated Unity/C# scene/API references in the template are not represented as completed Unity work. No Unity project, C# source or multiplayer system was reintroduced.

## Current browser flow
1. Load real GLB actors and scene assets, then reveal a **separate Babylon Scene** for the menu.
2. Gold/ivory title and six left-aligned menu options sit over a live forest composition, with wanderer and a provisional lantern assembly on the right. Idle, gentle orbit, fireflies, flicker and fog variation keep it alive. Reduced motion removes camera drift and particle motion.
3. New Game opens **three local save slots**. Existing data requires confirmation before replacement; Cancel leaves it untouched.
4. New journeys initialize a versioned profile and play the 7.5-second **Awakening** camera/light sequence. A visible Skip button, Space or Escape transfers control early. Reduced motion skips the sequence.
5. Continue chooses the most recent valid local checkpoint. Load Game lists slots, timestamps, level/playtime, empty/corrupt/storage-unavailable states.
6. Pause menu includes Resume and Settings. Save & Main Menu writes a checkpoint; automatic saves occur every 30 gameplay seconds and when leaving/hidden where browser lifecycle allows. If the player is dead or executing, saving is refused; an explicit return-without-saving confirmation preserves the prior checkpoint.
7. Exit asks confirmation and stops scene rendering/audio. Because browsers cannot reliably close user-opened tabs, it honestly tells the player to close the tab instead of pretending `Application.Quit` works.

## Modules
- `web/starting/menu-scene.js`: dedicated menu world, actor, lantern, ambient camera and bounded firefly meshes.
- `web/starting/environment.js`: reused Kenney vegetation/rocks/moss added to the gameplay world; subtle sway.
- `web/starting/experience.js`: screen flow, slot UI, confirmation, opening captions, session/playtime and save orchestration.
- `web/starting/settings-ui.js`: tabbed settings presentation and key-capture UI.
- `web/starting/settings.js`: validated settings model and local persistence.
- `web/starting/save-manager.js`: versioned save validation, storage boundary and backup recovery.
- `web/starting/audio.js`: separate music/ambient/UI gains with locally synthesized placeholder drones/tones.
- `web/starting/tutorial.js`: staged objective state and serializable progress.
- `web/main.js`: existing combat/scene with integration hooks, added stamina/heavy/jump/lock/interaction behavior; reformatted for readability.

No source models were modified. Alternate crossbow/throwable meshes are hidden at runtime; the menu hides built-in weapons to emphasize the lantern. Lantern mounting is a fixed provisional offset, not finished authored grip/clothing motion.

## Saves and preservation
Storage keys: `lantern-vale.save.0` through `.2`, plus `.backup`; settings are separate. Version 1 records profile ID, creation/save timestamp, location, playtime, level, player vitality/power/stamina/position/weapon, tutorial state, inventory, equipment, weapon-upgrade/skill maps, world state, boss-completion flags and quest map.

**Important distinction:** the schema preserves upgrade, skill and quest fields, but this starting slice does not implement full upgrade trees, skill allocation or a quest UI. No fake progression screen is shown. Inventory currently supports the one discovered essence item. No slain-enemy counters or character customization.

- Invalid JSON or invalid state does not crash navigation. A valid backup can be offered without modifying stored files during reading.
- A primary from a newer save version is marked unsupported, never silently downgraded to its older backup.
- Each write validates finite numeric ranges, supported schema and expected basic structures. Failed/quota-limited writes surface an error; a valid previous primary remains untouched if backup creation fails.
- Local storage is browser/device/origin-specific; clearing site data removes saves. No cloud sync or account is claimed. Different preview URLs have separate saves.
- Transient combat timers and enemy damage are not serialized: **loads restart the current tutorial encounter**, preserving player and progression state. An in-progress execution is never autosaved.

## Functional settings
| Tab | Wired controls |
|---|---|
| Graphics | Internal render resolution scale, gameplay shadows, lantern bloom, frame-rate cap, browser fullscreen request |
| Audio | Master, synthesized music drone, synthesized ambient drone, effects/UI gains |
| Controls | Unique rebinding for movement/sprint/jump/dodge/parry/riposte/Judgment/interact/lantern/lock/heavy; orbit sensitivity/inversion; default controls |
| Gameplay | Lock-follow camera, opening captions, larger UI text, reduced motion, wider assisted parry window |

Apply & Save persists validated values; restoring defaults asks confirmation. Unsupported monitor resolution/VSync/runtime AA/texture tiers and absent dialogue are explained rather than shown as fake working sliders. Browser fullscreen can be denied, in which case an explicit message is shown. Sound requires a user gesture. Audio is synthesized provisional content, not finished field recordings or a scored soundtrack.

## Guided playable study
1. **Movement:** camera orbit, movement, sprint, jump, dodge and examination of the broken shrine. Default bindings are shown dynamically in the goals.
2. **Lantern:** toggle illumination; while lit, the shrine reveals a golden essence. Interact to collect it and persist the discovery.
3. **Combat:** lock-on, light/heavy strikes, chained lights, stamina and telegraphs; a dodge action during a nearby wind-up records the dodge lesson. The training sentinel is deliberately nonlethal at its last 8 vitality while lessons remain.
4. **Defense:** parry, Riposte impact and an 80ms Perfect Deflection. These are recorded from successful combat events, not menu clicks.
5. **Guardian echo:** an explicitly labeled **skeleton training boss proxy** (not a newly approved boss model) introduces a faster low-health phase, heavy-driven poise breaks, stagger damage bonus, parry/disruption vulnerability and manually triggered Judgment. The proxy keeps 1 vitality for the execution lesson. Judgment still requires boss mode, <=25 vitality, range, active vulnerability and 50 lantern power. Low health alone never executes it.

The prototype uses a general stagger damage bonus, **not a finished anatomical weak-point system**. A shrine-channel interaction near the proxy can spend power to disrupt it. Reset Encounter restores practice power/health but not tutorial progress. Full combat-stage traversal is still awaiting dedicated player/balance playtests; automated objective-state tests are not a substitute for those playtests.

## Verification actually performed
- **16 automated Node tests passed**: existing combat rules/real GLB NullEngine imports plus new save initialization, overwrite protection, newest valid slot, corruption recovery, future-version safety, quota/blocked storage handling, progression-field roundtrip, settings validation/persistence and staged objective progression.
- **Production build passed.** Main bundle remains large (~6.35 MB uncompressed); Vite reports a warning. The source GLBs are not optimized for network delivery. No mid-range PC performance target is certified.
- **Actual headless Chromium WebGL smoke passed**, with zero page errors: menu rendering, Continue disabled on fresh storage, three slots, New Game, opening skip, movement/jump/dodge input dispatch, save-to-menu, overwrite cancellation, Settings apply/persistence, Credits, reload/Continue and pause/resume. Menu/gameplay screenshots were inspected during development.
- Unlike the earlier branch's failed browser launch, this session extracted the browser package's bundled native libraries for the test environment. Temporary Chromium packages/libraries are not runtime project dependencies.

### Reproduce
```sh
npm ci
npm test
npm run build
npm run preview -- --port 4173
```
Optional browser smoke, in a separate terminal:
```sh
npm install --no-save --package-lock=false playwright-core @sparticuz/chromium
# Use your installed compatible Chromium, or allow the script to select the package browser.
BROWSER_EXECUTABLE=/path/to/chromium node Tools/browser_smoke.mjs
```
The browser needs its normal OS shared libraries; serverless/container Linux environments may require additional setup. `PREVIEW_URL` can override the localhost URL. Tests create only ephemeral browser-context data.

## Acceptance gaps — not presented as complete
- No final suitable boss creature, final weapon-specific Riposte motion, synchronized cinematic boss/victim performance, authored cloak simulation or hand-grip animation.
- KayKit/Kenney are provisional, more cartoon-stylized than the ultimate semi-realistic target; visual final-art approval is pending.
- Fog approximates atmosphere; no true volumetric light shafts or realistic moving fog volumes.
- Shrine rings are fictional placeholder markings, not authenticated Visayan carvings. No cultural authenticity is claimed without further research/review.
- No full abandoned settlement/large forest level or complete quest/skill/upgrade gameplay.
- No end-to-end combat-stage balance test, general multi-enemy AI, full collision/navigation, real save files outside browser storage, dialogue track or fully produced soundscape.
- Desktop controls are primary. Mobile has no movement joystick. Full aspect-ratio/accessibility/performance certification remains pending.

The menu/save/settings/opening flow is functionally smoke-tested; the entire master prompt is **not** declared fully accepted.

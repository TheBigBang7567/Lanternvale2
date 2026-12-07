# Lantern Vale — Babylon.js


**Current scope:** Region 01 is a seven-location open world, with Minokawa as its regional boss—not the game finale. The runtime is still the Forgotten Path practice scene; regional geometry and Minokawa gameplay are not implemented. See [the implementation audit, priorities and verified refinements](Docs/REGION01_AUDIT.md). Babylon.js 8 / JavaScript / Vite remain the active stack.

A JavaScript browser combat prototype: a hooded wanderer, lantern-lit forest crossing and skeleton opponent. Babylon.js is now the active engine. **The Unity C# runtime and Unity tests have been removed at the user's request**, not maintained as a parallel implementation. Recover the original source from Git history before this migration.

## Run

Requires Node.js 20.19+ or 22.12+ (Node 22.22 used here).

```sh
npm ci
npm run dev
```

Open the displayed address. Production: `npm run build` outputs `dist/`; `npm run preview` serves it. On Vercel use Vite, build `npm run build`, output `dist`. No backend, credentials or database required. Deployment is not automatic and has not been performed.

## Controls
WASD moves, Shift sprints, right mouse drag orbits, wheel zooms. Left click strikes, Q parries, E consumes a successful parry's counter, Space jumps, F triggers eligible practice Judgment. P/Escape pauses. Controls dialog, encounter reset and clickable actions are on screen. Keyboard/mouse desktop play is the primary target; mobile has action buttons but no movement joystick.

## Included
- Third-person movement and arena boundary, imported KayKit GLB player/enemy with embedded clips.
- Enemy approach/wind-up/strike/recovery/stagger/death loop and vitality UI.
- Directional timed parry, failed recovery, one-use expiring Riposte, five counter timing/damage disciplines.
- Separate opt-in **Judgment practice proxy** mode: below 25% HP plus a successful parry opens vulnerability; nearby F spends lantern power and runs a timed browser cinematic.
- Warm lanterns vs cool fog, procedural environment, local synthesized impact audio, brief hit-stop, pause/reset.
- No character customization and no kill counters.

## Honest scope
This is a small browser reimplementation, **not an automatic line-for-line conversion or full parity port of all previous Unity components**. Chest/door/inventory, modular attachment/pooling APIs and complete player/enemy content are not implemented in the browser slice. Unity scripts were removed rather than left as misleading active systems. Earlier Unity guides/reports under Docs are historical reference, not instructions for the current application.

Weapon selection changes motion-family/timing/damage; it does not equip five finished weapon models. Imported animations are provisional source motions, not authored Riposte clips. Judgment uses a clearly labeled skeleton training proxy, procedural lantern pulse, existing spellcast motion and camera orbit—not an approved boss or synchronized final execution performance. No final-art approval is implied.

## Validation
`npm test` runs deterministic combat-rule tests and actual Babylon NullEngine GLB-import smoke tests. NullEngine does not validate rendered visuals or browser inputs. `npm run build` bundles production assets. Full WebGL browser playtesting remains pending unless separately recorded.

Assets retain their source paths/licenses in `Assets/_Project/Art/`. Registry, provenance and SHA-256 inventory are in Docs. Runtime uses Rogue_Hooded and Skeleton_Warrior by **Kay Lousberg / KayKit**, CC0; the other downloaded assets remain available for future browser work. See [license notices](Docs/THIRD_PARTY_NOTICES.md).

## Starting experience — The Forgotten Path

The application now opens on a separate real-time 3D main-menu scene. New Game, Continue, three local save slots, tabbed persistent settings, credits, browser-safe exit, skippable Awakening, and guided tutorial objectives are provided. **See [implementation and test status](Docs/STARTING_EXPERIENCE.md)** for authoritative current behavior; this supersedes earlier prototype-control/validation notes above.

Defaults: Space jump, R interact, L lantern, Tab lock-on, H heavy strike; WASD/Shift/Q/E/F controls remain. Dodge has been removed. P/Escape opens the pause menu. Save & Main Menu is at top right. Settings can rebind the keys. See [current controls and legacy migration](Docs/CONTROLS.md).

Validation: 16 automated tests passed and a real Chromium WebGL menu/save/settings/opening smoke passed with no page errors. The complete combat tutorial and performance targets are not yet acceptance-tested. No final boss asset, finished cinematic animation, character customization or kill tracking is claimed.

## First open-world region — design milestone

[**The Veiled Watershed region design**](Docs/FIRST_REGION_DESIGN.md) defines seven connected subareas, settlements, a day/dusk/night ecosystem, resource economy, quest structure, and **Minokawa as the first major regional boss**. Renderer-independent definitions are in `web/world/region-data.js`, with graph/reference/recipe/boss-contract tests in `web/world.test.js`.

This is a **design/data milestone**, not a playable open-world expansion. The existing Forgotten Path study remains the running game. No final Minokawa asset, new enemy rigs, NPC services, world map, time-of-day simulation or Three.js runtime is claimed implemented by this milestone.

### Lantern’s Judgement milestone

The Babylon training proxy now uses a modular, animation-event-driven execution coordinator with guarded availability, cinematic presentation, cancellation cleanup and once-only defeat. Five existing weapon disciplines have **source-motion blockouts**, not final paired performances. Minokawa has a separate **disabled avian specification**; no playable giant-bird execution or production rewards are claimed. See [implementation, validation and remaining acceptance gates](Docs/LANTERNS_JUDGEMENT.md).

### Revised opening chapter — staged implementation

[Complete opening direction and delivery boundaries](Docs/OPENING_CHAPTER.md): title → async journey loading → source-motion awakening → forest/creature/shrine/introductory guardian → Last Hearth → nonlinear regional exploration. **Only the loading/awakening/contextual-onboarding foundation is implemented in this milestone**; the production forest chapter, Forgotten Guardian and settlement remain planned. Minokawa remains the first major regional boss. Current Babylon.js runtime and version-1 saves are preserved; Unity/C# is a future adapter/port direction.

### Opening asset reuse and movement Foley

Audited existing originals before expanding the library; reused licensed forest vegetation and added a small **official-source CC0 Kenney movement-audio subset** with pinned provenance/hash verification. Walking/landing audio is provisional, not final Foley. No creature or boss replacement is approved. See [audit, integration and outstanding approvals](Docs/OPENING_ASSET_ACQUISITION.md).

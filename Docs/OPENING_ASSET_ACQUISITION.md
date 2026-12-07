# Opening asset audit and acquisition

## Delivered

- A reproducible inventory of **149 local original/license files, 35,162,095 bytes**: `Docs/OPENING_ASSET_AUDIT.json`. Every entry includes path, byte count and SHA256. Generate it with `python3 Tools/audit_asset_library.py`. This inventories presence, not visual approval or license suitability by inference.
- **Three original Ogg files, 68,081 bytes total**, from Kenney's official `KenneyNL/Starter-Kit-FPS` repository at revision `185fd2326d74a5cf858cffc616f87cf9696f9cc0`.
- Preserved upstream README, including its explicit CC0 license declaration for sound effects. The repository's separate MIT code terms are also preserved; **no upstream code was copied**.
- `Tools/acquire_opening_audio.py` downloads only those three pinned audio blobs and license evidence through authenticated `gh`; verifies original Git blob hashes; writes per-file SHA256/size/provenance to `Tools/opening_audio_manifest.json`.
- Existing `grass_large.glb` and `plant_bushLarge.glb` are reused around the forest perimeter. Their original Kenney Nature license remains unchanged. They are decorative and do not imply collision, gathering, hidden passages or new traversable terrain.
- Optional movement-Foley service: a looping walking recording follows actual horizontal travel, stops at rest/in air/during pause/cinematics, changes playback speed with movement, and adds a landing sample after airborne movement. Uses existing effects/master gain and main combat AudioContext. Audio loading/decoding failures do not gate gameplay. Reset/disposal stop active sources.

## New audio: provenance and limits

| Original | Source duration (container metadata) | Use |
|---|---:|---|
| `walking.ogg` | 4.9s | Provisional locomotion loop |
| `land.ogg` | about 0.056s | Provisional landing transient |
| `jump_a.ogg` | about 0.434s | Acquired candidate only; **not used** |

Source: https://github.com/KenneyNL/Starter-Kit-FPS/tree/185fd2326d74a5cf858cffc616f87cf9696f9cc0/sounds

License evidence: https://github.com/KenneyNL/Starter-Kit-FPS/blob/185fd2326d74a5cf858cffc616f87cf9696f9cc0/README.md

Sound originals were not edited or transcoded. Generic FPS movement sounds are **not** a finished dark-fantasy Foley set. Human listening/mix approval, surface-specific steps, spatial attenuation, paired foot-plant event alignment, cloth and lantern hardware remain outstanding. Procedural ambience/UI/most combat sounds still remain placeholders. The service does not play sounds merely because a movement key is held against the arena boundary.

## Existing library reuse before new acquisitions

- **Forest:** Nature kit already contains multiple trees, grass, bushes, moss, rocks, mushrooms, logs and stone path segments. More tree packs are not the immediate blocker; layout, materials, collision and art cohesion are.
- **Caves:** existing `cliff_cave_rock.glb` is a cave-mouth candidate, **not a finished traversable cave**.
- **Ruins:** Castle GLBs and Dungeon FBXs include walls, gates, stairs, pillars and rubble. FBX presence does not establish browser compatibility; avoid loading FBXs directly into the Babylon glTF path.
- **Settlement:** Fantasy Town includes stall, fountain, fencing and wall pieces; Adventurers include possible NPC stand-ins. This is not an inhabited settlement, vendor/quest system or final NPC art set.
- **Characters/animation:** existing Rogue/Skeleton GLBs and Standard animation library cover many prototype motions. They do not supply an approved first creature, final Guardian, bespoke paired execution or Minokawa rig.

Detailed historical pack provenance remains in `Tools/asset_manifest.json`, `Docs/ASSET_REGISTRY.csv` and third-party notices. Their initial “not integrated” fields describe earlier acquisition snapshots; this new report records only the additions/reuse made here, without rewriting past validation as current approval.

## Investigated but not acquired

- `ismetcabbar9-oss/kenney-audio-assets`: unofficial historical donation-pack mirror. Chose the official creator repository for the small movement subset instead; nothing from that mirror was downloaded into the library.
- Existing `basedmaxs/kenney-assets` mirror: inspected pinned Nature inventory to check duplication. No additional mirror files acquired. Earlier mirror-origin assets retain their documented byte-identity caveat.
- No first-creature model was approved or acquired in this pass. No generic monster was silently substituted.
- No Forgotten Guardian or Minokawa asset was approved/acquired. A model without appropriate anatomy, attack/reaction/death motions and explicit commercial/redistribution rights is not ready for gameplay.

## Approval queue

1. Listen to and review movement sample fit and mix. Replace with a cohesive fantasy Foley set if needed; retain provenance for any originals removed from runtime but kept in the library.
2. Compose the existing forest/ruin kit into an authored route before acquiring overlapping environment packs. Review stylization: current kits are more toy-like than the final semi-realistic target.
3. Acquire one explicitly licensed, rigged small creature only after inspecting animations, scale, silhouette and compatibility. Stage it in a separate review scene before changing the first encounter.
4. Treat the Forgotten Guardian and giant-avian Minokawa as separate bespoke art/animation approval tasks. CC0 is preferable; free availability alone does not satisfy anatomy or execution requirements.

## Validation

- Automated tests verify original audio signatures, sizes, Git blob/SHA256 hashes, license evidence, full local audit hashes and movement-audio lifecycle rules.
- Browser audio decode/lifecycle smoke: `Tools/foley_smoke.mjs` (optional Playwright/Chromium dependencies).
- Existing gameplay/menu smoke remains `Tools/browser_smoke.mjs`.
- Production build and existing test suite must still pass. No listening, final animation fit, surface differentiation or performance certification is claimed by these checks.

### Executed checks

- **49 automated tests pass** (44 prior + 5 asset/provenance/Foley tests).
- **Production build passes**; the existing large-main-bundle warning remains.
- **Chromium audio smoke passes:** all three original Oggs decode; the movement loop starts, respects mute, stops and disposes. Decoded durations were 4.9s / approximately 0.053s / approximately 0.434s.
- **Existing Chromium gameplay/menu smoke passes**, including movement inputs, save/Continue and pause/resume, with no page exceptions.
- `git diff --check` passes. No audio listening/art-fit approval or full combat traversal is inferred from these results.

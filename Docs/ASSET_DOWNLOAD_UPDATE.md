# Asset acquisition update — 2026-12-07

## Scope
Continued downloads only. **Unity integration and character customization remain unstarted.** No scripts, scenes, prefabs, Avatars or Animator Controllers were changed.

## Acquired

| Asset | Intended use | Offline evidence | Remaining work |
|---|---|---|---|
| Quaternius Spear.glb | Spear candidate | GLB parsed by existing validator | Visual review, scale, grip and Unity import |
| Bow_Wooden.glb / Bow_Wooden2.glb | Compare two wooden bow candidates | GLB parsed | Neither approved as longbow; rig/string deformation, dimensions unknown |
| Arrow.glb | Matching bow projectile candidate | GLB parsed | Pivot, flight axis and scale |
| Universal Animation Library Standard | Supplementary humanoid motion | glTF + BIN checked, 1 skin, 46 named clips | Godot export: Unity import and Humanoid retargeting NOT verified |

Weapons: `Assets/_Project/Art/Weapons/Quaternius/ModularWeapons/`.
Animations: `Assets/_Project/Animations/ThirdParty/Quaternius/UAL_Standard/`.

The Standard set contains `Sprint_Loop`, `Roll`, `Roll_RM`, `Sword_Attack`, `Sword_Attack_RM`, `Sword_Idle`, jump/land and hit/death clips. **No explicitly named parry, heavy attack, stagger, falling, boss attack or execution clips were found.** A clip name is not a suitability test. Exact names/durations: `ANIMATION_LIBRARY_INSPECTION.json`.

## License and provenance
Creator: **Quaternius**. Commercial use, modification and redistribution allowed under **CC0 1.0**; attribution not required, voluntary credit retained.

Original pages independently retrieved on 2026-12-07:
- https://quaternius.com/packs/medievalweapons.html — Modular Weapons Pack, September 2018, 24 models, CC0, personal/commercial use. Original formats FBX/OBJ/Blend.
- https://quaternius.com/packs/universalanimationlibrary.html — CC0; **only a portion is free** in Standard. Do not mistake the 120+ full-kit marketing count for the free subset.

Acquisition mirrors (not original distribution):
- https://github.com/trebeljahr/quaternius-showcase/tree/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/medieval_weapons_pack
- https://github.com/J-Ponzo/gltf-universal-animation-library/tree/e24c23cf2a1323488a3faa226ea7ea21f644b73e

The first mirror's `LICENSES.md` ties its converted files to the original CC0 pack; preserved as `UPSTREAM_LICENSES.md`. The second explicitly identifies its files as the free Standard distribution from 2025-06-10; README and original CC0 text preserved. `LICENSE_CC0.txt` in the weapons directory is a copy of the CC0 legal text, **not an original weapons-pack sidecar**. Original pack-specific license evidence is the creator page plus preserved mirror provenance. No byte-for-byte comparison against official archives was performed. Current site-wide QAL does not replace the explicitly stated CC0 terms on these particular pack pages.

FBX remains preferred for Unity, but these verified accessible mirror files are GLB/glTF. No conversion or Unity importer installation was attempted.

## Checks
- `python3 Tools/validate_assets.py`: **129 art files**, 0 failures / 0 warnings. FBX remains header-only checking.
- `python3 Tools/validate_animation_library.py`: 46 clips; checks local buffer dependencies, accessor ranges, animation channel indices and input time ordering only.
- SHA-256 and exact paths recorded in `FILE_INVENTORY.csv`; per-asset entries in registry and manifest.

## Still open
- **Boss:** no suitably verified boss acquired. Easy Enemy Pack was checked but is marketed as small enemy types, not a suitable boss; no substitute downloaded merely to fill the count.
- **Longbow:** candidates downloaded, suitability unapproved.
- **Combat motion:** sprint candidate acquired; parry, heavy-specific, stagger, falling, boss and execution remain gaps.
- **Character customization:** intentionally unstarted; no modular armor downloaded.
- **Unity:** intentionally unstarted; no imported/configured/tested status claimed.

Older reports describe the initial acquisition snapshot. This update and the machine-readable registries record the additional downloads; older Ultimate Monsters/UAL 2/RPG leads remain unverified unless separately acquired.

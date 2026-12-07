# Lantern Vale — Unity Project (`Assets/_Project/`)

Open this repo root in Unity (2021.3 LTS+). Install **glTFast** for GLB imports. See `Docs/UNITY_IMPORT_GUIDE.md` for the full checklist.

## Folders

- `Art/` — imported models + textures (CC0, license files preserved alongside). Characters/enemies are GLB; weapons/props are FBX.
- `Animations/` — empty: KayKit clips are embedded in the GLBs. Mixamo/UAL clips go here after manual download (Mixamo stays local-only).
- `Prefabs/`, `ScriptableObjects/`, `Scenes/`, `Audio/` — empty: author in Unity (steps in import guide §9). C# components are ready in `Scripts/`.
- `Scripts/` — modular C# integration (equipment, animation, combat, interaction, environment, systems). See `Docs/ASSET_DISCOVERY_REPORT.md` §10.

## Local-only folders (gitignored, never commit raw files)

- `Art/Quaternius_Local/` — Quaternius downloads (record license + date first).
- `Animations/Mixamo_Local/` — Mixamo FBX (Adobe terms prohibit redistribution).

## Rules

- Do not delete/rename `LICENSE*.txt` files — they carry creator + license provenance.
- Do not mark assets Tested until `Docs/UNITY_IMPORT_GUIDE.md` §8 passes.
- Update `Docs/ASSET_REGISTRY.csv` whenever an asset is downloaded or tested.

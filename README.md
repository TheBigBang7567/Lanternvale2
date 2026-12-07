# Lantern Vale

Free-asset research, a curated CC0 prototype library, and modular Unity C# integration scaffolds for a Visayan-folklore dark fantasy RPG.

**Status:** 125 model/texture files passed limited offline checks. **No Unity imports, C# compilation, prefab configuration or gameplay tests have run.** This checkout is not yet a Unity project.

Start with [the discovery report](Docs/ASSET_DISCOVERY_REPORT.md), especially its final audit. See [the registry](Docs/ASSET_REGISTRY.csv), [exact file inventory](Docs/FILE_INVENTORY.csv), [license notices](Docs/THIRD_PARTY_NOTICES.md), and [Unity setup checklist](Docs/UNITY_IMPORT_GUIDE.md).

```sh
python3 Tools/validate_assets.py
python3 Tools/download_assets.py --check
```

All art is pending visual approval; KayKit/Kenney may be too cartoonish for final semi-realistic production art. Bosses, modular armor, spear/longbow and several motion categories remain gaps. Discovery leads do not constitute verified downloadable assets.

Latest: [additional weapon and animation downloads](Docs/ASSET_DOWNLOAD_UPDATE.md). Four Quaternius weapon GLBs and the 46-clip free UAL Standard glTF/BIN acquired; all pending visual/Unity approval. Run `python3 Tools/validate_animation_library.py` for the additional animation-file checks.

Signature combat implementation: [Riposte & Lantern's Judgment setup and pending validation](Docs/SIGNATURE_COMBAT.md). New isolated C# components and tests are provided; authored animation clips and Unity integration/testing remain pending.

#!/usr/bin/env python3
"""
Lantern Vale — Re-download CC0 assets (KayKit + Kenney via GitHub).

This script fetches current upstream versions of eight hero files under Assets/_Project/Art
from official KayKit repositories and an unofficial Kenney mirror. It does not rebuild the full library or pin upstream revisions. It does NOT download Quaternius / Poly Haven / Mixamo / Poly Pizza
assets (see Docs/*_GUIDE.md for those manual/API workflows).

Usage:
  python3 Tools/download_assets.py [--check] [--root Assets/_Project/Art]

  --check   Only verify that eight hero files exist (no download).
  --root    Project art root (default: Assets/_Project/Art).

Requires: git (for KayKit clones) + network access to github.com.
Kenney files are fetched via the GitHub mirror that preserves the original
License.txt files; the official source remains kenney.nl (see manifest).
"""
import argparse
import hashlib
import subprocess
import sys
import tempfile
from pathlib import Path

# (source repo, source path inside repo, local path relative to art root)
FILES = [
    # KayKit Adventurers — characters (GLB) + textures
    ("https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0",
     "addons/kaykit_character_pack_adventures/Characters/gltf/Barbarian.glb",
     "Characters/KayKit/Adventurers/Barbarian.glb"),
    ("https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0",
     "addons/kaykit_character_pack_adventures/Characters/gltf/Knight.glb",
     "Characters/KayKit/Adventurers/Knight.glb"),
    ("https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0",
     "addons/kaykit_character_pack_adventures/Characters/gltf/Mage.glb",
     "Characters/KayKit/Adventurers/Mage.glb"),
    ("https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0",
     "addons/kaykit_character_pack_adventures/Characters/gltf/Rogue.glb",
     "Characters/KayKit/Adventurers/Rogue.glb"),
    ("https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0",
     "addons/kaykit_character_pack_adventures/Characters/gltf/Rogue_Hooded.glb",
     "Characters/KayKit/Adventurers/Rogue_Hooded.glb"),
    # KayKit Skeletons — enemies
    ("https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0",
     "addons/kaykit_character_pack_skeletons/Characters/gltf/Skeleton_Warrior.glb",
     "Enemies/KayKit/Skeletons/Skeleton_Warrior.glb"),
    ("https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0",
     "addons/kaykit_character_pack_skeletons/Characters/gltf/Skeleton_Minion.glb",
     "Enemies/KayKit/Skeletons/Skeleton_Minion.glb"),
    # Kenney lantern (hero prop)
    ("https://github.com/basedmaxs/kenney-assets",
     "fantasy-town-kit/lantern.glb",
     "Environments/Kenney/FantasyTown/lantern.glb"),
]

REPOS = sorted(set(r for r, _, _ in FILES))


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="Verify local files exist (no download)")
    ap.add_argument("--root", default="Assets/_Project/Art")
    args = ap.parse_args()
    root = Path(args.root)

    missing = [local for _, _, local in FILES if not (root / local).exists()]
    if args.check:
        if missing:
            print(f"MISSING ({len(missing)}):")
            for m in missing:
                print(f"  {m}")
            return 1
        print(f"All {len(FILES)} manifest files present under {root}.")
        return 0

    print(f"Cloning {len(REPOS)} source repos to a temp dir…")
    with tempfile.TemporaryDirectory() as tmp:
        clones = {}
        for repo in REPOS:
            dest = Path(tmp) / repo.rsplit("/", 1)[-1]
            subprocess.run(["git", "clone", "--depth", "1", repo, str(dest)],
                           check=True, capture_output=True, text=True)
            clones[repo] = dest
            print(f"  cloned {repo}")

        for repo, src, local in FILES:
            src_path = clones[repo] / src
            dst = root / local
            dst.parent.mkdir(parents=True, exist_ok=True)
            if not src_path.exists():
                print(f"ERROR: source not found: {src_path}", file=sys.stderr)
                return 1
            if dst.exists():
                print(f"  skip existing: {local}")
                continue
            dst.write_bytes(src_path.read_bytes())
            print(f"  {local}  ({dst.stat().st_size // 1024} KB, sha256 {sha256(dst)[:12]}…)")

    print("Done. Run `python3 Tools/validate_assets.py` to re-validate.")
    print("Note: this script covers the hero files only. The full curated set")
    print("(weapons, dungeon, Kenney subsets) is listed in Tools/asset_manifest.json")
    print("with source repo + path for each pack; clone the repos above and copy")
    print("the listed files, or re-run the acquisition steps in Docs/ASSET_DISCOVERY_REPORT.md §9.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

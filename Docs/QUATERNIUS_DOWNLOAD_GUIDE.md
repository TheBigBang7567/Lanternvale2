# Lantern Vale — Quaternius Download Guide (manual)

> **Why manual?** `quaternius.com` is unreachable from the acquisition sandbox (outbound network is GitHub-only). Download from the official site on your own machine.

## License — read this first (verified 2026-12-07)

- **Pack pages** (e.g. Ultimate Monsters, Animated Knight, Ultimate RPG, Universal Animation Library) state **CC0** and link to the CC0 deed. These packs are CC0.
- **Site header** now links to the **Quaternius Asset License (QAL) v1.0** (2026-08-28) for **newer releases** (e.g. Bestiary Dungeon Monsters Kit, Downtown City MegaKit). QAL allows free commercial use in finished games with no credit, but **prohibits redistributing the assets themselves** as a standalone pack.
- QAL §7: the version in force **when you obtained the file** governs. **Record the license + date for every download** in `Docs/ASSET_REGISTRY.csv`.
- **Practical rule for this repo:** do not commit raw Quaternius files to a public GitHub repo until the license version at download is recorded and confirmed CC0. Keep QAL downloads in a local-only folder (gitignored).

## Packs to download (in priority order)

| Priority | Pack | Page | Why |
|---|---|---|---|
| 1 | **Ultimate Monsters** (50 animated) | https://quaternius.com/packs/ultimatemonsters.html | Boss/elite candidates — fills the boss gap |
| 2 | **Universal Animation Library 1 + 2** (130+ clips) | https://quaternius.com/packs/universalanimationlibrary.html | Sprint, parry, boss attacks, parkour |
| 3 | **Ultimate RPG Pack** | https://quaternius.com/packs/ultimaterpg.html | **Spear + longbow** (KayKit has neither) |
| 4 | **Animated Knight Pack** | https://quaternius.com/packs/knightcharacter.html | Armored player/enemy alternative |
| 5 | **Nature Pack** | https://quaternius.com/packs/nature.html | Extra trees/rocks if Kenney set is insufficient |

Download the **FBX** (Unity) + **glTF** variants. Keep the original zip + `LICENSE` file.

## Import steps

1. Unzip to a local folder (not committed). Copy only the models you use into `Assets/_Project/Art/…` **after** recording the license.
2. Characters/monsters: Rig = **Humanoid** → Configure Avatar → verify. Quaternius monsters are **not** humanoid — use **Generic** rig + their embedded animations, or retarget humanoid clips only where the skeleton allows.
3. UAL clips: Rig = **Humanoid**, Avatar copied from the KayKit base character. Test retargeting (see import guide §5) — reject clips with distortion.
4. Boss workflow: pick the largest monster silhouette, scale to ~3–4m, add `EnemyPrefabConfig` + boss Animator (Mixamo boss clips or UAL). **Do not** use a small monster scaled 10× without checking proportions — reject if it looks wrong (see report §6).

## Storage

- Local-only: `Assets/_Project/Art/Quaternius_Local/` (gitignored) until license is recorded.
- After recording: move used files to their category folders and update `Docs/ASSET_REGISTRY.csv`.

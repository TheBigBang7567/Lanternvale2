# Lantern Vale — Third-Party Notices & Attribution

All committed assets are **CC0** (no attribution required). Credits below are provided voluntarily to support the creators. Full per-asset provenance is in `Docs/ASSET_REGISTRY.csv` and `Tools/asset_manifest.json`.

## KayKit — Kay Lousberg (CC0 1.0 Universal)

- **Adventurers Character Pack 1.0** — characters, weapons, accessories. https://kaylousberg.itch.io/kaykit-adventurers · Source: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
- **Skeletons Character Pack 1.0** — skeleton enemies + weapons. https://kaylousberg.itch.io/kaykit-skeletons · Source: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0
- **Dungeon Remastered 1.0** — modular dungeon kit (curated subset). https://kaylousberg.itch.io/kaykit-dungeon-remastered · Source: https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0

License text preserved in each pack folder as `LICENSE_KayKit_*_CC0.txt`. KayKit asks (not requires) credit to Kay Lousberg / www.kaylousberg.com.

## Kenney — Kenney (CC0 1.0 Universal)

- **Fantasy Town Kit 2.0**, **Nature Kit 2.1**, **Castle Kit 2.0**. https://kenney.nl/assets
- Official source: kenney.nl. Acquisition mirror (mirror copies; official byte identity unverified, License.txt preserved): https://github.com/basedmaxs/kenney-assets — re-download from kenney.nl to confirm byte-identical files if desired.

License text preserved as `LICENSE_Kenney_*_CC0.txt` in each kit folder. Kenney asks (not requires) credit to Kenney / www.kenney.nl.

## Quaternius (discovered, not yet downloaded)

- Pack pages state CC0; newer releases use QAL v1.0 (commercial use allowed, no redistribution of raw assets). https://quaternius.com/ · License: https://quaternius.com/license.html
- When downloaded, record license version + date per file. Do not commit raw files to a public repo under QAL.

## Poly Haven (discovered, not yet downloaded)

- All assets CC0. https://polyhaven.com/ · License: https://polyhaven.com/license
- If using the live API in-product, show "Powered by Poly Haven".

## Mixamo / Adobe (discovered, not yet downloaded)

- Royalty-free for commercial games; raw file redistribution prohibited. https://www.mixamo.com/
- No credit required. Keep raw FBX local-only.

## Poly Pizza (discovered, not yet downloaded)

- Per-model CC0 / CC-BY 4.0. https://poly.pizza/
- CC-BY models require `"Title" by Username (poly.pizza) CC-BY 4.0` credit — record per model when used.

---

**Suggested in-game credits line (voluntary):**

> Lantern Vale uses free game assets by KayKit (Kay Lousberg), Kenney, Quaternius, Poly Haven, Adobe Mixamo, and Poly Pizza contributors, under CC0 / QAL / Adobe Mixamo terms. See Docs/THIRD_PARTY_NOTICES.md.

**Credit correction:** The suggested credits line above is a template only. At present only KayKit and Kenney assets have been acquired; do not credit other libraries as used until actually incorporated. Mirror copies have not been compared byte-for-byte with official Kenney downloads.

## Quaternius — additional acquired CC0 files (2026-12-07)
Modular Weapons Pack: Spear, Bow_Wooden, Bow_Wooden2, Arrow. Universal Animation Library **free Standard**: glTF/BIN, 46 clips. Creator: Quaternius. CC0 1.0; no required attribution. Independent original-page license checks and mirror provenance are detailed in [the acquisition update](ASSET_DOWNLOAD_UPDATE.md). These are acquired candidates, not Unity-tested assets. Previous statements that all Quaternius content is undownloaded describe the initial snapshot only.

## Kenney — movement Foley from official Starter Kit FPS (2026-12-07)

Original `walking.ogg`, `land.ogg`, and `jump_a.ogg` acquired from **KenneyNL/Starter-Kit-FPS**, revision `185fd2326d74a5cf858cffc616f87cf9696f9cc0`. The upstream README explicitly places sound effects under **CC0**; its full license declaration is preserved at `Assets/_Project/Audio/Kenney/StarterKitFPS/UPSTREAM_README_LICENSE.md`. No source code, sprites or models from that repository were copied. SHA256 and upstream Git blob hashes are recorded in `Tools/opening_audio_manifest.json`. Walking/landing are provisional generic movement Foley; jump remains an acquired, unused candidate. No final acoustic/style approval is implied.

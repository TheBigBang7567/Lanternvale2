# LANTERN VALE — Free 3D Asset Discovery & Unity Integration Report

**Date:** 2026-12-07 · **Engine:** Unity + C# · **Art direction:** Stylized semi-realistic low-poly dark fantasy (Visayan folklore)

> **How to read this report.** Every asset is in exactly one state:
> **Discovered** (evaluated from source pages, not downloaded) ·
> **Downloaded** (file present in this repo) ·
> **Validated** (downloaded + passed `Tools/validate_assets.py` file-level checks) ·
> **Tested** (imported and verified in Unity — **none yet**, Unity is not available in this environment).
> Nothing below claims a download, license, or test that did not happen. Machine-readable versions: `Docs/ASSET_REGISTRY.csv` + `Tools/asset_manifest.json`.

---

## 1. Executive summary

| Metric | Count |
|---|---|
| Assets downloaded + validated (committed) | **9 packs / 125 files / ~30 MB** |
| Assets discovered, awaiting manual download | **6 packs** (Quaternius ×3, Poly Haven, Mixamo, Poly Pizza) |
| Assets rejected (with reasons) | 3 |
| C# integration components created | **18 scripts** (modular, see §10) |
| Unity-tested assets | **0** (pending in-editor checklist) |

**Best picks:** KayKit **Rogue_Hooded** (player), KayKit **Skeletons** (enemies), KayKit **Dungeon** (interiors), Kenney **lantern.glb** (downloaded lantern candidate), Kenney **Nature** (forest). **Boss gap remains** — no boss-scale model could be verified + downloaded here; Quaternius Ultimate Monsters is the recommended fill (manual download, §6).

**Licensing headline:** All committed assets are **CC0** (commercial use allowed, no attribution required, redistribution allowed). Quaternius needs care: pack pages say CC0 but newer releases use **QAL v1.0** (commercial use allowed, **raw redistribution prohibited**) — record license version at download (§4).

---

## 2. Sources evaluated

| Source | URL | License (verified 2026-12-07) | Commercial use | Verdict |
|---|---|---|---|---|
| **Quaternius** | https://quaternius.com/ | Pack pages: **CC0**. Newer releases: **QAL v1.0** (2026-08-28) | Allowed (both) | **Approved — manual download** (sandbox cannot reach quaternius.com) |
| **KayKit** | https://kaylousberg.com/game-assets | **CC0 1.0** (LICENSE.txt in every pack) | Allowed | **Approved — downloaded from official GitHub org** |
| **Kenney** | https://kenney.nl/assets | **CC0 1.0** (License.txt per kit) | Allowed | **Approved — downloaded** (official kenney.nl unreachable in sandbox; GitHub mirror files verified via preserved License.txt) |
| **Poly Haven** | https://polyhaven.com/ | **CC0** (all assets) | Allowed | **Approved for textures/HDRI/rocks — manual/API download** (dl host unreachable) |
| **Mixamo** | https://www.mixamo.com/ | Adobe terms: royalty-free in games; **raw redistribution banned** | Allowed (finished game only) | **Approved — manual login download, local-only storage** |
| **Poly Pizza** | https://poly.pizza/ | Per-model **CC0 / CC-BY 4.0** | Allowed (CC-BY needs credit) | **Approved as supplement — API key required** |

No other sources were needed. No pirated, leaked, or unverified assets were used. Anything with unclear licensing would be marked **UNVERIFIED — DO NOT INTEGRATE** (none in the committed set).

---

## 3. Asset registry (summary)

Full table: `Docs/ASSET_REGISTRY.csv`. Status key: **V** = Validated (downloaded + file-checked), **D** = Discovered (not downloaded).

### Downloaded + Validated (committed)

| Asset | Category | Creator | License | Format | Rig / Anim | Art fit | Status |
|---|---|---|---|---|---|---|---|
| Rogue_Hooded | Player | Kay Lousberg | CC0 | GLB | Rigged / 76 clips | Excellent | **V** |
| Knight, Rogue, Barbarian, Mage | Player/NPC | Kay Lousberg | CC0 | GLB | Rigged / 76 each | Excellent | **V** |
| Weapons ×27 (dagger, swords, staff, shields, axes, crossbows…) | Weapon | Kay Lousberg | CC0 | FBX | N/A | Excellent | **V** |
| Skeleton_Warrior, Skeleton_Minion | Enemy (undead) | Kay Lousberg | CC0 | GLB | Rigged / 95 clips | Excellent | **V** |
| Skeleton weapons ×5 | Weapon | Kay Lousberg | CC0 | FBX | N/A | Excellent | **V** |
| Dungeon subset ×40 (torches, candles, chests, walls, floors, stairs…) | Environment/Prop | Kay Lousberg | CC0 | FBX | N/A | Excellent | **V** |
| Fantasy Town ×12 (incl. **lantern.glb**) | Lantern/Env | Kenney | CC0 | GLB | N/A | Excellent | **V** |
| Nature ×16 (trees, rocks, cliffs, campfire, paths…) | Environment | Kenney | CC0 | GLB | N/A | Excellent | **V** |
| Castle ×10 (gates, walls, tower, stairs…) | Ruins | Kenney | CC0 | GLB | N/A | Acceptable | **V** |

### Discovered (not downloaded — see guides)

| Asset | Category | Creator | License | Why not downloaded |
|---|---|---|---|---|
| Ultimate Monsters (50) | Enemy/Boss | Quaternius | CC0/QAL | quaternius.com unreachable → `Docs/QUATERNIUS_DOWNLOAD_GUIDE.md` |
| Universal Animation Library 1+2 | Animation | Quaternius | CC0/QAL | Same |
| Animated Knight + Ultimate RPG (spear/bow) | Character/Weapon | Quaternius | CC0/QAL | Same |
| Forest HDRI + PBR textures + rocks | Texture/HDRI | Poly Haven | CC0 | dl host unreachable → `Docs/POLYHAVEN_POLYPIZZA_GUIDE.md` |
| Combat animation set (sprint/parry/boss) | Animation | Adobe Mixamo | Adobe terms | Login required → `Docs/MIXAMO_DOWNLOAD_CHECKLIST.md` |
| CC0 props/characters (on demand) | Prop/Character | Various | CC0/CC-BY | API key required → same guide |

### Rejected

- **KayKit EXTRA/SOURCE tiers** — paid; free tier suffices.
- **Photoreal Poly Haven characters** — clash with art direction.
- **Unverified mirrors/conversions** — provenance unclear (Kenney mirror accepted only with preserved License.txt; re-download from kenney.nl to confirm).

---

## 4. Licensing (per-asset detail)

| Asset | License | Commercial | Attribution | Redistribution of raw files |
|---|---|---|---|---|
| All KayKit committed | CC0 1.0 | ✅ Allowed | Not required (voluntary credit in `Docs/THIRD_PARTY_NOTICES.md`) | ✅ Allowed |
| All Kenney committed | CC0 1.0 | ✅ Allowed | Not required | ✅ Allowed |
| Quaternius (future) | CC0 (pack page) **or** QAL v1.0 (newer) | ✅ Allowed (both) | Not required (both) | CC0: ✅ · QAL: ❌ **prohibited** — keep local-only |
| Poly Haven (future) | CC0 | ✅ Allowed | Not required | ✅ Allowed |
| Mixamo (future) | Adobe Mixamo terms | ✅ Allowed (in game) | Not required | ❌ **prohibited** — local-only |
| Poly Pizza (future) | CC0 or CC-BY per model | ✅ Allowed | CC-BY only | ✅ (with credit if CC-BY) |

**Quaternius QAL summary (verified at https://quaternius.com/license.html):** free use in personal/educational/commercial games, no credit, modify freely, incorporate into products — but do not resell/redistribute the assets themselves, even modified. QAL §7: version at download governs. **Action:** record license + date for every Quaternius download.

---

## 5. Technical validation (file-level, no Unity)

Tool: `Tools/validate_assets.py` → `Docs/VALIDATION_REPORT.md`. **Result: 125 files checked, 0 failures, 0 warnings.**

| Group | Tris | Materials | Skins | Animations | Notes |
|---|---|---|---|---|---|
| Adventurers characters (×5) | 5,683–6,952 | 1 (atlas) | 1 | **76 each** | Handslots `handslot.l/r` present; body ~1.8m (raw bounds include cape/knife) |
| Skeletons (×2) | 5,288–5,934 | 2 | 1 | **95 each** | Undead enemies; same Humanoid family |
| Dungeon FBX (×40) | — (FBX header-checked) | shared atlas | — | — | 20–130KB each; single 1024px atlas |
| Weapon FBX (×32) | — | atlas | — | — | 20–78KB each; Unity-native |
| Kenney GLB (×38) | 12–1,002 | 1–3 (colormap/vertex) | 0 | 0 | `lantern.glb`: 158 tris, 0.216×1.556×0.224m (standing post lantern) |
| Textures (×8) | — | — | — | — | All ≤1024px; KayKit atlases 1024px |

**Animation coverage (KayKit embedded):** Idle, Walking_A/B/C, Running_A/B, Jump_Start/Idle/Land, Dodge ×4, 1H/2H/Dualwield attacks, Block/Blocking/Block_Hit, Hit_A/B, Death_A/B, Interact, PickUp, Spellcast, Throw. **Missing:** Sprint, Parry, Fall, Boss attacks, Execution → Mixamo/UAL (§6).

**Format decision:** Characters committed as **GLB** (3.6–4.9MB each) instead of FBX (19–22MB each, embedded animations) to keep the repo at ~30MB. FBX equivalents exist 1:1 in the source repos. Weapons/props committed as **FBX** (Unity-native). GLB import needs the **glTFast** package — see `Docs/UNITY_IMPORT_GUIDE.md` §2.

---

## 6. Coverage vs. required categories + gaps

| Required | Covered by | Gap / action |
|---|---|---|
| **A. Player** (hooded, armored, cloaked) | Rogue_Hooded (hooded hero), Knight (armored), Rogue, Barbarian, Mage | ✅ Covered. Equipment via `EquipmentSocket` (handslots built-in) |
| **B. Enemies** (humanoid, forest, undead, supernatural, large, elite, boss) | Skeleton_Warrior (elite), Skeleton_Minion (fodder), Barbarian (brute) | ⚠️ **Boss gap:** no boss-scale model verified + downloaded. **Do not** scale a skeleton 3× and call it a boss. Fill with Quaternius Ultimate Monsters (manual) + Mixamo boss clips. Forest/supernatural creatures also need Quaternius monsters |
| **C. Weapons** (daggers, greatsword, spear, lantern staff, longbow, shields, armor) | Dagger (×2 for twin), sword_1handed/2handed, staff, wand, shields ×9, axes, crossbows, skeleton weapons | ⚠️ **Spear + longbow missing** (KayKit has neither) → Quaternius Ultimate RPG Pack. **Lantern staff** = custom build (staff.fbx + lantern head + `LanternController`). Armor/helmets/gloves/boots/cloaks: KayKit characters are single-mesh (no swappable armor) — use whole-character variants (Knight/Barbarian) instead |
| **D. Environments** (forest, trees, rocks, ruins, shrines, caves, dungeons, paths) | Kenney Nature (forest), KayKit Dungeon (dungeon), Kenney Castle (ruins), Kenney Fantasy Town (settlement) | ✅ Covered (modular). Shrine = custom assembly (pillar + lantern + banner). Cave = Kenney cliff_cave pieces |
| **E. Lantern/props** (lanterns, torches, candles, chests, doors, mechanisms, collectibles) | Kenney lantern.glb, KayKit torch/candle/chest/coin/key/doorway | ✅ Covered. Hanging lanterns: reuse lantern.glb + chain (custom). Mechanisms: no free model found — build from dungeon pieces or report as gap |
| **F. Animations** (idle→boss execution) | KayKit 76/95 embedded clips | ⚠️ Sprint, Parry, Fall, Boss, Execution missing → Mixamo checklist / UAL |

---

## 7. Art-direction fit

- **KayKit Adventurers/Skeletons/Dungeon:** stylized low-poly, gradient atlases, consistent silhouettes — **Prototype candidate; visual approval pending**. Warm palette suits golden lantern light.
- **Kenney Nature/Fantasy Town:** same low-poly family, vertex-colour/colormap — **Prototype candidate; visual approval pending**. Castle Kit slightly more stylized — **Acceptable** (distant ruins only).
- **Quaternius (future):** same low-poly family — **Prototype candidate; visual approval pending** (verify per-model).
- **Poly Haven (future):** photoscanned textures — **Acceptable with stylization pass** (tint + downsample); HDRI excellent for lighting.
- **Mixamo (future):** motion only (retargeted) — **Prototype candidate; visual approval pending** (no art conflict).

All committed assets use ≤7k tris (characters) / ≤1k tris (props) and ≤1024px textures — within the low-poly budget. KayKit and Kenney are stylized and may be too cartoonish/simple for final semi-realistic direction. Treat them as prototype candidates, not approved final art.

---

## 8. What was NOT done (honest status)

- ❌ **No Unity import testing** — Unity is unavailable here. All assets are *Validated*, not *Tested*. Follow `Docs/UNITY_IMPORT_GUIDE.md` §8 before marking Tested.
- ❌ **No prefabs / Animator Controllers / scenes committed** — these require Unity to author. C# components are provided (§10); prefab setup steps are in the import guide.
- ❌ **No Quaternius/Poly Haven/Mixamo/Poly Pizza downloads** — blocked hosts / login / API key. Guides provided for manual completion.
- ❌ **No boss model integrated** — reported as a gap (§6) rather than substituting an unsuitable model.
- ✅ **No existing systems overwritten** — repo started empty (initial commit only); all files are new.

---

## 9. How to complete the pipeline (next steps)

1. **Open in Unity** → install glTFast → follow `Docs/UNITY_IMPORT_GUIDE.md` §§2–8. Mark assets Tested in `Docs/ASSET_REGISTRY.csv` as each passes.
2. **Download Quaternius** (Ultimate Monsters → UAL → RPG spear/bow) per `Docs/QUATERNIUS_DOWNLOAD_GUIDE.md`. Record license + date.
3. **Download Mixamo clips** (sprint, parry, fall, boss, execution) per `Docs/MIXAMO_DOWNLOAD_CHECKLIST.md`. Keep local-only.
4. **Download Poly Haven** HDRI + textures per `Docs/POLYHAVEN_POLYPIZZA_GUIDE.md`. Downsample to 1–2K.
5. **Build prefabs:** Player (Rogue_Hooded + sockets + Animator), Enemies (Skeletons + `EnemyPrefabConfig`), Lantern staff (custom), Chest/Door (interactables), Boss (Quaternius monster + boss Animator).
6. **Re-run** `python3 Tools/validate_assets.py` + **Lantern Vale → Validate Assets** (editor) after every addition.

Re-download committed CC0 files anytime: `python3 Tools/download_assets.py` (hero files) — full pack paths in `Tools/asset_manifest.json`.

---

## 10. C# integration (modular, Unity + C#)

All scripts under `Assets/_Project/Scripts/` (namespace `LanternVale.*`). Asset references are serialized (no hardcoded scene lookups); systems communicate via events/interfaces.

| Script | Purpose |
|---|---|
| `Equipment/EquipmentSocket.cs` | Attachment point (handslot/lantern mount) |
| `Equipment/WeaponData.cs` | ScriptableObject: prefab, damage, range, VFX/audio refs |
| `Equipment/WeaponAttachment.cs` | Attaches WeaponData to matching socket |
| `Characters/CharacterEquipmentManager.cs` | Multi-slot loadout (twin daggers, sword+lantern) |
| `Animation/AnimationEventHandler.cs` | Animation Events → C# events (hit frame, swing, footstep) |
| `Animation/CharacterAnimationBridge.cs` | Movement state → Animator params (Speed/Grounded/Attack/Block/Dodge/Hit/Death) |
| `Combat/CombatHitbox.cs` | Sphere-overlap melee hits on hit frames; `IDamageable` interface |
| `Interaction/Interactable.cs` | Base for chests/doors/lanterns |
| `Interaction/LanternController.cs` | Lantern on/off + warm light (golden vs cool ambient) |
| `Interaction/ChestInteractable.cs` | One-shot chest + loot spawn |
| `Interaction/DoorInteractable.cs` | Door collider/animation + key check (`IKeyInventory`) |
| `Environment/LanternLightFlicker.cs` | Flame flicker for lanterns/torches/candles |
| `Environment/EnvironmentalEffect.cs` | Trigger volume for fog/particles/audio |
| `Systems/AssetConfig.cs` | ScriptableObject registry (prefabs, weapon data, VFX) |
| `Systems/ObjectPool.cs` | Pool for VFX/pickups/projectiles |
| `Systems/IKeyInventory.cs` | Key-check contract (decouples doors from inventory) |
| `Enemies/EnemyPrefabConfig.cs` | ScriptableObject per enemy type (stats, Animator override) |
| `Editor/AssetValidator.cs` | Editor checks (WeaponData, sockets, Avatars, lanterns) |

Existing gameplay systems: none existed (empty repo), so nothing was rewritten. When a player/enemy controller is added, it should drive `CharacterAnimationBridge` and implement `IDamageable`/`IKeyInventory` rather than modifying these components.

---

## 11. File map

```
Assets/_Project/
  Art/Characters/KayKit/Adventurers/   5 GLB heroes + LICENSE (CC0)
  Art/Enemies/KayKit/Skeletons/        2 GLB undead + LICENSE (CC0)
  Art/Weapons/KayKit/{Adventurers,Skeletons}/  32 FBX weapons
  Art/Environments/KayKit/Dungeon/     40 FBX dungeon pieces + LICENSE (CC0)
  Art/Environments/Kenney/{FantasyTown,Nature,Castle}/  38 GLB + LICENSEs (CC0)
  Art/Textures/…                       8 atlas PNGs (≤1024px)
  Animations/  Prefabs/  ScriptableObjects/  Scenes/  Audio/  (empty — Unity-authored, see §9)
  Scripts/{Characters,Combat,Enemies,Equipment,Animation,Interaction,Environment,Systems,Editor}/
Docs/
  ASSET_DISCOVERY_REPORT.md  (this file)   ASSET_REGISTRY.csv
  VALIDATION_REPORT.md       (generated)   THIRD_PARTY_NOTICES.md
  UNITY_IMPORT_GUIDE.md      MIXAMO_DOWNLOAD_CHECKLIST.md
  QUATERNIUS_DOWNLOAD_GUIDE.md  POLYHAVEN_POLYPIZZA_GUIDE.md
Tools/
  validate_assets.py  download_assets.py  asset_manifest.json
```

---

*End of report. Questions about any asset: check `Docs/ASSET_REGISTRY.csv` for its source page + license, then the guide for its source.*

## Final audit / authoritative status clarification

- **All Unity integration: Not started.** “Validated” above means limited offline binary/header inspection only, never imported/configured/tested. No C# Unity compilation has run. This is a prepared library and integration scaffold, **not a game-ready Unity project**.
- The repository has no `Packages/` or `ProjectSettings/`. Create a Unity project separately, then copy this `Assets/_Project` tree into it; do not expect Unity Hub to open this checkout as an existing project.
- Art ratings above are provisional recommendations, not rendered visual approval. KayKit proportions and Kenney simplicity may fail the user's final semi-realistic direction. Do not silently promote them beyond prototype use.
- GLB parser checks cannot prove normals, UV quality, pivots, full hierarchy correctness, or collision. FBX checks are headers only. Raw GLB bounds do not establish actual body height.
- The Kenney mirror preserves CC0 notices; byte identity with official downloads was **not** independently established. Verify against official downloads before production approval.
- Quaternius, Poly Haven and Poly Pizza entries are **discovery leads**, not individually approved models. Exact downloadable file licenses and motion coverage remain unverified. Quaternius leads are **UNVERIFIED — DO NOT INTEGRATE** until downloaded with pack-specific terms preserved.
- No spear, longbow, parry, execution or boss clip availability is guaranteed by the suggested searches. Do not assume Humanoid motion can drive a non-humanoid monster.
- `Docs/FILE_INVENTORY.csv` records every downloaded file with SHA-256; `ASSET_REGISTRY.csv` and the JSON manifest separate acquisition from integration.
- Components are scaffolds: no movement, inventory, enemy AI, damage receiver, Animator Controller or prefab has been authored. `WeaponData` combat/VFX/audio fields are references only, not automatically wired to damage or effects.

## Subsequent acquisition
See [2026-12-07 additional downloads](ASSET_DOWNLOAD_UPDATE.md): spear, two wooden bows, arrow and free UAL Standard (46 clips) now acquired with pack-specific CC0 evidence. This supersedes the initial snapshot's undownloaded status **only for these exact files**, not UAL 2 or the entire full library. Unity and customization remain unstarted.

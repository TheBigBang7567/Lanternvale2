> **Historical Unity reference:** superseded by the Babylon.js migration. C# components described below have been removed. See `BABYLON_MIGRATION.md` and the root README for the active JavaScript application.

# Lantern Vale — Unity Import & Integration Guide

> **Status:** No asset in this repo has been tested in Unity (Unity is not available in the acquisition environment). Everything below is the **required in-editor checklist** to move assets from *Validated* (file-level checks passed) to *Tested*. Do not mark assets as tested until each step passes.

## 0. Prerequisites

- Unity 2021.3 LTS or newer (Humanoid Avatar + Animator).
- **glTFast** package (Window → Package Manager → Unity Registry → `com.unity.cloud.gltfast`) — required for the committed **GLB** characters/enemies/Kenney props. FBX weapons/props import natively without it.
- Optional: Blender (for GLB→FBX conversion if you prefer native FBX characters — see §2).

## 1. Project structure

Open the repo root in Unity. Assets live under `Assets/_Project/` (see `Assets/_Project/README.md`). Original pack `LICENSE*.txt` files sit next to their models — **do not delete or rename them**.

## 2. Characters & enemies (GLB → Unity)

Committed characters are **GLB** (KayKit Adventurers ×5, Skeletons ×2). Each GLB embeds its full animation set (76 / 95 clips) and a single atlas texture.

1. Select the GLB in the Project window. With glTFast, Unity imports it as a prefab + animation clips.
2. **Rig tab:** set Animation Type = **Humanoid**. Click **Configure Avatar** → verify green mapping (hips, spine, chest, head, arms, legs, hands, feet). KayKit rigs use `handslot.l/r`, `hand.l/r`, `wrist`, `upperarm`, `lowerarm`, `head`, `chest`, `spine`, `hips`, `foot`, `lowerleg`, `upperleg`, `toes` — all standard Humanoid bones.
3. **Root motion:** leave *Bake Into Pose* enabled for Position Y and Rotation; bake X/Z only if your controller uses root motion (recommended: bake all, drive movement from code).
4. **Avatar:** create one Avatar per character from the bind pose. Reuse the same Avatar definition for all clips of that character (do not let each clip invent its own).
5. **Materials:** each character uses **one** atlas material (`*_texture.png`, 1024px). Verify the texture is assigned; if pink, reassign the PNG from `Art/Textures/KayKit/…`.
6. **Scale check:** KayKit GLB bounds include accessory meshes (cape, knife) so raw bounds read ~3.3m tall. The body itself is ~1.8m. After import, measure the character in-scene: if it is not ~1.7–1.9m tall, adjust the prefab scale (do not rescale the source file).
7. **FBX alternative:** if you prefer native FBX, download the matching `Characters/fbx/*.fbx` from the source repos (paths in `Tools/asset_manifest.json`) and swap 1:1 — same rig, same clips. The FBX files are ~19–22MB each (embedded animations), which is why GLB was committed instead.

## 3. Weapons & props (FBX → Unity)

1. FBX files import natively. Set **Scale Factor** so weapons are hand-sized (dagger ~0.3m, sword ~1m). KayKit FBX are authored at Unity scale — verify in-scene.
2. **Pivot check:** weapons should pivot at the grip. If the pivot is at the centre, offset the prefab child in the `EquipmentSocket` (use `localOffset`/`localRotationEuler` — do not edit the source FBX).
3. **Materials:** KayKit weapons share the character atlas textures. Assign the matching `*_texture.png` if materials import unassigned.
4. **Colliders:** add `BoxCollider`/`MeshCollider` (convex) to weapons only if needed for hit detection — prefer `CombatHitbox` sphere overlaps (see §6).

## 4. Environment (FBX + GLB)

- **KayKit Dungeon FBX:** single shared atlas (`dungeon_texture.png`, 1024px). All 40 committed pieces use it — one material for the whole kit. Modular grid: walls/floors/stairs snap on a 1m grid (verify per-piece bounds in `Docs/VALIDATION_REPORT.md`).
- **Kenney GLB:** Fantasy Town + Castle use `colormap.png` atlases (keep the PNG next to the GLBs). Nature Kit uses **vertex colours** (no texture file) — use a Standard material with vertex-colour enabled.
- **Lighting:** Lantern Vale contrast = warm golden lantern lights vs cool ambient. Use a cool DirectionalLight + fog, and warm PointLights on lanterns/torches (`LanternController` + `LanternLightFlicker`). See §7.

## 5. Animator Controller (player)

Create one Controller for the Adventurers rig family (all 5 characters share it). Minimum states/parameters (see `CharacterAnimationBridge.cs`):

| Parameter | Type | Driven by |
|---|---|---|
| Speed | Float | `CharacterAnimationBridge.Speed` |
| Grounded | Bool | `CharacterAnimationBridge.IsGrounded` |
| Attack | Trigger | `PlayAttack()` |
| HeavyAttack | Bool | `PlayAttack(heavy)` |
| Block | Bool | `SetBlocking()` |
| Dodge | Trigger + DodgeX/DodgeY | `PlayDodge()` |
| Hit | Trigger | `PlayHit()` |
| Death | Trigger | `PlayDeath()` |

Clip mapping (KayKit embedded names — see `Docs/VALIDATION_REPORT.md` for the full 76-clip list):

- Idle → `Idle` (loop), Walk → `Walking_A/B/C`, Run → `Running_A/B`
- Dodge → `Dodge_Forward/Backward/Left/Right`
- Light attack (1H) → `1H_Melee_Attack_Chop/Slice/Stab`, (2H) → `2H_Melee_Attack_*`, (dual) → `Dualwield_Melee_Attack_*`
- Block → `Blocking` (hold) / `Block_Hit` (impact), Hit → `Hit_A/B`, Death → `Death_A/B`
- Jump → `Jump_Start` → `Jump_Idle` → `Jump_Land`

**Animation Events:** on each attack clip, add events at the hit frame → `AnimationEventHandler.OnHitFrame()` and at swing start → `OnSwingStart()`. Wire `CombatHitbox` to the same handler.

**Gaps (no KayKit clip):** Sprint, Parry, Fall, Boss execution. Source from Mixamo (see `Docs/MIXAMO_DOWNLOAD_CHECKLIST.md`) or Quaternius UAL (see `Docs/QUATERNIUS_DOWNLOAD_GUIDE.md`), retarget via Humanoid Avatar, and test before approving.

## 6. Equipment & combat wiring

1. On the player prefab, add `CharacterEquipmentManager` + one `WeaponAttachment` per slot.
2. Add `EquipmentSocket` objects as children of the rig bones: `handslot.r` → SlotName `RightHand`, `handslot.l` → `LeftHand`. For the lantern staff, add a `Lantern` socket on the left hand or back.
3. Create `WeaponData` assets (Assets → Create → Lantern Vale → Weapon Data) pointing at weapon prefabs. Twin daggers = two `WeaponData` assets sharing `dagger.fbx`, one per hand.
4. Add `CombatHitbox` + `AnimationEventHandler` to the attacker. Set `targetLayers` to the Enemy layer.
5. Enemies implement `IDamageable.TakeDamage()` (see `CombatHitbox.cs`).

## 7. Lanterns, chests, doors

- **Lantern:** prefab = Kenney `lantern.glb` (standing post lantern) + `LanternController` + PointLight. For the **handheld lantern staff**: parent a small lantern head (scale down `lantern.glb` or build from `staff.fbx` + emissive flame mesh) to the `Lantern` socket, add `LanternController`. `LanternLightFlicker` is added automatically.
- **Chest:** KayKit `chest.fbx` + `ChestInteractable`. Optional lid Animator with `Open` trigger.
- **Door:** KayKit `wall_doorway.fbx` or Kenney `wall-door.glb` + `DoorInteractable` (collider + optional Animator). Locked doors need an `IKeyInventory` on the player.

## 8. Validation before marking Tested

Run **Lantern Vale → Validate Assets** (editor) and `python3 Tools/validate_assets.py` (file-level). Then, in a test scene:

- [ ] Character imports with green Avatar, correct scale (~1.8m), atlas texture assigned
- [ ] Idle/Walk/Run/Dodge/Attack/Block/Hit/Death all play without drift or foot sliding
- [ ] Weapons attach to correct hands with correct grip orientation
- [ ] Hit frames deal damage once per swing
- [ ] Lantern light flickers warmly; chest/door interact once correctly
- [ ] No pink materials, no missing textures, no broken skeletons
- [ ] Only then update `Docs/ASSET_REGISTRY.csv` Integration → `Tested`

## 9. Performance notes

- Characters ~5–7k tris, props 32–1k tris — well within budget. No LODs needed at this scale; add only if draw calls exceed ~300 in a scene.
- KayKit atlas textures are 1024px (downsample to 512/256 for mobile). Poly Haven 8K textures (when added) must be downsampled to 1–2K.
- Use `ObjectPool` for hit VFX/pickups. Prefer GPU instancing for repeated rocks/grass if scattering hundreds.

## Corrections / safe import path (takes precedence over assumptions above)

1. Create a new Unity LTS project outside this checkout first. Copy `_Project` into its `Assets`. This repository does not include Unity project settings or a package manifest. Back up existing work before copying.
2. Confirm the glTFast package version supports your exact Unity version via Package Manager/documentation. It has **not** been installed or verified here. GLB import does not necessarily expose Unity ModelImporter's FBX **Rig** tab or a usable Humanoid Avatar. Prefer the original FBX for characters and Humanoid animation workflows. If necessary create an Avatar explicitly in Unity or work on a Blender conversion copy; preserve source GLBs.
3. Configure each character FBX Avatar from its own skeleton. Set **Bake Into Pose** for XZ when using code-driven movement; leave XZ root motion unbaked only for an explicitly root-motion-driven controller. Test every clip; body height is unknown until measured in-scene.
4. For Mixamo, do not re-auto-rig an already skinned KayKit character without a demonstrated need. Import Mixamo source motion as Humanoid using its own valid source Avatar, then retarget to the target character's Humanoid Animator. “Copy From Other Avatar” is only appropriate for identical skeleton hierarchies, not unrelated Mixamo/KayKit rigs.
5. Do not assume stock Standard shaders support vertex colors. Use the importer-generated compatible material or a tested vertex-color shader for the chosen render pipeline. Check embedded/external materials per file. Modular grid dimensions, body heights and textures above are estimates pending import.
6. Assign each `WeaponAttachment.socket` explicitly in the Inspector; no runtime bone search is required. Attach `AnimationEventHandler` to the **same GameObject as the Animator** that receives clip events. Assign the handler to `CombatHitbox`. HeavyAttack, DodgeX and DodgeY parameters must also exist. Configure damage explicitly; WeaponData values are not automatically bound to CombatHitbox.
7. A doorway is not a moving door leaf. Build a separate leaf/pivot and collider. Lantern-head extraction/custom staff assembly requires mesh editing on a copy, not scaling a whole standing post into a handheld prop.
8. Ignore numerical draw-call thresholds in earlier notes: profile actual target hardware. Choose LODs, instancing and pooling from measured budgets, not a universal draw-call count.
9. The editor validator checks active loaded scene objects only. It does not prove prefab validity, visual quality or gameplay correctness. Scripts remain uncompiled in Unity.

# Lantern Vale — Mixamo Download Checklist (manual, login required)

> **Why manual?** Mixamo requires an Adobe ID login and per-clip downloads. It cannot be automated, and **raw Mixamo FBX files must never be committed to a public repo** (Adobe terms prohibit redistributing raw character/animation files). Keep downloads in a **local-only folder** (gitignored — see `.gitignore`).

## Account

1. Go to https://www.mixamo.com/ and sign in with a **personal Adobe ID** (Enterprise/Federated IDs and China country-code accounts cannot access Mixamo; no Creative Cloud subscription needed).
2. License (verified 2026-12-07 from Adobe's Mixamo FAQ): royalty-free for personal, commercial, and non-profit projects including video games; no credit required; **no redistribution of raw files**; no ML training use. Re-check the FAQ before shipping — Adobe calls this a technology preview.

## What to download (FBX for Unity, Humanoid)

Upload your KayKit character (bind pose, FBX with embedded media) once for auto-rigging, then download each clip **Without Skin** (same skeleton). For the base character, download **With Skin** once.

| # | Clip (Mixamo search) | Fills gap | Priority |
|---|---|---|---|
| 1 | Sprint / Running Fast | KayKit has Running but no Sprint | **Must** |
| 2 | Parry / Deflect | KayKit has Block but no Parry | **Must** |
| 3 | Heavy Attack (sword) | Heavy variant beyond KayKit 2H set | High |
| 4 | Falling / Falling To Ground | KayKit has Jump but no Fall | High |
| 5 | Boss Attack / Overhead Smash | Boss kit (pair with Quaternius monster) | High |
| 6 | Execution / Finishing Move | Boss execution (no free alternative) | High |
| 7 | Stagger / Stumble | Enemy stagger reactions | Medium |
| 8 | Idle (sword, alert) | Combat idle variant | Medium |

Also download: **Idle, Walking, Running** as backups only if KayKit clips fail retargeting tests — KayKit's embedded set is preferred (same rig, no retarget risk).

## Import steps (per clip)

1. Import base character FBX → Rig = **Humanoid** → Configure Avatar → green → Apply.
2. Import each clip FBX → Rig = **Humanoid** → Avatar = **copy from base** (do not create a new avatar per clip).
3. Add clips to the Animator Controller (§5 of `Docs/UNITY_IMPORT_GUIDE.md`).
4. Test each clip on the actual character before approving. Not every Mixamo clip retargets cleanly to every KayKit rig — reject clips with foot sliding, hand distortion, or root drift.

## Storage

- Local folder: `Assets/_Project/Animations/Mixamo_Local/` (gitignored). Do not commit.
- Record each downloaded clip (name, date, Mixamo URL) in `Docs/ASSET_REGISTRY.csv` as a new row with Integration = `Downloaded`, then `Tested` after §8 of the import guide.

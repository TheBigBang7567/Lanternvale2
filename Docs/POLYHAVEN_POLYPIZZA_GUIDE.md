# Lantern Vale — Poly Haven & Poly Pizza Guides (API / manual)

## Poly Haven (CC0 — textures, HDRI, rocks)

**License (verified 2026-12-07):** All Poly Haven assets are **CC0** — free for any purpose including commercial, no credit required, redistribution allowed. Source: https://polyhaven.com/license

**Why not downloaded yet:** `dl.polyhaven.org` / `api.polyhaven.com` are unreachable from the acquisition sandbox. Download on your own machine:

### Option A — Website (simplest)

1. Browse https://polyhaven.com/ → pick assets below → download at **1K/2K** (never 8K for Unity).
2. Import PNG/JPG textures as Standard material maps; HDR as Skybox material.

### Option B — Public API (bulk, free, no key)

```bash
# List assets (requires a unique User-Agent header)
curl -H "User-Agent: LanternValeAssetTool/1.0" https://api.polyhaven.com/assets

# Get download URLs for one asset (example: forest HDRI)
curl -H "User-Agent: LanternValeAssetTool/1.0" https://api.polyhaven.com/files/<asset_id>
```

API terms: free for commercial use; if you surface Poly Haven content **via the live API** in your product, show a "Powered by Poly Haven" credit. Downloaded CC0 files themselves need no credit.

### Recommended picks for Lantern Vale

| Asset type | Search terms | Use |
|---|---|---|
| HDRI | `forest`, `night`, `moonlight`, `fog` | Skybox + fog/lighting reference (cool ambient) |
| Texture | `moss`, `forest floor`, `rock`, `stone`, `bark` | Ground/rock detail (downsample to 1–2K) |
| Model | `rock`, `mossy rock`, `tree stump` | Environmental rocks (verify low-poly; reject photoreal high-poly) |

**Art-direction warning:** Poly Haven textures are photoscanned (8K). They need a stylization pass (tint, roughness boost, downsample) to match the low-poly look. Use them for ground/rock detail only — never for characters.

---

## Poly Pizza (per-model CC0 / CC-BY)

**License:** Per-model. **CC0** = no credit. **CC-BY 4.0** = must credit creator as `"Title" by Username (poly.pizza) CC-BY 4.0`. Always check the `Licence` field per model.

**Why not downloaded yet:** API requires a free account key (https://poly.pizza/settings/api); CDN unreachable from sandbox.

### API workflow

```python
import requests
headers = {"X-Auth-Token": "<your free key>"}
# Search CC0 only, low tricount, animated if needed
r = requests.get("https://api.poly.pizza/v1/search/shrine",
                 headers=headers, params={"limit": 12, "format": "glb", "tricount": "0-5000"})
for m in r.json()["results"]:
    print(m["Title"], m["Licence"], m["Download"])  # Download = direct .glb URL (no auth needed)
```

### Rules

- Prefer **CC0** models; if you use CC-BY, record creator + title in `Docs/ASSET_REGISTRY.csv` and `Docs/THIRD_PARTY_NOTICES.md`.
- Verify scale on import (Google Poly archive models have arbitrary scale — set target size in metres).
- Use as a **supplement** (shrine props, collectibles), not a primary source. Primary sources remain KayKit/Kenney/Quaternius.

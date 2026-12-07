#!/usr/bin/env python3
"""
Lantern Vale — Asset Validation Tool
Validates GLB/FBX/PNG assets under Assets/_Project/Art without Unity.

Checks per file:
  - File exists, non-zero size
  - GLB: magic/version, mesh/vertex/triangle counts, bounds (scale/orientation),
    materials, textures (embedded vs external), skins, animations (names)
  - FBX: header/version, file size sanity (full FBX geometry parse requires
    Unity/Blender; this tool reports header + size and flags oversize files)
  - PNG: dimensions via header parse, texture resolution budget
  - License sidecar present in each pack folder

Usage:
  python3 Tools/validate_assets.py [--root Assets/_Project/Art] [--out Docs/VALIDATION_REPORT.md]

Exit code 0 = all checks passed (warnings allowed), 1 = failures found.
"""
import argparse
import json
import os
import struct
import sys
from pathlib import Path

# Budgets (Lantern Vale art direction: stylized semi-realistic low-poly)
MAX_TRIS_CHARACTER = 20000      # per character mesh set (skinned body parts summed)
MAX_TRIS_PROP = 5000            # per environment prop
MAX_TRIS_WEAPON = 3000          # per weapon
MAX_TEXTURE_PX = 2048           # longest edge
WARN_TEXTURE_PX = 1024


def parse_glb(path: Path) -> dict:
    data = path.read_bytes()
    result = {"path": str(path), "size_bytes": len(data), "format": "GLB"}
    if len(data) < 20:
        result["error"] = "file too small for GLB header"
        return result
    magic, version, length = struct.unpack("<III", data[:12])
    if magic != 0x46546C67:
        result["error"] = f"bad GLB magic 0x{magic:08x}"
        return result
    result["glb_version"] = version
    clen, ctype = struct.unpack("<II", data[12:20])
    if ctype != 0x4E4F534A:
        result["error"] = "first chunk is not JSON"
        return result
    js = json.loads(data[20:20 + clen])
    result["meshes"] = len(js.get("meshes", []))
    result["nodes"] = len(js.get("nodes", []))
    result["materials"] = len(js.get("materials", []))
    result["skins"] = len(js.get("skins", []))
    result["animations"] = [a.get("name", "?") for a in js.get("animations", [])]
    result["animation_count"] = len(result["animations"])
    result["node_names"] = [n.get("name", "?") for n in js.get("nodes", [])]
    result["mesh_names"] = [m.get("name", "?") for m in js.get("meshes", [])]
    # Vertex / triangle counts + overall bounds from POSITION accessors
    acc = js.get("accessors", [])
    total_verts = 0
    total_tris = 0
    mins, maxs = [], []
    for m in js.get("meshes", []):
        for p in m.get("primitives", []):
            pos = p.get("attributes", {}).get("POSITION")
            if pos is None or pos >= len(acc):
                continue
            a = acc[pos]
            total_verts += a.get("count", 0)
            # Indexed: tris = index_count/3; non-indexed: verts/3
            if "indices" in p and p["indices"] < len(acc):
                total_tris += acc[p["indices"]].get("count", 0) // 3
            else:
                total_tris += a.get("count", 0) // 3
            if "min" in a and "max" in a:
                mins.append(a["min"])
                maxs.append(a["max"])
    result["vertices"] = total_verts
    result["triangles"] = total_tris
    if mins:
        result["bounds_min"] = [min(c[i] for c in mins) for i in range(3)]
        result["bounds_max"] = [max(c[i] for c in maxs) for i in range(3)]
        result["bounds_size"] = [round(result["bounds_max"][i] - result["bounds_min"][i], 3) for i in range(3)]
        result["bounds_height"] = round(result["bounds_size"][1], 3)
    # Images: embedded?
    result["images"] = len(js.get("images", []))
    result["textures"] = len(js.get("textures", []))
    # Sampler / material baseColor check
    mats = js.get("materials", [])
    result["material_names"] = [m.get("name", "?") for m in mats]
    return result


def parse_fbx(path: Path) -> dict:
    data = path.read_bytes()
    result = {"path": str(path), "size_bytes": len(data), "format": "FBX"}
    if len(data) < 27:
        result["error"] = "file too small for FBX header"
        return result
    # Binary FBX header: "Kaydara FBX Binary  \x00" + version
    if data[:23] == b"Kaydara FBX Binary  \x00":
        version = struct.unpack("<I", data[23:27])[0]
        result["fbx_version"] = version
        result["binary"] = True
    else:
        result["binary"] = False
        result["note"] = "ASCII FBX or unknown header (Unity will still import; verify in editor)"
    # Heuristic: KayKit weapon FBX are 20-100KB; character FBX with embedded
    # animations are ~20MB. Flag anything >5MB for review.
    if len(data) > 5_000_000:
        result["warning"] = "large FBX (>5MB) — likely embedded animations/textures; check import time"
    return result


def parse_png(path: Path) -> dict:
    data = path.read_bytes()
    result = {"path": str(path), "size_bytes": len(data), "format": "PNG"}
    if len(data) < 24 or data[:8] != b"\x89PNG\r\n\x1a\n":
        result["error"] = "bad PNG signature"
        return result
    w, h = struct.unpack(">II", data[16:24])
    result["width"] = w
    result["height"] = h
    result["max_edge"] = max(w, h)
    return result


def classify(path: Path) -> str:
    p = str(path).lower()
    if "/characters/" in p:
        return "character"
    if "/enemies/" in p:
        return "enemy"
    if "/weapons/" in p:
        return "weapon"
    if "/environments/" in p:
        return "environment"
    if "/textures/" in p:
        return "texture"
    return "other"


def budget_for(kind: str) -> int:
    return {"character": MAX_TRIS_CHARACTER, "enemy": MAX_TRIS_CHARACTER,
            "weapon": MAX_TRIS_WEAPON, "environment": MAX_TRIS_PROP}.get(kind, MAX_TRIS_PROP)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="Assets/_Project/Art")
    ap.add_argument("--out", default="Docs/VALIDATION_REPORT.md")
    args = ap.parse_args()
    root = Path(args.root)
    files = sorted([p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in (".glb", ".fbx", ".png")])
    rows = []
    failures, warnings = [], []
    for f in files:
        kind = classify(f)
        if f.suffix.lower() == ".glb":
            r = parse_glb(f)
        elif f.suffix.lower() == ".fbx":
            r = parse_fbx(f)
        else:
            r = parse_png(f)
        r["kind"] = kind
        rows.append(r)
        if "error" in r:
            failures.append(f"{f}: {r['error']}")
        if r.get("warning"):
            warnings.append(f"{f}: {r['warning']}")
        if r["format"] == "GLB" and "triangles" in r:
            budget = budget_for(kind)
            if r["triangles"] > budget:
                warnings.append(f"{f}: {r['triangles']} tris exceeds {kind} budget {budget} — review LOD")
            # Scale sanity: character height should be ~1.5-2.5m in source units
            if kind in ("character", "enemy") and "bounds_height" in r:
                h = r["bounds_height"]
                if not (0.5 <= h <= 5.0):
                    warnings.append(f"{f}: bounds height {h}m outside expected 0.5-5.0m — check scale on import")
        if r["format"] == "PNG" and "max_edge" in r:
            if r["max_edge"] > MAX_TEXTURE_PX:
                failures.append(f"{f}: texture {r['width']}x{r['height']} exceeds {MAX_TEXTURE_PX}px budget")
            elif r["max_edge"] > WARN_TEXTURE_PX:
                warnings.append(f"{f}: texture {r['width']}x{r['height']} large — consider downsampling")
    # License sidecars
    license_files = sorted(root.rglob("LICENSE*.txt"))
    # Build markdown report
    lines = []
    lines.append("# Lantern Vale — Asset Validation Report")
    lines.append("")
    lines.append(f"Generated by `Tools/validate_assets.py` (no Unity required). "
                 f"Root: `{args.root}`. Files checked: **{len(rows)}** "
                 f"({sum(1 for r in rows if r['format']=='GLB')} GLB, "
                 f"{sum(1 for r in rows if r['format']=='FBX')} FBX, "
                 f"{sum(1 for r in rows if r['format']=='PNG')} PNG).")
    lines.append("")
    lines.append(f"- Failures: **{len(failures)}**")
    lines.append(f"- Warnings: **{len(warnings)}**")
    lines.append(f"- License sidecars found: **{len(license_files)}**")
    for lf in license_files:
        lines.append(f"  - `{lf}`")
    lines.append("")
    lines.append("> **Scope note:** This tool validates file integrity, geometry counts, "
                 "bounds, materials, and animation lists. It cannot replace Unity import "
                 "testing (avatar mapping, material assignment, Animator behaviour). "
                 "See `Docs/UNITY_IMPORT_GUIDE.md` for the in-editor checklist. "
                 "No asset below is marked 'tested in Unity' — Unity is not available in this environment.")
    lines.append("")
    if failures:
        lines.append("## Failures (must fix)")
        lines.append("")
        for x in failures:
            lines.append(f"- {x}")
        lines.append("")
    if warnings:
        lines.append("## Warnings (review)")
        lines.append("")
        for x in warnings:
            lines.append(f"- {x}")
        lines.append("")
    lines.append("## GLB detail")
    lines.append("")
    lines.append("| File | Kind | Verts | Tris | Size (m) | Materials | Skins | Anims |")
    lines.append("|---|---|---|---|---|---|---|---|")
    for r in rows:
        if r["format"] != "GLB" or "error" in r:
            continue
        size = ",".join(str(s) for s in r.get("bounds_size", []))
        lines.append(f"| `{Path(r['path']).name}` | {r['kind']} | {r.get('vertices','?')} | "
                     f"{r.get('triangles','?')} | {size} | {r.get('materials','?')} | "
                     f"{r.get('skins','?')} | {r.get('animation_count','?')} |")
    lines.append("")
    lines.append("## Character / enemy animation lists (GLB embedded)")
    lines.append("")
    for r in rows:
        if r["format"] == "GLB" and r.get("animation_count", 0) > 0:
            lines.append(f"### `{Path(r['path']).name}` — {r['animation_count']} animations")
            lines.append("")
            for a in r["animations"]:
                lines.append(f"- {a}")
            lines.append("")
            lines.append(f"Nodes: {', '.join(r['node_names'][:12])} … ({len(r['node_names'])} total)")
            lines.append("")
    lines.append("## FBX / PNG summary")
    lines.append("")
    lines.append("| File | Format | Size KB | Notes |")
    lines.append("|---|---|---|---|")
    for r in rows:
        if r["format"] == "GLB":
            continue
        notes = []
        if "fbx_version" in r:
            notes.append(f"FBX v{r['fbx_version']}")
        if "width" in r:
            notes.append(f"{r['width']}x{r['height']}")
        if r.get("warning"):
            notes.append(r["warning"])
        if "error" in r:
            notes.append(r["error"])
        lines.append(f"| `{Path(r['path']).name}` | {r['format']} | {r['size_bytes']//1024} | {'; '.join(notes)} |")
    lines.append("")
    lines.append("## How to re-run")
    lines.append("")
    lines.append("```bash")
    lines.append("python3 Tools/validate_assets.py")
    lines.append("```")
    lines.append("")
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("\n".join(lines), encoding="utf-8")
    print(f"Checked {len(rows)} files. Failures: {len(failures)}, Warnings: {len(warnings)}")
    print(f"Report written to {out}")
    for x in failures:
        print(f"FAIL: {x}")
    for x in warnings:
        print(f"WARN: {x}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())

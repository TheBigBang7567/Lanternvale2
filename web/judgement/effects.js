import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder.js";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial.js";
import { Color3 } from "@babylonjs/core/Maths/math.color.js";

/** Fixed-size reusable visual set; no per-frame particle creation or global timeScale. */
export class ExecutionEffects {
  constructor(scene, light, ambient, sound) {
    this.light = light;
    this.ambient = ambient;
    this.sound = sound;
    this.material = new StandardMaterial("judgement amber", scene);
    this.material.emissiveColor = new Color3(1, 0.55, 0.12);
    this.material.disableLighting = true;
    this.material.alpha = 0.7;
    this.rings = Array.from({ length: 3 }, (_, i) => {
      const m = MeshBuilder.CreateTorus(
        "judgement energy " + i,
        { diameter: 1, thickness: 0.025, tessellation: 40 },
        scene,
      );
      m.material = this.material;
      m.isPickable = false;
      m.setEnabled(false);
      return m;
    });
    this.trails = Array.from({ length: 2 }, (_, i) => {
      const m = MeshBuilder.CreateBox(
        "judgement trail " + i,
        { width: 0.04, height: 0.05, depth: 1.5 },
        scene,
      );
      m.material = this.material;
      m.isPickable = false;
      m.setEnabled(false);
      return m;
    });
  }
  begin() {
    this.before = {
      intensity: this.light.intensity,
      ambient: this.ambient.intensity,
    };
    this.rings.forEach((m) => m.setEnabled(true));
  }
  cue(stage) {
    if (stage === "manifestation") this.sound(180);
    if (stage === "resistance") this.sound(115);
    if (stage === "strike") this.sound(65);
  }
  update(player, boss, stage, p, style, reducedMotion) {
    if (!this.before) return;
    const resolving = stage === "resolution" || stage === "complete";
    const fade = resolving ? Math.max(0, (1 - p) / 0.21) : Math.min(1, p * 4);
    this.material.alpha = 0.65 * fade;
    this.light.intensity =
      this.before.intensity + fade * (stage === "strike" ? 6 : 2);
    this.ambient.intensity = this.before.ambient * (1 - 0.15 * fade);
    for (const [i, ring] of this.rings.entries()) {
      ring.position.copyFrom(player.position);
      ring.position.y = 0.12 + i * 0.35;
      ring.scaling.setAll(1 + p * (i + 1));
      if (!reducedMotion) ring.rotation.z = Math.sin(p * 6 + i) * 0.2;
    }
    for (const [i, trail] of this.trails.entries()) {
      trail.setEnabled(
        !reducedMotion &&
          ["manifestation", "resistance", "strike"].includes(stage),
      );
      trail.position
        .copyFrom(player.position)
        .addInPlace(boss.position.subtract(player.position).scale(0.5));
      trail.position.y = 1 + i * 0.12;
      trail.rotation.y =
        Math.atan2(
          boss.position.x - player.position.x,
          boss.position.z - player.position.z,
        ) + (style === "paired-arcs" ? (i ? -0.35 : 0.35) : 0);
      trail.rotation.z =
        style === "overhead"
          ? Math.PI / 2
          : style === "lantern-spiral"
            ? p * 6
            : 0;
    }
  }
  restore() {
    this.rings.forEach((m) => m.setEnabled(false));
    this.trails.forEach((m) => m.setEnabled(false));
    if (this.before) {
      this.light.intensity = this.before.intensity;
      this.ambient.intensity = this.before.ambient;
      this.before = null;
    }
  }
  dispose() {
    this.restore();
    [...this.rings, ...this.trails].forEach((m) => m.dispose());
    this.material.dispose();
  }
}

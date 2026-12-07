import { Vector3 } from "@babylonjs/core/Maths/math.vector.js";

export class ExecutionCameraDirector {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;
  }
  begin(player, boss, side) {
    const c = this.camera;
    this.before = {
      alpha: c.alpha,
      beta: c.beta,
      radius: c.radius,
      target: c.target.clone(),
      lower: c.lowerRadiusLimit,
    };
    this.player = player;
    this.boss = boss;
    this.side = side;
    c.detachControl();
    c.lowerRadiusLimit = 1.8;
    c.inertialAlphaOffset = c.inertialBetaOffset = c.inertialRadiusOffset = 0;
  }
  update(stage, progress, reducedMotion) {
    if (!this.before) return;
    const c = this.camera,
      mid = Vector3.Lerp(this.player.position, this.boss.position, 0.55).add(
        new Vector3(0, 0.9, 0),
      );
    c.target.copyFrom(mid);
    if (reducedMotion) {
      c.radius = 5.5;
      c.beta = 1.12;
      return;
    }
    const heading = Math.atan2(
      this.player.position.z - this.boss.position.z,
      this.player.position.x - this.boss.position.x,
    );
    const impact = stage === "strike" || stage === "resolution";
    const alpha =
      heading +
      this.side * (impact ? 0.6 : 0.95) +
      Math.sin(progress * Math.PI) * 0.1;
    c.alpha += (alpha - c.alpha) * 0.12;
    c.beta += ((impact ? 1.3 : 1.05) - c.beta) * 0.1;
    c.radius += ((impact ? 3.4 : 4.8) - c.radius) * 0.1;
  }
  restore(attach = true) {
    if (!this.before) return;
    const c = this.camera,
      b = this.before;
    this.before = null;
    c.alpha = b.alpha;
    c.beta = b.beta;
    c.radius = b.radius;
    c.target.copyFrom(b.target);
    c.lowerRadiusLimit = b.lower;
    c.inertialAlphaOffset = c.inertialBetaOffset = c.inertialRadiusOffset = 0;
    if (attach) c.attachControl(this.canvas, true);
  }
}

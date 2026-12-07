import { Vector3 } from "@babylonjs/core/Maths/math.vector.js";
import { Ray } from "@babylonjs/core/Culling/ray.js";
import { ExecutionSystem } from "./execution-system.js";
import { ExecutionAnimationDriver } from "./animation-driver.js";
import { ExecutionCameraDirector } from "./camera-director.js";
import { ExecutionEffects } from "./effects.js";
import { JudgementPresentation } from "./presentation.js";
import { DefeatService } from "./defeat-service.js";

/** Flat-arena training adapter, NOT a production giant-avian contact solver. */
export function createTrainingJudgement({
  scene,
  camera,
  canvas,
  player,
  boss,
  light,
  ambient,
  ignoreMeshes,
  getState,
  settings,
  hooks,
}) {
  const animation = new ExecutionAnimationDriver(),
    director = new ExecutionCameraDirector(camera, canvas),
    effects = new ExecutionEffects(scene, light, ambient, hooks.sound),
    defeat = new DefeatService();
  let reserved = null,
    savedPosition = null,
    savedRotation = null;
  const ui = new JudgementPresentation(hooks.pause, () => {
    const run = system.active;
    if (run?.stage === "resolution") system.marker(run.id, "complete");
  });
  function unobstructed(from, to) {
    const delta = to.subtract(from),
      length = delta.length();
    if (length < 0.001) return true;
    const ray = new Ray(
      from.add(new Vector3(0, 0.85, 0)),
      delta.normalize(),
      length,
    );
    return !scene.pickWithRay(
      ray,
      (mesh) =>
        mesh.isEnabled() &&
        mesh.isPickable &&
        !ignoreMeshes.includes(mesh) &&
        mesh !== player.root &&
        mesh !== boss.root &&
        !mesh.isDescendantOf(player.root) &&
        !mesh.isDescendantOf(boss.root),
    )?.hit;
  }
  function anchor() {
    const delta = player.root.position.subtract(boss.root.position);
    delta.y = 0;
    if (delta.lengthSquared() < 0.001) return null;
    return boss.root.position.add(delta.normalize().scale(1.5));
  }
  function snapshot(profile) {
    const state = getState(),
      point = anchor();
    return {
      ...state,
      direction: "front",
      distance: Vector3.Distance(player.root.position, boss.root.position),
      animationsReady: !!profile && animation.ready(player, boss, profile),
      safeAnchor:
        !!point &&
        Math.hypot(point.x, point.z) < 9.6 &&
        unobstructed(player.root.position, point),
      clearLine: unobstructed(player.root.position, boss.root.position),
    };
  }
  const system = new ExecutionSystem({
    reserve(run) {
      if (reserved !== null) return false;
      reserved = run.id;
      return true;
    },
    spend: hooks.spend,
    refund: hooks.refund,
    begin(run) {
      const point = anchor();
      if (!point) return false;
      savedPosition = player.root.position.clone();
      savedRotation = player.root.rotation.clone();
      director.begin(player.root, boss.root, run.profile.cameraSide);
      effects.begin();
      player.root.position.copyFrom(point);
      const delta = boss.root.position.subtract(point);
      player.root.rotation.y = Math.atan2(delta.x, delta.z);
      player.active = null;
      boss.active = null;
      hooks.begin(run);
      ui.begin(run.profile);
      animation.play(player, boss, run, (id, name) => system.marker(id, name));
      return true;
    },
    valid(run) {
      const s = getState();
      return (
        reserved === run.id &&
        !player.root.isDisposed() &&
        !boss.root.isDisposed() &&
        player.root.isEnabled() &&
        boss.root.isEnabled() &&
        s.player.alive &&
        s.target.instanceId === run.instanceId &&
        (run.committed || s.target.alive)
      );
    },
    commit(run) {
      if (
        !unobstructed(player.root.position, boss.root.position) ||
        Vector3.Distance(player.root.position, boss.root.position) >
          run.profile.range
      )
        return false;
      return defeat.commit(run.instanceId, () => hooks.commit(run));
    },
    present(stage, run) {
      ui.cue(stage);
      effects.cue(stage);
      if (stage === "resistance")
        animation.react(boss, run.profile.bossResistanceClip, run);
      if (stage === "strike") {
        animation.react(boss, run.profile.bossDeathClip, run);
        hooks.impact(run);
      }
    },
    update(run, dt) {
      const reduced = settings().reducedMotion;
      animation.update(reduced);
      director.update(run.stage, animation.progress, reduced);
      effects.update(
        player.root,
        boss.root,
        run.stage,
        animation.progress,
        run.profile.trail,
        reduced,
      );
      ui.progress(animation.progress);
    },
    cleanup(run) {
      animation.dispose();
      effects.restore();
      director.restore(hooks.canAttachCamera());
      if (!run.committed && savedPosition) {
        player.root.position.copyFrom(savedPosition);
        player.root.rotation.copyFrom(savedRotation);
      }
      savedPosition = savedRotation = null;
      ui.finish(run.committed);
    },
    release() {
      reserved = null;
    },
    finished: hooks.finished,
  });
  return {
    system,
    snapshot,
    availability(profile) {
      return system.availability(snapshot(profile), profile);
    },
    request(profile) {
      return system.request(snapshot(profile), profile);
    },
    tick(now, dt, profile) {
      system.tick(now, dt);
      ui.tick(dt);
      ui.available(
        !system.active &&
          system.availability(snapshot(profile), profile).allowed,
        settings().bindings.judgment,
      );
    },
    cancel(reason) {
      system.cancel(reason);
      ui.clearResult();
    },
    dispose() {
      system.cancel("scene-disposal");
      animation.dispose();
      effects.dispose();
      ui.dispose();
    },
  };
}

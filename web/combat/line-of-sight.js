import { Ray } from "@babylonjs/core/Culling/ray.js";
import { Vector3 } from "@babylonjs/core/Maths/math.vector.js";

/** Torso ray for melee only, not a character collision or swept weapon solver. */
export function hasMeleeLineOfSight(scene, attacker, target, ignored = []) {
  const origin = attacker.position.add(new Vector3(0, 1, 0));
  const end = target.position.add(new Vector3(0, 1, 0));
  const direction = end.subtract(origin),
    length = direction.length();
  if (length < 0.001) return true;
  const hit = scene.pickWithRay(
    new Ray(origin, direction.normalize(), length),
    (mesh) =>
      mesh.isEnabled() &&
      mesh.isVisible &&
      mesh.visibility > 0 &&
      mesh.isPickable &&
      mesh.metadata?.combatOccluder !== false &&
      !ignored.includes(mesh) &&
      mesh !== attacker &&
      mesh !== target &&
      !mesh.isDescendantOf(attacker) &&
      !mesh.isDescendantOf(target),
  );
  return !hit?.hit;
}

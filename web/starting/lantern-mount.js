import { Vector3 } from "@babylonjs/core/Maths/math.vector.js";

/** One shared socket on the actual imported hips node; explicit root fallback for other rigs. */
export const hipSocket = Object.freeze({ x: 0.33, y: -0.03, z: -0.06 });
export function mountHipLantern(lantern, actor) {
  const hips = actor.getDescendants().find((node) => node.name === "hips");
  if (hips) {
    hips.computeWorldMatrix(true);
    const scale = new Vector3(),
      rotation = undefined,
      translation = undefined;
    hips.getWorldMatrix().decompose(scale, rotation, translation);
    lantern.parent = hips;
    lantern.scaling.set(
      1 / Math.abs(scale.x),
      1 / Math.abs(scale.y),
      1 / Math.abs(scale.z),
    );
    lantern.position.set(
      hipSocket.x / Math.abs(scale.x),
      hipSocket.y / Math.abs(scale.y),
      hipSocket.z / Math.abs(scale.z),
    );
  } else {
    lantern.parent = actor;
    lantern.scaling.setAll(1);
    lantern.position.set(hipSocket.x, 0.86, hipSocket.z);
  }
  lantern.rotation.setAll(0);
  lantern.metadata = {
    ...lantern.metadata,
    mount: hips ? "imported-hips" : "root-fallback",
  };
  return lantern;
}
export function lanternWorldPosition(lantern) {
  lantern.computeWorldMatrix(true);
  return lantern.getAbsolutePosition().add(new Vector3(0, 0.03, 0));
}

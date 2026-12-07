import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader.js";
import treeUrl from "../../Assets/_Project/Art/Environments/Kenney/Nature/tree_oak.glb?url";
import rockUrl from "../../Assets/_Project/Art/Environments/Kenney/Nature/rock_largeA.glb?url";
import grassUrl from "../../Assets/_Project/Art/Environments/Kenney/Nature/grass_large.glb?url";
import shrubUrl from "../../Assets/_Project/Art/Environments/Kenney/Nature/plant_bushLarge.glb?url";
import mossUrl from "../../Assets/_Project/Art/Environments/Kenney/Nature/hanging_moss.glb?url";

/** Decorative instances stay outside the central traversal strip. No hidden collision claims. */
export async function enrichForgottenPath(scene) {
  const vegetation = [];
  for (const [url, count, kind] of [
    [treeUrl, 18, "tree"],
    [rockUrl, 10, "rock"],
    [mossUrl, 5, "moss"],
    [grassUrl, 12, "grass"],
    [shrubUrl, 6, "shrub"],
  ]) {
    const result = await SceneLoader.ImportMeshAsync("", "", url, scene);
    const source = result.meshes[0],
      scale = source.scaling.clone();
    for (let i = 0; i < count; i++) {
      const node =
        i === 0 ? source : source.clone("forgotten " + kind + " " + i);
      const angle = i * 2.399,
        radius =
          kind === "tree"
            ? 10 + i * 0.3
            : kind === "rock"
              ? 7 + i * 0.35
              : kind === "grass" || kind === "shrub"
                ? 10.6 + (i % 3) * 0.6
                : 9;
      node.position.set(
        Math.sin(angle) * radius,
        kind === "moss" ? 2 : 0,
        Math.cos(angle) * radius,
      );
      node.scaling
        .copyFrom(scale)
        .scaleInPlace(kind === "tree" ? 2.4 : kind === "moss" ? 2 : 1.5);
      node.rotation.y = angle;
      for (const mesh of node.getChildMeshes())
        mesh.metadata = { ...mesh.metadata, combatOccluder: kind === "rock" };
      if (kind !== "rock") vegetation.push({ node, phase: i });
    }
  }
  let time = 0;
  scene.onBeforeRenderObservable.add(() => {
    if (scene.metadata?.reducedMotion || !scene.animationsEnabled) return;
    time += Math.min(0.05, scene.getEngine().getDeltaTime() / 1000);
    for (const item of vegetation)
      item.node.rotation.z = Math.sin(time * 0.35 + item.phase) * 0.009;
  });
}

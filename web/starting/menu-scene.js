import { mountHipLantern } from "./lantern-mount.js";
import { Scene } from "@babylonjs/core/scene.js";
import { Color3 } from "@babylonjs/core/Maths/math.color.js";
import { Color4 } from "@babylonjs/core/Maths/math.color.js";
import { Vector3 } from "@babylonjs/core/Maths/math.vector.js";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera.js";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight.js";
import { PointLight } from "@babylonjs/core/Lights/pointLight.js";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder.js";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial.js";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader.js";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode.js";
import { GlowLayer } from "@babylonjs/core/Layers/glowLayer.js";
import heroUrl from "../../Assets/_Project/Art/Characters/KayKit/Adventurers/Rogue_Hooded.glb?url";
import treeUrl from "../../Assets/_Project/Art/Environments/Kenney/Nature/tree_oak.glb?url";
import rockUrl from "../../Assets/_Project/Art/Environments/Kenney/Nature/rock_largeA.glb?url";

export function addFireflies(scene, center = Vector3.Zero(), count = 35) {
  const mat = new StandardMaterial("firefly gold", scene);
  mat.emissiveColor = new Color3(0.8, 0.58, 0.19);
  mat.disableLighting = true;
  const flies = Array.from({ length: count }, (_, i) => {
    const mesh = MeshBuilder.CreateSphere(
      "firefly",
      { diameter: 0.027, segments: 3 },
      scene,
    );
    mesh.material = mat;
    mesh.isPickable = false;
    return {
      mesh,
      x: center.x + Math.sin(i * 12.35) * 9,
      z: center.z + Math.cos(i * 7.83) * 8,
      phase: i * 1.73,
    };
  });
  let t = 0;
  const observer = scene.onBeforeRenderObservable.add(() => {
    t += scene.metadata?.reducedMotion
      ? 0
      : Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
    for (const f of flies) {
      f.mesh.position.set(
        f.x + Math.sin(t * 0.3 + f.phase) * 0.6,
        0.6 + Math.sin(t * 0.5 + f.phase) * 0.4 + (f.phase % 2),
        f.z + Math.cos(t * 0.2 + f.phase) * 0.5,
      );
      f.mesh.visibility = 0.4 + Math.sin(t + f.phase) * 0.3;
    }
  });
  return () => {
    scene.onBeforeRenderObservable.remove(observer);
    flies.forEach((f) => f.mesh.dispose());
    mat.dispose();
  };
}
export async function createMenuScene(engine) {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.015, 0.035, 0.04, 1);
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.045;
  scene.fogColor = new Color3(0.035, 0.075, 0.08);
  const camera = new ArcRotateCamera(
    "menu camera",
    -1.15,
    1.18,
    7,
    new Vector3(-0.35, 1, 0),
    scene,
  );
  const ambient = new HemisphericLight(
    "forest blue",
    new Vector3(0, 1, 0),
    scene,
  );
  ambient.intensity = 0.6;
  ambient.diffuse = new Color3(0.35, 0.57, 0.63);
  ambient.groundColor = new Color3(0.05, 0.08, 0.08);
  const stone = new StandardMaterial("mossy stone", scene);
  stone.diffuseColor = new Color3(0.15, 0.21, 0.2);
  stone.specularColor = Color3.Black();
  const ground = MeshBuilder.CreateGround(
    "forgotten forest floor",
    { width: 65, height: 65 },
    scene,
  );
  ground.material = stone;
  const hero = await SceneLoader.ImportMeshAsync("", "", heroUrl, scene);
  for (const mesh of hero.meshes)
    if (
      [
        "Knife",
        "Knife_Offhand",
        "1H_Crossbow",
        "2H_Crossbow",
        "Throwable",
      ].includes(mesh.name)
    )
      mesh.setEnabled(false);
  const actor = new TransformNode("menu wanderer", scene);
  hero.meshes[0].parent = actor;
  const bounds = hero.meshes[0].getHierarchyBoundingVectors(true),
    scale = 2.15 / (bounds.max.y - bounds.min.y);
  hero.meshes[0].scaling.scaleInPlace(scale);
  hero.meshes[0].position.y = -bounds.min.y * scale;
  actor.position.set(1.4, 0, 0);
  actor.rotation.y = Math.PI - 0.5;
  hero.animationGroups.forEach((g) => g.stop());
  hero.animationGroups.find((g) => g.name === "Idle")?.start(true, 0.8);
  const gold = new StandardMaterial("ancient lantern flame", scene);
  gold.emissiveColor = new Color3(1, 0.64, 0.21);
  gold.diffuseColor = new Color3(0.9, 0.65, 0.2);
  const cage = new StandardMaterial("lantern bronze", scene);
  cage.diffuseColor = new Color3(0.24, 0.15, 0.06);
  const held = new TransformNode("ancient lantern assembly", scene);
  mountHipLantern(held, actor);
  const flame = MeshBuilder.CreateSphere(
    "flame",
    { diameter: 0.15, segments: 8 },
    scene,
  );
  flame.parent = held;
  flame.material = gold;
  for (const y of [-0.14, 0.14]) {
    const cap = MeshBuilder.CreateCylinder(
      "bronze lantern cap",
      { height: 0.04, diameter: 0.22, tessellation: 6 },
      scene,
    );
    cap.parent = held;
    cap.position.y = y;
    cap.material = cage;
  }
  for (let i = 0; i < 4; i++) {
    const bar = MeshBuilder.CreateCylinder(
      "lantern rib",
      { height: 0.3, diameter: 0.018, tessellation: 4 },
      scene,
    );
    bar.parent = held;
    bar.position.set(
      Math.sin((i * Math.PI) / 2) * 0.1,
      0,
      Math.cos((i * Math.PI) / 2) * 0.1,
    );
    bar.material = cage;
  }
  const light = new PointLight(
    "ancient light",
    new Vector3(0.9, 1.4, -0.4),
    scene,
  );
  light.diffuse = new Color3(1, 0.62, 0.23);
  light.intensity = 4;
  light.range = 7;
  const glow = new GlowLayer("subtle lantern bloom", scene, {
    blurKernelSize: 32,
  });
  glow.intensity = 0.4;
  // Actual low-poly source meshes rather than flat background imagery.
  for (const [url, count, offset] of [
    [treeUrl, 16, 0],
    [rockUrl, 7, 1],
  ]) {
    const result = await SceneLoader.ImportMeshAsync("", "", url, scene),
      root = result.meshes[0];
    const originalScale = root.scaling.clone();
    for (let i = 0; i < count; i++) {
      const node = i === 0 ? root : root.clone("forest instance " + i);
      const angle = i * 2.399 + offset;
      node.position.set(
        Math.sin(angle) * (5 + i * 0.35),
        0,
        Math.cos(angle) * (5 + i * 0.35) + 3,
      );
      node.scaling.copyFrom(originalScale).scaleInPlace(offset ? 1.4 : 2.5);
      node.rotation.y = angle;
    }
  }
  for (let i = 0; i < 7; i++) {
    const step = MeshBuilder.CreateBox(
      "fractured causeway",
      { width: 2, height: 0.12, depth: 0.85 },
      scene,
    );
    step.position.set(0.5, 0.04, -4 + i * 1.1);
    step.rotation.y = Math.sin(i) * 0.1;
    step.material = stone;
  }
  for (const x of [-1.3, 3.7]) {
    const pillar = MeshBuilder.CreateCylinder(
      "forgotten shrine pillar",
      { height: 3.8, diameter: 0.6, tessellation: 7 },
      scene,
    );
    pillar.position.set(x, 1.9, 2.8);
    pillar.material = stone;
  }
  const lintel = MeshBuilder.CreateBox(
    "broken shrine lintel",
    { width: 5.8, height: 0.45, depth: 0.7 },
    scene,
  );
  lintel.position.set(1.2, 3.8, 2.8);
  lintel.rotation.z = 0.04;
  lintel.material = stone;
  addFireflies(scene, new Vector3(1, 0, 0), 30);
  return {
    scene,
    camera,
    render(time, settings) {
      scene.metadata = { reducedMotion: settings.reducedMotion };
      scene.fogDensity =
        0.045 + (settings.reducedMotion ? 0 : Math.sin(time * 0.12) * 0.002);
      scene.animationsEnabled = true;
      camera.alpha =
        -1.15 + (settings.reducedMotion ? 0 : Math.sin(time * 0.08) * 0.035);
      light.position
        .copyFrom(flame.getAbsolutePosition())
        .addInPlace(new Vector3(0, 0.1, -0.25));
      light.intensity = 1.8 + Math.sin(time * 7) * 0.12;
      flame.scaling.y = 1 + Math.sin(time * 9) * 0.08;
      glow.isEnabled = settings.bloom;
      scene.render();
    },
    dispose() {
      scene.dispose();
    },
  };
}

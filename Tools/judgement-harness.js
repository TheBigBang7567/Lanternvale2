/** Development-only renderer integration fixture, not imported by the game/build. */
import {
  Engine,
  Scene,
  Vector3,
  ArcRotateCamera,
  HemisphericLight,
  PointLight,
  SceneLoader,
  TransformNode,
  MeshBuilder,
} from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
import heroUrl from "../Assets/_Project/Art/Characters/KayKit/Adventurers/Rogue_Hooded.glb?url";
import bossUrl from "../Assets/_Project/Art/Enemies/KayKit/Skeletons/Skeleton_Warrior.glb?url";
import { createTrainingJudgement } from "../web/judgement/babylon-adapter.js";
import { trainingChoreographies } from "../web/judgement/choreography.js";
const canvas = document.getElementById("canvas"),
  engine = new Engine(canvas, true),
  scene = new Scene(engine);
const camera = new ArcRotateCamera(
  "fixture",
  -1.5,
  1,
  6,
  new Vector3(0, 1, 0),
  scene,
);
camera.attachControl(canvas, true);
const ambient = new HemisphericLight("ambient", Vector3.Up(), scene),
  light = new PointLight("lantern", new Vector3(0, 1, -1), scene);
const floor = MeshBuilder.CreateGround(
  "floor",
  { width: 15, height: 15 },
  scene,
);
async function load(url, name, z) {
  const result = await SceneLoader.ImportMeshAsync("", "", url, scene);
  const root = new TransformNode(name, scene);
  result.meshes[0].parent = root;
  root.scaling.setAll(0.6);
  root.position.z = z;
  return { root, groups: result.animationGroups };
}
const player = await load(heroUrl, "player", -2),
  boss = await load(bossUrl, "boss", 0);
player.groups.forEach((g) => g.stop());
boss.groups.forEach((g) => g.stop());
let energy = 100,
  alive = true,
  serial = 0,
  commits = 0,
  lastResult = null,
  active = false,
  clock = 0,
  weapon = "daggers";
const settings = { reducedMotion: false, bindings: { judgment: "f" } };
const fixture = createTrainingJudgement({
  scene,
  camera,
  canvas,
  player,
  boss,
  light,
  ambient,
  ignoreMeshes: [floor],
  settings: () => settings,
  getState: () => ({
    now: clock,
    direction: "front",
    facingDot: 1,
    player: {
      alive: true,
      validState: !active,
      grounded: true,
      energy,
      characterId: "wanderer",
      weapon,
    },
    target: {
      alive,
      boss: true,
      bossId: "guardian-training",
      instanceId: "fixture-" + serial,
      anatomy: "humanoid-proxy",
      healthFraction: 0.1,
      grounded: true,
      staggered: true,
      postureBroken: true,
      disrupted: true,
      vulnerableUntil: clock + 2,
    },
  }),
  hooks: {
    sound() {},
    pause() {},
    canAttachCamera: () => true,
    spend(n) {
      if (energy < n) return false;
      energy -= n;
      return true;
    },
    refund(n) {
      energy += n;
    },
    begin() {
      active = true;
    },
    commit() {
      alive = false;
      commits++;
    },
    impact() {},
    finished(result) {
      active = false;
      lastResult = {
        success: result.success,
        reason: result.reason,
        committed: result.committed,
      };
    },
  },
});
const output = document.getElementById("result");
document.getElementById("start").disabled = false;
document.getElementById("start").onclick = () => {
  if (active) return;
  serial++;
  energy = 100;
  alive = true;
  commits = 0;
  lastResult = null;
  weapon = document.getElementById("weapon").value;
  player.root.position.set(0, 0, -2);
  const accepted = fixture.request(trainingChoreographies[weapon]);
  if (!accepted)
    lastResult = {
      reason: fixture.availability(trainingChoreographies[weapon]).reason,
      success: false,
    };
};
document.getElementById("abort").onclick = () =>
  fixture.cancel("fixture-cancel");
engine.runRenderLoop(() => {
  const dt = Math.min(0.05, engine.getDeltaTime() / 1000);
  clock += dt;
  fixture.tick(clock, dt, trainingChoreographies[weapon]);
  scene.render();
  output.textContent = JSON.stringify({
    ready: true,
    active,
    energy,
    commits,
    lastResult,
    error: fixture.system.lastError?.message || null,
  });
});
window.addEventListener("pagehide", () => {
  fixture.dispose();
  scene.dispose();
  engine.dispose();
});

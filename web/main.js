import "./style.css";
import './region/region.css';
import { RegionalEncounter } from './region/creature-encounter.js';
import minionUrl from '../Assets/_Project/Art/Enemies/KayKit/Skeletons/Skeleton_Minion.glb?url';
import { RegionWorld } from './region/world-manager.js';
import { RegionCameraController } from './region/camera-controller.js';
import { groundHeight,locationAt } from './region/layout.js';
// Explicit scene registrations required when avoiding Babylon's all-features barrel.
import "@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent.js";
import "@babylonjs/core/Layers/effectLayerSceneComponent.js";
import {
  canCommitAction,
  meleeContact,
  sentinelAttack,
  staminaAfterFrame,
  deflectionReward,
  postureBreakPower,
} from "./combat/rules.js";
import { hasMeleeLineOfSight } from "./combat/line-of-sight.js";
import walkingUrl from "../Assets/_Project/Audio/Kenney/StarterKitFPS/walking.ogg?url";
import landUrl from "../Assets/_Project/Audio/Kenney/StarterKitFPS/land.ogg?url";
import { MovementFoley } from "./starting/movement-foley.js";
import { tutorialCue } from "./starting/tutorial-cues.js";
import { LoadingSession } from "./starting/loading.js";
import {
  mountHipLantern,
  lanternWorldPosition,
} from "./starting/lantern-mount.js";
import { createTrainingJudgement } from "./judgement/babylon-adapter.js";
import { trainingChoreographies } from "./judgement/choreography.js";
import { enrichForgottenPath } from "./starting/environment.js";
import { createStartingExperience } from "./starting/experience.js";
import { Tutorial, stages } from "./starting/tutorial.js";
import { defaults } from "./starting/settings.js";
import { addFireflies } from "./starting/menu-scene.js";
import { Engine } from "@babylonjs/core/Engines/engine.js";
import { Scene } from "@babylonjs/core/scene.js";
import { Vector3 } from "@babylonjs/core/Maths/math.vector.js";
import { Color3 } from "@babylonjs/core/Maths/math.color.js";
import { Color4 } from "@babylonjs/core/Maths/math.color.js";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera.js";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight.js";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight.js";
import { PointLight } from "@babylonjs/core/Lights/pointLight.js";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder.js";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial.js";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode.js";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader.js";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator.js";
import { GlowLayer } from "@babylonjs/core/Layers/glowLayer.js";
import "@babylonjs/loaders/glTF";
import heroUrl from "../Assets/_Project/Art/Characters/KayKit/Adventurers/Rogue_Hooded.glb?url";
import enemyUrl from "../Assets/_Project/Art/Enemies/KayKit/Skeletons/Skeleton_Warrior.glb?url";
import { CounterWindow, profiles, canParry } from "./combat.js";
const $ = (id) => document.getElementById(id);
const canvas = $("game");
const engine = new Engine(canvas, true, { stencil: true });
engine.setHardwareScalingLevel(
  Math.min(window.devicePixelRatio || 1, 1.8) === 1 ? 1 : 0.8,
);
const scene = new Scene(engine);
scene.clearColor = new Color4(0.035, 0.07, 0.09, 1);
scene.fogMode = Scene.FOGMODE_EXP2;
scene.fogDensity = 0.012;

scene.fogColor = new Color3(0.06, 0.12, 0.15);
const camera = new ArcRotateCamera(
  "camera",
  -Math.PI / 2,
  1.12,
  8,
  new Vector3(0, 1, 0),
  scene,
);
camera.maxZ=240;
camera.lowerRadiusLimit = 4;
camera.upperRadiusLimit = 13;
camera.lowerBetaLimit = 0.35;
camera.upperBetaLimit = 1.4;
camera.attachControl(canvas, true);
camera.inputs.attached.pointers.buttons = [2];
camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
camera.wheelPrecision = 35;
camera.panningSensibility = 0;
const ambient = new HemisphericLight(
  "moon ambient",
  new Vector3(0, 1, 0),
  scene,
);
ambient.intensity = 0.65;
ambient.diffuse = new Color3(0.43, 0.62, 0.73);
ambient.groundColor = new Color3(0.12, 0.17, 0.19);
const moon = new DirectionalLight("moon", new Vector3(-0.4, -1, 0.4), scene);
moon.position.set(12, 25, -10);
moon.intensity = 1.1;
moon.diffuse = new Color3(0.56, 0.72, 0.83);
const shadows = new ShadowGenerator(1024, moon);
shadows.useBlurExponentialShadowMap = true;
shadows.blurKernel = 20;
const shadowCandidates=new Set();let shadowBudgetAt=-10;
const gameplayGlow = new GlowLayer("lantern bloom", scene, {
  blurKernelSize: 40,
});
gameplayGlow.intensity = 0.5;
function material(name, color, emissive) {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = Color3.FromHexString(color);
  m.specularColor = new Color3(0.03, 0.03, 0.03);
  if (emissive) m.emissiveColor = Color3.FromHexString(emissive);
  return m;
}
const groundMat = material("wet slate", "#263b3c"),
  rockMat = material("old stone", "#34464a"),
  woodMat = material("blackened timber", "#26312f"),
  goldMat = material("lantern gold", "#b48645", "#efac48");
const floor = MeshBuilder.CreateGround(
  "crossing",
  { width: 70, height: 70, subdivisions: 1 },
  scene,
);
floor.material = groundMat;
floor.receiveShadows = true;
function box(name, pos, size, mat) {
  const m = MeshBuilder.CreateBox(
    name,
    { width: size[0], height: size[1], depth: size[2] },
    scene,
  );
  m.position.copyFromFloats(...pos);
  m.material = mat;
  m.receiveShadows = true;
  shadows.addShadowCaster(m);shadowCandidates.add(m);
  return m;
}
// Deterministic scenery; boundary collision is handled by the arena radius.
let seed = 71;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let i = 0; i < 40; i++) {
  const angle = random() * Math.PI * 2,
    r = 12 + random() * 21;
  const x = Math.cos(angle) * r,
    z = Math.sin(angle) * r;
  const h = 5 + random() * 6;
  const trunk = MeshBuilder.CreateCylinder(
    "ancient trunk",
    { height: h, diameterTop: 0.25, diameterBottom: 0.8, tessellation: 5 },
    scene,
  );
  trunk.position.set(x, h / 2, z);
  trunk.material = woodMat;
  shadows.addShadowCaster(trunk);shadowCandidates.add(trunk);
  for (let n = 0; n < 2; n++) {
    const crown = MeshBuilder.CreateCylinder(
      "pine silhouette",
      { height: 4, diameterTop: 0, diameterBottom: 4 - n, tessellation: 6 },
      scene,
    );
    crown.position.set(x, h - 1 + n * 1.5, z);
    crown.material = woodMat;
  }
}
for (let i = 0; i < 28; i++) {
  let z = (i % 14) * 1.2 - 7.5,
    x = i < 14 ? -1.3 : 1.3;
  const tile = box("broken path", [x, 0.035, z], [2.3, 0.08, 1.08], rockMat);
  tile.rotation.y = (random() - 0.5) * 0.14;
}
for (const side of [-1, 1])
  for (let i = 0; i < 5; i++) {
    box("ruined wall", [side * 10, 0.6, i * 2.6 - 5], [1, 1.2, 2.4], rockMat);
  }
for (const [x, z] of [
  [-4, -5],
  [4, 4],
  [-5, 6],
  [5, -6],
]) {
  box("lantern post", [x, 1, z], [0.15, 2, 0.15], woodMat);
  box("lantern chamber", [x, 2.1, z], [0.28, 0.4, 0.28], goldMat);
  const light = new PointLight("wayside flame", new Vector3(x, 2.1, z), scene);
  light.diffuse = new Color3(1, 0.59, 0.2);
  light.intensity = 1.5;
  light.range = 7;
}
const ringMat = material("counter glow", "#ca9a46", "#e4b558");
ringMat.alpha = 0.75;
const ring = MeshBuilder.CreateTorus(
  "parry aura",
  { diameter: 1.9, thickness: 0.04, tessellation: 48 },
  scene,
);
ring.material = ringMat;
ring.isVisible = false;
const impactOrb = MeshBuilder.CreateSphere(
  "lantern pulse",
  { diameter: 1, segments: 12 },
  scene,
);
impactOrb.material = goldMat;
impactOrb.isVisible = false;
let player,
  foe,
  time = 0,
  started = false,
  paused = false,
  hp = 100,
  enemyHp = 100,
  power = 100,
  enemyPhase = "approach",
  enemyUntil = 0,
  parryUntil = 0,
  recoveryUntil = 0,
  busyUntil = 0,
  nextStrike = 0,
  vulnerableUntil = 0,
  attack = null,
  execution = null,
  noticeUntil = 0,
  pulseUntil = 0,
  boss = false,
  currentWeapon = "daggers",
  enemyFlash = 0,
  deadShown = false;
let encounterSerial = 0,
  postureBrokenUntil = 0,
  disruptedUntil = 0,
  enemyAttack = null,
  enemyAttackIndex = 0,
  lastStaminaSpentAt = -10;
const counter = new CounterWindow(),
  keys = new Set();
let judgement,regionalWorld,cameraObstruction,regionalEncounter,qaIntent=null,pendingRegionalSave=false,lastRegionalSaveAt=-10;
let experience,
  tutorial = new Tutorial(),
  stamina = 100,
  verticalVelocity = 0,
  lanternOn = true,
  essenceCollected = false,
  locked = false,
  poise = 100,
  comboCount = 0,
  lastLight = -10,
  parryStarted = -10,
  completedBoss = false;
const shrinePosition = new Vector3(-4, 0, -2);
let activeSettings = structuredClone(defaults);
const binding = (name) => activeSettings.bindings[name];
const pressed = (name) => keys.has(binding(name));
function record(event) {
  if (tutorial.record(event)) {
    notice(stages[tutorial.stage].title, 3);
    if (tutorial.stage >= 2 && tutorial.stage < 5) {
      foe.root.setEnabled(true);
      enemyHp = 100;
      enemyPhase = "approach";
      enemyUntil = time + 2;
    }
    if (tutorial.stage === 4) {
      boss = true;
      poise = 100;
      $("boss-mode").checked = true;
      $("enemy-name").textContent = "GUARDIAN’S ECHO · TRAINING PROXY";
    }
    experience?.save();
  }
}
let tutorialMarkup = "";
function updateTutorial() {
  const cue = tutorialCue(tutorial, {
    bindings: activeSettings.bindings,
    nearShrine: Vector3.Distance(player.root.position, shrinePosition) < 2,
    lanternOn,
  });
  const signature = JSON.stringify([tutorial.snapshot(), cue]);
  if (signature === tutorialMarkup) return;
  tutorialMarkup = signature;
  document.body.dataset.tutorialStage = tutorial.stage;
  const stage = stages[tutorial.stage];
  $("tutorial-title").textContent = stage.title;
  $("tutorial-text").textContent = stage.text;
  const root = $("tutorial-goals");
  root.replaceChildren();
  if (cue.goal) {
    const line = document.createElement("div");
    line.className = "current";
    line.textContent = cue.label;
    root.append(line);
    if (cue.context) {
      const context = document.createElement("p");
      context.id = "tutorial-context";
      context.textContent = cue.context;
      root.append(context);
    }
    const progress = document.createElement("small");
    progress.textContent = `${cue.completed} / ${cue.total} lessons discovered`;
    root.append(progress);
  }
}

let freezeUntil = 0,
  audio;
const movementFoley = new MovementFoley(
  () => audio,
  () => activeSettings,
  { walking: walkingUrl, land: landUrl },
);
function sound(frequency = 520) {
  try {
    if (!audio) return;
    const oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      frequency * 0.4,
      audio.currentTime + 0.14,
    );
    gain.gain.setValueAtTime(
      0.045 * activeSettings.master * activeSettings.effects,
      audio.currentTime,
    );
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.17);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.18);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  } catch {
    /* Audio may be unavailable; combat remains usable. */
  }
}
function impactFeedback(frequency) {
  freezeUntil = performance.now() + 35;
  sound(frequency);
}

document.body.insertAdjacentHTML(
  "beforeend",
  '<section id="tutorial-panel"><h3 id="tutorial-title"></h3><p id="tutorial-text"></p><div id="tutorial-goals"></div></section>',
);
$("player-hud").insertAdjacentHTML(
  "beforeend",
  '<div class="stamina-meter"><i id="stamina"></i></div><small>STAMINA</small>',
);
addFireflies(scene, new Vector3(0, 0, 0), 28);
const shrine = box("forgotten shrine", [-4, 0.4, -2], [1.4, 0.8, 1.1], rockMat);
for (const x of [-4.5, -3.5])
  box("shrine weathered pillar", [x, 1, -1.7], [0.2, 1.2, 0.3], rockMat);
box("shrine lintel", [-4, 1.6, -1.7], [1.4, 0.18, 0.4], rockMat);
const essence = MeshBuilder.CreateSphere(
  "lantern essence",
  { diameter: 0.16, segments: 6 },
  scene,
);
essence.position.set(-4, 1.05, -2);
essence.material = goldMat;
for (let i = 0; i < 3; i++) {
  const mark = MeshBuilder.CreateTorus(
    "fictional worn shrine marking",
    { diameter: 0.22 + i * 0.13, thickness: 0.01, tessellation: 16 },
    scene,
  );
  mark.position.set(-4, 0.812, -2);
  mark.material = ringMat;
}
const carriedLantern = new TransformNode("carried ancient lantern", scene);
const carriedFlame = MeshBuilder.CreateSphere(
  "lantern flame",
  { diameter: 0.15, segments: 6 },
  scene,
);
carriedFlame.parent = carriedLantern;
carriedFlame.material = goldMat;
for (const y of [-0.14, 0.14]) {
  const cap = MeshBuilder.CreateCylinder(
    "lantern bronze cap",
    { height: 0.04, diameter: 0.22, tessellation: 6 },
    scene,
  );
  cap.parent = carriedLantern;
  cap.position.y = y;
  cap.material = woodMat;
}
for (let i = 0; i < 4; i++) {
  const rib = MeshBuilder.CreateCylinder(
    "lantern rib",
    { height: 0.3, diameter: 0.018, tessellation: 4 },
    scene,
  );
  rib.parent = carriedLantern;
  rib.position.set(
    Math.sin((i * Math.PI) / 2) * 0.1,
    0,
    Math.cos((i * Math.PI) / 2) * 0.1,
  );
  rib.material = woodMat;
}
const lantern = new PointLight("ancient lantern", new Vector3(0, 1, 0), scene);
lantern.diffuse = new Color3(1, 0.65, 0.25);
lantern.intensity = 4;
lantern.range = 9;
lantern.renderPriority=10;
function notice(text, duration = 2) {
  $("notice").textContent = text;
  noticeUntil = time + duration;
}
function animate(actor, prefix, loop = false, speed = 1) {
  if (!actor) return;
  const group =
    actor.groups.find((g) => g.name === prefix) ||
    actor.groups.find((g) => g.name.includes(prefix));
  if (!group) return;
  if (actor.active === group && loop) return;
  actor.groups.forEach((g) => g.stop());
  group.start(loop, speed);
  actor.active = group;
}
async function loadActor(url, name, height, pos) {
  const result = await SceneLoader.ImportMeshAsync("", "", url, scene);
  for (const mesh of result.meshes)
    if (["1H_Crossbow", "2H_Crossbow", "Throwable"].includes(mesh.name))
      mesh.setEnabled(false);
  const pivot = new TransformNode(name, scene);
  const root = result.meshes[0];
  root.parent = pivot;
  const bounds = root.getHierarchyBoundingVectors(true);
  const extent = bounds.max.y - bounds.min.y;
  root.scaling.scaleInPlace(height / extent);
  root.position.y = (-bounds.min.y * height) / extent;
  pivot.position.copyFrom(pos);
  result.meshes.forEach((m) => {shadows.addShadowCaster(m);shadowCandidates.add(m);});
  result.animationGroups.forEach((g) => g.stop());
  return { root: pivot, groups: result.animationGroups, active: null };
}
const distance = () =>
  Vector3.Distance(player.root.position, foe.root.position);
function face(actor, target) {
  const d = target.subtract(actor.root.position);
  actor.root.rotation.y = Math.atan2(d.x, d.z);
}
function facingDot() {
  const d = foe.root.position.subtract(player.root.position).normalize();
  return Vector3.Dot(
    d,
    new Vector3(
      Math.sin(player.root.rotation.y),
      0,
      Math.cos(player.root.rotation.y),
    ),
  );
}
function readyForCommittedAction() {
  return canCommitAction({
    alive: hp > 0,
    grounded: regionalWorld?.controller.grounded ?? false,
    attacking: !!attack,
    now: time,
    busyUntil,
    recoveryUntil,
  });
}
function contact(attacker, target, reach, halfAngle = Math.PI / 2) {
  return meleeContact({
    attacker: attacker.position,
    target: target.position,
    heading: attacker.rotation.y,
    reach,
    halfAngle,
    clearLine: hasMeleeLineOfSight(scene, attacker, target, [
      ring,
      impactOrb,
      essence,
      ...carriedLantern.getChildMeshes(),
    ]),
  });
}
function spendStamina(amount) {
  stamina -= amount;
  lastStaminaSpentAt = time;
}
function hitFoe(damage) {
  if (enemyHp <= 0 || tutorial.stage < 2) return;
  impactFeedback(280);
  const weak = enemyPhase === "stagger" ? 1.25 : 1;
  enemyHp = Math.max(
    execution ? 0 : tutorial.stage < 4 ? 8 : tutorial.stage === 4 ? 1 : 0,
    enemyHp - damage * weak,
  );
  if (boss && !execution) {
    poise = Math.max(0, poise - (attack?.heavy ? 45 : 12));
    if (poise === 0) {
      power = postureBreakPower(power);
      record("bossPoise");
      notice("POISE BROKEN · LANTERN REKINDLED", 1.5);
      postureBrokenUntil = time + 10;
      enemyUntil = time + 2.5;
      vulnerableUntil = time + 3;
      poise = 100;
    }
  }
  enemyFlash = time + 0.12;
  animate(foe, "Hit_A");
  pulseUntil = time + 0.12;
  impactOrb.position
    .copyFrom(foe.root.position)
    .addInPlace(new Vector3(0, 1, 0));
  if (!enemyHp) {
    enemyPhase = "dead";
    counter.clear();
    animate(foe, "Death_A");
    notice("The crossing falls silent. Reset to practice again.", 5);
  } else {
    enemyPhase = "stagger";
    enemyUntil = Math.max(enemyUntil, time + 0.45);
  }
}
function activeOpponent(){return regionalEncounter?.near(player.root.position)?regionalEncounter.actor:foe;}
function availableJudgment() {
  return (
    judgement?.availability(trainingChoreographies[currentWeapon]).allowed ??
    false
  );
}
function action(name) {
  try {
    if (!audio)
      audio = new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  } catch {}
  if (!started || paused || experience?.mode !== "game" || hp <= 0 || execution)
    return;
  if (name === "interact") {
    if(readyForCommittedAction()){
      const result=regionalWorld?.interact();
      if(result){power=Math.min(100,power+(result.power||0));if(result.type==='checkpoint'){hp=100;stamina=100;}pendingRegionalSave=true;const saved=experience?.save();if(saved)pendingRegionalSave=false;notice(result.message+(saved?' Saved locally.':' Save pending; check storage status.'),4);return;}
    }
    if (Vector3.Distance(player.root.position, shrinePosition) < 2) {
      const earlierStage = tutorial.stage;
      record("interact");
      if (earlierStage === 0) return;
      if (tutorial.stage === 1 && lanternOn && !essenceCollected) {
        record("lantern");
        essenceCollected = true;
        power = Math.min(100, power + 30);
        record("essence");
        notice("Lantern Essence · a memory returns.", 3);
      } else if (boss && lanternOn && power >= 15 && distance() < 3.5) {
        power -= 15;
        enemyPhase = "stagger";
        enemyUntil = time + 1.5;
        vulnerableUntil = time + 3;
        record("bossDisrupt");
        disruptedUntil = time + 10;
        notice("Shrine-channel disruption");
      }
    } else notice("Approach the broken shrine beside the path.");
    return;
  }
  if (name === "lantern") {
    lanternOn = !lanternOn;
    if (lanternOn) record("lantern");
    notice(lanternOn ? "The lantern wakes." : "The lantern rests.");
    return;
  }
  if (name === "jump" && readyForCommittedAction()) {
    regionalWorld.controller.jump();
    verticalVelocity = 5.3;
    record("jump");
    animate(player, "Jump_Start");
    return;
  }
  if (name === "lock" && (regionalEncounter?.near(player.root.position)||(tutorial.stage >= 2 && enemyHp > 0))) {
    locked = !locked;
    if (locked) record("lock");
    notice(locked ? "Locked on · sentinel" : "Lock released");
    return;
  }
  if (name === "judgment") {
    const profile = trainingChoreographies[currentWeapon];
    if (!judgement?.request(profile))
      notice(
        judgement?.availability(profile).reason || "Judgement is unavailable.",
      );
    return;
  }
  if (!readyForCommittedAction()) return;
  if (name === "parry") {
    if (stamina < 10) return;
    spendStamina(10);
    parryStarted = time;
    parryUntil = time + (activeSettings.assistance ? 0.34 : 0.22);
    recoveryUntil = time + 0.58;
    counter.clear();
    animate(player, "Block");
    notice("Parry", 0.3);
  }
  if (name === "attack" && time >= nextStrike) {
    if (stamina < 12) return;
    spendStamina(12);
    record("light");
    comboCount = time - lastLight < 1.4 ? comboCount + 1 : 1;
    lastLight = time;
    if (comboCount >= 2) record("combo");
    nextStrike = time + 0.65;
    busyUntil = time + 0.5;
    parryUntil = 0;
    attack = {
      start: time,
      impacts: [0.23],
      index: 0,
      damage: 14,
      reach: 2.8,
      duration: 0.5,
    };
    animate(player, "1H_Melee_Attack");
  }
  if (name === "heavy" && time >= nextStrike) {
    if (stamina < 28) return;
    spendStamina(28);
    record("heavy");
    nextStrike = time + 1.05;
    busyUntil = time + 0.95;
    parryUntil = 0;
    attack = {
      start: time,
      impacts: [0.55],
      index: 0,
      damage: 26,
      reach: 3,
      duration: 0.95,
      heavy: true,
    };
    animate(player, "2H_Melee_Attack");
  }
  if (name === "riposte") {
    if (!counter.consume(activeOpponent(), time)) {
      notice("Parry first to open a counter.");
      return;
    }
    const p = profiles[currentWeapon];
    attack = { start: time, ...p, index: 0, riposte: true };
    busyUntil = time + p.duration;
    parryUntil = 0;
    animate(player, p.clip);
    notice(p.name.toUpperCase() + " · RIPOSTE", 1.4);
  }
}
function reset() {
  movementFoley.reset();
  judgement?.cancel("encounter-reset");
  encounterSerial++;
  postureBrokenUntil = disruptedUntil = 0;
  enemyAttack = null;
  enemyAttackIndex = 0;
  lastStaminaSpentAt = time;
  comboCount = 0;
  lastLight = -10;
  parryStarted = -10;
  stamina = 100;
  verticalVelocity = 0;
  locked = false;
  poise = 100;
  hp = 100;
  enemyHp = 100;
  power = 100;
  enemyPhase = "approach";
  enemyUntil = time + 1;
  parryUntil = recoveryUntil = busyUntil = nextStrike = vulnerableUntil = 0;
  counter.clear();
  attack = null;
  execution = null;
  deadShown = false;
  player.root.position.set(0, 0, -4);
  foe.root.position.set(0, 0, 3);
  regionalWorld?.controller.restore(player.root.position);
  face(player, foe.root.position);
  face(foe, player.root.position);
  animate(player, "Idle", true);
  animate(foe, "Idle", true);
  notice("Read the wind-up. Trust your light.", 3);
}
function update(dt) {
  const movementStartX = player.root.position.x,
    movementStartZ = player.root.position.z;
  time += dt;
  stamina = staminaAfterFrame({
    stamina,
    dt,
    now: time,
    lastSpentAt: lastStaminaSpentAt,
    sprinting:
      pressed("sprint") &&
      (pressed("forward") ||
        pressed("back") ||
        pressed("left") ||
        pressed("right")),
    committed: !!attack || time < recoveryUntil || time < parryUntil,
  });
  if(!execution)regionalWorld?.controller.move(player.root.position,0,0,dt);
  verticalVelocity=regionalWorld?.controller.velocity||0;
  essence.isVisible = tutorial.stage === 1 && lanternOn && !essenceCollected;

  carriedFlame.isVisible = lanternOn;
  foe.root.setEnabled(tutorial.stage >= 2);
  updateTutorial();
  experience?.gameplayTick(dt);
  if(hp>0&&!execution)regionalEncounter?.tick(dt,player.root.position,lanternOn);
  if(regionalEncounter?.near(player.root.position))document.getElementById('region-creature').textContent=`Reed Scavenger · ${regionalEncounter.hp}/65 · ${regionalEncounter.state} · provisional skeleton art`;
  else if(document.getElementById('region-creature'))document.getElementById('region-creature').textContent='';
  const found=regionalWorld?.tick(dt,player.root.position,lanternOn,binding('interact').toUpperCase());
  if(found){notice(found.name+' discovered',3);pendingRegionalSave=true;}
  cameraObstruction?.suspend(!!execution);
  const distanceNow = distance();
  if (time > noticeUntil) $("notice").textContent = "";
  judgement?.tick(time, dt, trainingChoreographies[currentWeapon]);
  if (execution) {
    // Choreography advances from cloned AnimationEvents, not elapsed-time damage.
  } else if (hp > 0) {
    if (time >= busyUntil && time >= recoveryUntil) {
      const dir = new Vector3();
      const forward = camera.getForwardRay().direction;
      forward.y = 0;
      forward.normalize();
      const right = Vector3.Cross(Vector3.Up(), forward).normalize();
      if (pressed("forward")) dir.addInPlace(forward);
      if (pressed("back")) dir.subtractInPlace(forward);
      if (pressed("right")) dir.addInPlace(right);
      if (pressed("left")) dir.subtractInPlace(right);
      if(qaIntent)dir.set(qaIntent.x,0,qaIntent.z);
      if (dir.lengthSquared()) {
        dir.normalize();
        record("move");
        if (pressed("sprint") && stamina > 5) {
          spendStamina(Math.min(stamina, dt * 27));
          record("sprint");
        }
        const travel=dt*(pressed('sprint')&&stamina>5?5.3:3.2);
        regionalWorld.controller.move(player.root.position,dir.x*travel,dir.z*travel,0);
        player.root.rotation.y = Math.atan2(dir.x, dir.z);
        if (!regionalWorld.controller.grounded) animate(player, "Jump_Idle", true);
        else
          animate(
            player,
            "Running_A",
            true,
            pressed("sprint") && stamina > 5 ? 1.4 : 1,
          );
      } else if (!attack)
        animate(
          player,
          !regionalWorld.controller.grounded ? "Jump_Idle" : "Idle",
          true,
        );
    }
    if (attack) {
      while (
        attack.index < attack.impacts.length &&
        time - attack.start >= attack.impacts[attack.index]
      ) {
        attack.index++;
        if(regionalEncounter?.near(player.root.position)&&contact(player.root,regionalEncounter.actor.root,attack.reach,Math.acos(.1)))regionalEncounter.hit(attack.damage);
        if (contact(player.root, foe.root, attack.reach, Math.acos(0.1))) {
          hitFoe(attack.damage);
          if (attack.riposte) record("riposte");
        }
      }
      if (time - attack.start >= attack.duration) attack = null;
    }
    if (enemyPhase !== "windup") face(foe, player.root.position);
    if (enemyPhase === "stagger" && time >= enemyUntil) enemyPhase = "approach";
    if (tutorial.stage >= 2 && enemyHp > 0 && enemyPhase === "approach") {
      if (distanceNow > 2 && Math.hypot(player.root.position.x,player.root.position.z)<13) {
        const dir = player.root.position
          .subtract(foe.root.position)
          .normalize();
        foe.root.position.addInPlace(dir.scale(dt * 1.65));
        animate(foe, "Walking_A", true);
      } else if (distanceNow<=2 && time >= enemyUntil) {
        enemyPhase = "windup";
        enemyAttack = sentinelAttack(enemyAttackIndex++, boss && enemyHp <= 50);
        enemyUntil = time + enemyAttack.windup;
        animate(foe, "Block", true); // Stable wind-up pose; strike source motion starts at release.
        notice(
          enemyAttack.label + " · reposition or parry",
          enemyAttack.windup,
        );
      }
    } else if (enemyPhase === "windup" && time >= enemyUntil) {
      const strike = enemyAttack || sentinelAttack(0);
      animate(foe, strike.clip, false, 0.85);
      if (contact(foe.root, player.root, strike.reach, strike.halfAngle)) {
        if (canParry(time, parryUntil, facingDot())) {
          const wasBoss = boss;
          const reward = deflectionReward(time, parryStarted);
          counter.open(foe, time, reward.counterSeconds);
          power = Math.min(100, power + reward.lanternPower);
          record("parry");
          if (reward.perfect) record("perfect");
          if (wasBoss) {
            record("bossDisrupt");
            disruptedUntil = time + 10;
          }
          enemyPhase = "stagger";
          enemyUntil = time + 1.5;
          vulnerableUntil = time + 3;
          recoveryUntil = 0;
          parryUntil = 0;
          animate(foe, "Hit_B");
          notice(
            reward.perfect
              ? "PERFECT DEFLECTION · +8 LANTERN · RIPOSTE"
              : "PARRIED · RIPOSTE",
            reward.counterSeconds,
          );
          impactFeedback(950);
          pulseUntil = time + 0.12;
          impactOrb.position
            .copyFrom(foe.root.position)
            .addInPlace(new Vector3(0, 1, 0));
        } else {
          hp = Math.max(0, hp - strike.damage);
          counter.clear();
          attack = null;
          recoveryUntil = time + 0.3;
          animate(player, hp ? "Hit_A" : "Death_A");
          notice(
            hp ? "Your guard breaks." : "Your light fades. Reset to try again.",
            3,
          );
          enemyPhase = "recover";
          enemyUntil = time + strike.recovery;
        }
      } else {
        enemyPhase = "recover";
        enemyUntil = time + strike.recovery;
      }
    } else if (enemyPhase === "recover" && time >= enemyUntil)
      enemyPhase = "approach";
  }
  if (!execution && locked && (enemyHp > 0||regionalEncounter?.near(player.root.position))) {
    const target=regionalEncounter?.near(player.root.position)?regionalEncounter.actor.root:foe.root;
    face(player, target.position);
    if (activeSettings.lockFollow) {
      camera.alpha +=
        (Math.atan2(
          player.root.position.z - target.position.z,
          player.root.position.x - target.position.x,
        ) -
          camera.alpha) *
        Math.min(1, dt * 3);
    }
  }

  lantern.position.copyFrom(lanternWorldPosition(carriedLantern));
  if (!execution)
    lantern.intensity = lanternOn ? 1.8 + Math.sin(time * 7) * 0.12 : 0;
  ring.position.copyFrom(player.root.position);
  ring.position.y = 0.08;
  ring.isVisible = time < parryUntil || counter.available(activeOpponent(), time);
  ring.scaling.setAll(counter.available(activeOpponent(), time) ? 1.2 : 1);
  impactOrb.isVisible = time < pulseUntil;
  if (impactOrb.isVisible) impactOrb.scaling.setAll(0.7);
  const pulse = enemyPhase === "windup" ? 0.5 + Math.sin(time * 24) * 0.3 : 0;
  for (const m of foe.root.getChildMeshes()) {
    if (m.material && m.material.emissiveColor)
      m.material.emissiveColor.set(time < enemyFlash ? 0.5 : pulse, 0, 0);
  }
  if (!execution)
    camera.target
      .copyFrom(player.root.position)
      .addInPlace(new Vector3(0, 1.1, 0));
  movementFoley.update({
    distance: Math.hypot(
      player.root.position.x - movementStartX,
      player.root.position.z - movementStartZ,
    ),
    dt,
    grounded: regionalWorld.controller.grounded,
    enabled: hp > 0 && !execution && !paused,
  });
  if(pendingRegionalSave&&time-lastRegionalSaveAt>3&&hp>0&&!execution&&!attack&&regionalWorld.controller.grounded){lastRegionalSaveAt=time;if(experience?.save())pendingRegionalSave=false;}
  if(time-shadowBudgetAt>.5){shadowBudgetAt=time;const map=shadows.getShadowMap();if(map)map.renderList=[...shadowCandidates].filter(m=>!m.isDisposed()&&m.isEnabled()&&Vector3.DistanceSquared(m.getAbsolutePosition(),player.root.position)<35*35);}
  $("stamina").style.width = stamina + "%";
  $("enemy-hud").hidden = tutorial.stage < 2;
  $("health").style.width = hp + "%";
  $("enemy-health").style.width = enemyHp + "%";
  $("energy").style.width = power + "%";
  $("hp-value").textContent = Math.ceil(hp);
  $("power-value").textContent = power;
  $("counter").classList.toggle("available", counter.available(activeOpponent(), time));
  $("judge").classList.toggle("available", availableJudgment());
  $("enemy-telegraph").hidden = enemyPhase !== "windup";
  $("enemy-telegraph").value =
    enemyPhase === "windup" && enemyAttack
      ? Math.max(0, Math.min(1, 1 - (enemyUntil - time) / enemyAttack.windup))
      : 0;
  $("enemy-state").textContent =
    enemyPhase === "windup"
      ? `${enemyAttack?.label || "INCOMING"} · MOVE OR PARRY AT RELEASE`
      : enemyPhase === "stagger"
        ? "STAGGERED · COUNTER WINDOW"
        : enemyHp === 0
          ? "Encounter complete"
          : boss
            ? `Training proxy · ${enemyHp <= 50 ? "phase II" : "phase I"} · poise ${Math.ceil(poise)} · break / parry to expose Judgement`
            : "Read the wind-up. Stay within striking distance.";
}
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.addEventListener("pointerdown", (e) => {
  canvas.focus();
  if (e.button === 0) action("attack");
});
window.addEventListener("keydown", (e) => {
  if (
    e.target instanceof HTMLSelectElement ||
    e.target instanceof HTMLInputElement ||
    $("instructions").open
  )
    return;
  if (experience?.mode !== "game") return;
  const key = e.key.toLowerCase();
  if ([...Object.values(activeSettings.bindings), "p", "escape"].includes(key))
    e.preventDefault();
  keys.add(key);
  if (e.repeat) return;
  if (key === "p" || key === "escape") {
    experience.pause();
    return;
  }
  const name = Object.entries(activeSettings.bindings).find(
    ([, value]) => value === key,
  )?.[0];
  if (name) action(name);
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => {
  keys.clear();
  if (started && experience?.mode === "game") {
    paused = true;
    experience.pause();
  }
});
$("help").onclick = () => {
  paused = true;
  keys.clear();
  movementFoley.stop();
  $("instructions").showModal();
};
$("close-help").onclick = () => {
  $("instructions").close();
  paused = false;
  canvas.focus();
};
$("instructions").addEventListener("close", () => {
  paused = false;
  canvas.focus();
});
$("weapon").onchange = (e) => {
  if (execution) {
    e.target.value = currentWeapon;
    return;
  }
  currentWeapon = e.target.value;
  counter.clear();
  notice(profiles[currentWeapon].name + " discipline");
  canvas.focus();
};
$("boss-mode").disabled = true;
$("reset").onclick = () => {
  if (started) {
    reset();
    if (tutorial.stage === 5) {
      enemyHp = 0;
      enemyPhase = "dead";
      animate(foe, "Death_A");
    }
    paused = false;
    canvas.focus();
  }
};
document.querySelectorAll("[data-action]").forEach(
  (b) =>
    (b.onclick = () => {
      action(b.dataset.action);
      canvas.focus();
    }),
);
canvas.addEventListener("pointermove", (event) => {
  if (experience?.mode === "game" && event.buttons === 2) record("camera");
});
window.addEventListener("resize", () => engine.resize());
async function boot() {
  try {
    let worldReady = false;
    async function prepareWorld(notify) {
      if (worldReady) {
        notify({
          completed: 1,
          total: 1,
          label: "The Forgotten Path is ready.",
        });
        return;
      }
      const collections = [
        "meshes",
        "transformNodes",
        "animationGroups",
        "skeletons",
        "materials",
        "textures",
      ];
      const before = Object.fromEntries(
        collections.map((key) => [key, new Set(scene[key])]),
      );
      const loader = new LoadingSession(
        [
          {
            id: "wanderer",
            label: "Preparing the wanderer",
            load: async () => {
              player = await loadActor(
                heroUrl,
                "wanderer",
                1.9,
                new Vector3(0, 0, -4),
              );
            },
          },
          {
            id: "sentinel",
            label: "Preparing encounter animations",
            load: async () => {
              foe = await loadActor(
                enemyUrl,
                "sentinel",
                2,
                new Vector3(0, 0, 3),
              );
            },
          },
          {
            id: "forest",
            label: "Building the Forgotten Path",
            load: () => enrichForgottenPath(scene),
          },
        ],
        notify,
      );
      if (!(await loader.run())) {
        for (const mesh of scene.meshes)
          if (!before.meshes.has(mesh)) shadows.removeShadowCaster(mesh);
        for (const key of collections)
          for (const item of [...scene[key]])
            if (!before[key].has(item)) item.dispose();
        player = foe = null;
        throw Error(loader.error || "Unable to prepare the Forgotten Path.");
      }
      void movementFoley.prepare();
      regionalWorld=new RegionWorld(scene);
      floor.setEnabled(false);
      // Retained central structures now register their actual bounds for traversal/camera.
      for(const mesh of scene.meshes)if(['ruined wall','ancient trunk','lantern post','broken path'].includes(mesh.name)){
        mesh.computeWorldMatrix(true);const b=mesh.getBoundingInfo().boundingBox;
        regionalWorld.solids.push({id:mesh.name,minX:b.minimumWorld.x,maxX:b.maximumWorld.x,minZ:b.minimumWorld.z,maxZ:b.maximumWorld.z,minY:b.minimumWorld.y,maxY:b.maximumWorld.y,enabled:true});
        mesh.metadata={...mesh.metadata,cameraSolid:true};
      }
      cameraObstruction=new RegionCameraController(scene,camera);
      regionalEncounter=new RegionalEncounter({scene,world:regionalWorld,animate,notice,
        load:()=>loadActor(minionUrl,'regional-scavenger-candidate',1.3,new Vector3(43,groundHeight(43,-24),-24)),
        damage(amount){
          const delta=regionalEncounter.actor.root.position.subtract(player.root.position).normalize();
          const facing=delta.x*Math.sin(player.root.rotation.y)+delta.z*Math.cos(player.root.rotation.y);
          if(canParry(time,parryUntil,facing)){
            const reward=deflectionReward(time,parryStarted);power=Math.min(100,power+reward.lanternPower);
            counter.open(regionalEncounter.actor,time,reward.counterSeconds);regionalEncounter.state='stagger';regionalEncounter.until=regionalEncounter.time+1.3;recoveryUntil=0;parryUntil=0;notice('SCAVENGER DEFLECTED · RIPOSTE',1.1);return;
          }
          hp=Math.max(0,hp-amount);attack=null;counter.clear();recoveryUntil=time+.4;animate(player,hp?'Hit_A':'Death_A');notice(hp?'The scavenger strikes.':'Your light fades. Return to a checkpoint.',3);}
      });regionalEncounter.playerRoot=player.root;
      document.getElementById('region-return').onclick=()=>{if(!execution&&!attack){regionalWorld.respawn(player.root.position);hp=100;stamina=100;enemyPhase='approach';enemyUntil=time+2;experience?.save();}};
      mountHipLantern(carriedLantern, player.root);
      started = true;
      reset();
      judgement = createTrainingJudgement({
        scene,
        camera,
        canvas,
        player,
        boss: foe,
        light: lantern,
        ambient,
        ignoreMeshes: [
          floor,
          ring,
          impactOrb,
          ...carriedLantern.getChildMeshes(),
        ],
        settings: () => activeSettings,
        getState: () => ({
          now: time,
          facingDot: facingDot(),
          player: {
            alive: hp > 0,
            validState:
              !paused &&
              !execution &&
              !attack &&
              time >= busyUntil &&
              time >= recoveryUntil,
            grounded: regionalWorld.controller.grounded,
            energy: power,
            characterId: "wanderer",
            weapon: currentWeapon,
          },
          target: {
            alive: enemyHp > 0,
            boss,
            bossId: "guardian-training",
            instanceId: "guardian-training:" + encounterSerial,
            anatomy: "humanoid-proxy",
            grounded: foe.root.position.y < 0.02,
            staggered: enemyPhase === "stagger",
            postureBroken: time < postureBrokenUntil,
            disrupted: time < disruptedUntil,
            vulnerableUntil,
            transitioning: false,
            reserved: false,
            healthFraction: enemyHp / 100,
          },
        }),
        hooks: {
          sound,
          pause: () => experience?.pause(),
          canAttachCamera: () => experience?.mode === "game",
          spend(amount) {
            if (power < amount) return false;
            power -= amount;
            return true;
          },
          refund(amount) {
            power = Math.min(100, power + amount);
          },
          begin(run) {
            counter.clear();
            attack = null;
            keys.clear();
            execution = { id: run.id };
            enemyPhase = "execution";
          },
          // Atomic local mutation only. No events or persistence calls inside this commit.
          commit() {
            enemyHp = 0;
            enemyPhase = "dead";
            completedBoss = true;
            counter.clear();
          },
          impact() {
            impactFeedback(95);
            record("judgment");
          },
          finished(result) {
            execution = null;
            player.active = null;
            foe.active = null;
            animate(player, "Idle", true);
            if (result.committed) {
              animate(foe, "Death_A_Pose");
              experience?.save();
            } else {
              enemyPhase = "stagger";
              enemyUntil = time + 0.7;
              notice("Judgement interrupted. Lantern power restored.");
            }
          },
        },
      });

      worldReady = true;
    }

    experience = await createStartingExperience({
      engine,
      canvas,
      api: {
        prepareWorld,
        clearInput() {
          movementFoley.reset();
          keys.clear();
        },
        onScreen(value) {
          keys.clear();
          cameraObstruction?.suspend(value!=="game");
          if (value !== "game" && value !== "paused-menu")
            judgement?.cancel("screen-transition");
          if (value === "game" && !execution)
            camera.attachControl(canvas, true);
          else camera.detachControl();
        },
        setPaused(value) {
          paused = value;
        },
        canSave() {
          return (
            hp > 0 &&
            !execution &&
            !attack &&
            time >= busyUntil &&
            time >= recoveryUntil &&
            regionalWorld.controller.grounded
          );
        },
        applySettings(settings) {
          activeSettings = settings;
          for (const label of document.querySelectorAll("[data-binding]")) {
            const key = settings.bindings[label.dataset.binding];
            label.textContent = key === " " ? "Space" : key.toUpperCase();
          }
          const keysLabel = document.querySelectorAll("footer .key");
          if (keysLabel[0])
            keysLabel[0].textContent = ["forward", "left", "back", "right"]
              .map((key) => settings.bindings[key].toUpperCase())
              .join(" ");
          if (keysLabel[2])
            keysLabel[2].textContent = settings.bindings.sprint.toUpperCase();
          for (const button of document.querySelectorAll("[data-action]")) {
            const key = settings.bindings[button.dataset.action];
            const label = button.querySelector("kbd");
            if (key && label)
              label.textContent = key === " " ? "SPACE" : key.toUpperCase();
          }
          scene.metadata = { reducedMotion: settings.reducedMotion };
          scene.shadowsEnabled = settings.shadows;
          gameplayGlow.isEnabled = settings.bloom;
          camera.angularSensibilityX = 1000 / settings.sensitivity;
          camera.angularSensibilityY =
            (settings.invertY ? -1000 : 1000) / settings.sensitivity;
        },
        snapshot(previous) {
          return {
            player: {
              health: hp,
              power,
              stamina,
              position: [player.root.position.x, player.root.position.y, player.root.position.z],
              weapon: currentWeapon,
            },
            tutorial: tutorial.snapshot(),
            world: { ...previous?.world, essenceCollected,region:regionalWorld.snapshot(),regionCreatureDefeated:regionalEncounter?.defeated||false },
            location:locationAt(player.root.position.x,player.root.position.z).name,
            inventory: essenceCollected
              ? [
                  ...(previous?.inventory || []).filter(
                    (item) => item?.id !== "lantern-essence",
                  ),
                  { id: "lantern-essence", quantity: 1 },
                ]
              : previous?.inventory || [],
            equipment: { ...previous?.equipment, weapon: currentWeapon },
            bossCompletion: [
              ...new Set([
                ...(previous?.bossCompletion || []),
                ...(completedBoss ? ["guardian-echo-training"] : []),
              ]),
            ],
          };
        },
        load(data) {
          pendingRegionalSave=false;
          reset();
          tutorial = new Tutorial(data.tutorial);
          hp = data.player.health;
          power = data.player.power;
          stamina = data.player.stamina;
          player.root.position.copyFromFloats(...data.player.position);
          regionalWorld.load(data.world.region,player.root.position);
          regionalEncounter.restore(data.world.regionCreatureDefeated);
          currentWeapon = data.player.weapon;
          $("weapon").value = currentWeapon;
          essenceCollected = data.world.essenceCollected;
          completedBoss = data.bossCompletion.includes(
            "guardian-echo-training",
          );
          boss = tutorial.stage >= 4;
          enemyHp = tutorial.stage === 5 ? 0 : 100;
          enemyPhase = tutorial.stage === 5 ? "dead" : "approach";
          if (tutorial.stage === 5) animate(foe, "Death_A_Pose");
          lanternOn = true;
          foe.root.setEnabled(tutorial.stage >= 2);
          $("boss-mode").checked = boss;
          $("enemy-name").textContent = boss
            ? "GUARDIAN’S ECHO · TRAINING PROXY"
            : "HOLLOW SENTINEL";
          updateTutorial();
        },
        beginOpening() {
          $("notice").textContent = "";
          noticeUntil = 0;
          animate(player, "Lie_Idle", true);
          foe.root.setEnabled(false);
          camera.lowerRadiusLimit = 1.2;
          camera.inertialAlphaOffset =
            camera.inertialBetaOffset =
            camera.inertialRadiusOffset =
              0;
        },
        openingCue(cue) {
          if (cue === "rise") animate(player, "Lie_StandUp", false, 0.8);
        },
        openingTick(frame) {
          const p = frame.cameraBlend;
          camera.target
            .copyFrom(player.root.position)
            .addInPlace(new Vector3(0, 0.5 + p * 0.6, 0));
          camera.alpha = -2.1 + (-Math.PI / 2 + 2.1) * p;
          camera.beta = 1.35 + (1.12 - 1.35) * p;
          camera.radius = frame.reducedMotion ? 8 : 3.2 + 4.8 * p;
          lantern.position.copyFrom(lanternWorldPosition(carriedLantern));
          lantern.intensity = frame.light;
        },
        endOpening() {
          $("notice").textContent = "";
          noticeUntil = 0;
          animate(player, hp > 0 ? "Idle" : "Death_A_Pose", hp > 0);
          if (hp <= 0)
            notice(
              "Your saved light has faded. Reset the encounter to recover.",
              5,
            );
          camera.lowerRadiusLimit = .65;
          camera.alpha = -Math.PI / 2;
          camera.beta = 1.12;
          camera.radius = 8;
          camera.target
            .copyFrom(player.root.position)
            .addInPlace(new Vector3(0, 1.1, 0));
          camera.inertialAlphaOffset =
            camera.inertialBetaOffset =
            camera.inertialRadiusOffset =
              0;
          lantern.position.copyFrom(lanternWorldPosition(carriedLantern));
          lantern.intensity = 1.8;
          paused = false;
        },
        renderOpening(isPaused = false) {
          scene.animationsEnabled = !isPaused;
          scene.render();
        },
      },
    });
    if(import.meta.env.DEV&&new URLSearchParams(location.search).has('qa')){
      const {installRegionQA}=await import('./region/qa-driver.js');
      installRegionQA({update,intent:value=>qaIntent=value,interact:()=>action('interact'),jump:()=>action('jump'),save:()=>experience.save(),scene,engine,
        state:()=>({position:player?[player.root.position.x,player.root.position.y,player.root.position.z]:null,grounded:regionalWorld?.controller.grounded,region:regionalWorld?.snapshot(),health:hp,power,creature:regionalEncounter?{loaded:!!regionalEncounter.actor,hp:regionalEncounter.hp,state:regionalEncounter.state}:null,camera:{radius:camera.radius,desired:camera.radius+(cameraObstruction?.offset||0)},solids:regionalWorld?.solids.length})});
    }
    $("loading").classList.add("hidden");
    canvas.tabIndex = 0;
    let lastFrame = performance.now();
    engine.runRenderLoop(() => {
      const now = performance.now(),
        interval = experience.settings.fps ? 1000 / experience.settings.fps : 0;
      if (now - lastFrame < interval - 1) return;
      const elapsed = (now - lastFrame) / 1000;
      const dt = Math.min(elapsed, 0.05);
      lastFrame = now;
      if (experience.render(elapsed)) return;
      scene.animationsEnabled = !paused && performance.now() >= freezeUntil;
      if (scene.animationsEnabled) update(dt);
      scene.render();
    });
    window.addEventListener(
      "pagehide",
      () => {
        cameraObstruction?.dispose();
        regionalEncounter?.dispose();
        regionalWorld?.dispose();
        movementFoley.dispose();
        judgement?.dispose();
        experience.dispose();
        audio?.close();
        scene.dispose();
        engine.dispose();
      },
      { once: true },
    );
  } catch (error) {
    console.error(error);
    $("load-message").textContent =
      "Unable to load the title scene. Retry, or check your connection and WebGL support.";
    $("retry-launch").hidden = false;
    $("retry-launch").onclick = () => window.location.reload();
  }
}
boot();

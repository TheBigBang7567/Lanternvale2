import test from "node:test";
import assert from "node:assert/strict";
import { NullEngine, Scene, TransformNode, MeshBuilder } from "@babylonjs/core";
import {
  canCommitAction,
  meleeContact,
  sentinelAttack,
  sentinelAttacks,
  staminaAfterFrame,
  deflectionReward,
  postureBreakPower,
} from "./combat/rules.js";
import { hasMeleeLineOfSight } from "./combat/line-of-sight.js";
import { Tutorial, stages } from "./starting/tutorial.js";
import { newProfile, validSave } from "./starting/save-manager.js";
const contact = {
  attacker: { x: 0, y: 0, z: 0 },
  target: { x: 0, y: 0, z: 2 },
  heading: 0,
  reach: 2.7,
  halfAngle: Math.PI / 3,
  clearLine: true,
};
test("committed actions reject airborne, busy, recovery and active attacks", () => {
  const state = {
    alive: true,
    grounded: true,
    attacking: false,
    now: 1,
    busyUntil: 1,
    recoveryUntil: 1,
  };
  assert.equal(canCommitAction(state), true);
  for (const patch of [
    { alive: false },
    { grounded: false },
    { attacking: true },
    { busyUntil: 2 },
    { recoveryUntil: 2 },
    { now: NaN },
  ])
    assert.equal(canCommitAction({ ...state, ...patch }), false);
});
test("melee checks fixed heading, reach, height and obstruction, not just spherical distance", () => {
  assert.equal(meleeContact(contact), true);
  for (const patch of [
    { target: { x: 0, y: 0, z: -1 } },
    { target: { x: 0, y: 0, z: 3 } },
    { target: { x: 0, y: 2, z: 1 } },
    { target: { x: 3, y: 0, z: 0 } },
    { heading: NaN },
    { clearLine: false },
  ])
    assert.equal(meleeContact({ ...contact, ...patch }), false);
  assert.equal(
    meleeContact({ ...contact, target: { x: 0, y: 0.9, z: 1 } }),
    true,
    "jump is not an invulnerability state",
  );
});
test("sweep and thrust create different positioning counters and bounded phase-two tells", () => {
  const sweep = sentinelAttack(0),
    thrust = sentinelAttack(1);
  assert.notEqual(sweep.clip, thrust.clip);
  assert.ok(sweep.halfAngle > thrust.halfAngle);
  assert.ok(thrust.reach > sweep.reach);
  const offset = { ...contact, target: { x: 1.4, y: 0, z: 1.4 } };
  assert.equal(meleeContact({ ...offset, ...sweep }), true);
  assert.equal(meleeContact({ ...offset, ...thrust }), false);
  assert.ok(sentinelAttack(1, true).windup >= 0.7);
  assert.deepEqual(sentinelAttack(2), sweep);
  assert.equal(sentinelAttacks[0].windup, 1.05);
});
test("stamina recovers only after respite, not during attacks, sprint or recovery", () => {
  const state = { stamina: 40, dt: 0.1, now: 2, lastSpentAt: 1 };
  assert.equal(staminaAfterFrame(state), 41.7);
  for (const patch of [{ now: 1.64 }, { sprinting: true }, { committed: true }])
    assert.equal(staminaAfterFrame({ ...state, ...patch }), 40);
  assert.equal(staminaAfterFrame({ ...state, stamina: 99.9 }), 100);
});
test("normal deflection still opens riposte; perfect is a bounded optional bonus", () => {
  assert.deepEqual(deflectionReward(1.08, 1), {
    perfect: true,
    counterSeconds: 1.5,
    lanternPower: 8,
  });
  assert.deepEqual(deflectionReward(1.081, 1), {
    perfect: false,
    counterSeconds: 1.1,
    lanternPower: 0,
  });
  assert.equal(deflectionReward(0, 1).perfect, false);
  const tutorial = new Tutorial({ stage: 3, completed: [] });
  tutorial.record("parry");
  assert.equal(tutorial.record("riposte"), true);
  assert.equal(tutorial.stage, 4);
  assert.equal(tutorial.completed.has("perfect"), false);
  assert.equal(
    new Tutorial({ stage: 3, completed: ["parry", "riposte"] }).stage,
    4,
    "legacy perfect-only gate is removed",
  );
  assert.ok(!stages[3].goals.includes("perfect"));
});
test("torso ray ignores participants and decorations but stops at solid intervening meshes", () => {
  const engine = new NullEngine(),
    scene = new Scene(engine);
  try {
    const a = new TransformNode("a", scene),
      b = new TransformNode("b", scene);
    b.position.z = 2;
    const wall = MeshBuilder.CreateBox("wall", { size: 0.5 }, scene);
    wall.position.set(0, 1, 1);
    wall.computeWorldMatrix(true);
    assert.equal(hasMeleeLineOfSight(scene, a, b), false);
    wall.metadata = { combatOccluder: false };
    assert.equal(hasMeleeLineOfSight(scene, a, b), true);
    wall.metadata = { combatOccluder: true };
    assert.equal(hasMeleeLineOfSight(scene, a, b, [wall]), true);
    wall.parent = a;
    assert.equal(hasMeleeLineOfSight(scene, a, b), true);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});
test("legacy zero-health saves are valid data, not an implicit full-health checkpoint", () => {
  const profile = newProfile();
  profile.player.health = 0;
  assert.equal(validSave(profile), true);
  assert.equal(profile.player.health, 0);
});

test("spent lantern power can be rebuilt by posture breaks without any perfect parry", () => {
  let power = 0;
  for (let i = 0; i < 4; i++) power = postureBreakPower(power);
  assert.equal(power, 60);
  assert.equal(postureBreakPower(99), 100);
});

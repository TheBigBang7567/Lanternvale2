import test from "node:test";
import assert from "node:assert/strict";
import { executionAvailability } from "./judgement/availability.js";
import {
  trainingChoreographies,
  minokawaChoreographies,
} from "./judgement/choreography.js";
import { ExecutionSystem } from "./judgement/execution-system.js";
import { DefeatService } from "./judgement/defeat-service.js";

const profile = trainingChoreographies.spear;
function snapshot() {
  return {
    now: 1,
    distance: 2,
    facingDot: 1,
    direction: "front",
    clearLine: true,
    safeAnchor: true,
    animationsReady: true,
    player: {
      alive: true,
      validState: true,
      grounded: true,
      energy: 100,
      characterId: "wanderer",
      weapon: "spear",
    },
    target: {
      alive: true,
      boss: true,
      bossId: "guardian-training",
      instanceId: "boss-1",
      anatomy: "humanoid-proxy",
      healthFraction: 0.2,
      grounded: true,
      staggered: true,
      postureBroken: true,
      disrupted: true,
      vulnerableUntil: 3,
    },
  };
}
function fixture(overrides = {}) {
  const log = [],
    state = { energy: 100, commits: 0, reserved: false, valid: true };
  const adapter = {
    reserve() {
      if (state.reserved) return false;
      state.reserved = true;
      log.push("reserve");
      return true;
    },
    spend(n) {
      state.energy -= n;
      return true;
    },
    refund(n) {
      state.energy += n;
      log.push("refund");
    },
    begin() {
      log.push("begin");
      return true;
    },
    valid() {
      return state.valid;
    },
    commit() {
      state.commits++;
      log.push("defeat");
      return true;
    },
    present(name) {
      log.push(name);
    },
    cleanup() {
      log.push("cleanup");
    },
    release() {
      state.reserved = false;
      log.push("release");
    },
    finished(result) {
      log.push(result);
    },
    ...overrides,
  };
  return { system: new ExecutionSystem(adapter), state, log };
}
function markers(
  system,
  names = ["manifestation", "resistance", "strike", "resolution", "complete"],
) {
  const id = system.active.id;
  for (const name of names) system.marker(id, name);
  return id;
}

test("availability requires combat posture/disruption, safe contact and the exact weapon/anatomy", () => {
  assert.equal(executionAvailability(snapshot(), profile).allowed, true);
  for (const key of [
    "grounded",
    "staggered",
    "postureBroken",
    "disrupted",
    "boss",
    "alive",
  ]) {
    const s = snapshot();
    s.target[key] = false;
    assert.equal(executionAvailability(s, profile).allowed, false, key);
  }
  for (const patch of [
    { reserved: true },
    { transitioning: true },
    { healthFraction: 0.3 },
    { healthFraction: 0 },
    { vulnerableUntil: 1 },
    { anatomy: "giant-avian" },
  ]) {
    const s = snapshot();
    Object.assign(s.target, patch);
    assert.equal(executionAvailability(s, profile).allowed, false);
  }
  for (const patch of [
    { distance: NaN },
    { distance: 9 },
    { facingDot: -1 },
    { safeAnchor: false },
    { clearLine: false },
    { animationsReady: false },
  ])
    assert.equal(
      executionAvailability({ ...snapshot(), ...patch }, profile).allowed,
      false,
    );
  for (const patch of [
    { validState: false },
    { grounded: false },
    { alive: false },
    { energy: 49 },
    { weapon: "bow" },
  ]) {
    const s = snapshot();
    Object.assign(s.player, patch);
    assert.equal(executionAvailability(s, profile).allowed, false);
  }
  assert.equal(
    executionAvailability(snapshot(), { ...profile, energyCost: NaN }).allowed,
    false,
  );
});
test("duplicate activation rejected, energy charged once, events ordered and defeat committed once", () => {
  const { system, state } = fixture();
  assert.equal(system.request(snapshot(), profile), true);
  const id = system.active.id;
  assert.equal(system.request(snapshot(), profile), false);
  assert.equal(state.energy, 50);
  assert.equal(system.marker(id, "strike"), false);
  assert.equal(system.marker(id, "manifestation"), true);
  assert.equal(system.marker(id, "manifestation"), false);
  assert.equal(system.marker(id, "resistance"), true);
  assert.equal(state.commits, 0);
  assert.equal(system.marker(id, "strike"), true);
  assert.equal(system.marker(id, "strike"), false);
  assert.equal(state.commits, 1);
  assert.equal(system.marker(id, "resolution"), true);
  system.marker(id, "complete");
  assert.equal(system.active, null);
  assert.equal(state.reserved, false);
  assert.equal(system.request(snapshot(), profile), false);
});
test("time alone never defeats a boss; watchdog aborts and refunds missing animation events", () => {
  const { system, state } = fixture();
  system.request(snapshot(), profile);
  system.tick(4, 3);
  assert.equal(state.commits, 0);
  system.tick(20, 16);
  assert.equal(state.commits, 0);
  assert.equal(state.energy, 100);
  assert.equal(state.reserved, false);
  assert.equal(system.active, null);
});
test("pre-impact cancel refunds; post-impact cancel keeps one committed defeat and cost", () => {
  const a = fixture();
  a.system.request(snapshot(), profile);
  a.system.cancel();
  a.system.cancel();
  assert.equal(a.state.energy, 100);
  assert.equal(a.state.commits, 0);
  const b = fixture();
  b.system.request(snapshot(), profile);
  markers(b.system, ["manifestation", "resistance", "strike"]);
  b.system.cancel();
  assert.equal(b.state.energy, 50);
  assert.equal(b.state.commits, 1);
  assert.equal(b.state.reserved, false);
});
test("old animation callbacks cannot affect a restarted run", () => {
  const { system, state } = fixture();
  system.request(snapshot(), profile);
  const old = system.active.id;
  system.cancel();
  system.request(snapshot(), profile);
  assert.equal(system.marker(old, "manifestation"), false);
  assert.equal(state.commits, 0);
  markers(system);
  assert.equal(state.commits, 1);
});
test("invalid actors abort without damage, and valid distinct instances remain executable", () => {
  const { system, state } = fixture();
  system.request(snapshot(), profile);
  state.valid = false;
  system.tick(2, 0.1);
  assert.equal(state.energy, 100);
  assert.equal(state.reserved, false);
  state.valid = true;
  system.request(snapshot(), profile);
  markers(system);
  const next = snapshot();
  next.target.instanceId = "boss-2";
  assert.equal(system.request(next, profile), true);
});
test("resource race and animation failure release reservations without extra spending", () => {
  const a = fixture({
    spend() {
      return false;
    },
  });
  assert.equal(a.system.request(snapshot(), profile), false);
  assert.equal(a.state.reserved, false);
  const b = fixture({
    begin() {
      throw Error("missing animation");
    },
  });
  assert.equal(b.system.request(snapshot(), profile), false);
  assert.equal(b.state.energy, 100);
  assert.equal(b.state.reserved, false);
});
test("rejected impact never commits; throwing presentation after impact never refunds a completed defeat", () => {
  const a = fixture({
    commit() {
      return false;
    },
  });
  a.system.request(snapshot(), profile);
  markers(a.system, ["manifestation", "resistance", "strike"]);
  assert.equal(a.state.energy, 100);
  assert.equal(a.state.commits, 0);
  const b = fixture({
    present(name) {
      if (name === "strike") throw Error("audio device");
    },
  });
  b.system.request(snapshot(), profile);
  markers(b.system, ["manifestation", "resistance", "strike"]);
  assert.equal(b.state.commits, 1);
  assert.equal(b.state.energy, 50);
  assert.equal(b.state.reserved, false);
});
test("cleanup exceptions still release participants and refund aborted attempts", () => {
  const { system, state } = fixture({
    cleanup() {
      throw Error("disposed camera");
    },
  });
  system.request(snapshot(), profile);
  system.cancel();
  assert.equal(state.reserved, false);
  assert.equal(state.energy, 100);
});
test("five demo weapons have distinct source motions; Minokawa cannot use an unready humanoid fallback", () => {
  assert.equal(
    new Set(Object.values(trainingChoreographies).map((p) => p.playerClip))
      .size,
    5,
  );
  assert.equal(minokawaChoreographies.length, 5);
  for (const p of minokawaChoreographies) {
    assert.equal(p.bossId, "minokawa");
    assert.equal(p.anatomy, "giant-avian");
    assert.equal(p.ready, false);
    assert.ok(p.anchors.includes("underwing-left-contact"));
    assert.equal(executionAvailability(snapshot(), p).allowed, false);
  }
});
test("defeat service publishes an encounter mutation only once", () => {
  const service = new DefeatService();
  let rewards = 0;
  assert.equal(
    service.commit("unique-boss", () => rewards++),
    true,
  );
  assert.equal(
    service.commit("unique-boss", () => rewards++),
    false,
  );
  assert.equal(rewards, 1);
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  defaults,
  sanitizeSettings,
  SettingsStore,
} from "./starting/settings.js";
import { Tutorial, stages } from "./starting/tutorial.js";
import { tutorialCue } from "./starting/tutorial-cues.js";

test("Space defaults to jump; dodge has no binding or tutorial goal", () => {
  assert.equal(defaults.bindings.jump, " ");
  assert.equal(Object.hasOwn(defaults.bindings, "dodge"), false);
  assert.ok(
    stages.every((stage) =>
      stage.goals.every((goal) => !["dodge", "combatDodge"].includes(goal)),
    ),
  );
  const tutorial = new Tutorial({
    stage: 0,
    completed: ["move", "camera", "sprint"],
  });
  assert.match(
    tutorialCue(tutorial, { bindings: defaults.bindings }).label,
    /SPACE/,
  );
});
test("legacy default jump/dodge migrate to Space jump while unrelated settings survive", () => {
  const result = sanitizeSettings({
    version: 1,
    master: 0.2,
    bindings: { ...defaults.bindings, jump: "j", dodge: " ", interact: "i" },
  });
  assert.equal(result.bindings.jump, " ");
  assert.equal(result.bindings.interact, "i");
  assert.equal(result.master, 0.2);
  assert.equal(Object.hasOwn(result.bindings, "dodge"), false);
});
test("legacy custom Space binding swaps to former jump key without duplicates", () => {
  const result = sanitizeSettings({
    version: 1,
    bindings: { ...defaults.bindings, jump: "k", dodge: "alt", lantern: " " },
  });
  assert.equal(result.bindings.jump, " ");
  assert.equal(result.bindings.lantern, "k");
  assert.equal(
    new Set(Object.values(result.bindings)).size,
    Object.keys(result.bindings).length,
  );
});
test("new custom jump mapping remains configurable and migration persists without dodge", () => {
  const custom = {
    ...structuredClone(defaults),
    bindings: { ...defaults.bindings, jump: "k" },
  };
  assert.equal(sanitizeSettings({ ...custom, version: 1 }).bindings.jump, "k");
  let stored = JSON.stringify({
    version: 1,
    bindings: { ...defaults.bindings, jump: "j", dodge: " " },
  });
  const store = new SettingsStore({
    getItem: () => stored,
    setItem: (_, value) => {
      stored = value;
    },
  });
  store.write(store.read());
  assert.equal(JSON.parse(stored).bindings.jump, " ");
  assert.equal(Object.hasOwn(JSON.parse(stored).bindings, "dodge"), false);
});
test("saved tutorials waiting only on dodge resume without erasing progress", () => {
  const movement = new Tutorial({
    stage: 0,
    completed: ["move", "camera", "sprint", "jump", "interact"],
  });
  assert.equal(movement.stage, 1);
  const combat = new Tutorial({
    stage: 2,
    completed: ["lock", "light", "heavy", "combo"],
  });
  assert.equal(combat.stage, 3);
  const partial = new Tutorial({
    stage: 2,
    completed: ["lock", "light", "dodge"],
  });
  assert.equal(partial.stage, 2);
  assert.equal(partial.record("combatDodge"), false);
  partial.record("heavy");
  assert.equal(partial.record("combo"), true);
  assert.equal(partial.stage, 3);
  assert.equal(new Tutorial({ stage: 5, completed: [] }).stage, 5);
});

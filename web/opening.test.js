import test from "node:test";
import assert from "node:assert/strict";
import { LoadingSession, loadingTip, loadingTips } from "./starting/loading.js";
import {
  AwakeningSequence,
  awakeningFrame,
  awakeningDuration,
} from "./starting/awakening.js";
import { tutorialCue } from "./starting/tutorial-cues.js";
import { Tutorial } from "./starting/tutorial.js";
import { defaults } from "./starting/settings.js";
import { NullEngine, Scene, TransformNode, Vector3 } from "@babylonjs/core";
import {
  mountHipLantern,
  lanternWorldPosition,
} from "./starting/lantern-mount.js";

test("loading task completion reflects actual promises and rejects duplicate starts", async () => {
  let release;
  const events = [];
  const loader = new LoadingSession(
    [
      {
        id: "a",
        label: "Actor",
        load: () =>
          new Promise((resolve) => {
            release = resolve;
          }),
      },
      { id: "b", label: "Forest", load: async () => {} },
    ],
    (state) => events.push(state),
  );
  const promise = loader.run();
  assert.equal(loader.snapshot().completed, 0);
  assert.equal(await loader.run(), false);
  release();
  assert.equal(await promise, true);
  assert.equal(loader.snapshot().completed, 2);
  assert.equal(loader.running, false);
  assert.deepEqual(
    events.filter((e) => e.running).map((e) => e.completed),
    [0, 0, 1, 1, 2],
  );
});
test("loading failures are reported, not marked complete, and can retry", async () => {
  let fail = true;
  const loader = new LoadingSession([
    {
      id: "asset",
      label: "Asset",
      load: async () => {
        if (fail) throw Error("Network unavailable");
      },
    },
  ]);
  assert.equal(await loader.run(), false);
  assert.equal(loader.error, "Network unavailable");
  assert.equal(loader.snapshot().completed, 0);
  fail = false;
  assert.equal(await loader.run(), true);
  assert.equal(loader.error, null);
  assert.equal(loader.snapshot().completed, 1);
});
test("loading tips rotate without requiring an artificial wait", () => {
  assert.equal(loadingTip(0), loadingTips[0]);
  assert.equal(loadingTip(6), loadingTips[1]);
  assert.equal(loadingTip(36), loadingTips[0]);
  assert.equal(loadingTip(-1), loadingTips[0]);
});
function sequence() {
  const frames = [],
    cues = [];
  let handoffs = 0;
  const seq = new AwakeningSequence({
    frame: (f) => frames.push(f),
    cue: (c) => cues.push(c),
    finish: () => handoffs++,
  });
  return {
    seq,
    frames,
    cues,
    get handoffs() {
      return handoffs;
    },
  };
}
test("awakening pause freezes cues and timeline; completion hands control over once", () => {
  const x = sequence();
  x.seq.start();
  x.seq.tick(1);
  x.seq.paused = true;
  x.seq.tick(20);
  assert.equal(x.seq.elapsed, 1);
  assert.deepEqual(x.cues, ["bell"]);
  x.seq.paused = false;
  x.seq.tick(20);
  assert.deepEqual(x.cues, ["bell", "stir", "rise"]);
  assert.equal(x.handoffs, 1);
  x.seq.finish();
  x.seq.tick(20);
  assert.equal(x.handoffs, 1);
});
test("watching and skipping use the exact same finalizer and sequence can restart", () => {
  const watched = sequence(),
    skipped = sequence();
  watched.seq.start();
  watched.seq.tick(awakeningDuration);
  skipped.seq.start();
  skipped.seq.finish();
  assert.equal(watched.handoffs, skipped.handoffs);
  assert.equal(skipped.seq.finished, true);
  skipped.seq.start();
  assert.equal(skipped.seq.finished, false);
  skipped.seq.tick(awakeningDuration);
  assert.equal(skipped.handoffs, 2);
});
test("awakening starts black, has bounded framing and stable reduced-motion camera", () => {
  assert.equal(awakeningFrame(0).darkness, 1);
  assert.equal(awakeningFrame(10).darkness, 0);
  assert.equal(awakeningFrame(4, true).cameraBlend, 1);
  assert.equal(awakeningFrame(8, true).cameraBlend, 1);
  assert.equal(awakeningFrame(1).phase, "darkness");
  assert.equal(awakeningFrame(5).phase, "rising");
  for (let t = 0; t < 12; t += 0.1) {
    const f = awakeningFrame(t);
    assert.ok(f.cameraBlend >= 0 && f.cameraBlend <= 1);
    assert.ok(f.darkness >= 0 && f.darkness <= 1);
  }
});
test("tutorial shows one outstanding goal using actual bindings and contextual proximity", () => {
  const tutorial = new Tutorial(),
    options = {
      bindings: { ...defaults.bindings, jump: "k" },
      nearShrine: false,
      lanternOn: true,
    };
  assert.equal(tutorialCue(tutorial, options).goal, "move");
  tutorial.record("move");
  assert.equal(tutorialCue(tutorial, options).goal, "camera");
  tutorial.record("camera");
  tutorial.record("sprint");
  assert.ok(tutorialCue(tutorial, options).label.endsWith("K"));
  tutorial.record("jump");
  tutorial.record("dodge");
  assert.equal(tutorialCue(tutorial, options).goal, "interact");
  assert.ok(!tutorialCue(tutorial, options).label.includes("Examine"));
  assert.ok(
    tutorialCue(tutorial, { ...options, nearShrine: true }).label.includes(
      "Examine",
    ),
  );
  assert.equal(tutorial.stage, 0);
});
test("lantern clue responds to light state without awarding unperformed tutorial goals", () => {
  const tutorial = new Tutorial({ stage: 1, completed: ["lantern"] });
  const cue = tutorialCue(tutorial, {
    bindings: defaults.bindings,
    nearShrine: true,
    lanternOn: false,
  });
  assert.equal(cue.goal, "essence");
  assert.ok(cue.label.startsWith("Light"));
  assert.equal(tutorial.completed.has("essence"), false);
});
test("one hip mount follows the imported node and preserves prop scale", () => {
  const engine = new NullEngine(),
    scene = new Scene(engine);
  try {
    const actor = new TransformNode("actor", scene);
    actor.scaling.setAll(0.5);
    const hips = new TransformNode("hips", scene);
    hips.parent = actor;
    hips.position.y = 1.8;
    const lamp = new TransformNode("lamp", scene);
    mountHipLantern(lamp, actor);
    assert.equal(lamp.parent, hips);
    assert.equal(lamp.metadata.mount, "imported-hips");
    const before = lanternWorldPosition(lamp);
    hips.position.y += 1;
    const after = lanternWorldPosition(lamp);
    assert.ok(Math.abs(after.y - before.y - 0.5) < 1e-5);
    const scale = new Vector3();
    lamp.getWorldMatrix().decompose(scale);
    assert.ok(Math.abs(scale.x - 1) < 1e-5);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});

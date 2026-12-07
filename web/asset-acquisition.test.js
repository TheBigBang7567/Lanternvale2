import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { MovementFoley } from "./starting/movement-foley.js";
const root = new URL("../", import.meta.url);
const manifest = JSON.parse(
  readFileSync(new URL("Tools/opening_audio_manifest.json", root)),
);

test("acquired audio originals match pinned upstream blobs and SHA256 records", () => {
  assert.equal(manifest.repository, "KenneyNL/Starter-Kit-FPS");
  assert.equal(manifest.license, "CC0-1.0");
  assert.equal(manifest.files.length, 3);
  const evidence = readFileSync(
    new URL(manifest.licenseEvidence, root),
    "utf8",
  );
  assert.ok(evidence.includes("sound effects) are [CC0 licensed]"));
  for (const file of manifest.files) {
    const bytes = readFileSync(new URL(file.path, root));
    assert.equal(bytes.length, file.bytes);
    assert.equal(bytes.subarray(0, 4).toString(), "OggS");
    assert.equal(createHash("sha256").update(bytes).digest("hex"), file.sha256);
    assert.equal(
      createHash("sha1")
        .update(Buffer.from(`blob ${bytes.length}\0`))
        .update(bytes)
        .digest("hex"),
      file.gitBlob,
    );
  }
});
test("asset audit lists unchanged local files and hashes without claiming approval", () => {
  const audit = JSON.parse(
    readFileSync(new URL("Docs/OPENING_ASSET_AUDIT.json", root)),
  );
  assert.equal(audit.files.length, audit.totalFiles);
  assert.equal(
    audit.files.reduce((n, f) => n + f.bytes, 0),
    audit.totalBytes,
  );
  for (const file of audit.files) {
    const bytes = readFileSync(new URL(file.path, root));
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      file.sha256,
      file.path,
    );
  }
});
function fixture() {
  const voices = [];
  const context = {
    state: "running",
    destination: {},
    decodeAudioData: async () => ({}),
    createBufferSource() {
      const s = {
        playbackRate: { value: 1 },
        connect() {},
        disconnect() {},
        start() {
          s.started = true;
        },
        stop() {
          s.stopped = true;
        },
      };
      voices.push(s);
      return s;
    },
    createGain() {
      return { gain: { value: 1 }, connect() {}, disconnect() {} };
    },
  };
  const settings = { master: 0.5, effects: 0.4 };
  const foley = new MovementFoley(
    () => context,
    () => settings,
    {},
  );
  foley.buffers = { walking: {}, land: {} };
  return { foley, context, voices, settings };
}
const tick = (foley, patch = {}) =>
  foley.update({
    distance: 0.32,
    dt: 0.1,
    grounded: true,
    enabled: true,
    ...patch,
  });
test("movement audio follows traveled distance; idle, airborne and pause stop the loop", () => {
  const { foley, voices } = fixture();
  tick(foley);
  assert.equal(voices.length, 1);
  assert.equal(voices[0].loop, true);
  assert.ok(Math.abs(foley.walking.gain.gain.value - 0.07) < 1e-8);
  tick(foley);
  assert.equal(voices.length, 1);
  tick(foley, { distance: 0 });
  assert.equal(voices[0].stopped, true);
  assert.equal(foley.walking, null);
  tick(foley, { grounded: false });
  assert.equal(voices.length, 1);
  tick(foley);
  assert.equal(voices.length, 3);
  tick(foley, { enabled: false });
  assert.equal(foley.sources.size, 0);
  assert.equal(foley.walking, null);
});
test("movement audio respects mute and context suspension; resets avoid phantom landings", () => {
  const { foley, voices, settings, context } = fixture();
  context.state = "suspended";
  tick(foley);
  assert.equal(voices.length, 0);
  context.state = "running";
  settings.master = 0;
  tick(foley);
  assert.equal(foley.walking.gain.gain.value, 0);
  foley.reset();
  tick(foley, { distance: 0 });
  assert.equal(voices.length, 1);
  foley.dispose();
  tick(foley);
  assert.equal(voices.length, 1);
});
test("audio decode occurs when delayed bytes arrive and optional fetch failure is nonfatal", async () => {
  const { foley } = fixture();
  foley.buffers = {};
  foley.decode();
  foley.data.walking = new ArrayBuffer(4);
  foley.decode();
  await Promise.resolve();
  assert.ok(foley.buffers.walking);
  const optional = new MovementFoley(
    () => null,
    () => ({}),
    { walking: "data:invalid" },
  );
  assert.equal(await optional.prepare(), false);
  assert.equal(optional.failed, true);
  optional.dispose();
});

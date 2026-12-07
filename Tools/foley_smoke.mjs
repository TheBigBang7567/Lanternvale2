/** Browser decode/lifecycle test, not a listening or artistic approval. */
import assert from "node:assert/strict";
import { chromium as playwright } from "playwright-core";
import chromium from "@sparticuz/chromium";
const browser = await playwright.launch({
  executablePath:
    process.env.BROWSER_EXECUTABLE || (await chromium.executablePath()),
  args: [
    ...chromium.args,
    "--enable-unsafe-swiftshader",
    "--autoplay-policy=no-user-gesture-required",
  ],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const base = process.env.PREVIEW_URL || "http://127.0.0.1:4173";
  await page.route(base + "/__foley-test", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Foley validation</title>",
    }),
  );
  await page.goto(base + "/__foley-test");
  const result = await page.evaluate(async () => {
    const { MovementFoley } = await import("/web/starting/movement-foley.js");
    const context = new AudioContext();
    await context.resume();
    const prefix = "/Assets/_Project/Audio/Kenney/StarterKitFPS/";
    const urls = { walking: prefix + "walking.ogg", land: prefix + "land.ogg" };
    const foley = new MovementFoley(
      () => context,
      () => ({ master: 0, effects: 1 }),
      urls,
    );
    const prepared = await foley.prepare(),
      durations = {};
    for (const [name, data] of Object.entries(foley.data)) {
      foley.buffers[name] = await context.decodeAudioData(data.slice(0));
      durations[name] = foley.buffers[name].duration;
    }
    const jump = await context.decodeAudioData(
      await (await fetch(prefix + "jump_a.ogg")).arrayBuffer(),
    );
    durations.jump = jump.duration;
    foley.update({ distance: 0.32, dt: 0.1, grounded: true, enabled: true });
    const playing = !!foley.walking,
      muted = foley.walking?.gain.gain.value === 0;
    foley.update({ distance: 0, dt: 0.1, grounded: true, enabled: false });
    const stopped = foley.walking === null && foley.sources.size === 0;
    foley.dispose();
    await context.close();
    return { prepared, durations, playing, muted, stopped };
  });
  assert.equal(result.prepared, true);
  assert.equal(result.playing, true);
  assert.equal(result.muted, true);
  assert.equal(result.stopped, true);
  assert.ok(result.durations.walking > 4);
  assert.ok(result.durations.land > 0);
  assert.ok(result.durations.jump > 0);
  assert.deepEqual(errors, []);
  console.log(
    "PASS original Ogg browser decode, movement loop, mute and stop/disposal",
    result.durations,
  );
} finally {
  await browser.close();
}

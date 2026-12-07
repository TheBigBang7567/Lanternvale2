/** Production-playable integration checks. Uses valid existing-save fixtures, not debug game APIs. */
import assert from "node:assert/strict";
import { chromium as playwright } from "playwright-core";
import chromium from "@sparticuz/chromium";
import { newProfile } from "../web/starting/save-manager.js";
const browser = await playwright.launch({
  executablePath:
    process.env.BROWSER_EXECUTABLE || (await chromium.executablePath()),
  args: [...chromium.args, "--enable-unsafe-swiftshader"],
});
const base = process.env.PREVIEW_URL || "http://127.0.0.1:4173";
async function load(profile) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  await context.addInitScript(
    (data) => localStorage.setItem("lantern-vale.save.0", JSON.stringify(data)),
    profile,
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForSelector("#loading.hidden", {
    state: "attached",
    timeout: 60000,
  });
  await page.click("#continue-game");
  await page.waitForSelector('body[data-screen="game"]', { timeout: 60000 });
  return { page, context, errors };
}
try {
  const dead = newProfile();
  dead.player.health = 0;
  const a = await load(dead);
  await a.page.waitForFunction(
    () => document.getElementById("hp-value").textContent === "0",
  );
  assert.equal(await a.page.locator("#hp-value").textContent(), "0");
  await a.page.click("#reset");
  await a.page.waitForFunction(
    () => document.getElementById("hp-value").textContent === "100",
  );
  assert.deepEqual(a.errors, []);
  await a.context.close();
  console.log(
    "PASS zero-health save stays dead until explicit encounter reset",
  );
  const migrated = newProfile();
  migrated.tutorial = { stage: 3, completed: ["parry", "riposte"] };
  migrated.player.position = [0, 0, 1];
  const b = await load(migrated);
  await b.page.waitForFunction(() =>
    document.getElementById("tutorial-title").textContent.includes("guardian"),
  );
  assert.equal(await b.page.locator("#tutorial-goals .current").count(), 1);
  await b.page.waitForSelector("#enemy-telegraph:not([hidden])", {
    timeout: 20000,
  });
  assert.ok(
    (await b.page.locator("#enemy-state").textContent()).includes("SWEEP"),
  );
  await b.page.keyboard.down("Shift");
  await b.page.keyboard.down("s");
  await b.page.waitForSelector("#enemy-telegraph[hidden]", {
    state: "attached",
    timeout: 20000,
  });
  await b.page.keyboard.up("s");
  await b.page.keyboard.up("Shift");
  assert.equal(await b.page.locator("#hp-value").textContent(), "100");
  await b.page.waitForSelector('#save-menu[data-save-ready="true"]');
  await b.page.click("#save-menu");
  await b.page.waitForSelector('body[data-screen="menu"]');
  const saved = await b.page.evaluate(() =>
    JSON.parse(localStorage.getItem("lantern-vale.save.0")),
  );
  assert.equal(saved.tutorial.stage, 4);
  assert.equal(saved.tutorial.completed.includes("perfect"), false);
  assert.equal(saved.player.health, 100);
  assert.deepEqual(b.errors, []);
  await b.context.close();
  console.log(
    "PASS legacy perfect-only gate migrates, readable enemy tell, ordinary movement avoids strike, and progression saves",
  );
} finally {
  await browser.close();
}

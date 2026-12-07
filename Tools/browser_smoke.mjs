/** Optional real-browser smoke test. See Docs/STARTING_EXPERIENCE.md for dependencies. */
import assert from "node:assert/strict";
import { chromium as playwright } from "playwright-core";
let executablePath = process.env.BROWSER_EXECUTABLE,
  args = ["--enable-unsafe-swiftshader"];
if (!executablePath) {
  const chromium = (await import("@sparticuz/chromium")).default;
  executablePath = await chromium.executablePath();
  args = [...chromium.args, ...args];
}
const browser = await playwright.launch({
  executablePath,
  args,
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  await page.goto(process.env.PREVIEW_URL || "http://127.0.0.1:4173");
  await page.waitForSelector("#loading.hidden", {
    state: "attached",
    timeout: 60000,
  });
  assert.equal(await page.locator("#continue-game").isDisabled(), true);
  await page.locator("#new-game").click();
  assert.equal(await page.locator(".save-slot").count(), 3);
  await page.locator(".save-slot button").first().click();
  await page.waitForSelector('body[data-screen="opening"]');
  await page.locator("#skip-opening").click();
  await page.waitForSelector('body[data-screen="game"]');
  await page.keyboard.down("w");
  await page.waitForTimeout(500);
  await page.keyboard.up("w");
  await page.keyboard.press(" ");
  await page.waitForSelector('#save-menu[data-save-ready="true"]',{timeout:15000});
  await page.locator("#save-menu").click();
  await page.waitForSelector('body[data-screen="menu"]');
  const before = await page.evaluate(
    () => JSON.parse(localStorage.getItem("lantern-vale.save.0")).profileId,
  );
  await page.locator("#new-game").click();
  await page.locator(".save-slot button").first().click();
  await page.locator("#confirm-no").click();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("lantern-vale.save.0")).profileId,
    ),
    before,
  );
  await page.locator("#panel-back").click();
  await page.locator("#settings-menu").click();
  await page.getByRole("button", { name: "Gameplay", exact: true }).click();
  await page.getByText("Larger UI text", { exact: true }).click();
  await page.getByRole("button", { name: "Apply & save", exact: true }).click();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("lantern-vale.settings")).largeText,
    ),
    true,
  );
  await page.locator("#panel-back").click();
  await page.locator("#credits-menu").click();
  assert.ok(
    await page
      .locator("#panel-content")
      .textContent()
      .then((text) => text.includes("Kay Lousberg")),
  );
  await page.reload();
  await page.waitForSelector("#loading.hidden", {
    state: "attached",
    timeout: 60000,
  });
  assert.equal(await page.locator("#continue-game").isEnabled(), true);
  assert.equal(await page.locator("body.large-text").count(), 1);
  await page.locator("#continue-game").click();
  await page.waitForSelector('body[data-screen="game"]');
  await page.keyboard.press("Escape");
  await page.waitForSelector('body[data-screen="paused-menu"]');
  await page
    .getByRole("button", { name: "Resume journey", exact: true })
    .click();
  await page.waitForSelector('body[data-screen="game"]');
  assert.deepEqual(errors, []);
  console.log(
    "PASS: WebGL menu/load, 3 slots, opening skip, controls, save, overwrite cancellation, settings persistence, credits, reload/Continue and pause/resume; no page errors.",
  );
} finally {
  await browser.close();
}

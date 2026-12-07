/** Optional WebGL lifecycle regression. Does not certify final art or the complete prologue. */
import assert from "node:assert/strict";
import { chromium as playwright } from "playwright-core";
const chromium = (await import("@sparticuz/chromium")).default;
const browser = await playwright.launch({
  executablePath:
    process.env.BROWSER_EXECUTABLE || (await chromium.executablePath()),
  args: [...chromium.args, "--enable-unsafe-swiftshader"],
});
const base = process.env.PREVIEW_URL || "http://127.0.0.1:4173";
async function newPage() {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.error("browser", m.text());
  });
  return { context, page, errors };
}
async function title(page) {
  await page.goto(base);
  await page.waitForSelector("#loading.hidden", {
    state: "attached",
    timeout: 60000,
  });
}
async function begin(page) {
  await page.click("#new-game");
  await page.locator(".save-slot button").first().click();
}
async function state(page) {
  return page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("lantern-vale.save.0"));
    return { player: s.player, tutorial: s.tutorial, world: s.world };
  });
}
try {
  const a = await newPage();
  let blocked = 0;
  await a.page.route("**/*", async (route) => {
    const request = route.request();
    if (
      ["xhr", "fetch"].includes(request.resourceType()) &&
      request.url().includes("Skeleton_Warrior.glb")
    ) {
      blocked++;
      await route.abort("failed");
    } else await route.continue();
  });
  await title(a.page);
  assert.equal(blocked, 0, "Gameplay boss asset must not load before title");
  await begin(a.page);
  await a.page.waitForSelector("#loading-failure:not([hidden])", {
    timeout: 60000,
  });
  assert.ok(blocked >= 1);
  assert.equal(
    await a.page.locator("body").getAttribute("data-screen"),
    "loading",
  );
  assert.ok(
    (await a.page.locator("#loading-error").textContent()).includes("Unable"),
  );
  await a.page.unroute("**/*");
  await a.page.click("#retry-journey");
  await a.page
    .waitForSelector('body[data-screen="opening"]', { timeout: 30000 })
    .catch(async (e) => {
      console.error(
        await a.page.locator("#journey-loading").innerText(),
        a.errors,
        await a.page.locator("body").evaluate((el) => ({ ...el.dataset })),
      );
      throw e;
    });
  await a.page.click("#pause-opening");
  await a.page.waitForSelector('body[data-screen="opening-paused"]');
  await a.page.waitForTimeout(10500);
  assert.equal(
    await a.page.locator("body").getAttribute("data-screen"),
    "opening-paused",
  );
  await a.page.click("#resume-opening");
  await a.page
    .waitForSelector('body[data-screen="game"]', { timeout: 45000 })
    .catch(async (e) => {
      console.error(
        "handoff wait",
        await a.page.locator("body").getAttribute("data-screen"),
        a.errors,
        await a.page.locator("body").evaluate((el) => ({ ...el.dataset })),
      );
      throw e;
    });
  const watched = await state(a.page);
  assert.equal(watched.world.awakeningSeen, true);
  assert.equal(await a.page.locator("#tutorial-goals .current").count(), 1);
  assert.deepEqual(a.errors, []);
  console.log(
    "PASS lazy gameplay load, failure/retry, awakening pause/resume, watched completion and one contextual instruction",
  );
  await a.context.close();
  const b = await newPage();
  await title(b.page);
  await begin(b.page);
  await b.page.waitForSelector('body[data-screen="opening"]', {
    timeout: 60000,
  });
  await b.page.locator("#skip-opening").evaluate((button) => button.click());
  await b.page.waitForSelector('body[data-screen="game"]');
  const skipped = await state(b.page);
  assert.deepEqual(skipped, watched);
  assert.deepEqual(b.errors, []);
  await b.page.reload();
  await b.page.waitForSelector("#loading.hidden", {
    state: "attached",
    timeout: 60000,
  });
  await b.page.click("#continue-game");
  await b.page.waitForSelector('body[data-screen="game"]', { timeout: 60000 });
  assert.deepEqual(await state(b.page), skipped);
  assert.deepEqual(b.errors, []);
  console.log(
    "PASS watched/skip saved gameplay equivalence and Continue without replay",
  );
  await b.context.close();
} finally {
  await browser.close();
}

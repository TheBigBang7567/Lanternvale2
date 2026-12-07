import { chromium as playwright } from "playwright-core";
import chromium from "@sparticuz/chromium";
import assert from "node:assert/strict";
const browser = await playwright.launch({
  executablePath:
    process.env.BROWSER_EXECUTABLE || (await chromium.executablePath()),
  args: [...chromium.args, "--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(
    (process.env.PREVIEW_URL || "http://127.0.0.1:4173") +
      "/Tools/judgement-harness.html",
  );
  await page.waitForFunction(() => !document.getElementById("start").disabled, {
    timeout: 60000,
  });
  for (const weapon of ["daggers", "greatsword", "spear", "staff", "bow"]) {
    await page.selectOption("#weapon", weapon);
    await page.click("#start");
    await page.waitForFunction(
      () =>
        JSON.parse(document.getElementById("result").textContent).lastResult,
      { timeout: 20000 },
    );
    const result = JSON.parse(await page.locator("#result").textContent());
    assert.equal(
      result.lastResult.success,
      true,
      JSON.stringify({ weapon, result }),
    );
    assert.equal(result.commits, 1);
    assert.equal(result.energy, 50);
    assert.equal(result.error, null);
    console.log("PASS", weapon, result.lastResult);
  }
  await page.click("#start");
  await page.waitForFunction(
    () => JSON.parse(document.getElementById("result").textContent).active,
  );
  await page.click("#abort");
  await page.waitForFunction(
    () => JSON.parse(document.getElementById("result").textContent).lastResult,
  );
  const result = JSON.parse(await page.locator("#result").textContent());
  assert.equal(result.commits, 0);
  assert.equal(result.energy, 100);
  assert.equal(result.lastResult.reason, "fixture-cancel");
  assert.deepEqual(errors, []);
  console.log("PASS pre-strike abort and no browser errors");
  await page.goto(process.env.PREVIEW_URL || "http://127.0.0.1:4173");
  await page.waitForSelector("#loading.hidden", {
    state: "attached",
    timeout: 60000,
  });
  await page.waitForTimeout(1500);
  assert.deepEqual(errors, []);
  console.log("PASS main entry imports without browser exceptions");
} finally {
  await browser.close();
}

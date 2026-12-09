import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

// Smoke-test the actual Pages artifact, including its CSS, fonts and worker URL.
const url = "http://127.0.0.1:5182/cotulenh/";
const server = spawn(
  process.execPath,
  [
    "--preserve-symlinks",
    "--preserve-symlinks-main",
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "5182",
    "--strictPort",
  ],
  { stdio: "pipe", windowsHide: true },
);
let browser;
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error("Preview server exited");
    try {
      ready = (await fetch(url)).ok;
    } catch {
      /* server is starting */
    }
    if (ready) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  assert.ok(ready, "Preview server starts");
  browser = await chromium.launch({
    headless: true,
    channel: process.env.CI ? undefined : "msedge",
  });
  const page = await browser.newPage();
  const errors = [],
    failures = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push(response.url());
  });
  const worker = page.waitForEvent("worker", { timeout: 20000 });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page
      .locator("body")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(245, 244, 238)",
  );
  await page.getByTestId("square-f5").click();
  await page.getByTestId("square-f6").click();
  if (await page.getByRole("dialog").isVisible())
    await page.getByRole("button", { name: "Vẫn đi nước này" }).click();
  assert.match((await worker).url(), /\/cotulenh\/assets\/ai\.worker-/);
  await page.waitForFunction(
    () => document.querySelectorAll(".history li").length === 2,
    { timeout: 20000 },
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(failures, []);
  console.log(
    "Production smoke passed: Pages base path, stylesheet, fonts, worker and human/AI round trip.",
  );
} finally {
  await browser?.close();
  server.kill();
}

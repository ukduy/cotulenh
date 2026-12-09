import { test, expect } from "@playwright/test";
import {
  initialState,
  legalMoves,
  applyMove,
  coord,
  RULESET,
} from "../src/game/engine";
import { SAVE_KEY } from "../src/game/storage";
test("enter HQ, select commander on mobile, leave, undo and reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.getByTestId("square-g1").click();
  await page.getByTestId("square-f1").click();
  await expect(page.locator(".history li")).toHaveCount(2, { timeout: 20000 });
  await expect(page.getByTestId("square-f1")).toHaveAttribute(
    "aria-label",
    /Sở chỉ huy.*Tư lệnh|Tư lệnh.*Sở chỉ huy/,
  );
  await page.getByTestId("square-f1").click();
  await expect(page.locator(".stack-selector")).toBeVisible();
  await page
    .locator(".stack-selector button")
    .filter({ hasText: "Tư lệnh" })
    .click();
  await page.screenshot({
    path: ".codex/qa/transport-mobile.png",
    fullPage: true,
  });
  await page.getByTestId("square-g1").click();
  await expect(page.locator(".history li")).toHaveCount(4, { timeout: 20000 });
  await page.getByRole("button", { name: "Đi lại", exact: true }).click();
  await expect(page.locator(".history li")).toHaveCount(2);
  await page.reload();
  await expect(page.getByTestId("square-f1")).toHaveAttribute(
    "aria-label",
    /Sở chỉ huy.*Tư lệnh|Tư lệnh.*Sở chỉ huy/,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("transport pickup via click then drag passenger out of group", async ({
  page,
}) => {
  let s = initialState();
  const moves = [];
  for (const [from, to] of [
    ["f5", "e5"],
    ["f8", "f7"],
  ]) {
    const m = legalMoves(s).find(
      (m) => coord(m.from) === from && coord(m.to) === to,
    )!;
    if (!m) throw Error("fixture");
    moves.push(m);
    s = applyMove(s, m);
  }
  await page.addInitScript(
    ({ key, data }) => localStorage.setItem(key, JSON.stringify(data)),
    { key: SAVE_KEY, data: { ruleset: RULESET, moves } },
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("./");
  await page.getByTestId("square-e4").click();
  await page.getByTestId("square-e5").click();
  await expect(page.locator(".history li")).toHaveCount(4, { timeout: 20000 });
  await page.getByTestId("square-e5").click();
  await page
    .locator(".stack-selector button")
    .filter({ hasText: "Bộ binh" })
    .click();
  await page.screenshot({
    path: ".codex/qa/transport-desktop.png",
    fullPage: true,
  });
  const source = await page.getByTestId("square-e5").boundingBox(),
    target = await page.getByTestId("square-f5").boundingBox();
  await page.mouse.move(
    source!.x + source!.width / 2,
    source!.y + source!.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    target!.x + target!.width / 2,
    target!.y + target!.height / 2,
    { steps: 6 },
  );
  await page.mouse.up();
  if (await page.getByRole("dialog").isVisible())
    await page.getByRole("button", { name: "Vẫn đi nước này" }).click();
  await expect(page.locator(".history li")).toHaveCount(6, { timeout: 20000 });
  await page.locator(".history li").nth(4).getByRole("button").click();
  await expect(page.getByTestId("square-f5")).toHaveAttribute(
    "aria-label",
    /Bộ binh/,
  );
  await expect(page.getByTestId("square-e5")).toHaveAttribute(
    "aria-label",
    /Xe tăng/,
  );
});

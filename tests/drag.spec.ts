import { test, expect, type Page } from "@playwright/test";
import { initialState, legalMoves, applyMove, coord } from "../src/game/engine";

async function seed(page: Page) {
  let state = initialState();
  const moves = [];
  for (const [from, to] of [
    ["f5", "f6"],
    ["e9", "e7"],
  ]) {
    const move = legalMoves(state).find(
      (m) => coord(m.from) === from && coord(m.to) === to,
    )!;
    if (!move) throw Error(`Invalid test fixture ${from}-${to}`);
    moves.push(move);
    state = applyMove(state, move);
  }
  await page.addInitScript(
    (data) => localStorage.setItem("cotulenh.game.v2", JSON.stringify(data)),
    { ruleset: "training-2", moves },
  );
  await page.goto("./");
  await expect(page.locator(".history li")).toHaveCount(2);
}
async function center(page: Page, square: string) {
  const box = await page.getByTestId(`square-${square}`).boundingBox();
  if (!box) throw Error(`No square ${square}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
test("drag warns before release; escape, outside, cancel and click confirmation preserve state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await seed(page);
  await page.getByTestId("square-e4").scrollIntoViewIfNeeded();
  let from = await center(page, "e4"),
    to = await center(page, "e6");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await expect(page.getByTestId("drag-preview")).toContainText(
    "Cảnh báo trước khi thả",
  );
  await expect(page.getByTestId("drag-preview")).toContainText("Xe tăng");
  await expect(page.getByTestId("drag-preview")).toContainText("e7");
  await expect(page.locator(".history li")).toHaveCount(2);
  await expect(page.locator(".threat-line")).toHaveCount(1);
  await page.screenshot({
    path: ".codex/qa/drag-warning-desktop.png",
    fullPage: true,
  });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.getByTestId("drag-preview")).toHaveCount(0);
  await expect(page.locator(".history li")).toHaveCount(2);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(4, 4, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator(".history li")).toHaveCount(2);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("Xe tăng");
  await expect(page.getByRole("dialog")).toContainText("e7");
  await expect(page.locator(".threat-destinations")).toContainText("e6");
  await expect(page.locator(".threat-rule")).toContainText("1–2");
  await page.screenshot({
    path: ".codex/qa/danger-dialog-desktop.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Chọn lại", exact: true }).click();
  await expect(page.locator(".history li")).toHaveCount(2);
  // Selection survives cancelling; click destination invokes the same detailed report.
  await page.getByTestId("square-e6").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Vẫn đi nước này" }).click();
  await expect(page.locator(".history li")).toHaveCount(4, { timeout: 20000 });
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("cotulenh.game.v2")!).moves[2].to,
    ),
  ).toEqual({ x: 4, y: 6 });
});
test("safe, illegal, right-click and rapid drags do not create duplicate moves", async ({
  page,
}) => {
  await seed(page);
  await page.getByTestId("square-e4").scrollIntoViewIfNeeded();
  const from = await center(page, "e4"),
    illegal = await center(page, "d5"),
    safe = await center(page, "f4");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(safe.x, safe.y);
  await page.mouse.up({ button: "right" });
  await expect(page.getByTestId("drag-preview")).toHaveCount(0);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(illegal.x, illegal.y, { steps: 3 });
  await expect(page.getByTestId("drag-preview")).toContainText("Không thể thả");
  await page.mouse.up();
  await expect(page.locator(".history li")).toHaveCount(2);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(safe.x, safe.y, { steps: 1 });
  await expect(page.getByTestId("drag-preview")).toContainText(
    "Chưa thấy nguy cơ",
  );
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".history li")).toHaveCount(4, { timeout: 20000 });
});
test.describe("touch interaction", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  test("touch drag previews risk, pointer cancellation and scaled large-board coordinates", async ({
    page,
    context,
  }) => {
    await seed(page);
    const cdp = await context.newCDPSession(page);
    await page.getByTestId("square-e4").scrollIntoViewIfNeeded();
    let from = await center(page, "e4"),
      to = await center(page, "e6");
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ ...from, id: 1 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ ...to, id: 1 }],
    });
    await expect(page.getByTestId("drag-preview")).toContainText("e7");
    await page.screenshot({
      path: ".codex/qa/drag-warning-mobile.png",
      fullPage: true,
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchCancel",
      touchPoints: [],
    });
    await expect(page.getByTestId("drag-preview")).toHaveCount(0);
    await expect(page.locator(".history li")).toHaveCount(2);
    await page.getByRole("button", { name: "Bàn cờ lớn" }).click();
    await page.locator(".board-scroll").evaluate((el) => (el.scrollLeft = 100));
    await page.getByTestId("square-e4").scrollIntoViewIfNeeded();
    from = await center(page, "e4");
    to = await center(page, "e6");
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ ...from, id: 2 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ ...to, id: 2 }],
    });
    await expect(page.getByTestId("drag-preview")).toContainText("Cảnh báo");
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: ".codex/qa/danger-dialog-mobile.png",
      fullPage: true,
    });
    await page.getByRole("button", { name: "Chọn lại", exact: true }).click();
    await expect(page.locator(".history li")).toHaveCount(2);
    await page.getByTestId("square-e6").tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Chọn lại", exact: true }).click();
    // Empty-space swipes pan the enlarged board and page rather than moving a piece.
    await page.getByTestId("square-g7").scrollIntoViewIfNeeded();
    const empty = await center(page, "g7");
    const before = await page
      .locator(".board-scroll")
      .evaluate((el) => el.scrollLeft);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ ...empty, id: 3 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: empty.x - 50, y: empty.y - 30, id: 3 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    expect(
      await page.locator(".board-scroll").evaluate((el) => el.scrollLeft),
    ).toBeGreaterThan(before);
    await expect(page.locator(".history li")).toHaveCount(2);
  });
});

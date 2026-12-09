import { test, expect } from "@playwright/test";
test("human move, worker reply, persisted resume, replay, undo and new game", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Phòng luyện tập", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".selection-ring")).toHaveCount(0);
  await page.getByTestId("square-f5").click();
  await expect(page.getByTestId("square-f6")).toHaveAttribute(
    "aria-label",
    /hợp lệ/,
  );
  await page.getByTestId("square-f6").click();
  if (await page.getByRole("dialog").isVisible())
    await page.getByRole("button", { name: "Vẫn đi nước này" }).click();
  await expect(page.locator(".history li")).toHaveCount(2, { timeout: 20000 });
  await expect(page.locator(".player-strip")).toContainText("Đến lượt bạn");
  await page.reload();
  await expect(page.locator(".history li")).toHaveCount(2);
  await page.locator(".history li button").first().click();
  await expect(page.getByRole("button", { name: "Về hiện tại" })).toBeVisible();
  await expect(page.getByTestId("square-f6")).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await page.getByRole("button", { name: "Về hiện tại" }).click();
  await page.getByRole("button", { name: "Đi lại", exact: true }).click();
  await expect(page.locator(".history li")).toHaveCount(0);
  await expect(page.getByTestId("square-f5")).toHaveAttribute(
    "aria-label",
    /Bộ binh/,
  );
  await page.getByRole("button", { name: "Gợi ý", exact: true }).click();
  await expect(page.locator(".hint-message")).toBeVisible({ timeout: 20000 });
  await expect(page.locator(".hint-path")).toHaveCount(1);
  await page.getByRole("button", { name: "Ván mới", exact: true }).click();
  // No played moves after undo: a new empty game needs no destructive confirmation.
  await expect(page.locator(".history li")).toHaveCount(0);
  await page.getByTestId("square-f5").click();
  await page.getByTestId("square-f6").click();
  if (await page.getByRole("dialog").isVisible())
    await page.getByRole("button", { name: "Vẫn đi nước này" }).click();
  await expect(page.locator(".history li")).toHaveCount(2, { timeout: 20000 });
  await page.getByRole("button", { name: "Ván mới", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Giữ ván này" }).click();
  await expect(page.locator(".history li")).toHaveCount(2);
  await page.getByRole("button", { name: "Ván mới", exact: true }).click();
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await expect(page.locator(".history li")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("six interactive lessons preserve the game and persist completion", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Học chơi", exact: true }).click();
  const exercises = [
    ["f4", "f5"],
    ["e4", "g4"],
    ["f4", "f7"],
    ["h6", "h7"],
    ["g4", "i4"],
    ["b4", "e4"],
  ];
  for (let i = 0; i < exercises.length; i++) {
    const [from, to] = exercises[i];
    await page.getByTestId(`square-${from}`).click();
    await page.getByTestId(`square-${to}`).click();
    await expect(
      page.getByText("Đúng rồi! Bạn đã hoàn thành bài này."),
    ).toBeVisible();
    if (i < exercises.length - 1)
      await page.getByRole("button", { name: "Bài tiếp theo" }).click();
  }
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("cotulenh.lessons")!),
    ),
  ).toHaveLength(6);
  await page.getByRole("button", { name: "Về ván đang chơi" }).click();
  await expect(page.locator(".history li")).toHaveCount(0);
  await expect(page.getByTestId("square-f5")).toHaveAttribute(
    "aria-label",
    /Bộ binh/,
  );
});
test("responsive light/dark, English, keyboard, handbook, rules and damaged saves", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("./");
  await page.getByRole("button", { name: "Xe tăng", exact: true }).click();
  await expect(page.locator(".piece-guide h2")).toHaveText("Xe tăng");
  await page.screenshot({
    path: ".codex/qa/desktop-light.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(
    page.getByRole("heading", { name: "Practice room", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({ path: ".codex/qa/desktop-dark.png", fullPage: true });
  await page.getByTestId("square-g1").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByTestId("square-f1")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".message")).toContainText(
    "Headquarters cannot move",
  );
  await page
    .getByRole("button", { name: "Training rules", exact: true })
    .click();
  await expect(page.locator(".rules-page")).toContainText(/transport/i);
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("button", { name: "Practice room", exact: true })
    .click();
  await page.screenshot({ path: ".codex/qa/mobile-dark.png", fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Light theme" }).click();
  await page.getByRole("button", { name: "Chuyển sang tiếng Việt" }).click();
  await page.screenshot({ path: ".codex/qa/mobile-light.png", fullPage: true });
  await page.getByRole("button", { name: "Bàn cờ lớn", exact: true }).click();
  expect(
    await page
      .locator(".board-scroll")
      .evaluate((el) => el.scrollWidth > el.clientWidth),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.evaluate(() => localStorage.setItem("cotulenh.game.v1", "{bad"));
  await page.reload();
  await expect(page.locator(".message")).toContainText(
    "Ván lưu không tương thích",
  );
});

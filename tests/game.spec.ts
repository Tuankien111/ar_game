import { test, expect } from "@playwright/test";
for (const viewport of [
  { width: 390, height: 844 },
  { width: 320, height: 568 },
]) {
  test("boxing at " + viewport.width, async ({ page, baseURL }) => {
    await page.setViewportSize(viewport);
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (new URL(r.url()).origin !== baseURL) errors.push(r.url());
    });
    await page.route("**/src/tracking/run.ts*", (r) =>
      r.fulfill({
        path: "tests/fixtures/tracker.js",
        contentType: "application/javascript",
      }),
    );
    await page.addInitScript(() => {
      const media = navigator.mediaDevices,
        open = media.getUserMedia.bind(media);
      media.getUserMedia = async (options) => {
        media.getUserMedia = open;
        throw new DOMException("denied", "NotAllowedError");
      };
    });
    await page.goto("/");
    await page.click("#start");
    await expect(page.locator("p")).toContainText("từ chối");
    await page.click("#start");
    const status = page.locator("output"),
      hp = page.locator("#hp");
    await expect(status).toContainText("Đã khóa");
    const tap = (x = 0.45, y = 0.34) =>
      page.touchscreen.tap(viewport.width * x, viewport.height * y);
    await page.tap("#mute");
    await tap();
    await expect(hp).toHaveText("94");
    await tap(0.55, 0.56);
    await expect(hp).toHaveText("88");
    await tap(0.05, 0.6);
    await expect(page.locator(".miss")).toBeVisible();
    await expect(hp).toHaveText("88");
    await page.evaluate(() => Reflect.set(window, "lost", true));
    await expect(status).toContainText("Hướng camera");
    await tap();
    await page.waitForTimeout(260);
    await expect(hp).toHaveText("88");
    await page.evaluate(() => Reflect.set(window, "lost", false));
    await expect(status).toContainText("Đã khóa");
    for (let i = 0; i < 20 && (await page.locator("section").isHidden()); i++) {
      await tap();
      await page.waitForTimeout(300);
    }
    await expect(page.locator("#start")).toHaveText("Đấu lại");
    await page.click("#start");
    await expect(status).toContainText("Đã khóa");
    await expect(hp).toHaveText("100");
    expect(errors).toEqual([]);
  });
}

import { expect, test } from "@playwright/test";
import { pinSeed } from "./pinSeed";

test("birth has a single name and an ordinary birthday stays plain", async ({
  page,
}, info) => {
  await pinSeed(page);
  await page.goto("./");
  const birth = page.getByRole("heading", { name: "Birth", exact: true });
  await expect(birth.locator(".glyph svg")).toHaveCount(1);
  await page.getByRole("button", { name: "Turn 1", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Age 1", exact: true }),
  ).toBeVisible();
  await expect(page.locator("article .glyph")).toHaveCount(1);
  for (const [width, height] of [
    [390, 800],
    [1280, 760],
    [320, 800],
  ]) {
    await page.setViewportSize({ width, height });
    if (width === 1280)
      await page.evaluate(
        () => (document.documentElement.dataset.theme = "light"),
      );
    if (width === 320)
      await page.addStyleTag({ content: "html {font-size:200% !important}" });
    await birth.scrollIntoViewIfNeeded();
    await expect(birth).toBeVisible();
    expect(
      await page
        .locator("main")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await page.screenshot({ path: info.outputPath(width + ".png") });
  }
});

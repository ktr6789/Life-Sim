import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { turningPoints } from "../src/look/moments";
import { exportBackup } from "../src/save";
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

test("list the turning points and jump to one by keyboard at 320px with double text", async ({
  page,
}, info) => {
  let s = start(42, "Jo", 18);
  for (let i = 0; i < 300 && s.age < 70; i++)
    s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  const points = turningPoints(s);
  expect(points.length).toBeGreaterThan(2);
  const last = points.at(-1)!;
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(dialog).toBeHidden();
  await button("Search journal").press("Enter");
  await expect(dialog.locator(".turning")).toBeVisible();
  await page.screenshot({
    path: info.outputPath("points.png"),
    animations: "disabled",
  });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await expect(dialog.locator(".turning button")).toHaveCount(points.length);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(`${last.kind} Age ${last.age}`).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page.locator("main h2:focus")).toContainText(String(last.age));
});

import { expect, test } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });
test("open the game, start a named life, change its look and come back to it", async ({
  page,
}) => {
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Years Between" }),
  ).toBeVisible();
  await expect(button("Tap to start")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).not.toContainText("This replaces");
  await page.getByLabel("Your name").fill("Wren");
  await button("Start this life").click();
  await button(/^Wren 0 /).click();
  await button("Change your look").click();
  const face = page.getByRole("dialog").locator("img.person");
  const before = await face.getAttribute("src");
  await page.getByRole("radio", { name: "Male", exact: true }).check();
  await page.getByRole("radio", { name: "Turban" }).check();
  await expect(face).not.toHaveAttribute("src", before!);
  await button("Use this look").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // A reload stays in the life. Opening the game again shows the title.
  await page.reload();
  await expect(button("Turn 1")).toBeVisible();
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await expect(button(/^Tap to continue.*Wren, 0/)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await button("Settings").click();
  // Dark until you choose otherwise.
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("radio", { name: "Light" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await button("Art credits").click();
  await expect(page.getByRole("dialog")).toContainText("Pablo Stanley");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("turning the screen sideways shows your stats, activities and people", async ({
  page,
}) => {
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  // Anywhere on the screen will do.
  await expect(button("Tap to start")).toBeVisible();
  await page.mouse.click(180, 60);
  await button("Close").click();
  for (const name of ["Skip to 18", "Choose your path", "Work at the café"])
    await button(name).click();
  const more = page.getByRole("region", { name: "Shortcuts" });
  await expect(more).toHaveCount(0);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByText("Fitness")).toBeVisible();
  await expect(more).toContainText("Closest to you");
  await more.getByRole("button", { name: "Sport" }).click();
  await expect(button("Go running")).toBeVisible();
  await expect(button("Love life")).toHaveCount(0);
  await button("Only Sport").click();
  await expect(button("Health and routines")).toBeVisible();
});
test("a first life comes with tips, which stop when you’ve had enough", async ({
  page,
}) => {
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const tip = page.getByRole("region", { name: "Tip" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  await button("Tap to start").click();
  await button("Close").click();
  await expect(tip).toHaveCount(0);
  await button("Skip to 18").click();
  await expect(tip).toContainText("Somebody needs an answer");
  // Answering counts as reading it.
  await button("Choose your path").click();
  await button("Work at the café").click();
  await expect(tip).toContainText("You have 85 energy");
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.reload();
  await button("Got it").press("Enter");
  await expect(tip).toContainText("Tap somebody in People");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await button("No more tips").press("Enter");
  await expect(tip).toHaveCount(0);
  await button("Settings").click();
  await button("How to play").click();
  await button("Show me tips as I play").click();
  await expect(tip).toBeVisible();
});

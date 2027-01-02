import { expect, test } from "@playwright/test";
import { pinSeed } from "./pinSeed";

test("choose a gender, a face and who you fall for by keyboard, then get to know somebody", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await pinSeed(page);
  await page.goto("./");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const radio = (name: string) =>
    page.getByRole("radio", { name, exact: true });
  const dialog = page.getByRole("dialog");
  const fits = async () =>
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  await button("Settings").press("Enter");
  await fits();
  await button("New life").press("Enter");
  await page.getByLabel("Your name").fill("Wren");
  await radio("Female").focus();
  await page.keyboard.press("ArrowRight");
  await expect(radio("Male")).toBeChecked();
  // Each gender starts with its own styles, and the rest are one switch away.
  await expect(radio("Quiff")).toHaveCount(1);
  await expect(radio("Hijab")).toHaveCount(0);
  await page.getByLabel("Show every style").press("Space");
  await expect(radio("Hijab")).toHaveCount(1);
  await radio("Female").check();
  await expect(radio("Quiff")).toHaveCount(0);
  const face = dialog.locator("img.person");
  const before = await face.getAttribute("src");
  await radio("Little buns").check();
  await expect(face).not.toHaveAttribute("src", before!);
  const old = await face.getAttribute("src");
  await button("Old").press("Enter");
  await expect(face).not.toHaveAttribute("src", old!);
  await radio("Men").check();
  await fits();
  await button("Start this life").press("Enter");
  // The game moves focus to the next step once the new life is saved. Wait for that, or Enter can
  // land on it instead of the button we meant.
  await expect(button("Start school at 5")).toBeFocused();
  await expect(async () => {
    if (await button("Skip to 18").isVisible())
      await button("Skip to 18").press("Enter", { timeout: 1000 });
    await expect(button("Choose your path")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await button("Choose your path").press("Enter");
  await button("Work at the café").press("Enter");
  await expect(page.getByRole("main")).toContainText("Barista");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button(/^Wren 18/).press("Enter");
  await expect(dialog).toContainText("Female · Falls for men");
  await button("Close").press("Enter");
  await button("People").press("Enter");
  await button(/School friend/).press("Enter");
  await expect(dialog).toContainText("Birthday");
  await expect(dialog).toContainText("5 things left to find out");
  await button(/Give a present/).press("Enter");
  await expect(dialog).toHaveAccessibleName(/A present for/);
  await button("Not today").press("Enter");
  await expect(dialog).toHaveCount(0);
  await button("People").press("Enter");
  await button(/School friend/).press("Enter");
  await button(/Give a present/).press("Enter");
  await expect(dialog).toHaveAccessibleName(/A present for/);
  await dialog.locator(".row").first().press("Enter");
  await expect(page.getByRole("main")).toContainText("You gave");
});

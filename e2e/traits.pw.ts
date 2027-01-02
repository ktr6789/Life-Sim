import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { mixStories } from "../src/storyMix";
import { exportBackup } from "../src/save";

test("follow a detail to a course by keyboard", async ({ page }, info) => {
  test.setTimeout(120000);
  const s = act(mixStories(start(71, "Sam", 18)), "food");
  s.traits!.values.memory = 47;
  await page.addInitScript(() => localStorage.setItem("years-theme", "device"));
  await page.goto("./");
  const press = (name: string | RegExp) =>
    page
      .getByRole("button", { name, exact: typeof name === "string" })
      .press("Enter");
  await press("Settings");
  await press("Backups");
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "sam.json",
      mimeType: "application/json",
      buffer: Buffer.from(await exportBackup(s)),
    });
  await press("Replace and restore");
  await press(/Sam 18 /);
  await press(/^Skills /);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Mind and learning");
  for (const width of [360, 320]) {
    await page.setViewportSize({ width, height: 740 });
    await page.emulateMedia({ colorScheme: width === 320 ? "dark" : "light" });
    if (width === 320)
      await page.addStyleTag({ content: "html{font-size:200%}" });
    await expect
      .poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth))
      .toBeLessThanOrEqual(1);
    await page.screenshot({
      path: info.outputPath("skills-" + width + ".png"),
    });
  }
  await press("Everything about you");
  await expect(dialog).toContainText("Swimming");
  await dialog.locator("summary").filter({ hasText: "Memory" }).press("Enter");
  await expect(dialog).toContainText("4 energy back");
  const course = dialog.getByRole("button", { name: "Take a course" });
  await course.focus();
  await course.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("course.png") });
  await expect
    .poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(1);
  await course.press("Enter");
  // Saving closes the page. Pressing anything before then presses the course again.
  await expect(dialog).toBeHidden();
  await press(/Sam 18 /);
  await press(/^Skills /);
  await expect(dialog).toContainText(/Memory \+\d+ · your course/);
});

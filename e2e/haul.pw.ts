import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";
test("take Nell to the coast by keyboard at 320px with double text", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  await press("Settings");
  await press("Backups");
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "haul.json",
      mimeType: "application/json",
      buffer: Buffer.from(
        await exportBackup({ ...act(start(42, "Jo", 18), "food"), energy: 90 }),
      ),
    });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("trucker");
  await press("Lorries and planes");
  for (const name of [
    /^Coast road by van/,
    /^Give Nell a lift/,
    /^Sleep between shifts/,
  ]) {
    await expect(button(name)).toBeVisible();
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await press(name);
  }
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("cello");
});

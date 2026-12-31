import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";

test("find the intelligence desk and resume the mole hunt by keyboard", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const press = (name: string | RegExp) =>
    page
      .getByRole("button", { name, exact: typeof name === "string" })
      .press("Enter");
  const dialog = page.getByRole("dialog");
  await press("Settings");
  await press("Backups");
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "spy.json",
      mimeType: "application/json",
      buffer: Buffer.from(
        await exportBackup({ ...act(start(42, "Jo", 18), "food"), energy: 95 }),
      ),
    });
  await press("Replace and restore");
  await expect(page.getByRole("button", { name: /Jo 18 / })).toBeVisible();
  const open = async () => {
    await expect(dialog).toBeHidden();
    await page.addStyleTag({ content: "html{font-size:200%}" });
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("espionage");
    await press("Spies and diplomats");
    await expect(dialog).toHaveAccessibleName("Spies and diplomats");
  };
  await open();
  await press(/^Take a junior posting/);
  await press("Investigate the missing minutes");
  await expect(dialog).toContainText("Torven and Issel");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await press(/^Ask the porter/);
  await expect(dialog).toContainText("this year’s assignment");
  await press("Back to life");
  await expect(dialog).toBeHidden();
  await page.reload();
  await open();
  await expect(dialog).toContainText("this year’s assignment");
  await press("Back to life");
  await expect(dialog).toBeHidden();
});

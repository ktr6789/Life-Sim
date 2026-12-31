import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume Dot’s exhibition offline at 320px", async ({ page, context }) => {
  const { click, button } = await at24(page, context);
  const engineer = {
    ...act(start(41, "Jo", 18), "tech"),
    age: 32,
    rank: 2,
    job: "Software engineer",
    pay: 6900,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "engineer.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(engineer)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click("Work", "The spare label");
  await expect(dialog).toHaveAccessibleName("The spare label");
  await click(/Keep both labels/);
  await expect(page.getByText(/roll of yellow paper/)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(page.getByText(/red gumboot/)).toBeVisible();
  await click("Work", "Dot’s exhibition");
  await expect(dialog).toHaveAccessibleName("Dot’s exhibition");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("red gumboot");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Let visitors/).press("Enter");
  await expect(page.getByText(/blank cards/)).toBeVisible();
});

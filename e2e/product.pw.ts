import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("launch a spray and settle its marks offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const owner = act(start(1, "Jo", 18), "food");
  owner.age = 32;
  owner.home = "Studio";
  owner.memories.push("firm:bid", "firm:renewal:stayed");
  owner.business = {
    cash: 4000,
    due: 0,
    price: 1200,
    staffed: false,
    years: 4,
    lost: false,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "owner.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(owner)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click("Work", "Manage Tideway", /Make a Tideway product/);
  await expect(dialog).toContainText("1 in 3 chance");
  await click(/Lemon cleaning spray/);
  await expect(dialog).toContainText("Lemon Tide adds $1,300 a year");
  await click("Back to life");
  await expect(dialog).toBeHidden();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click("Work", "Manage Tideway");
  await expect(dialog).toContainText("left marks on three stone benches");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Recall it/).press("Enter");
  await expect(dialog).toContainText("Lemon Tide adds $1,300 a year");
  await expect(button(/Recall it/)).toHaveCount(0);
});

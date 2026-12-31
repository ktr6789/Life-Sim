import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("make Mina a partner and back her promise offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const owner = act(start(8, "Jo", 18), "food");
  owner.age = 32;
  owner.home = "Studio";
  owner.memories.push("firm:bid", "firm:renewal:stayed");
  owner.business = {
    cash: 4000,
    due: 0,
    price: 1200,
    staffed: true,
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
  await click("Work", "Manage Tideway", /Hear Mina’s proposal/);
  await expect(dialog).toContainText("She wants to buy 30%");
  await click(/Make Mina a partner/);
  await expect(dialog).toContainText("You own 70%");
  await click("Back to life");
  await expect(dialog).toBeHidden();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click("Work", "Manage Tideway");
  await expect(dialog).toContainText("Seagull Players");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Back Mina’s promise/).press("Enter");
  await expect(button(/Back Mina’s promise/)).toHaveCount(0);
  await expect(dialog).toContainText("You own 70%");
});

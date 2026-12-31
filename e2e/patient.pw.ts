import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume Ivo's ward review offline at 320px", async ({ page, context }) => {
  const { click, button } = await at24(page, context);
  const nurse = {
    ...act(start(41, "Jo", 18), "food"),
    track: "nursing",
    age: 32,
    rank: 1,
    job: "Senior nurse",
    pay: 6300,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "nurse.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(nurse)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click("Work", /Sunday lunch with Ivo/);
  await expect(dialog).toHaveAccessibleName("Sunday lunch with Ivo");
  await click(/Draw up a family rota/);
  await expect(page.getByText(/kept the ladle/)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click("Work", /Ivo at the ward review/);
  await expect(dialog).toHaveAccessibleName("Ivo at the ward review");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("washing up");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Add a card/).press("Enter");
  await expect(page.getByText(/in pencil/)).toBeVisible();
});

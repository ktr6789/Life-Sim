import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";
test("resume a teenager's decision offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const parent = act(start(40, "Jo", 18), "food");
  parent.age = 45;
  parent.memories.push("child:arrival:30");
  await click("Settings", "Backups");
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "parent.json",
      mimeType: "application/json",
      buffer: Buffer.from(await exportBackup(parent)),
    });
  await click("Replace and restore");
  await expect(button(/Jo 45 /)).toBeVisible();
  await click("People", /choir/);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName(/choir/);
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toHaveAccessibleName(/choir/);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Take a break/).press("Enter");
  await expect(page.getByText(/empty Tuesday/)).toBeVisible();
});

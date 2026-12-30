import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume the ibis jar offline at 320px", async ({ page, context }) => {
  const { click, button } = await at24(page, context);
  const s = act(start(42, "Jo", 18), "food");
  s.age = 33;
  s.dating = true;
  s.cash = 120;
  s.energy = 0;
  s.memories.push("vows:quiet", "peer:ritual");
  await click("Settings", "Backups");
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "couple.json",
      mimeType: "application/json",
      buffer: Buffer.from(await exportBackup(s)),
    });
  await click("Replace and restore");
  await expect(button(/Jo 33 /)).toBeVisible();
  await click("People", /Jamie.*Spouse/, "Talk about money");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Talk about money");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toHaveAccessibleName("Talk about money");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Start an ibis jar/).press("Enter");
  await expect(page.getByText(/You each put/)).toBeVisible();
  await page.reload();
  await expect(button(/Jo 33 /)).toBeVisible();
  await click("Age +1");
  await expect(page.getByText(/bow tie/)).toBeVisible();
});

import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";
test("health routines resume offline and can be stopped from the profile", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click("Activities", "Health and routines");
  const dialog = page.getByRole("dialog");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Join the pool/).press("Enter");
  await expect(page.getByRole("main")).toContainText("Pool membership");
  await page.reload();
  await click("Assets");
  await expect(dialog).toContainText("Health and routines · $60 per month");
  await click(
    "Close",
    /Arun Das 24 /,
    "Health and routines",
    "Stop my routine",
  );
  await click("Assets");
  await expect(dialog).not.toContainText("Health and routines · $60");
});
test("restore hearing support and switch to free captions offline", async ({
  page,
  context,
}) => {
  const { button, click } = await at24(page, context);
  const s = act(start(43, "Jo", 18), "food");
  s.age = 59;
  const assessed = act(act(act(s, "age"), "health"), "well:hearingNow");
  await click("Settings", "Backups");
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "health.json",
      mimeType: "application/json",
      buffer: Buffer.from(await exportBackup(assessed)),
    });
  await click("Replace and restore");
  await expect(button(/Jo 60 /)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await click(/Jo 60 /, "Health and routines");
  await expect(button("Close")).toBeFocused();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("hearing loss");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Rent hearing aids/).press("Enter");
  await expect(page.getByRole("main")).toContainText("You rent hearing aids");
  await page.reload();
  await click("Assets");
  await expect(dialog).toContainText("Health and routines · $25 per month");
  await click(
    "Close",
    /Jo 60 /,
    "Health and routines",
    /Return hearing aids/,
    /Jo 60 /,
    "Health and routines",
    /Arrange written briefings/,
    "Assets",
  );
  await expect(dialog).toHaveAccessibleName("Assets");
  await expect(dialog).not.toContainText("Health and routines · $25");
});

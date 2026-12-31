import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume Nell's letter offline at 320px", async ({ page, context }) => {
  const { click, button } = await at24(page, context);
  const worker = {
    ...act(start(41, "Jo", 18), "food"),
    track: "education",
    age: 32,
    rank: 1,
    job: "Programme teacher",
    pay: 5300,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "teacher.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(worker)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click("Work", /Help Nell/);
  await expect(dialog).toHaveAccessibleName("Help Nell with directions");
  await click(/Build a street map/);
  await expect(page.getByText(/cut streets out/)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click("Work", /A letter from Nell/);
  await expect(dialog).toHaveAccessibleName("A letter from Nell");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("bus depot");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Write back/).press("Enter");
  await expect(page.getByText(/passing the lesson on/)).toBeVisible();
});

import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume Magda's cuckoo clock offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const tenant = {
    ...act(start(42, "Jo", 18), "food"),
    age: 32,
    home: "Studio",
    movedIn: 30,
    pay: 6000,
    cash: 20000,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "tenant.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(tenant)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click("Money", "A cuckoo next door");
  await expect(dialog).toHaveAccessibleName("A cuckoo next door");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("thirteen times");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Ask her to stop it at ten/).press("Enter");
  await expect(page.getByText(/last word in at 9:59/)).toBeVisible();
  for (const age of [33, 34]) {
    await click(/^Turn \d+$/);
    await expect(button(new RegExp("Jo " + age + " "))).toBeVisible();
  }
  await expect(page.getByText(/until you’ve knocked back/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await click("Money");
  await expect(dialog).toContainText("until you’ve knocked back");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await click("Compare cities");
  await expect(dialog).toHaveAccessibleName("A move to Newcastle");
  await click(/Move to Newcastle/);
  await expect(page.getByText(/a warm loaf on your boxes/)).toBeVisible();
});

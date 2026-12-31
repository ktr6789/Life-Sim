import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume the lantern festival budget offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const worker = {
    ...act(start(41, "Jo", 18), "food"),
    age: 32,
    rank: 1,
    track: "finance",
    job: "Budget analyst",
    pay: 5500,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "analyst.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(worker)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  await click("Work", /The lantern festival budget/);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("The lantern festival budget");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toHaveAccessibleName("The lantern festival budget");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Book coaches home/).press("Enter");
  await expect(page.getByText(/Six acts agreed/)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(page.getByText(/paper moons/)).toBeVisible();
});

import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("back a sibling's plan and settle the debt offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  // Seed 20 has a plan that fails.
  const s = act(start(20, "Jo", 18, "both", "older"), "food");
  s.age = 38;
  s.home = "Studio";
  s.cash = 60000;
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "sibling.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 38 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click(/People/, /has a plan/);
  await expect(dialog).toContainText("Tell me I’m not mad");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Lend $3,000").press("Enter");
  await expect(page.getByRole("main")).toContainText("receipt on a napkin");
  for (const age of [39, 40]) {
    await click(/^Turn \d+$/);
    await expect(button(new RegExp("Jo " + age + " "))).toBeVisible();
  }
  await click(/People/, /still owes you/);
  await click("Let the debt go");
  await expect(page.getByRole("main")).toContainText("torn in half");
});

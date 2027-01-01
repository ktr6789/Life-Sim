import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";
test("meet a grandchild and spend Fridays together offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const parent = act(start(40, "Jo", 18), "food");
  parent.age = 61;
  parent.home = "Studio";
  parent.memories.push("child:arrival:30");
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "parent.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(parent)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 61 /)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(page.getByText(/You have a grandchild/).first()).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 63 /)).toBeVisible();
  await click(/People/, /^Visit /);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("It’s fine to say no");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Look after them on Fridays/).press("Enter");
  await expect(page.getByRole("main")).toContainText("every Friday");
  await click(/People/);
  await expect(dialog).toContainText(/Grand(daughter|son) · Age 1/);
});

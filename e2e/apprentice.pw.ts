import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume Marnie's mistake offline at 320px", async ({ page, context }) => {
  const { click, button } = await at24(page, context);
  const supervisor = {
    ...act(start(41, "Jo", 18), "trade"),
    age: 32,
    rank: 2,
    job: "Site supervisor",
    pay: 6600,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "supervisor.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(supervisor)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click("Work", "Take on an apprentice");
  await expect(dialog).toHaveAccessibleName("Take on an apprentice");
  await click(/practice board/);
  await expect(page.getByText(/wired it backwards/)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click("Work", "Marnie and the seventh hole");
  await expect(dialog).toHaveAccessibleName("Marnie and the seventh hole");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("above the piano");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Stand beside Marnie/).press("Enter");
  await expect(page.getByText(/I did wonder/)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 34 /)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 35 /)).toBeVisible();
  await expect(page.getByText(/wobbly chair.*a scratch/)).toBeVisible();
});

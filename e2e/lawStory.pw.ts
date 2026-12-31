import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume the houseboat story offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const solicitor = {
    ...act(start(41, "Jo", 18), "food"),
    track: "law",
    age: 32,
    rank: 1,
    job: "Solicitor",
    pay: 6700,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "solicitor.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(solicitor)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  const fits = () => dialog.evaluate((el) => el.scrollWidth <= el.clientWidth);
  await click("Work", "Seven days aboard Patience");
  await expect(dialog).toHaveAccessibleName("Seven days aboard Patience");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("game of charades");
  expect(await fits()).toBe(true);
  await button(/what counts as an argument/).press("Enter");
  await expect(page.getByText(/Sighing took the longest/)).toBeVisible();
  await click("Work");
  await expect(dialog).toContainText("Check your journal at 34.");
  await click("Close");
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 34 /)).toBeVisible();
  await expect(page.getByText(/taped above the sink/)).toBeVisible();
  await click("Work", "Gil and Odette report back");
  await expect(dialog).toHaveAccessibleName("Gil and Odette report back");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("what to do about the list");
  expect(await fits()).toBe(true);
  await button(/leave the list at home/).press("Enter");
  await expect(page.getByText(/matching sunburn/)).toBeVisible();
});

import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume the two o'clock slot offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const producer = {
    ...act(start(41, "Jo", 18), "food"),
    track: "radio",
    age: 32,
    rank: 1,
    job: "Radio producer",
    pay: 4600,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "producer.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(producer)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  const fits = () => dialog.evaluate((el) => el.scrollWidth <= el.clientWidth);
  await click("Work", "The two o’clock slot");
  await expect(dialog).toHaveAccessibleName("The two o’clock slot");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("if the rain was all right");
  expect(await fits()).toBe(true);
  await button(/lost property/).press("Enter");
  await expect(page.getByText(/single brown glove/)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 34 /)).toBeVisible();
  await expect(page.getByText(/looking on level two/)).toBeVisible();
  await click("Work", "A better hour");
  await expect(dialog).toHaveAccessibleName("A better hour");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("sleeps until eight");
  expect(await fits()).toBe(true);
  await button(/teach Ines/).press("Enter");
  await expect(page.getByText(/leaned in for change/)).toBeVisible();
});

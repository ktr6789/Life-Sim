import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume the Quill Street sofa offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const planner = {
    ...act(start(41, "Jo", 18), "food"),
    track: "planning",
    age: 32,
    rank: 1,
    job: "Senior planner",
    pay: 6600,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "planner.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(planner)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  const fits = () => dialog.evaluate((el) => el.scrollWidth <= el.clientWidth);
  await click("Work", /The sofa on Quill Street/);
  await expect(dialog).toHaveAccessibleName("The sofa on Quill Street");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("fourteen against");
  expect(await fits()).toBe(true);
  await button(/build it a roof/).press("Enter");
  await expect(page.getByText(/drawing was a joke/)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(button(/Jo 34 /)).toBeVisible();
  await expect(page.getByText(/has started pulling in/)).toBeVisible();
  await click("Work", /Word from Quill Street/);
  await expect(dialog).toHaveAccessibleName("Word from Quill Street");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("whether it is one");
  expect(await fits()).toBe(true);
  await button(/isn’t a bus stop/).press("Enter");
  await expect(page.getByText(/so people can read it/)).toBeVisible();
});

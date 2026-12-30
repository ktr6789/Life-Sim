import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume a specialist job offline at 320px", async ({ page, context }) => {
  const { click, button } = await at24(page, context);
  const worker = {
    ...act(start(42, "Jo", 18), "tech"),
    age: 30,
    rank: 2,
    job: "Software engineer",
    pay: 6900,
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "engineer.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(worker)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 30 /)).toBeVisible();
  await click("Work", /Choose a speciality/, /Accessibility/);
  await expect(
    page.getByText(/You specialised in Accessibility/),
  ).toBeVisible();
  await click("Work", /The talking ticket/);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("The talking ticket");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toHaveAccessibleName("The talking ticket");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Label the seats/).press("Enter");
  await expect(page.getByText(/seat number/)).toBeVisible();
});

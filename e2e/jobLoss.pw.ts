import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";

test("resume a closure and find work using the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Skip to 18")).toBeVisible();
  const current = act(start(41, "Jo", 18), "food");
  current.age = 43;
  current.skill = 45;
  await page.evaluate(
    (current) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("years-between");
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("slots", "readwrite");
          const slots = tx.objectStore("slots");
          const row = slots.get(1);
          row.onsuccess = () => slots.put({ ...row.result, current });
          tx.oncomplete = () => resolve();
          tx.onabort = () => reject(tx.error);
          db.close();
        };
      }),
    current,
  );
  await page.reload();
  await button("Skip quiet years").click();
  await expect(button("Decide")).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html {font-size: 150% !important}" });
  await button("Decide").press("Enter");
  await button(/Take .* and leave/).press("Enter");
  await button("Assets").click();
  await expect(page.getByRole("dialog")).toContainText("short each month");
  await button("Close").click();
  await page.reload();
  await page.addStyleTag({ content: "html {font-size: 150% !important}" });
  await button("Work").press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Unemployed");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Apply for work").press("Enter");
  await expect(page.getByRole("main")).toContainText(
    "Your new role is Barista",
  );
  await button("Work").click();
  await expect(dialog).toContainText("$3,400 per month");
});

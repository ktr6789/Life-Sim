import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";

test("continue as an adult child and archive the original life", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Skip to 18")).toBeVisible();
  const current = act(start(42, "Jo", 18), "food");
  current.age = current.end;
  current.cash = 48000;
  current.memories.push("child:arrival:32", "will:child", "child:stories:5");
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
  await page.addStyleTag({ content: "html {font-size:200% !important}" });
  await button("Life story").press("Enter");
  await button("Continue as Kit").press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("$48,000");
  await button("Back to life story").press("Enter");
  await button("Continue as Kit").press("Enter");
  await expect
    .poll(() => dialog.evaluate((d) => d.scrollWidth - d.clientWidth))
    .toBeLessThanOrEqual(1);
  await button("Begin as Kit").press("Enter");
  await expect(button(/Kit 52 .*Presenter/)).toBeVisible();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await page.reload();
  await expect(button("$50,400")).toBeVisible();
  await button("People").click();
  await expect(dialog).toContainText("Jo");
  await button("Close").click();
  await button("Settings").click();
  await button("Finished lives").click();
  await expect(dialog.locator("summary").filter({ hasText: "Jo" })).toHaveCount(
    1,
  );
});

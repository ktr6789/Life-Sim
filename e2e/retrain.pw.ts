import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("finish a placement offline and accept a saved teaching offer", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click("Work", "Change careers");
  const dialog = page.getByRole("dialog");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Community tutor/).press("Enter");
  await expect(page.getByRole("main")).toContainText("part-time course");
  await click(
    /^Turn \d+$/,
    "Decide",
    "Keep the weekend free",
    "Work",
    "Continue retraining",
    /Complete placement/,
  );
  await expect(page.getByRole("main")).toContainText(
    "completed your placement",
  );
  await page.reload();
  await click("Work", "Review job offer");
  await button("Take the job").press("Enter");
  await expect(button(/Arun Das 25 .*Community tutor/)).toBeVisible();
  await page.reload();
  await click("Work");
  await expect(dialog).toContainText("Programme teacher");
  await expect(dialog).toContainText("$4,051");
});

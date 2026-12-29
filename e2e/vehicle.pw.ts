import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("finance a delivery van and keep its debt through an offline reload", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click("Assets", "Transport", /Earn your licence/);
  await expect(page.getByRole("main")).toContainText("driving licence");
  await click("Assets", "Transport");
  const dialog = page.getByRole("dialog");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Finance Kestrel Van/).press("Enter");
  await expect(page.getByRole("main")).toContainText(
    "picked up your Kestrel Van",
  );
  await page.reload();
  await click("Assets", "Transport");
  await expect(dialog).toContainText("Debt $12,000");
  await click("Back to life", "Work", /Take a delivery route/);
  await expect(page.getByRole("main")).toContainText("earned $4,000");
  await click("Work");
  await expect(button(/Take a delivery route/)).toHaveCount(0);
});

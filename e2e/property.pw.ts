import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("buy a home from earned savings and resume the mortgage offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click("Assets", "Buy a flat");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("$2,938");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Buy and move in/).press("Enter");
  await expect(page.getByRole("main")).toContainText("picked up the keys");
  await page.reload();
  await click("Assets", "Manage home");
  await expect(dialog).toContainText("Mortgage $240,000");
  await button(/Pay one extra year/).press("Enter");
  await expect(page.getByRole("main")).toContainText("extra $12,000");
  await click("Assets");
  await expect(dialog).toContainText("Home equity · $72,000");
});

test("move a career to Newcastle and come back after the fair offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click("Assets", "Compare cities");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("$950 left");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Move to Newcastle/).press("Enter");
  await expect(page.getByRole("main")).toContainText("moved to Newcastle");
  await page.reload();
  await click("Assets");
  await expect(dialog).toContainText("Studio · $2,250");
  await click("Close", "Age +1", "Decide");
  await button("Keep the weekend free").click();
  await click("Assets", "Compare cities", /Move to Sydney/);
  await expect(page.getByRole("main")).toContainText("returned to Sydney");
});

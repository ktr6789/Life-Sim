import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("buy a home from earned savings and resume the mortgage offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(
    page,
    context,
    80000,
    "Train as an electrician",
  );
  await click("Assets", "Buy a flat");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("$2,688");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await expect(dialog).toContainText("$4,800");
  await button(/Inspect the flat/).press("Enter");
  await expect(dialog).toContainText("The flat is sound");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("The flat is sound");
  await expect(button(/Inspect the flat/)).toHaveCount(0);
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
  await expect(dialog).toContainText("$206 left");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Move to Newcastle/).press("Enter");
  await expect(page.getByRole("main")).toContainText("moved to Newcastle");
  await page.reload();
  await click("Assets");
  await expect(dialog).toContainText("Studio · $1,450");
  await click("Close", "Age +1", "Decide");
  await button("Keep the weekend free").click();
  await click("Assets", "Compare cities", /Move to Sydney/);
  await expect(page.getByRole("main")).toContainText("returned to Sydney");
});

test("scout Wellington and resume an overseas move offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click("Assets", "Compare cities", /Explore Wellington/);
  await button(/Visit Wellington/).press("Enter");
  await expect(page.getByRole("main")).toContainText("viewing studios");
  await click("Assets", "Compare cities", /Explore Wellington/);
  await expect(button(/Move to Wellington/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("$290 left");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Move to Wellington/).press("Enter");
  await expect(page.getByRole("main")).toContainText("moved to Wellington");
  await page.reload();
  await expect(button(/Arun Das 24 · Wellington/)).toBeVisible();
  await click("Assets");
  await expect(dialog).toContainText("Studio · $1,600");
  await click("Compare cities");
  await expect(dialog).toContainText("Years in Wellington · 0");
});

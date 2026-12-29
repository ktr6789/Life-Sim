import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("health routines resume offline and can be stopped from the profile", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click("Activities", "Health and routines");
  const dialog = page.getByRole("dialog");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Join the pool/).press("Enter");
  await expect(page.getByRole("main")).toContainText("Pool membership");
  await page.reload();
  await click("Assets");
  await expect(dialog).toContainText("Health and routines · $60 per month");
  await click(
    "Close",
    /Arun Das 24 /,
    "Health and routines",
    "Stop my routine",
  );
  await click("Assets");
  await expect(dialog).not.toContainText("Health and routines · $60");
});

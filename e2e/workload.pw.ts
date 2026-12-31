import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("resume an overtime quote offline and see the next birthday warning", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click("Work", "Weekly hours");
  const dialog = page.getByRole("dialog");
  await expect(button(/50 hours ·/)).toContainText("$3,246");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.reload();
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button(/50 hours ·/).press("Enter");
  await expect(page.getByRole("main")).toContainText("50-hour week");
  await click("Money");
  await expect(dialog).toContainText("Income · $3,246 per month");
  await click("Close", /^Turn \d+$/, "Decide", "Keep the weekend free");
  await expect(page.getByRole("main")).toContainText(
    "long hours followed you home",
  );
  await click("Work", "Weekly hours", /30 hours ·/);
  await expect(page.getByRole("main")).toContainText("30-hour week");
  await page.reload();
  await click("Work");
  await expect(dialog).toContainText("$2,080 per month");
});

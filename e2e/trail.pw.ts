import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("buy the map and resume the first stretch offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const main = page.getByRole("main");
  await click("Things to do", "The Long Edge", "Buy the map");
  await expect(main).toContainText("Unfolded, it covered the table");
  await click("Things to do", "The Long Edge");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("You are 0 stretches along, out of 12");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("10% chance");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Take the bus past the next stretch/).press("Enter");
  await expect(main).toContainText("good view of the path");
});

import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("take on the loft and resume Gerald’s first year offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const main = page.getByRole("main");
  await click("Things to do", "Racing pigeons", /^Take the loft and Gerald/);
  await expect(main).toContainText("he landed on your head");
  await click("Things to do", "Racing pigeons");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Gerald is 1 and in fair form");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(button(/^Race over the sea/)).toContainText(
    "22% to lose Gerald",
  );
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Train Gerald/).press("Enter");
  await expect(main).toContainText("being beaten home");
});

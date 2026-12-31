import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("start a band and resume its first shows offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const main = page.getByRole("main");
  await click("Things to do", "Band");
  await button(/^Call it /)
    .first()
    .click();
  await expect(main).toContainText("You started a band called");
  await click("Things to do", "Band");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Moss is happy enough");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("Pick one plan for the year");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Play local shows/).press("Enter");
  await expect(main).toContainText("the same song nine times");
});

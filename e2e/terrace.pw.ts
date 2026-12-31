import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("take the spare ticket and resume the first season offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const main = page.getByRole("main");
  await click("Things to do", "Follow Marrow Town", "Take the ticket");
  await expect(main).toContainText("lose four–nil");
  await click("Things to do", "Follow Marrow Town");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("are in the fourth division");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("13% chance of promotion");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Shake a bucket/).press("Enter");
  await expect(main).toContainText("enough for a goalkeeper");
});

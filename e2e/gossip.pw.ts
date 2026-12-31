import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("start an anonymous account and resume its first year offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const main = page.getByRole("main");
  await click(
    "Things to do",
    "Anonymous account",
    "Start Overheard on the 14 Bus",
  );
  await expect(main).toContainText("arguing with a melon");
  await click("Things to do", "Anonymous account");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("50 readers");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("0% chance of being found out");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Post the funny, harmless things/).press("Enter");
  await expect(main).toContainText("put it on her fridge");
});

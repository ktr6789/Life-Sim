import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("open a rescue and resume its first year offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const main = page.getByRole("main");
  await click("Things to do", "Animal rescue", /^Open a rescue/);
  await expect(main).toContainText("Gravy the goat ate the ribbon");
  await click("Things to do", "Animal rescue");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("You have 2 animals and room for 6");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("The animals are doing well");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Find homes for 2/).press("Enter");
  await expect(main).toContainText("You found homes for 2");
});

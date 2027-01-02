import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("join the gym and resume a first fight offline", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const main = page.getByRole("main");
  await click("Things to do", "Boxing gym", "Pick up a broom and join");
  await expect(main).toContainText("swept it twice");
  await click("Things to do", "Boxing gym", "Take a fight");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Fight night");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("You’re up against");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Keep your distance · \d+%/).press("Enter");
  await expect(main).toContainText(/You (beat|lost to) /);
});

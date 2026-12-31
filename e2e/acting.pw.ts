import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("resume a first audition offline", async ({ page, context }) => {
  const { click, button } = await at24(page, context);
  const main = page.getByRole("main");
  await click("Things to do", "Acting", "Have your photo taken");
  await expect(main).toContainText("You look surprised");
  await click("Things to do", "Acting");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Acting");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("Nobody recognises you");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Drama · small part · \d+%/).press("Enter");
  await expect(main).toContainText(/You (didn’t get the|played a small) part/);
});

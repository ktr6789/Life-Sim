import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("rent a second property offline without moving home", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context, 260000);
  await click(/^Turn \d+$/, "Decide", "Keep the weekend free");
  for (let age = 26; age <= 28; age++) {
    await click(/^Turn \d+$/);
    await expect(button(new RegExp("Arun Das " + age + " "))).toBeVisible();
  }
  await click("Money", "Rental properties", /Buy Sydney studio/);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Sydney studio 1");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/3 years · .*1,500/).press("Enter");
  await expect(dialog).toContainText("on lease");
  await button("Back to life").click();
  await expect(dialog).not.toBeVisible();
  await page.reload();
  await click("Money");
  await expect(dialog).toContainText("Net rental income · $1,200");
  await expect(dialog).toContainText("Family home");
  await click("Rental properties", /Sydney studio 1 ·/, "Sell studio");
  await expect(dialog).toContainText("buyer takes over");
  await button("Confirm sale").click();
  await expect(dialog).toContainText("0 studios");
  await button("Visit a studio auction").press("Enter");
  await expect(dialog).toHaveAccessibleName("Studio auction");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Bid carefully · up to \$230,400/).press("Enter");
  await expect(dialog).toContainText("outbid. The studio sold for $235,700");
  await expect(button("Visit a studio auction")).toHaveCount(0);
});

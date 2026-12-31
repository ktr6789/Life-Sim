import { test, expect } from "@playwright/test";
test("choose how to live with the keyboard on a small screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  for (const label of ["Skip to 18", "Choose your path", "Work at the café"])
    await button(label).press("Enter");
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button("Money").press("Enter");
  await button(/How you live/).press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("You haven’t chosen a level");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Scraping by · \$450\/mo/).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("$450 a month");
  await page.reload();
  await button("Money").press("Enter");
  await button(/How you live · Scraping by · \$450\/mo/).press("Enter");
  await expect(dialog).toContainText("You chose this");
  await button("Go back to spending what I can afford").press("Enter");
  await expect(dialog).toBeHidden();
  await button("Money").press("Enter");
  await expect(button(/How you live · Scraping by/)).toHaveCount(0);
});

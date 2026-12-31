import { test, expect } from "@playwright/test";
test("resume banking offline and save part of the first salary", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 640 });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  for (const label of ["Skip to 18", "Choose your path", "Work at the café"])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  for (const label of [
    "Money",
    "Banking",
    /Open an account at Quay Mutual/,
    /Deposit/,
  ])
    await button(label).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("$1,000 saved");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button(/Save automatically/).press("Enter");
  await expect(button(/Stop automatic saving/)).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Back to life").press("Enter");
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("$20 interest");
  await button("Money").click();
  await expect(dialog).toContainText("$2,220 saved");
});

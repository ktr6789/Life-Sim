import { test, expect } from "@playwright/test";
test("an offline order survives reload and can be sold at the quoted price", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  for (const name of [
    "Skip to 18",
    "Choose your path",
    "Work at the café",
    "Assets",
    "Investments",
    /Buy 10 Harbour/,
  ])
    await button(name).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Fund · 10 at $100");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Sell all Harbour Fund · $1,000").press("Enter");
  await expect(dialog).toContainText("Fund · 0 at $100");
  await button(/Invest up to/).press("Enter");
  await expect(dialog).toContainText("Automatic fund purchases are on");
  await button("Back to life").click();
  await button("Assets").click();
  await expect(dialog).toContainText("Net worth · $2,400");
});

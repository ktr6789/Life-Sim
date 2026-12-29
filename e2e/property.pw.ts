import { test, expect } from "@playwright/test";
test("buy a home from earned savings and resume the mortgage offline", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  const years = async (from: number, to: number) => {
    for (let age = from + 1; age <= to; age++) {
      await click("Age +1");
      await expect(button(new RegExp("Arun Das " + age + " "))).toBeVisible();
    }
  };
  await click("Skip to 18", "Choose your path", "Work at the café");
  await years(18, 20);
  await click("Decide", "Help look for another place");
  await years(20, 23);
  await click("Decide", /Move with family/);
  await years(23, 24);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await click("Assets", "Buy a flat");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("$2,938");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Buy and move in/).press("Enter");
  await expect(page.getByRole("main")).toContainText("picked up the keys");
  await page.reload();
  await click("Assets", "Manage home");
  await expect(dialog).toContainText("Mortgage $240,000");
  await button(/Pay one extra year/).press("Enter");
  await expect(page.getByRole("main")).toContainText("extra $12,000");
  await click("Assets");
  await expect(dialog).toContainText("Home equity · $72,000");
});

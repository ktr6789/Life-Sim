import { test, expect } from "@playwright/test";
test("resume an independent campaign and keep playing after election night", async ({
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
    "Things to do",
    "Public life",
    "Run for council",
    "Pledge library classes",
  ])
    await button(name).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Campaign for council");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("evening classes");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Hire a hall/).press("Enter");
  await expect(dialog).toContainText("44%");
  await button("Back to life").click();
  await button(/^Turn \d+$/).click();
  await expect(button(/Arun Das 19 /)).toBeVisible();
  await button("Things to do").click();
  await button("Public life").click();
  await expect(dialog).toContainText("Next campaign at 22");
});
test("finish a council term and return to a parliamentary vote offline", async ({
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
  async function click(...names: (string | RegExp)[]) {
    for (const name of names) await button(name).click();
  }
  await click(
    "Skip to 18",
    "Choose your path",
    "Work at the café",
    /^Turn \d+$/,
    "Things to do",
    "Public life",
    "Run for council",
    "Pledge library classes",
    /Hire a hall/,
    "Back to life",
    "Things to do",
    /Public life · Council grant/,
    /Fund classes/,
    /^Turn \d+$/,
    "Decide",
    "Help look for another place",
    /^Turn \d+$/,
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
    /Move with family/,
    "Things to do",
    "Public life",
    "Run for parliament",
    /Join Common Ground/,
    "Back to life",
    "Things to do",
    /Public life · Parliament vote/,
  );
  await expect(button(/Pass a .*cut/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await button(/Pass a .*cut/).press("Enter");
  await expect(page.getByRole("main")).toContainText("annual university fees");
});

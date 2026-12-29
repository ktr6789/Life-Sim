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
    "Activities",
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
  await button("Age +1").click();
  await expect(button(/Arun Das 19 /)).toBeVisible();
  await button("Activities").click();
  await button("Public life").click();
  await expect(dialog).toContainText("Next campaign at 22");
});

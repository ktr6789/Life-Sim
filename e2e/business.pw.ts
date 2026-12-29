import { test, expect } from "@playwright/test";

test("run a cleaning round offline and recover a pending payroll decision", async ({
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
    "Work",
    "Start a business",
    /Start Tideway/,
    /Hire Mina/,
  ])
    await button(name).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Tideway needs $1,150");
  await button("Back to life").click();
  await button("Age +1").click();
  await expect(button("Decide")).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("Profit $1,050");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/End Mina/).press("Enter");
  await expect(dialog).toContainText("Closing cash $2,750");
  await button("Back to life").click();
  await button("Age +1").click();
  await expect(page.getByText(/Harbour Flats switched/).first()).toBeVisible();
});

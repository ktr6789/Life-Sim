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
  await button(/^Turn \d+$/).click();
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
  await button(/^Turn \d+$/).click();
  await expect(page.getByText(/Harbour Flats switched/).first()).toBeVisible();
  const press = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).press("Enter");
  };
  // Presses are ignored while the previous action saves, so wait for each step.
  await press("Work", "Manage Tideway", /Pitch to local shops/);
  await expect(button(/Pitch to local shops/)).toHaveCount(0);
  await press("Back to life");
  await expect(dialog).toBeHidden();
  await press(/^Turn \d+$/, "Decide", "Offer the spare room");
  await expect(dialog).toBeHidden();
  await press("Work", "Manage Tideway");
  await expect(dialog).toContainText("Bristle Bay");
  await button(/Book a service visit/).press("Enter");
  await expect(dialog).toContainText("Closing cash $8,750");
  await page.reload();
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("one $300 service visit");
  await expect(button(/Book a service visit/)).toHaveCount(0);
  await press("Back to life");
  await expect(dialog).toBeHidden();
  await press(/^Turn \d+$/);
  await expect(
    page.getByText(/service visit kept the arcade/).first(),
  ).toBeVisible();
  await expect(
    page.getByText("Profit $2,250 · Cash $8,750.").first(),
  ).toBeVisible();
});

test("resume an investment offer and delegate Tideway by keyboard", async ({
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
  await button("Skip to 18").press("Enter");
  await button("Choose your path").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button("Work at the café").press("Enter");
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button("Work").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button("Start a business").press("Enter");
  await button(/Start Tideway/).press("Enter");
  await button(/Hire Mina/).press("Enter");
  await button("Seek outside investment").press("Enter");
  await expect(button(/Accept investment/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await button(/Accept investment/).press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("60% worth $2,280");
  await button(/Let Rowan manage/).press("Enter");
  await expect(dialog).toContainText("Rowan manages Tideway");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Back to life").press("Enter");
  await expect(dialog).not.toBeVisible();
  await page.reload();
  await button("Money").click();
  await expect(dialog).toContainText("Net worth · $2,680");
  await expect(dialog).toContainText("60% ownership");
});

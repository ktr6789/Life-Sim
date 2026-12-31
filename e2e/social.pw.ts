import { test, expect } from "@playwright/test";
test("resume a Dayline chat decision offline and schedule public clips", async ({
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
    "Things to do",
    "Social media",
    /Street photography · The last bus/,
    /Host a livestream/,
  ])
    await button(label).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Before going live");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button(/Open chat/).press("Enter");
  await expect(dialog).toContainText("Live · The last bus through Sydney");
  await button(/Block the ticket bot/).press("Enter");
  await expect(dialog).not.toContainText("Ticket spam");
  await button(/Hire an editor/).press("Enter");
  await expect(dialog).toContainText("3 annual clips left");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Back to life").click();
  await expect(dialog).not.toBeVisible();
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("Your editor published");
});

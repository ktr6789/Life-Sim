import { test, expect } from "@playwright/test";
test("compare regions offline and take a local shift only once", async ({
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
  for (const label of ["Things to do", "Local news", "Compare regional news"])
    await button(label).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Across the region");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("Wellington");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Read local news").press("Enter");
  await button(/Take an event shift/).press("Enter");
  await expect(page.getByRole("main")).toContainText("You earned $600 running");
  await button("Things to do").click();
  await button("Local news").click();
  await expect(dialog).toContainText("already taken part");
  await expect(button(/Take an event shift/)).toHaveCount(0);
});

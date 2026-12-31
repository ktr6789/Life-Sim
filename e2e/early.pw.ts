import { test, expect } from "@playwright/test";
test("share a favourite book after a reload and a jump to school", async ({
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
  const dialog = page.getByRole("dialog");
  await button("Things to do").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button(/Read the red bus book/).press("Enter");
  await expect(page.getByRole("main")).toContainText("shiny red bus");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await expect(dialog).toContainText("played together this year");
  await button("Close").click();
  await expect(dialog).not.toBeVisible();
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("first steps");
  await button("Things to do").click();
  await button(/Read the red bus book/).click();
  await expect(page.getByRole("main")).toContainText("engine noise");
  await button("Start school at 5").click();
  await expect(button("Decide")).toBeFocused();
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/with the red bus from home/).press("Enter");
  await expect(page.getByRole("main")).toContainText("where you wanted to sit");
});

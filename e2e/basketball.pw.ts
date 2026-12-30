import { test, expect } from "@playwright/test";
test("resume a 3x3 semi-final offline and collect the city prize", async ({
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
    "Activities",
    "3x3 basketball",
    /Practise with Maya/,
    /Enter city cup/,
    "Shoot for two",
  );
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName(/Semi-final/);
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("double team");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Pass inside").press("Enter");
  await expect(dialog).toHaveAccessibleName(/Final/);
  await button("Drive to the basket").press("Enter");
  await expect(dialog).toContainText("Prize money $300");
  await click("Back to life", "Activities", "Local news");
  await expect(dialog).toContainText("3x3 basketball final");
});

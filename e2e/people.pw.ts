import { test, expect } from "@playwright/test";

test("family permission choices survive offline and preserve keyboard focus", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await button("People").click();
  await button(/Mum/).click();
  await button("Reach for a cuddle").click();
  await expect(page.getByText(/Mum held you/)).toBeVisible();
  await button("Start school at 5").click();
  await button("Decide").click();
  await button("Draw a treasure map together").click();
  await expect(page.getByText(/buried a biscuit/)).toBeVisible();
  for (let age = 6; age <= 8; age++) {
    await button("Age +1").click();
    await expect(
      page.getByRole("heading", { name: "Age " + age }),
    ).toBeVisible();
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("People").press("Enter");
  await button(/Mum/).press("Enter");
  await expect(button(/All people/)).toBeFocused();
  await button(/All people/).press("Enter");
  await expect(button(/Mum/)).toBeFocused();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Closeness 73");
  await button("Ask to go to the night market").press("Enter");
  await expect(dialog).toHaveAccessibleName("The night market");
  await expect(button("Close")).toBeFocused({ timeout: 1800 });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await button("Decide").click();
  await button("Ask Mum to come too").click();
  await expect(page.getByText(/Mum agreed/)).toBeVisible();
  await button("People").click();
  await button(/Mum/).click();
  await expect(dialog).toContainText("Trust 66");
  await expect(button(/night market/)).toHaveCount(0);
  await button("Close").click();
  await button("Age +1").click();
  await button("Decide").click();
  await button("Share the job with Maya").click();
  await expect(page.getByRole("main")).toContainText("Market season");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("free samples");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Talk through the route home").press("Enter");
  await button("People").click();
  await button(/Mum/).click();
  await expect(dialog).toContainText("Trust 75");
  await button("Ask to go to the night market").click();
  await expect(button("Go and be home by nine")).toBeVisible();
});

import { expect, test } from "@playwright/test";

test("a player can cancel or confirm a breakup offline and keep in touch", async ({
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
  const jamie = async () => {
    await button("People").click();
    await button(/Jamie/).click();
  };
  for (const label of [
    "Skip to 18",
    "Choose your path",
    "Train as an electrician",
    "Age +1",
  ])
    await button(label).click();
  await jamie();
  await button("Ask out Jamie").click();
  await jamie();
  await button(/End relationship/).click();
  await button("Stay together").click();
  await jamie();
  await button(/End relationship/).press("Enter");
  await expect(button("Confirm breakup")).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("won't be able to date again");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Confirm breakup").press("Enter");
  await button("People").click();
  await button(/Ex-partner/).click();
  await expect(button(/Ask out|Go on a date|Talk about sex/)).toHaveCount(0);
  await button("Team up for trivia").click();
  await expect(page.getByRole("main")).toContainText("octopus");
});

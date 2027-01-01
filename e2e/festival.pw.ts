import { test, expect } from "@playwright/test";

test("a festival entry survives an offline reload and gets an answer next birthday", async ({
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
  const main = page.getByRole("main");
  for (const name of [
    "Skip to 18",
    "Choose your path",
    "Work at the café",
    "Things to do",
    "Short films",
    /Last Ferry/,
    /Hire a crew/,
  ])
    await button(name).click();
  await expect(main).toContainText("finished editing");
  await button("Things to do").click();
  await button("Release your short").click();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("chance of the top prize");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Enter the Tin Roof Festival/).press("Enter");
  await expect(main).toContainText("You entered “Last Ferry");
  await page.reload();
  await button("Things to do").click();
  await button("Short films · Festival entry").press("Enter");
  await expect(dialog).toContainText("next birthday");
  await button("Back to life").click();
  await button(/^Turn \d+$/).click();
  await expect(main).toContainText(/(at|on) the Tin Roof Festival/);
});

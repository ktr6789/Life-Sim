import { test, expect } from "@playwright/test";
test("resume a football match offline and finish the same contract", async ({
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
    "Play local football",
    /Sign for .* per appearance/,
    /Practise finishing/,
    "Play a balanced match",
  ])
    await button(name).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName(/Match 2 of 6/);
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("Glass Bay");
  await button(/Finish season/).press("Enter");
  await expect(dialog).toHaveAccessibleName("Season complete");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Back to life").click();
  await button("Activities").click();
  await expect(button("Play local football")).toHaveCount(0);
  await expect(dialog).toContainText("Local football");
});

import { test, expect } from "@playwright/test";
test("save a film offline and collect its first royalty after release", async ({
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
    "Short films",
    /Last Ferry/,
    /Hire a crew/,
  ])
    await button(name).click();
  await expect(page.getByRole("main")).toContainText("finished editing");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Activities").click();
  await button("Release your short").press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Last Ferry");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Publish on Lantern Reel").press("Enter");
  await expect(page.getByRole("main")).toContainText("followers");
  await button("Age +1").click();
  await expect(page.getByRole("main")).toContainText("in royalties");
  await button("Activities").click();
  await button("Public life").click();
  await expect(button(/Film a local advert/)).toBeVisible();
});

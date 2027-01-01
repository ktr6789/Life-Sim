import { test, expect } from "@playwright/test";
import { pinSeed } from "./pinSeed";
test("a twin stays in a single-parent household after skipping school offline", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await pinSeed(page);
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.addStyleTag({ content: "html{font-size:200%}" });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await button("Settings").click();
  await button("New life").click();
  await page.getByLabel("Your name").fill("Jo");
  await page.getByRole("radio", { name: "Twin", exact: true }).check();
  await page.getByRole("radio", { name: "Just Mum", exact: true }).check();
  await button("Start this life").press("Enter");
  await expect(page.getByRole("main")).toContainText("your twin");
  await page.reload();
  for (const name of [
    "Skip to 18",
    "Choose your path",
    "Work at the café",
    "People",
  ])
    await button(name).click();
  const d = page.getByRole("dialog");
  await expect(d).toContainText(/Twin (sister|brother) · Age 18/);
  await expect(button(/Dad/)).toHaveCount(0);
  await button(/Spend time with/).press("Enter");
  await expect(d).toHaveAccessibleName(/Twin/);
  expect(await d.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await button(/Sketch the street|Walk the river/).press("Enter");
  await button("People").click();
  await expect(d).toContainText("Bond 60/100");
});

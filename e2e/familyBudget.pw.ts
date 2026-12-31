import { test, expect } from "@playwright/test";
import { pinSeed } from "./pinSeed";
test("choose family resources and keep a graduation deposit offline", async ({
  page,
  context,
}) => {
  await pinSeed(page);
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 640 });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  await button("Settings").click();
  await button("New life").click();
  await page.getByLabel("Your name").fill("Kit");
  await page.getByLabel(/Family extras per year/).selectOption("roomy");
  await button("Replace and start again").click();
  await expect(button(/Kit 0/)).toBeVisible();
  await button("Start school at 5").click();
  await expect(button("Decide")).toBeFocused();
  await button("Decide").click();
  await button("Draw a treasure map together").click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("front tooth");
  await button("School").click();
  await button("Family extras").click();
  await expect(dialog).toContainText("$200 of $200");
  await button(/Set aside/).click();
  await expect(page.getByRole("main")).toContainText("waiting for you at 18");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Money").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("$100 of $200");
  await button("Family extras").press("Enter");
  await expect(button(/Small group lesson/)).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Small group lesson/).press("Enter");
  await expect(page.getByRole("main")).toContainText("tree by its shadow");
});

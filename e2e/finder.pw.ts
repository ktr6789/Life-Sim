import { test, expect } from "@playwright/test";
import { pinSeed } from "./pinSeed";
test("search across activities offline, show future requirements and open a result", async ({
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
  const search = page.getByRole("searchbox", { name: "Find an activity" });
  await expect(search).toBeVisible({ timeout: 2500 });
  await search.fill("tour");
  await expect(dialog).toContainText("No available matches");
  await page.getByLabel("Show unavailable activities").check();
  await expect(dialog).toContainText("Music career · From age 18");
  await expect(button("Music career")).toHaveCount(0);
  await button("Close").click();
  for (const label of ["Skip to 18", "Choose your path", "Work at the café"])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await expect(button("Close")).toBeFocused();
  await search.fill("  rentAL   properties ");
  await page.getByLabel("Show unavailable activities").check();
  await expect(dialog).toContainText("Rental properties · From age 24");
  await search.fill("pianoXYZ");
  await expect(dialog).toContainText("No available matches");
  await button("Clear search").press("Enter");
  await expect(search).toBeFocused();
  await search.fill("LOAN");
  await expect(button("Banking")).toBeVisible();
  await expect(button("Go running")).toHaveCount(0);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Banking").press("Enter");
  await expect(dialog).toHaveAccessibleName("Banking");
  await expect(button("Close")).toBeFocused();
  await button("Back to life").click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button("Things to do").click();
  await expect(search).toHaveValue("");
});

test("find a whole path, take it up and see where you are with it at 320px", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const dialog = page.getByRole("dialog");
  const fits = () => dialog.evaluate((el) => el.scrollWidth <= el.clientWidth);
  for (const label of ["Skip to 18", "Choose your path", "Work at the café"])
    await button(label).click();
  await expect(dialog).toBeHidden();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  const paths = button("Whole paths");
  await expect(paths).toHaveAttribute("aria-pressed", "false");
  await paths.press("Enter");
  await expect(paths).toHaveAttribute("aria-pressed", "true");
  await expect(paths).toBeFocused();
  await expect(button("At sea")).toHaveAccessibleDescription(
    "Ships, storms, salvage and smuggling",
  );
  await expect(button("Go running")).toHaveCount(0);
  expect(await fits()).toBe(true);
  await button("At sea").press("Enter");
  await expect(dialog).toHaveAccessibleName("At sea");
  await dialog
    .getByRole("button", { name: /^Deckhand on a trawler/ })
    .press("Enter");
  await expect(dialog).toBeHidden();
  await button("Things to do").press("Enter");
  await expect(button("Whole paths")).toHaveAttribute("aria-pressed", "false");
  await expect(button("At sea")).toHaveAccessibleDescription(
    "You’re a new hand on Little Mercy",
  );
  expect(await fits()).toBe(true);
});

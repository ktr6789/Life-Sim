import { test, expect } from "@playwright/test";

test("a long name and enlarged text still leave room for the journal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByText("New life").click();
  const name = "W".repeat(30);
  await page.getByLabel("Your name").fill(name);
  await page.getByText("Replace and start again").click();
  await expect(page.getByText(name)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(
    await page.getByRole("main").evaluate((el) => el.clientHeight),
  ).toBeGreaterThan(200);
  await expect(page.getByRole("button", { name: "Age +1" })).toBeInViewport();
  await page.getByRole("button", { name: "Start school at 5" }).click();
  await expect(page.getByRole("button", { name: "Decide" })).toBeInViewport();
  await page.getByRole("button", { name: /Primary school/ }).click();
  await expect(page.getByRole("dialog")).toContainText(name);
});

test("first day stays playable offline by keyboard at 320px and 200% text", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(page.getByRole("heading", { name: "Birth" })).toBeVisible();
  await expect(button("Start school at 5")).toBeVisible();
  await button("People").click();
  await expect(page.getByText(/School friend/)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await button("Start school at 5").press("Enter");
  await expect(page.getByText("The lunch bell")).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await expect(page.getByText("The lunch bell")).toBeVisible();
  await button("Decide").press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("The lunch bell");
  await expect(button("Close")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button("Decide")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(button("Draw a treasure map together")).toBeFocused();
  for (const area of [page.locator("html"), dialog, page.getByRole("main")]) {
    expect(await area.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
  }
  await page.keyboard.press("Enter");
  await expect(page.getByText(/buried a biscuit/)).toBeVisible();
  await expect(button("Age +1")).toBeFocused();
  await button("School").click();
  await button("Study after class").click();
  await expect(page.getByText(/stayed after class/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/stayed after class/)).toBeVisible();
});

test("search the journal offline and return to a pending decision", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Skip to 18").click();
  await expect(button("Choose your path")).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  const book = button("Search journal");
  await expect(book).toBeVisible({ timeout: 3000 });
  await book.press("Enter");
  const dialog = page.getByRole("dialog");
  const search = dialog.getByRole("searchbox");
  await search.fill("missing phrase");
  await expect(dialog).toContainText("No matching entries");
  await search.fill("SCHOOL BUS");
  await expect(dialog.getByRole("button", { name: /Age 6/ })).toHaveCount(1);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await dialog.getByRole("button", { name: /Age 6/ }).press("Enter");
  const match = page.getByRole("heading", { name: "Age 6", exact: true });
  await expect(match).toBeFocused();
  await expect(match).toBeInViewport();
  await book.press("Enter");
  await expect(search).toHaveValue("");
  await button("Latest entry").press("Enter");
  await expect(button("Choose your path")).toBeFocused();
  await expect(button("Choose your path")).toBeInViewport();
});

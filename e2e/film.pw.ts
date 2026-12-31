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
    "Things to do",
    "Short films",
    /Last Ferry/,
    /Hire a crew/,
  ])
    await button(name).click();
  await expect(page.getByRole("main")).toContainText("finished editing");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").click();
  await button("Release your short").press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Last Ferry");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Publish on Lantern Reel").press("Enter");
  await expect(page.getByRole("main")).toContainText("followers");
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("in royalties");
  await button("Things to do").click();
  await button("Public life").click();
  await expect(button(/Film a local advert/)).toBeVisible();
});
test("draft a mystery offline and film it after licensing print rights", async ({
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
    "Things to do",
    "Book publishing",
    /Write a mystery/,
  );
  await expect(page.getByRole("main")).toContainText("first draft");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await click("Things to do", "Book publishing");
  await expect(button("Close")).toBeFocused();
  const dialog = page.getByRole("dialog");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/License print rights/).press("Enter");
  await expect(page.getByRole("main")).toContainText("kept screen rights");
  await page.reload();
  await click(/^Turn \d+$/);
  await expect(page.getByRole("main")).toContainText("book royalties");
  await click(
    "Things to do",
    "Short films",
    /The Borrowed Alibi/,
    /Shoot on your phone/,
  );
  await expect(page.getByRole("main")).toContainText("finished editing");
});

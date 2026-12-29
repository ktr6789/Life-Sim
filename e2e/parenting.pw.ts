import { expect, test } from "@playwright/test";

test("raise a child and arrange care after a partner leaves offline", async ({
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
  const choose = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  await choose(
    "Skip to 18",
    "Choose your path",
    "Train as an electrician",
    "Age +1",
    "People",
    /Jamie/,
    "Ask out Jamie",
    "Age +1",
    "Decide",
    "Offer the spare room",
    "People",
    /Jamie/,
    "Talk about starting a family",
  );
  await expect(button("Start a family together")).toBeVisible();
  await page.reload();
  await choose(
    "Decide",
    "Start a family together",
    "Age +1",
    "People",
    "Spend time with Kit",
    "Read a picture book",
  );
  await expect(page.getByRole("main")).toContainText("pelican");
  await choose(
    "Age +1",
    "Age +1",
    "Decide",
    /Move in with Maya/,
    "Age +1",
    "Decide",
    /Promise to make time/,
    "Age +1",
    "Decide",
    "Keep the weekend free",
    "People",
  );
  await expect(button(/Ex-partner/)).toBeVisible();
  await button("Arrange care with Jamie").press("Enter");
  await expect(button(/Keep weekdays/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html {font-size:150% !important}" });
  await button("Decide").press("Enter");
  await button(/Keep weekdays/).press("Enter");
  await choose("Assets");
  await expect(page.getByRole("dialog")).toContainText(
    "Child expenses · $550 per month",
  );
  await choose("Close", "People");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Weekdays with you");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

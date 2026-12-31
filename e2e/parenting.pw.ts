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
    /^Turn \d+$/,
    "People",
    /Jamie/,
    "Ask out Jamie",
    /^Turn \d+$/,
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
    /^Turn \d+$/,
    "People",
    "Spend time with Kit",
    "Read a picture book",
  );
  await expect(page.getByRole("main")).toContainText("pelican");
  await choose(
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
    /Move in with Maya/,
    /^Turn \d+$/,
    "Decide",
    /Promise to make time/,
    /^Turn \d+$/,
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
  await choose("Money");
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

test("prepare and adopt independently through an offline reload", async ({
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
    "Train as an electrician",
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
    "Offer the spare room",
    /^Turn \d+$/,
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
    /Move with family/,
    "People",
    "Explore adoption",
    "Begin preparation (20 energy)",
  ]) {
    await button(name).click();
  }
  await expect(page.getByRole("main")).toContainText(
    "began preparing to adopt",
  );
  await page.reload();
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("preparation is complete");
  await button("People").click();
  await button("Review adoption match").press("Enter");
  await expect(button(/Adopt on your own/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("6-year-old");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Adopt on your own/).press("Enter");
  await expect(page.getByRole("main")).toContainText("you adopted Kit");
  await button("People").click();
  await expect(dialog).toContainText("Sole parent");
  await expect(button(/Arrange care/)).toHaveCount(0);
  await button("Spend time with Kit").press("Enter");
  await expect(button("Make a model ferry")).toBeVisible();
  await button("Make a model ferry").click();
  for (const name of [
    /^Turn \d+$/,
    "Decide",
    "Keep the weekend free",
    /^Turn \d+$/,
    "People",
    "Opening a print shop",
    "Promise to help next year",
    /^Turn \d+$/,
  ])
    await button(name).click();
  await expect(page.getByRole("main")).toContainText("A promise is due");
  await page.reload();
  await button("People").press("Enter");
  await button("Due now · Opening day").press("Enter");
  await button("Move the presses (40 energy)").press("Enter");
  await expect(page.getByRole("main")).toContainText("inky fingerprints");
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("You earned $800");
});
test("resume plans for a sibling and spend time with each child offline", async ({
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
  async function choose(...names: (string | RegExp)[]) {
    for (const name of names) await button(name).click();
  }
  await choose(
    "Skip to 18",
    "Choose your path",
    "Train as an electrician",
    /^Turn \d+$/,
    "People",
    /Jamie/,
    "Ask out Jamie",
    /^Turn \d+$/,
    "Decide",
    "Offer the spare room",
    "People",
    /Jamie/,
    "Talk about starting a family",
    "Start a family together",
    /^Turn \d+$/,
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
    /Move in with Maya/,
    "People",
    "Plan a second child",
  );
  await expect(button("Welcome a second child next year")).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html {font-size:200% !important}" });
  await button("Decide").press("Enter");
  await button("Welcome a second child next year").press("Enter");
  await choose(/^Turn \d+$/, "Decide", /Promise to make time/, "People");
  await expect(button("Spend time with Kit")).toBeVisible();
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await choose(
    "Spend time with Noor",
    "Build a blanket fort",
    "People",
    "Spend time with Kit",
    "Read a picture book",
    "Money",
  );
  await expect(page.getByRole("dialog")).toContainText(
    "Child expenses · $700 per month",
  );
});

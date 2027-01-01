import { expect, test } from "@playwright/test";

test("the deadline to reconnect survives offline and recognises a conversation", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  const click = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).click();
  for (const name of [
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
    /^Turn \d+$/,
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
    /Move in with Maya/,
    /^Turn \d+$/,
    "Decide",
    /Promise to make time/,
  ])
    await click(name);
  await expect(page.getByRole("main")).toContainText(
    "Otherwise your relationship will end",
  );
  await page.reload();
  await expect(page.getByRole("main")).toContainText(
    "Otherwise your relationship will end",
  );
  await click("People");
  await click(/Jamie/);
  await expect(page.getByRole("dialog")).toContainText(
    "Before your next birthday",
    { timeout: 2000 },
  );
  await click("Talk about your future");
  await expect(page.getByRole("main")).toContainText("You made time for Jamie");
  await click(/^Turn \d+$/);
  await expect(page.getByRole("main")).toContainText("kept your promise");
  await expect(page.getByRole("main")).toContainText("Back at the fair");
});

test("planned dates and a partner's return invitation resume offline", async ({
  page,
  context,
}) => {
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
    "People",
    /Jamie/,
    "Ask out Jamie",
    /^Turn \d+$/,
    "Decide",
    "Offer the spare room",
    "People",
    /Jamie/,
    "Plan a date",
  ])
    await button(name).click();
  await expect(button("Take a pottery class ($60)")).toBeVisible();
  await page.reload();
  await button("Decide").click();
  await button("Take a pottery class ($60)").click();
  await expect(page.getByRole("main")).toContainText("lopsided mug");
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("My turn to plan");
  await page.reload();
  await button("Decide").press("Enter");
  await button("Go together (free, 20 energy)").press("Enter");
  await expect(page.getByRole("main")).toContainText("crossword");
  await button("People").click();
  await button(/Jamie/).click();
  await expect(button("Plan a date")).toHaveCount(0);
  await expect(button("Go on a date with Jamie")).toHaveCount(0);
});

test("a player can cancel or confirm a breakup offline and keep in touch", async ({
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
  const jamie = async () => {
    await button("People").click();
    await button(/Jamie/).click();
  };
  for (const label of [
    "Skip to 18",
    "Choose your path",
    "Train as an electrician",
    /^Turn \d+$/,
  ])
    await button(label).click();
  await jamie();
  await button("Ask out Jamie").click();
  await jamie();
  await button(/End relationship/).click();
  await button("Stay together").click();
  await jamie();
  await button(/End relationship/).press("Enter");
  await expect(button("Confirm breakup")).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("you can’t ask them out again");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Confirm breakup").press("Enter");
  await button("People").click();
  await button(/Ex-partner/).click();
  await expect(button(/Ask out|Go on a date|Talk about sex/)).toHaveCount(0);
  await button("Team up for trivia").click();
  await expect(page.getByRole("main")).toContainText("octopus");
  await button("People").click();
  await button("Meet someone new").press("Enter");
  await button("Filter by arts").press("Enter");
  await expect(button("Show all profiles")).toBeVisible();
  await expect(button(/Kai · Birdwatching/)).toHaveCount(0);
  await button(/Ren · Printmaking/).press("Enter");
  await expect(dialog).toContainText("disappear");
  await page.reload();
  await button("Decide").press("Enter");
  await button(/Tell Ren/).press("Enter");
  await expect(page.getByRole("main")).toContainText("crooked neon sign");
  await page.reload();
  await button("People").click();
  await expect(button(/Catch up with Jamie/)).toBeVisible();
  await button(/Ren ·? ?Acquaintance/).click();
  await button("Ask out Ren").click();
  await expect(page.getByRole("main")).toContainText(
    "you and Ren decided to start dating",
  );
});

test("an anniversary remains a shared memory after separation", async ({
  page,
  context,
}) => {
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
    "People",
    /Jamie/,
    "Ask out Jamie",
    /^Turn \d+$/,
    "Decide",
    "Offer the spare room",
  ])
    await button(name).click();
  await expect(page.getByRole("main")).toContainText("1 year with Jamie");
  await button("Plan anniversary").press("Enter");
  await button("Decide later").click();
  await expect(button("Plan anniversary")).toBeFocused();
  await button("Plan anniversary").press("Enter");
  const celebrate = button("Celebrate 1 year together at home (free)");
  await expect(celebrate).toBeVisible();
  await page.reload();
  await button("Decide").press("Enter");
  await celebrate.press("Enter");
  await expect(page.getByRole("main")).toContainText("sauce split");
  await expect(button("Plan anniversary")).toHaveCount(0);
  await button("People").click();
  await button(/Jamie/).click();
  await button(/End relationship/).click();
  await button("Confirm breakup").click();
  await button("People").click();
  await button(/Ex-partner/).click();
  await page.getByText("Shared memories", { exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "started dating at age 19",
  );
  await expect(page.getByRole("dialog")).toContainText("first anniversary");
  await expect(button("Plan a date")).toHaveCount(0);
});

test("plan an offline wedding, move together and see the cost of divorce", async ({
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
  const choose = async (...keys: (string | RegExp)[]) => {
    for (const key of keys) await button(key).click();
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
    "Talk about your future",
    "People",
    /Jamie/,
    "Talk about marriage",
    "Propose (20 energy)",
    "People",
    /Engaged/,
    "Plan your wedding",
  );
  await expect(button(/Exchange vows/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:150%}" });
  await button("Decide").press("Enter");
  await button(/Exchange vows/).press("Enter");
  await expect(page.getByRole("main")).toContainText("You married Jamie");
  await choose(
    /^Turn \d+$/,
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
    /Share a studio with Jamie/,
    "People",
    /Wife|Husband/,
    "Discuss divorce (0 energy)",
  );
  await expect(page.getByRole("dialog")).toContainText("$1,800");
  await button("Confirm divorce").press("Enter");
  await expect(page.getByRole("main")).toContainText("finalised the divorce");
  await choose("Money");
  await expect(page.getByRole("dialog")).toContainText("Studio · $1,800");
  await choose("Close", "People", /Former (wife|husband)/);
  await page.getByText("Shared memories", { exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("You divorced.");
});

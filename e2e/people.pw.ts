import { test, expect } from "@playwright/test";
import { at24 } from "./at24";

test("a rental loan survives offline and settles before the housing decision", async ({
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
    /Work at the caf/,
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
  ])
    await button(name).click();
  const loan = button("Lend $1,200 for rent");
  await expect(loan).toHaveAccessibleDescription("$21,912 left in savings");
  await loan.press("Enter");
  await expect(page.getByRole("main")).toContainText("lent Maya");
  await page.reload();
  await button("Money").click();
  await expect(page.getByRole("dialog")).toContainText("owes you $1,200");
  await button("Close").click();
  await button("People").click();
  await button(/School friend/).click();
  await expect(page.getByRole("dialog")).toContainText("owes you $1,200");
  await button("Close").click();
  for (let i = 0; i < 3; i++) await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("The rent money");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Accept $1,200 back")).toHaveAccessibleDescription(
    "$42,156 in savings",
  );
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await button("Make it a gift").press("Enter");
  await expect(page.getByRole("main")).toContainText("Moving out");
  await page.reload();
  await button("Decide").click();
  await expect(button(/Move in with Maya/)).toHaveCount(0);
  await button(/Rent a studio/).click();
  await button("People").click();
  await button(/School friend/).click();
  const panel = page.getByRole("dialog");
  await expect(panel).not.toContainText("owes you");
  await panel.getByText("Shared memories").click();
  await expect(panel).toContainText("turned the loan into a gift");
  await button("Close").click();
  await button(/^Turn \d+$/).click();
  await button("Money").click();
  await expect(panel).toContainText("Maya used your gift");
  await button("Close").click();
  await button("People").click();
  await button(/School friend/).click();
  await button("Visit their new place").press("Enter");
  await expect(page.getByRole("main")).toContainText(
    "The old kettle was already boiling",
  );
  await page.reload();
  await button("People").click();
  await button(/School friend/).click();
  await panel.getByText("Shared memories").click();
  await expect(panel).toContainText("tea in the new kitchen");
});

test("housing guidance tracks trust after hosting a school friend", async ({
  page,
}) => {
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (...labels: (string | RegExp)[]) => {
    for (const label of labels) await button(label).click();
  };
  await click(
    "Skip to 18",
    "Choose your path",
    /Work at the caf/,
    "People",
    /School friend/,
    "Have a heart-to-heart",
    "Show someone your favourite page anyway",
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
    "Offer the spare room",
    /^Turn \d+$/,
    /^Turn \d+$/,
    /^Turn \d+$/,
    "Decide",
  );
  const panel = page.getByRole("dialog");
  await expect(panel).toContainText("30/60 trust");
  await expect(panel).toContainText("compare homes from 24");
  await expect(button(/Move in with Maya/)).toHaveCount(0);
  await click(/Rent a studio/, "People", /School friend/);
  await expect(panel).toContainText("30/60 trust");
  await expect(panel).toContainText("haven't apologised");
  await click(
    "Apologise for sharing the secret",
    "People",
    /School friend/,
    "Catch up with Maya",
    /^Turn \d+$/,
    "Money",
  );
  await expect(panel).toContainText("51/60 trust");
  await click(
    "Close",
    "People",
    /School friend/,
    "Catch up with Maya",
    "Money",
  );
  await expect(panel).toContainText("Maya is open to sharing");
  await click("Compare homes");
  await expect(button(/Move in with Maya/)).toBeVisible();
});

test("a friend returns interview help after a failed promotion review offline", async ({
  page,
  context,
}) => {
  // Reviews open after a few years in the role.
  const { click } = await at24(page, context);
  await click(
    "People",
    /School friend/,
    "Help prepare for a job interview",
    "Work",
    "Ask for a promotion",
    /^Turn \d+$/,
    "Decide",
    "Keep the weekend free",
    /^Turn \d+$/,
  );
  await expect(page.getByRole("main")).toContainText("A practice run");
  await page.reload();
  await click("Decide");
  await click("Practise together (20 energy)");
  await expect(page.getByRole("main")).toContainText(
    "exactly what you'd contributed",
  );
  await click("People");
  await click(/School friend/);
  await page.getByText("Shared memories", { exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("returned the favour");
});

test("shared memories stay with the right person and open by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  for (const label of [
    "Start school at 5",
    "Decide",
    "Draw a treasure map together",
    "People",
    /School friend/,
    "Catch up with Maya",
    "Follow the clues",
    "People",
    /School friend/,
    "Have a heart-to-heart",
    "Read one together and keep it private",
  ])
    await button(label).click();
  await expect(page.getByRole("main")).toContainText("stories private");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("People").press("Enter");
  await button(/School friend/).press("Enter");
  const dialog = page.getByRole("dialog");
  const summary = dialog.getByText("Shared memories", { exact: true });
  await expect(summary).toBeVisible({ timeout: 2000 });
  await page.keyboard.press("Tab");
  await expect(summary).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog.getByText(/bottle cap/)).toBeVisible();
  await expect(dialog.getByText(/notebook private/)).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/All people/).click();
  await button(/Mum/).click();
  await expect(dialog).not.toContainText("notebook");
  await expect(dialog).not.toContainText("bottle cap");
});

test("family permission choices survive offline and preserve keyboard focus", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await button("People").click();
  await button(/Mum/).click();
  await button("Reach for a cuddle").click();
  await expect(page.getByText(/Mum held you/)).toBeVisible();
  await button("Start school at 5").click();
  await button("Decide").click();
  await button("Draw a treasure map together").click();
  await expect(page.getByText(/buried a biscuit/)).toBeVisible();
  for (let age = 6; age <= 8; age++) {
    await button(/^Turn \d+$/).click();
    await expect(
      page.getByRole("heading", { name: "Age " + age }),
    ).toBeVisible();
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("People").press("Enter");
  await button(/Mum/).press("Enter");
  await expect(button(/All people/)).toBeFocused();
  await button(/All people/).press("Enter");
  await expect(button(/Mum/)).toBeFocused();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Closeness 73");
  await button("Ask to go to the night market").press("Enter");
  await expect(dialog).toHaveAccessibleName("The night market");
  await expect(button("Close")).toBeFocused({ timeout: 1800 });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await button("Decide").click();
  await button("Ask Mum to come too").click();
  await expect(page.getByText(/Mum agreed/)).toBeVisible();
  await button("People").click();
  await button(/Mum/).click();
  await expect(dialog).toContainText("Trust 66");
  await expect(button(/night market/)).toHaveCount(0);
  await button("Ask for help with school").click();
  await expect(page.getByRole("main")).toContainText("kitchen chairs");
  await button(/^Turn \d+$/).click();
  await button("Decide").click();
  await button("Share the job with Maya").click();
  await expect(page.getByRole("main")).toContainText("Market season");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("free samples");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Talk through the route home").press("Enter");
  await button("People").click();
  await button(/Mum/).click();
  await expect(dialog).toContainText("Trust 75");
  await dialog.getByText("Shared memories", { exact: true }).click();
  await expect(dialog).toContainText("shortcut past the bakery");
  await expect(
    dialog.getByText(
      "You rehearsed a school presentation for the kitchen chairs.",
      {
        exact: true,
      },
    ),
  ).toBeVisible();
  await button("Ask to go to the night market").click();
  await expect(button("Go and be home by nine")).toBeVisible();
});

test("Work explains the next review, training and a successful promotion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Skip to 18").click();
  await button("Choose your path").click();
  await page.getByRole("button", { name: /Work at the caf/ }).click();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Work").press("Enter");
  const work = page.getByRole("dialog");
  await expect(work).toContainText("Shift leader", { timeout: 3000 });
  await expect(work).toContainText("$2,777 per month");
  await expect(work).toContainText("You can ask in 4 years");
  await expect(work).toContainText("Reaching 20 skills would help");
  await expect(button("Ask for a promotion")).toHaveCount(0);
  expect(await work.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await expect(button("Take a course")).toHaveAccessibleDescription(
    "+20 skills · 20 energy",
  );
  await button("Take a course").press("Enter");
  await button("Work").click();
  await expect(work).toContainText("You can ask in");
  await expect(work).not.toContainText("skills would help");
  await button("Close").click();
  // A sandbox copy stands in for the years served and a review that goes well.
  await button("Settings").click();
  await button("Sandbox").click();
  await page.getByLabel("Sandbox name").fill("Review");
  await button("Create sandbox copy").click();
  await expect(
    page.getByRole("button", { name: /Sandbox · Arun Das/ }),
  ).toBeVisible();
  await button("Settings").click();
  await button("Sandbox").click();
  await page.getByLabel("Next promotion review").selectOption("pass");
  await button("Apply sandbox changes").click();
  await button("Work").click();
  await button("Ask for a promotion").click();
  await expect(page.getByRole("main")).toContainText(
    "Your new role is Shift leader",
  );
  await page.reload();
  await button("Work").click();
  await expect(work).toContainText("Café manager");
  await expect(work).toContainText("You can ask in");
  await expect(button("Ask for a promotion")).toHaveCount(0);
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Lead an assignment").press("Enter");
  await expect(work).toContainText("A bus at opening time");
  await expect(work).toContainText("+10 skills");
  expect(await work.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.reload();
  await button("Decide").click();
  await button("Open early · $600").press("Enter");
  await expect(page.getByRole("main")).toContainText("thirty flat whites");
  await button("Work").click();
  await expect(button("Lead an assignment")).toHaveCount(0);
});

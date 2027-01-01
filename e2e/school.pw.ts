import { test, expect } from "@playwright/test";
import { pinSeed } from "./pinSeed";

test("a long name and enlarged text still leave room for the journal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await pinSeed(page);
  await page.goto("./");
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByText("New life").click();
  const name = "W".repeat(30);
  await page.getByLabel("Your name").fill(name);
  await page.getByText("Start this life").click();
  await expect(page.getByText(name)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(
    await page.getByRole("main").evaluate((el) => el.clientHeight),
  ).toBeGreaterThan(200);
  await expect(
    page.getByRole("button", { name: /^Turn \d+$/ }),
  ).toBeInViewport();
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
  await pinSeed(page);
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
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button("School").click();
  await expect(button("Study after class")).toHaveAccessibleDescription(
    "+5 skills · 20 energy",
  );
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
  await pinSeed(page);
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

test("Activities keeps training and game progress visible after spending energy", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await pinSeed(page);
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await button("Skip to 18").click();
  await button("Choose your path").click();
  await button("Train as an electrician").click();
  await button("Things to do").click();
  const panel = page.getByRole("dialog");
  await expect(panel).toContainText("Run in two different years", {
    timeout: 3000,
  });
  await button("Choose an ambition").click();
  await button("Start a running club").click();
  await button("Things to do").click();
  await expect(panel).toContainText("Volunteering counts too");
  await button("Go running").click();
  await button("Things to do").click();
  await expect(panel).toContainText("One more year of running");
  await button("Work on your game (1/3)").click();
  await expect(page.getByRole("main")).toContainText("cardboard cyclists");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await expect(panel).toContainText("1 of 3 steps complete");
  await expect(panel).toContainText("One more year of running");
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Close").click();
  await button(/^Turn \d+$/).click();
  await button("Things to do").click();
  await button("Go running").click();
  await button("Things to do").click();
  await expect(panel).toContainText("5K next year");
  await button("Work on your game (2/3)").click();
  await button(/^Turn \d+$/).click();
  await button("Decide").click();
  await button("Offer the spare room").click();
  await button("Things to do").click();
  await expect(button("Join the community 5K")).toBeVisible();
  await expect(panel).toContainText("Your cut today would be $1,280");
  await button("Work on your game (3/3)").click();
  await expect(page.getByRole("main")).toContainText("Your cut was $1,280");
  await button("Things to do").click();
  await expect(panel).toContainText("Game released");
  await button("Join the community 5K").click();
  await button("Volunteer at the finish line").click();
  await button("Things to do").click();
  await button("Start a running club").press("Enter");
  await expect(
    button("Mark out a route for all paces (40 energy)"),
  ).toBeVisible();
  await page.reload();
  await button("Decide").press("Enter");
  await button("Mark out a route for all paces (40 energy)").press("Enter");
  await expect(page.getByRole("main")).toContainText("short and long routes");
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("third route");
});

test("a single parent stays the only parent through an offline quick start", async ({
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
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await button("Settings").click();
  await button("New life").click();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await page.getByLabel("Your name").fill("Jo");
  await page.getByRole("radio", { name: "Just Dad", exact: true }).check();
  await page.getByRole("radio", { name: "$100", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(button("Start this life")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toContainText("you and Dad");
  await page.reload();
  await button("Skip to 18").click();
  await button("Choose your path").click();
  await button("Train as an electrician").click();
  await expect(button(/Jo 18 .*Apprentice electrician/)).toBeVisible();
  await page.reload();
  await button("People").click();
  await expect(button(/Dad/)).toBeVisible();
  await expect(button(/Mum/)).toHaveCount(0);
  await button(/Dad/).press("Enter");
  await expect(button("Ask for career advice")).toBeVisible();
  await button(/All people/).click();
  await button("Your first pay").press("Enter");
  await expect(button("Reply later")).toBeVisible();
  await page.reload();
  await button("Decide").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Dad writes");
  await button("Reply later").click();
  await expect(button("People")).toHaveAccessibleDescription(
    "1 pending in Inbox",
  );
  await button("People").click();
  await button("Your first pay").click();
  await button("Set aside $200").click();
  await expect(page.getByRole("main")).toContainText("envelope");
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText(
    "Dad matched your savings",
  );
  await button("People").click();
  await expect(button("Your first pay")).toHaveCount(0);
});

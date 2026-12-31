import { test, expect } from "@playwright/test";
test("review a two-person holiday offline before confirming a scouting trip", async ({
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
  for (const label of ["Skip to 18", "Choose your path", "Work at the café"])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  for (const label of [
    "Things to do",
    "Plan a holiday",
    "Wellington",
    /Maya/,
    /Flights and guesthouse/,
  ])
    await button(label).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Book your holiday");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("$1,600 total");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Scout homes/).press("Enter");
  await expect(page.getByRole("main")).toContainText(
    "You explored Wellington with Maya",
  );
  await button("Money").click();
  await expect(dialog).toContainText("Savings · $800");
});

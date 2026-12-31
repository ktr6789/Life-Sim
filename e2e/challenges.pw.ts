import { test, expect } from "@playwright/test";
test("start a challenge from a code offline, complete it and resume the original life", async ({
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
  await button("Settings").click();
  await button("Challenges").click();
  const input = page.getByLabel("Challenge code");
  await input.fill("Y2-wrong");
  await expect(button("Start challenge branch")).toBeDisabled();
  await input.fill("Y1-gig-18-42-full");
  await button("Start challenge branch").press("Enter");
  await expect(button(/Alex Park 18/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  for (const label of ["Choose your path", "Work at the café"])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  for (const label of [
    "Things to do",
    "Music career",
    /Record with Maya/,
    /Release independently/,
    /Play in Sydney/,
  ])
    await button(label).click();
  await expect(button(/Play in Sydney/)).toHaveCount(0);
  await button("Back to life").click();
  await expect(page.getByRole("main")).toContainText("Challenge completed");
  await button("Settings").click();
  await button("Challenges").click();
  await expect(dialog).toContainText("Completed at 18");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Close").click();
  await button("Settings").click();
  await button("Checkpoints and branches").click();
  await button(/Switch to Arun Das/).click();
  await expect(button(/Arun Das 0/)).toBeVisible();
});

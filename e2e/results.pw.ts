import { test, expect } from "@playwright/test";
test("save a focus offline and earn an early engineering qualification", async ({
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
  const click = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  const years = async (from: number, to: number) => {
    for (let age = from + 1; age <= to; age++) {
      await click("Age +1");
      await expect(button(new RegExp("Arun Das " + age + " "))).toBeVisible();
    }
  };
  await click("Start school at 5", "Decide", "Draw a treasure map together");
  await years(5, 9);
  await click("Decide", /Share the job/);
  await years(9, 12);
  await click(
    "Decide",
    "Make games in coding club",
    "School",
    /Choose subjects/,
  );
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("High school subjects");
  await page.reload();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Focus on Computing").press("Enter");
  await years(12, 15);
  await click("Decide", /Work at the bakery/);
  await years(15, 17);
  await click("Decide", "Show your game");
  await years(17, 18);
  await click("Choose your path");
  await expect(dialog).toContainText("Scholarship of $1,800");
  await click("Study software engineering", "Work");
  await expect(dialog).toContainText("automatically at 21");
});

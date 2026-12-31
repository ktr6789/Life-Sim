import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("make a friend by keyboard, spend an evening and take against somebody", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, { age: 25, cash: 40000, energy: 85, mood: 80, used: [] });
  // The year the evening works out, found from the same rules.
  const met = [25, 26, 27, 28, 29, 30].find((age) => {
    s.age = age;
    const next = ["mates", "mate:do:meet"].reduce(act, s);
    return (next.friends?.mates.length ?? 0) > 1;
  });
  expect(met).toBeTruthy();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  const fits = () => dialog.evaluate((el) => el.scrollWidth <= el.clientWidth);
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button(new RegExp(`Jo ${met} `))).toBeVisible();

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("enemies");
  await button("Friends and enemies").press("Enter");
  await expect(dialog).toHaveAccessibleName("Friends and enemies");
  await button(/^Make a friend · \d+% · 20 energy$/).press("Enter");
  await expect(main).toContainText(/new friend|You’ve met|awful lamp/);

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button("Friends and enemies").press("Enter");
  expect(await fits()).toBe(true);
  await button("Your people").press("Enter");
  await button(/ · friendly$/)
    .last()
    .press("Enter");
  expect(await fits()).toBe(true);
  await button(/^Spend a whole evening with /).press("Enter");
  await expect(dialog).toBeHidden();

  await button("Things to do").press("Enter");
  await button("Friends and enemies").press("Enter");
  await button("Choose what kind of friend to be").press("Enter");
  expect(await fits()).toBe(true);
  await button(/^The organiser/i).press("Enter");
  await expect(dialog).toBeHidden();

  await button("Things to do").press("Enter");
  await button(/^Friends and enemies · /).press("Enter");
  await button("Take against somebody").press("Enter");
  await expect(dialog).toBeHidden();
  await button("Things to do").press("Enter");
  await expect(
    button(/^Friends and enemies · .+, unfortunately$/),
  ).toBeVisible();
});

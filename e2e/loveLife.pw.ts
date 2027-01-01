import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("find somebody by keyboard, get to know them and choose how to love", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, {
    age: 25,
    cash: 40000,
    energy: 85,
    mood: 80,
    fitness: 80,
    used: [],
  });
  // The evening that ends in a yes, worked out from the same rules.
  const venue = [
    ["app", "Try an app"],
    ["friends", "Let your friends set you up"],
    ["class", "Join an evening class"],
    ["bar", "Sit at the bar and look up"],
  ].find(([id]) => {
    const met = ["heart", "heart:go:look", "heart:do:look-" + id].reduce(
      act,
      s,
    );
    return act(met, Object.keys(met.choice!.options)[0]).dating;
  })!;
  expect(venue).toBeTruthy();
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
  await expect(button(/Jo 25 /)).toBeVisible();

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("soulmate");
  await button("Love life").press("Enter");
  await expect(dialog).toHaveAccessibleName("Love life");
  await button(/^Look for someone/).press("Enter");
  await button(venue[1]).press("Enter");
  await expect(dialog).toHaveAccessibleName(/^An evening with /);
  expect(await fits()).toBe(true);
  await button(/^Ask to see (her|him|them) again · \d+%$/).press("Enter");
  await expect(main).toContainText("You’re seeing each other");

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button("Love life").press("Enter");
  await button(/^You and /).press("Enter");
  await expect(dialog).toHaveAccessibleName(/^You and /);
  expect(await fits()).toBe(true);
  await button(/^Find out who /).press("Enter");
  await expect(main).toContainText("You’ve worked something out");

  await button("Things to do").press("Enter");
  await button("Love life").press("Enter");
  await button("Choose how to love").press("Enter");
  expect(await fits()).toBe(true);
  await button(/^One true love/).press("Enter");
  await expect(main).toContainText("You’ve decided there’s one person");
  await button("Things to do").press("Enter");
  await expect(button("Love life · One true love")).toBeVisible();
});

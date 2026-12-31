import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { begin } from "../src/working/state";

test("choose how to work, hand in your notice and find a way back by keyboard", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, {
    age: 36,
    home: "Studio",
    cash: 60000,
    track: "finance",
    rank: 2,
    job: "Finance manager",
    pay: 7100,
    end: 88,
    energy: 85,
    used: [],
  });
  const w = begin(s);
  w.served = 12;
  // Somebody you once put on a list has found out who wrote it.
  w.deeds.push({ key: "cut", age: 35, name: "Glenn Oakes" });
  w.due.push({ key: "cut-lunch", age: 37 });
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
  await expect(button(/Jo 36 /)).toBeVisible();

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("mutiny");
  await button("Your working life").press("Enter");
  await expect(dialog).toHaveAccessibleName("Your working life");
  await expect(dialog).toContainText("is your boss");
  expect(await fits()).toBe(true);
  await button("Choose how you work").press("Enter");
  await expect(dialog).toHaveAccessibleName("How you work");
  expect(await fits()).toBe(true);
  await button(/^Do it properly/).press("Enter");
  await expect(main).toContainText("You decided to get really good at it");

  await button(/^Turn \d+$/).press("Enter");
  await button("Decide").press("Enter");
  await expect(dialog).toHaveAccessibleName("The soup");
  expect(await fits()).toBe(true);
  await button("“I should have told you”").press("Enter");
  await expect(main).toContainText("there was one back");

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("resign");
  await button("Your working life").press("Enter");
  await expect(dialog).toContainText("How you work · Do it properly");
  expect(await fits()).toBe(true);
  await button("Hand in your notice").press("Enter");
  await button("Hand it in").press("Enter");
  await expect(main).toContainText("handed in your notice");

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("unemployed");
  await button("Out of work").press("Enter");
  await expect(dialog).toHaveAccessibleName("Out of work");
  expect(await fits()).toBe(true);
  await button(/^Start again as Finance assistant/).press("Enter");
  await expect(main).toContainText("a badge with a star on it");
});

import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("grow old by keyboard, escape to the coast and plan the ending", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, {
    age: 74,
    home: "Studio",
    cash: 40000,
    pay: 3100,
    job: "Retired",
    end: 75,
    energy: 85,
    used: [],
  });
  s.memories.push("child:arrival:30", "child:stories:35");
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
  await expect(button(/Jo 74 /)).toBeVisible();

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("obituary");
  await button("Growing old").press("Enter");
  await expect(dialog).toHaveAccessibleName("Growing old");
  await button("One last big idea").press("Enter");
  await expect(dialog).toHaveAccessibleName("One last big idea");
  expect(await fits()).toBe(true);
  await button(/Leave a note and start again/).press("Enter");
  await expect(main).toContainText("Plants need water");

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button(/Growing old · Room above the bait shop/).press("Enter");
  await button("How it ends").press("Enter");
  await expect(dialog).toHaveAccessibleName("How it ends");
  expect(await fits()).toBe(true);
  await button("Choose your last words").press("Enter");
  await expect(dialog).toHaveAccessibleName(
    "Have you thought about last words?",
  );
  await button(/^A joke/).press("Enter");
  await expect(main).toContainText("You’ve got your last words ready");

  await button(/^Turn \d+$/).press("Enter");
  await expect(main).toContainText("Is it always this slow in here?");
  await expect(main).toContainText("The paper ran an obituary.");
});

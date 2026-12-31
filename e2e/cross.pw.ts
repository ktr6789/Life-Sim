import { expect, test } from "@playwright/test";
import { crossBirthday } from "../src/cross";
import { act, start, type Life } from "../src/life";
import { exportBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

test("a partner on the quay, answered by keyboard and kept after a reload", async ({
  page,
}) => {
  let s: Life;
  for (let seed = 1; ; seed++) {
    s = Object.assign(act(mixStories(start(seed, "Jo", 18)), "food"), {
      age: 30,
      cash: 60000,
      dating: true,
      choice: null,
    });
    s = act(act(s, "sea:home"), "sea:join:fish");
    Object.assign(s.sea!, { from: 22, trips: 5, last: 29, sailed: 29 });
    s.choice = crossBirthday(s);
    if (s.choice?.title === "Eleven people and a flask") break;
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const dialog = page.getByRole("dialog");
  const press = (name: string | RegExp) =>
    page
      .getByRole("button", { name, exact: typeof name === "string" })
      .press("Enter");
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(dialog).toBeHidden();
  await press("Decide");
  const ask = page.getByRole("button", { name: "Ask to be introduced" });
  await expect(ask).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await ask.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("You shook eleven hands");
  await page.reload();
  await expect(page.getByRole("main")).toContainText("You shook eleven hands");
});

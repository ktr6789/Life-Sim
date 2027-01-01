import { expect, test } from "@playwright/test";
import { act, start, type Life } from "../src/life";
import { exportBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { pinSeed } from "./pinSeed";

test("write a true book, answer the editor and shelve it by keyboard at 320px with double text", async ({
  page,
}) => {
  let s: Life = act(mixStories(start(7, "Jo", 18)), "food");
  s = { ...s, choice: null, energy: 90 };
  s = act(act(act(s, "books"), "book:mystery"), "books");
  s = act({ ...s, choice: null }, "books");
  s = act(s, "book:print");
  s = act({ ...s, choice: null }, "age");
  s = { ...s, choice: null, energy: 90, used: [] };
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  const fits = async () =>
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "pen.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 19 /)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("ghostwriter");
  await press(/^Life in writing/);
  await expect(dialog).toContainText("The people in it will read it");
  await fits();
  await press(`Write about ${s.people.friend.name}`);
  await expect(dialog).toHaveAccessibleName("Half a Seat");
  await press(/^Tell the truth/);
  await expect(button("Think of something else")).toBeVisible();
  await press(/^Write all year · 25 energy/);
  await expect(dialog).toContainText("That’s this year’s work done.");
  await expect(button(/^Write all year/)).toHaveCount(0);
  await fits();
  await press("Put it in the bottom drawer");
  await expect(dialog).toContainText("is in the bottom drawer");
  await press("Back to life");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("main")).toContainText("takeaway menus");
});

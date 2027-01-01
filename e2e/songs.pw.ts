import { expect, test } from "@playwright/test";
import { act, start, type Life } from "../src/life";
import { exportBackup } from "../src/save";
import { present } from "../src/songs/events";
import { mixStories } from "../src/storyMix";
import { pinSeed } from "./pinSeed";

test("answer a producer, stop playing live and start a label by keyboard at 320px with double text", async ({
  page,
}) => {
  let s: Life = act(mixStories(start(7, "Jo", 18)), "food");
  for (let year = 0; year < 3; year++) {
    s = { ...s, choice: null, energy: 90, cash: 40000 };
    for (const id of ["music", "song:solo", "song:indie", "song:back"])
      s = act(s, id);
    s = act({ ...s, choice: null }, "age");
  }
  s = { ...s, choice: null, energy: 90, used: [] };
  s.choice = present(s, "tape");
  expect(s.choice).not.toBeNull();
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
    name: "songs.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 21 /)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("Decide");
  await expect(dialog).toHaveAccessibleName("One good ear");
  await fits();
  await press(/^Make it with her · \$3,000 · 15 energy/);
  await expect(page.getByRole("main")).toContainText("smells very slightly");
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("farewell");
  await press(/^Life in music/);
  await expect(dialog).toContainText("3 singles");
  await press("Stop playing live for good");
  await expect(button("Teach")).toBeVisible();
  await press(/^Start a label · \$15,000/);
  await expect(dialog).toContainText("% chance of a hit worth");
  await fits();
  await press(/^Sign somebody strange/);
  await expect(dialog).toContainText("The plan is “Sign somebody strange”");
  await press("Back to life");
  await expect(dialog).not.toBeVisible();
});

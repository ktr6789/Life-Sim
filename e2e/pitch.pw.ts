import { expect, test } from "@playwright/test";
import { act, start, type Life } from "../src/life";
import { present } from "../src/pitch/events";
import { exportBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { pinSeed } from "./pinSeed";

test("answer a letter, stop playing and take a team by keyboard at 320px with double text", async ({
  page,
}) => {
  let s: Life = act(mixStories(start(7, "Jo", 18)), "food");
  for (let year = 0; year < 3; year++) {
    s = { ...s, choice: null, energy: 90, cash: 4000 };
    for (const id of ["football", "kick:fee", "kick:finish", "kick:back"])
      s = act(s, id);
    s = act({ ...s, choice: null }, "age");
  }
  s = { ...s, choice: null, energy: 90, used: [] };
  s.choice = present(s, "letter");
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
    name: "pitch.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 21 /)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("Decide");
  await expect(dialog).toHaveAccessibleName("Dear Number Nine");
  await fits();
  await press(/^Write back by hand/);
  await expect(page.getByRole("main")).toContainText("count the floodlights");
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("pundit");
  await press(/^Life in football/);
  await expect(dialog).toContainText("3 seasons");
  await press("Stop playing for good");
  await expect(dialog).toContainText("You played 3 seasons");
  await expect(button(/^Ask to manage Bell Yard/)).toContainText("% chance");
  await fits();
  await press("Coach the under-sixteens");
  await expect(dialog).toContainText("Youth coach");
  await press("Back to life");
  await expect(dialog).toBeHidden();
  await press("Things to do");
  await press("Football");
  await expect(button(/^See this year’s contracts/)).toHaveCount(0);
});

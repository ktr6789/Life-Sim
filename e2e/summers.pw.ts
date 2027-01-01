import { expect, test } from "@playwright/test";
import { act, start, type Life } from "../src/life";
import { exportBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { pinSeed } from "./pinSeed";

test("go back to the same place by keyboard at 320px with double text", async ({
  page,
}) => {
  let s: Life = act(mixStories(start(7, "Jo", 18)), "food");
  s = { ...s, choice: null, energy: 90, cash: 3000, used: [] };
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
    name: "summers.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("camping");
  await press(/^The same two weeks/);
  await press(/^Lake Ombre · from \$200/);
  await expect(dialog).toContainText("a village at the bottom of it");
  await fits();
  await press(new RegExp(`^Take ${s.people.friend.name} · \\$280 · 15 energy`));
  await expect(dialog).toHaveAccessibleName("Next door");
  await fits();
  await press("“Two weeks”");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("main")).toContainText("bottle opener");
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("camping");
  await press(/^The same two weeks/);
  await expect(dialog).toContainText("You’re there now.");
  await expect(button(/^Take /)).toHaveCount(0);
  await press("Book it every year, for the same people");
  await expect(button("Stop booking it every year")).toBeVisible();
  await fits();
  await press("Back to life");
  await expect(dialog).not.toBeVisible();
});

import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("go to a school reunion and hear from a forgotten classmate offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  // Seed 42 gets the letter at 45.
  const s = act(start(42, "Jo", 18), "food");
  s.age = 45;
  s.home = "Studio";
  s.cash = 60000;
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "reunion.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 45 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  await click(/People/, "A school reunion");
  await expect(dialog).toContainText("Someone found your school game");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("Reply before age 49");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Go for the evening/).press("Enter");
  await expect(main).toContainText("someone said goodbye to you by name");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await expect(button(/Jo 45 /)).toBeVisible();
  for (const age of [46, 47]) {
    await click(/^Turn \d+$/);
    await expect(button(new RegExp("Jo " + age + " "))).toBeVisible();
  }
  await expect(main).toContainText("You write to each other now");
  await click(/People/, new RegExp("^" + s.people.friend.name));
  await expect(dialog).toContainText("You went to your school reunion");
});

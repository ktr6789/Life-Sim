import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("back a partner's job away and welcome them home offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const s = act(start(42, "Jo", 18), "food");
  s.age = 33;
  s.home = "Studio";
  s.cash = 60000;
  s.dating = true;
  s.memories.push("peer:since:25", "peer:ritual");
  s.people.peer.trust = 60;
  s.people.peer.closeness = 60;
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "couple.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 33 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click(/People/, /has a job offer/);
  await expect(dialog).toContainText("I want us too");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Back two years apart/).press("Enter");
  await expect(page.getByRole("main")).toContainText("good window");
  for (const age of [34, 35]) {
    await click(/^Turn \d+$/);
    await expect(button(new RegExp("Jo " + age + " "))).toBeVisible();
  }
  await expect(page.getByRole("main")).toContainText("two suitcases");
});

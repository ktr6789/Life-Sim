import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("put the family dumplings on the café menu offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const s = act(start(42, "Jo", 18), "food");
  s.age = 26;
  s.rank = 1;
  s.cash = 9000;
  s.memories.push("mum:cook");
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "cook.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 26 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await click(/Work/, "A gap on the specials board");
  await expect(dialog).toContainText("Testing it takes 20 energy");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Family dumplings/).press("Enter");
  await expect(page.getByRole("main")).toContainText("first tray split");
  await click(/^Turn \d+$/);
  await expect(button(/Jo 27 /)).toBeVisible();
  await expect(page.getByRole("main")).toContainText("too neat");
});

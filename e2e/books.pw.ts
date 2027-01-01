import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("write a sequel offline after keeping the rights to a mystery", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  let s = { ...act(start(42, "Jo", 18), "food"), age: 31, cash: 5000 };
  s = ["books", "book:mystery", "books", "book:print"].reduce(act, s);
  s = { ...act(s, "age"), choice: null, energy: 85 };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "author.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  await click("Things to do", "Book publishing");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("40% of the last book’s readers");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Write a sequel · The Returned Alibi").press("Enter");
  const main = page.getByRole("main");
  await expect(main).toContainText("first draft of “The Returned Alibi”");
  await click("Things to do", "Book publishing", /License print rights/);
  await expect(main).toContainText("“The Returned Alibi” sold");
});

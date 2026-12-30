import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";
test("resume a wedding invitation offline and give a speech from shared history", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const guest = act(start(42, "Jo", 18), "food");
  guest.age = 33;
  guest.home = "Studio";
  guest.people.friend.trust = 60;
  guest.memories.push("friend:release");
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "guest.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(guest)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 33 /)).toBeVisible();
  await click(/People/, "Maya is getting married");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Will you give a speech?");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Speech about your first game/).press("Enter");
  await expect(page.getByRole("main")).toContainText("cardboard cyclists");
  await click(/People/, /School friend/);
  await dialog.getByText("Shared memories").click();
  await expect(dialog).toContainText("You gave a speech");
});

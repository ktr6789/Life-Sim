import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("sign on by keyboard, sail and reload with double text at 320px", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const dialog = page.getByRole("dialog");
  const press = (name: string | RegExp) =>
    page
      .getByRole("button", { name, exact: typeof name === "string" })
      .press("Enter");
  await press("Settings");
  await press("Backups");
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "jo.json",
      mimeType: "application/json",
      buffer: Buffer.from(await exportBackup(s)),
    });
  await press("Replace and restore");
  await expect(dialog).toBeHidden();
  const open = async () => {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("trawler");
    await press("At sea");
    await expect(dialog).toHaveAccessibleName("At sea");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await press(/^Deckhand on a trawler/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText(
    "You signed on aboard Little Mercy",
  );
  await open();
  await press(/^Sail the coast/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText(
    "Six weeks on the coast aboard Little Mercy",
  );
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await expect(dialog).toContainText("Trips 1");
  await expect(dialog).toContainText("You’ve had your turn this year");
  await dialog.getByText("Close", { exact: true }).press("Enter");
  await expect(dialog).toBeHidden();
});

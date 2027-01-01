import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";
test("work an auction by keyboard at 320px with double text", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "odd.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      await exportBackup({
        ...act(start(42, "Jo", 18), "food"),
        energy: 90,
        cash: 4000,
      }),
    ),
  });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  async function open() {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("auctioneer");
    await press("Odd trades");
    await expect(dialog).toHaveAccessibleName("Odd trades");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();

  await press(/^Auctioneer/);
  await open();
  await press(/^Read the room/);
  await expect(dialog).toHaveAccessibleName("Read the room");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.reload();
  await press("Decide");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press(/^Set a low reserve/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("The first bid");
});

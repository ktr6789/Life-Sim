import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";
test("investigate and file a report by keyboard at 320px with double text", async ({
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
    name: "press.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      await exportBackup({ ...act(start(42, "Jo", 18), "food"), energy: 90 }),
    ),
  });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  async function open() {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("journalist");
    await press("Reporter");
    await expect(dialog).toHaveAccessibleName("Reporter");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await press(/^Local desk/);
  await open();
  await press(/^The dry pool/);
  await press(/^Interview the witness/);
  await expect(dialog).toContainText("laying tiles");
  await press("Close notebook");
  // The notebook closes once the save is down; reloading sooner brings it back open.
  await expect(dialog).toBeHidden();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("journalist");
  await press("Reporter");
  await expect(dialog).toContainText("laying tiles");
  await press(/^Believe the witness/);
  await expect(dialog).toContainText("damages");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await press(/^File it/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("accused Kit Vale");
});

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
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "eye.json",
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
    await page.getByLabel("Find an activity").fill("detective");
    await press("Private eye");
    await expect(dialog).toHaveAccessibleName("Private eye");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await press("Put your name on the door");
  await open();
  await press(/^The missing garden gnome/);
  await open();
  await press(/^Speak to the car wash/);
  await expect(dialog).toBeHidden();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await expect(dialog).toContainText("keyboard painted");
  await press("Suspect the piano tuner");
  await expect(dialog).toContainText("You suspect the piano tuner");
  await press(/^File your report/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("music room door");
});

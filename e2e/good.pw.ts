import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("run a street kitchen by keyboard at 320px with double text", async ({
  page,
}) => {
  const s = Object.assign(act(start(42, "Jo", 18), "food"), {
    cash: 60000,
    energy: 90,
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  const open = async () => {
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("vigilante");
    await press("Doing good");
    await expect(dialog).toHaveAccessibleName("Doing good");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await press(/^Run a street kitchen/);
  await expect(dialog).toHaveAccessibleName("Why do it?");
  await press(/^For love/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("offered to help");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await expect(dialog).toContainText("the street kitchen");
  await press(/^Cook on the pavement/);
  await expect(dialog).toBeHidden();
  await open();
  await expect(dialog).toContainText("made your choice this year");
  await dialog.getByText("Close", { exact: true }).press("Enter");
  await expect(dialog).toBeHidden();
});

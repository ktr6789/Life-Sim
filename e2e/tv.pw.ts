import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";
test("read the news and go to a war by keyboard at 320px with double text", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  const inside = (name: string) =>
    dialog.getByRole("button", { name, exact: true }).press("Enter");
  const big = () =>
    page.addStyleTag({ content: "html{font-size:200%}" }).then(() => {});
  const fits = async () =>
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "tv.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      await exportBackup({
        ...act(start(42, "Jo", 18), "food"),
        energy: 90,
        cash: 9000,
      }),
    ),
  });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  await big();
  async function open() {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("newsreader");
    await press("Television");
    await expect(dialog).toHaveAccessibleName("Television");
    await fits();
  }
  await open();
  await press(/^Train as a reporter/);
  await open();
  await expect(dialog).toContainText("television reporter");
  // Each page goes back to the one before it.
  await inside("People");
  await expect(dialog).toHaveAccessibleName("People");
  await inside("Back");
  await expect(dialog).toHaveAccessibleName("Television");
  await press("Go to a war");
  await expect(dialog).toHaveAccessibleName("Going to a war");
  await press(/^Hostile environment training/);
  await expect(
    dialog.getByRole("button", { name: /^Hostile environment/ }),
  ).toHaveCount(0);
  await dialog
    .getByRole("button", { name: /siege|hostages|roadworks/ })
    .first()
    .press("Enter");
  await expect(dialog).toContainText("way through");
  await fits();
  await expect(button(/^Report from the hotel roof/)).toBeEnabled();
  await press(/^Report from the hotel roof/);
  await expect(dialog).toHaveAccessibleName("Three minutes");
  await expect(button(/^Tell it straight/)).toBeEnabled();
  // The next page only opens once the save is down.
  await page.reload();
  await press("Decide");
  await big();
  await expect(dialog).toHaveAccessibleName("Three minutes");
  await fits();
  await press(/^Tell it straight/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("Danger money");
  await open();
  // That was this year’s work.
  await expect(button(/^This year on the job/)).toHaveCount(0);
  await inside("People");
  await expect(dialog).toContainText("wants what you want");
  await press(/^Have a drink with/);
  await expect(dialog).toBeHidden();
  await open();
  await inside("Back to life");
  await expect(dialog).toBeHidden();
});

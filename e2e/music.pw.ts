import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("press an album from four saved singles offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  let s = act(start(42, "Jo", 18), "food");
  s.age = 31;
  s.cash = 9000;
  for (const deal of ["indie", "label", "indie", "indie"]) {
    s = ["music", "song:solo", "song:" + deal, "song:back"].reduce(act, s);
    s = { ...s, age: s.age + 1, used: [], energy: 85 };
  }
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "artist.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 35 /)).toBeVisible();
  await click("Things to do", "Music career");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Pocket Sky charges $200");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Album with strings · \$2,000/).press("Enter");
  await expect(dialog).toContainText("0 of 4 singles");
  await click("Back to life");
  await expect(page.getByRole("main")).toContainText("You released the album");
});
test("keep a duo master offline and check royalties after a live show", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 640 });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  for (const label of ["Skip to 18", "Choose your path", "Work at the café"])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  for (const label of ["Things to do", "Music career", /Record with Maya/])
    await button(label).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Release a single");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Release independently/).press("Enter");
  await expect(dialog).toContainText("Latest single");
  await button(/Play in Sydney/).press("Enter");
  await expect(button(/Play in Sydney/)).toHaveCount(0);
  await button("Back to life").click();
  await expect(dialog).not.toBeVisible();
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("in royalties");
  await page.reload();
  for (const label of ["Things to do", "Music career", "Discography"])
    await button(label).click();
  await expect(dialog).toContainText("Shared master.");
  await expect(dialog).toContainText("with Maya");
});

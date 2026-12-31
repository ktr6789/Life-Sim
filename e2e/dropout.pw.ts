import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("sleep rough and arrange a postal address after reloading", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, { age: 32, home: "Studio", cash: 0 });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button(/Jo 32 /)).toBeVisible();
  await button("Things to do").click();
  await button("Dropping out").press("Enter");
  await expect(dialog).toHaveAccessibleName("Dropping out");
  await button("Go without a room").click();
  await expect(main).toContainText("The station lights stayed on all night.");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").click();
  await button(/No fixed address · Dropping out/).press("Enter");
  await expect(dialog).toHaveAccessibleName("No fixed address");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Arrange a postal address/).press("Enter");
  await expect(main).toContainText("The day centre let you use theirs.");
});

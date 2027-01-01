import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";

test("resume a sponsor's offer offline and label the advert", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const first = { ...act(start(42, "Jo", 18), "food"), age: 31 };
  const posted = ["social", "feed:food", "feed:clip", "feed:back"].reduce(
    act,
    first,
  );
  const s = {
    ...posted,
    age: 32,
    energy: 85,
    channel: { ...posted.channel!, followers: 800 },
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "creator.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  await click("Things to do", "Social media", "Read an offer from Kettle & Co");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("50% chance");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(button(/Hide that it’s an advert · earn \$1,600/)).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Label it as an advert · earn \$800/).press("Enter");
  await expect(dialog).toHaveAccessibleName("Dayline");
  await expect(button("Read an offer from Kettle & Co")).toHaveCount(0);
  await click("Back to life");
  await expect(page.getByRole("main")).toContainText("You labelled your");
});
test("resume a Dayline chat decision offline and schedule public clips", async ({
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
  for (const label of [
    "Things to do",
    "Social media",
    /Street photography · The last bus/,
    /Host a livestream/,
  ])
    await button(label).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Before going live");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button(/Open chat/).press("Enter");
  await expect(dialog).toContainText("Live · The last bus through Sydney");
  await button(/Block the ticket bot/).press("Enter");
  await expect(dialog).not.toContainText("Ticket spam");
  await button(/Hire an editor/).press("Enter");
  await expect(dialog).toContainText("3 annual clips left");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Back to life").click();
  await expect(dialog).not.toBeVisible();
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText("Your editor published");
});

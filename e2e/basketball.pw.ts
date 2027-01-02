import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { at24 } from "./at24";
test("resume a 3x3 semi-final offline and collect the city prize", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  async function click(...names: (string | RegExp)[]) {
    for (const name of names) await button(name).click();
  }
  await click(
    "Skip to 18",
    "Choose your path",
    "Work at the café",
    "Things to do",
    "Basketball",
    "3x3 cup and coaching",
    /Practise with Maya/,
    /Enter city cup/,
    "Shoot for two",
  );
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName(/Semi-final/);
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("double team");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Pass inside").press("Enter");
  await expect(dialog).toHaveAccessibleName(/Final/);
  await button("Drive to the basket").press("Enter");
  await expect(dialog).toContainText("Prize money $300");
  await click("Back to life", "Things to do", "Local news");
  await expect(dialog).toContainText("3x3 basketball final");
});

test("resume a junior coaching decision offline at 320px", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const s = act(start(42, "Jo", 18), "food");
  const player = [
    "basketball",
    "hoop:open",
    "hoop:simulate",
    "hoop:back",
  ].reduce((life, id) => act(life, id), s);
  player.age = 30;
  player.energy = 15;
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "coach.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(player)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 30 /)).toBeVisible();
  await click(
    "Things to do",
    "Basketball",
    "3x3 cup and coaching",
    /Coach a junior team/,
  );
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Junior 3x3");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("65%");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Play to win").press("Enter");
  await expect(dialog).toContainText("Junior seasons coached 1");
});

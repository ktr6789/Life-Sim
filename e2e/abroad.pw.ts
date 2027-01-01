import { test, expect } from "@playwright/test";
import { start, act } from "../src/life";
import { exportBackup } from "../src/save";
test("move abroad and come back by keyboard at 320px", async ({ page }) => {
  const s = act(start(42, "Jo", 18), "food");
  s.cash = 10000;
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const enter = (name: string | RegExp) => button(name).press("Enter");
  await enter("Settings");
  await enter("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await enter("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  async function open() {
    await enter("Things to do");
    await page.getByLabel("Find an activity").fill("visa");
    await enter("Somewhere else");
  }
  const dialog = page.getByRole("dialog");
  await open();
  await enter(/^Port Vela/);
  await expect(dialog).toHaveAccessibleName("Port Vela");
  await expect(dialog).toContainText("give up your room and job");
  await expect(dialog).toContainText("Rent’s $650 a month");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await enter(/^Adventure .*100%/);
  await expect(page.getByRole("main")).toContainText("You moved to Port Vela");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await expect(dialog).toContainText("visitor through age 19");
  await expect(dialog).toContainText("Unemployed");
  await expect(dialog).toContainText("$450 basic living costs");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await enter(/^Move back to Sydney/);
  await expect(page.getByRole("main")).toContainText(
    "return half of the ticket",
  );
});

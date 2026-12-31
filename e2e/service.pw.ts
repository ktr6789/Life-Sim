import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { enlist, takeRank } from "../src/service/state";

test("take a posting, answer for a bad night and leave the police", async ({
  page,
}) => {
  const officer = act(start(42, "Jo", 18), "food");
  officer.age = 24;
  officer.home = "Studio";
  officer.cash = 60000;
  enlist(officer, "police");
  officer.age = 34;
  officer.used = [];
  takeRank(officer, 1);
  Object.assign(officer.service!, {
    years: 9,
    last: 34,
    inquiry: "truth",
    due: ["inquiry"],
  });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "officer.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(officer)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 34 /)).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  const main = page.getByRole("main");
  const dialog = page.getByRole("dialog");
  await click(/^Work/);
  await expect(dialog).toContainText("You haven’t chosen a posting this year.");
  await click("On duty");
  await expect(dialog).toHaveAccessibleName("On duty");
  await click("Choose this year’s posting");
  await expect(dialog).toHaveAccessibleName("This year’s posting");
  await expect(button(/response car.*injury.*risk of death/)).toBeVisible();
  await click("Work the front desk");
  await expect(main).toContainText("You put your name down for the year");

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await click(/^Turn \d+$/);
  await expect(button(/Jo 35 /)).toBeVisible();
  await expect(main).toContainText("You worked the front desk");
  await click("Decide");
  await expect(dialog).toHaveAccessibleName("The inquiry");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Say it’s accurate · 20%/).press("Enter");
  await expect(main).toContainText(/The inquiry (found|thanked)/);
});

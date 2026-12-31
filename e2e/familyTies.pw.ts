import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("settle custody and get help on a narrow screen", async ({ page }) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, { age: 32, dating: true, home: "Studio", cash: 90000 });
  s.memories.push("peer:since:24", "vows:quiet", "child:arrival:27");
  s.habits = {
    seen: [],
    drink: { urge: 72, hooked: true, lost: 180, owed: 0 },
  };
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "home.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(act(s, "peer:breakup"))),
  });
  await button("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button(/Jo 32 /)).toBeVisible();
  await button("Decide").press("Enter");
  await expect(dialog).toHaveAccessibleName("End the marriage?");
  await button(/weekends with you/).press("Enter");
  await expect(main).toContainText("You got weekends");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").click();
  await button("Drink and drugs").press("Enter");
  await expect(dialog).toHaveAccessibleName("Drink and drugs");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Drink · Join a support group/).press("Enter");
  await expect(main).toContainText("Thursday");
});

import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("buy a struggling chain and reopen its books at 320px", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.cash = 30000;
  s.home = "Studio";
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "owner.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button(/Jo 32 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  await button("Work").click();
  await button("Business empire").press("Enter");
  await expect(dialog).toHaveAccessibleName("Business empire");
  await button(/Buy Bent Peg/).click();
  await expect(page.getByRole("main")).toContainText(
    "You bought two failing Bent Peg shops",
  );
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Work").click();
  await button("Business empire").press("Enter");
  await expect(dialog).toContainText("Debt $15,000");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

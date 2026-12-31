import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { begin } from "../src/crime/state";
import { chargeSheet } from "../src/crime/law";
import { exportBackup } from "../src/save";

test("plead guilty, serve the sentence and come home", async ({ page }) => {
  const accused = act(start(42, "Jo", 18), "food");
  accused.age = 32;
  accused.home = "Studio";
  Object.assign(begin(accused), {
    jobs: 4,
    craft: 20,
    stash: 9000,
    seen: ["cell:hide"],
    open: [{ kind: "fraud", age: 32 }],
    case: { kind: "fraud", evidence: 80 },
  });
  accused.choice = chargeSheet(accused);
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "accused.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(accused)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  const main = page.getByRole("main");
  const dialog = page.getByRole("dialog");
  await click("Decide");
  await expect(dialog).toHaveAccessibleName("Interview room two");
  await click(/Plead guilty/);
  await expect(main).toContainText("The police found $9,000");
  await expect(button(/In prison/)).toBeVisible();

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Prison life").press("Enter");
  await expect(dialog).toHaveAccessibleName("Prison life");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Work in the laundry/).press("Enter");
  await expect(main).toContainText("You folded sheets");
  await expect(main).toContainText("In prison until 34");
  await click("Things to do");
  await expect(button("Go running")).toHaveCount(0);
  await click("Close", /^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
  await click(/^Turn \d+$/);
  await expect(main).toContainText("You walked out after 2 years");
  await click("Decide", "Take a room at the hostel");
  await expect(main).toContainText("The door locked from the inside");
  await click("Things to do", "Street life");
  await expect(dialog).toHaveAccessibleName("Street life");
  await expect(button("Shoplift to order")).toBeVisible();
});

import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("leave work, run a household and start a sideline", async ({ page }) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, { age: 32, cash: 9000, dating: true });
  s.home = "Studio with " + s.people.peer.name;
  s.memories.push("peer:since:25");
  Object.assign(s.people.peer, { closeness: 70, trust: 60 });
  await page.goto("./");
  await page.setViewportSize({ width: 320, height: 640 });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "home.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const main = page.getByRole("main");
  const dialog = page.getByRole("dialog");
  await click("Work", "Stay at home instead");
  await expect(dialog).toHaveAccessibleName("Life at home");
  await click(/Just do it and tell/);
  await expect(main).toContainText("You handed in your notice");
  await expect(button(/At home/)).toBeVisible();

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Work").press("Enter");
  await expect(dialog).toContainText("Your first year running the house");
  await button("Life at home").press("Enter");
  await expect(dialog).toHaveAccessibleName("Life at home");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await click("Spend a day on something");
  await expect(dialog).toHaveAccessibleName("Spend a day on something");
  await click(/Cook for whoever/);
  await expect(main).toContainText(/soup|thirds|crumble/);
  await click("Things to do", "Life at home");
  await expect(dialog).toHaveAccessibleName("Life at home");
  await click("Start a sideline");
  await expect(dialog).toHaveAccessibleName("Start a sideline");
  await click(/Jam and pickles/);
  await expect(main).toContainText("You sold your first six jars");
  await click(/^Turn \d+$/);
  await expect(button(/Jo 33 /)).toBeVisible();
});

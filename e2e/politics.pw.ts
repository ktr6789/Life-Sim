import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { electionPlan } from "../src/politics/elections";
import { begin } from "../src/politics/state";
import { exportBackup } from "../src/save";

test("win a national election, pass a law and step down", async ({ page }) => {
  const leader = act(start(42, "Jo", 18), "food");
  leader.age = 45;
  leader.home = "Studio";
  Object.assign(begin(leader), {
    party: "common",
    polls: 60,
    voice: 80,
    standing: 80,
    role: 3,
    best: 3,
    next: 45,
  });
  leader.choice = electionPlan(leader);
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "leader.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(leader)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 45 .*Party leader/)).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  const main = page.getByRole("main");
  const dialog = page.getByRole("dialog");
  await click("Decide");
  await expect(dialog).toHaveAccessibleName("The country votes");
  await click(/Knock on doors/);
  await expect(main).toContainText("took you to Harbour House");
  await expect(button(/Prime minister/)).toBeVisible();

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button("Politics · Prime minister").press("Enter");
  await expect(dialog).toHaveAccessibleName("Prime minister");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Choose this year’s law").press("Enter");
  await expect(dialog).toHaveAccessibleName("This year’s law");
  await button(/Hire more nurses/).press("Enter");
  await expect(main).toContainText("Parliament passed the new nurses");
  await click("Things to do", "Politics · Prime minister");
  await expect(button("Choose this year’s law")).toHaveCount(0);
  await click("Step down as leader");
  await expect(main).toContainText("You stepped down on a Tuesday");
  await expect(button(/Member of parliament/)).toBeVisible();
});

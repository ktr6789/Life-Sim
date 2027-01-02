import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { begin } from "../src/politics/state";
import { scenePlan } from "../src/rule/scenes";
import { take } from "../src/rule/state";
import { exportBackup } from "../src/save";

test("run the country by keyboard at 320px with double text", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, { age: 45, home: "Studio", cash: 60000, energy: 85 });
  Object.assign(begin(s), {
    party: "common",
    polls: 45,
    voice: 60,
    standing: 80,
    role: 3,
    power: "lead",
    best: 4,
    since: 41,
    terms: 1,
    next: 48,
  });
  Object.assign(take(s)!, { from: 41, way: "steady" });
  s.choice = scenePlan(s, "trawler");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  const fits = async () =>
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "leader.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 45 .*Prime minister/)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });

  // A crisis first.
  await press("Decide");
  await expect(dialog).toHaveAccessibleName("Kestrel Bank");
  await fits();
  await press("Offer to share the gas");
  await expect(main).toContainText(/said (she|he|they)’d think about it/);

  async function open() {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("cabinet");
    await press(/^Running the country/);
    await expect(dialog).toHaveAccessibleName("Harbour House");
    await fits();
  }
  await open();
  await expect(dialog).toContainText("Veyra −3");
  await press(/^Your cabinet/);
  await expect(dialog).toHaveAccessibleName("Your cabinet");
  await fits();
  await press(/^Treasury/);
  await expect(dialog).toHaveAccessibleName("Treasury");
  await press("Back");
  await expect(dialog).toHaveAccessibleName("Your cabinet");
  await press("Back");
  await expect(dialog).toHaveAccessibleName("Harbour House");
  await press(/^This year’s budget/);
  await press(/^Raise taxes/);
  await expect(dialog).toHaveAccessibleName("Where the money goes");
  await fits();

  // A half-made budget waits for you.
  await expect(async () => {
    await page.reload();
    await expect(button("Decide")).toBeVisible({ timeout: 2000 });
  }).toPass();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("Decide");
  await expect(dialog).toHaveAccessibleName("Where the money goes");
  await press(/^Hospitals/);
  await expect(main).toContainText(/You (put taxes up|raised taxes)/);
  await open();
  await expect(button(/^This year’s budget/)).toHaveCount(0);
  await press(/^Leave Harbour House/);
  await press("Just go");
  await expect(main).toContainText("Five people have been seen ironing");
  await expect(button(/Member of parliament/)).toBeVisible();
  await expect(dialog).toBeHidden();
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("library");
  await press(/^Life after power/);
  await expect(dialog).toHaveAccessibleName("Life after Harbour House");
  await fits();
  await press("Back to life");
  await expect(dialog).toBeHidden();
});

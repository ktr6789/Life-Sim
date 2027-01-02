import { expect, test } from "@playwright/test";
import { act, start, type Life } from "../src/life";
import { take } from "../src/desk";
import { exportBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

test("run a company from its own screens by keyboard at 320px with double text", async ({
  page,
}, info) => {
  let s = Object.assign(act(mixStories(start(7, "Jo", 18)), "food"), {
    choice: null,
    cash: 900000,
    energy: 85,
  }) as Life;
  s = take({ ...s, choice: null }, ["empire", "corp:cafe"])!;
  s = take({ ...s, age: 25 }, ["empire", "corp:hire"])!;
  s = take({ ...s, used: [], energy: 85 }, ["tv:home", "tv:join:weather"])!;
  s.charts = {
    company: {
      from: 19,
      points: [6000, 9000, 7500, 14000, 21000, 19000, 32000],
    },
    tv: { from: 19, points: [0, 4, 9, 9, 14, 22, 31] },
  };
  s.used = [];
  s.empire!.moved = 24;
  Object.assign(s.empire!.firm!, { profit: 9800, cash: 52000 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(dialog).toBeHidden();
  const shot = (name: string) =>
    page.screenshot({
      path: info.outputPath(name + ".png"),
      animations: "disabled",
    });
  await shot("home");
  await button("Company").press("Enter");
  await expect(dialog).toHaveAccessibleName("Six Spoons");
  await shot("company");
  await button("On air").press("Enter");
  await expect(dialog).toContainText("Strain");
  await shot("tv");
  await button("People").last().press("Enter");
  await shot("tv-people");
  await button("Company").last().press("Enter");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Grow").press("Enter");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Open another site/).press("Enter");
  // The result shows at the desk, which stays open.
  await expect(
    dialog.getByRole("status").filter({ hasText: "site" }),
  ).toContainText("You opened site 2");
  await expect(dialog).toContainText("You’ve made this year’s big decision");
  await page.reload();
  await button("Company").press("Enter");
  await expect(dialog).toContainText("Sites2");
  await button("Close").press("Enter");
  await expect(dialog).toBeHidden();
});

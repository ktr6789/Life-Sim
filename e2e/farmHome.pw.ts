import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("live on the farm without rent, move to town and come back", async ({
  page,
}) => {
  const s = Object.assign(act(start(42, "Jo", 18), "food"), {
    age: 30,
    home: "Studio",
    movedIn: 24,
    cash: 60000,
    end: 88,
    energy: 85,
    used: [],
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(dialog).toBeHidden();
  await expect(button(/Jo 30 /)).toBeVisible();

  await button("Things to do").press("Enter");
  await button("On the land").press("Enter");
  await button("Find some land, or do without").press("Enter");
  await button(/^Climb in at the window of /).press("Enter");
  await expect(dialog).toHaveAccessibleName("What will you do with it?");
  await button(/^Bees · /).press("Enter");
  await expect(dialog).toHaveAccessibleName("The year ahead");
  await button("Back").press("Enter");
  await expect(dialog).toHaveAccessibleName("On the land");
  await button("Land and money").press("Enter");
  await expect(dialog).toContainText(
    "You live in the house, so there’s no rent.",
  );
  await button("Back").press("Enter");
  await expect(dialog).toHaveAccessibleName("On the land");
  await dialog.getByText("Close", { exact: true }).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("You gave up the studio and moved out to");
  await expect(main).toContainText("There’s no rent");

  // The farmhouse is what the money page shows, and it survives a reload.
  await page.reload();
  await button("Money").press("Enter");
  await expect(dialog).toContainText(/Second Mistake.* · \$\d+ monthly costs/);
  await button("Compare homes").press("Enter");
  await expect(dialog).toHaveAccessibleName("Compare homes");
  await button(/^Rent a studio in town, and drive out · /).press("Enter");
  await expect(dialog).toBeHidden();
  await button("Money").press("Enter");
  await expect(dialog).toContainText(/Studio · \$[\d,]+ monthly costs/);
});

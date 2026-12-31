import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("manage a household by keyboard and compare homes after a reload", async ({
  page,
}) => {
  const s = Object.assign(act(start(42, "Jo", 18), "food"), {
    age: 36,
    home: "Studio",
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
  const fit = async (title: string) => {
    await expect(dialog).toHaveAccessibleName(title);
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  const open = async () => {
    await button("Things to do").press("Enter");
    await page.getByLabel("Find an activity").fill("housemates");
    await button("Under one roof").press("Enter");
    await fit("Under one roof");
  };
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button(/Jo 36 /)).toBeVisible();
  await open();
  await button("Who lives here").press("Enter");
  await fit("Who lives here");
  await button(/^Offer .* a key/).press("Enter");
  await expect(page.getByRole("main")).toContainText("six dining chairs");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await expect(dialog).toContainText("$150 saved");
  await button("Choose how to live").press("Enter");
  await fit("House rules");
  await button("Back").press("Enter");
  await fit("Under one roof");
  await button("Compare homes").press("Enter");
  await fit("Compare homes");
  await button("Keep my current home").press("Enter");
  await expect(dialog).toBeHidden();
  await open();
  await button("Start something").press("Enter");
  await fit("Plans for the place");
  await button(/^Rent strike/).press("Enter");
  await expect(dialog).toBeHidden();
});

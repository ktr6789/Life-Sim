import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";
test("train a dishwasher by keyboard at 320px with double text", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "chef.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      await exportBackup({
        ...act(start(42, "Jo", 18), "food"),
        energy: 90,
        cash: 4000,
      }),
    ),
  });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  async function open() {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("sous");
    await press("Kitchens");
    await expect(dialog).toHaveAccessibleName("Kitchens");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();

  await press(/^Wash pots/);
  await open();
  await press(/^Choose your style/);
  await expect(dialog).toHaveAccessibleName("Make your name");
  await press("Back");
  await expect(dialog).toHaveAccessibleName("Kitchens");
  await press(/^Work a special shift/);
  await expect(dialog).toHaveAccessibleName("One more service");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.reload();
  await press("Decide");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press(/^Teach Pip/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("Pip put down");
});

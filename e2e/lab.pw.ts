import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";
test("choose a research question by keyboard at 320px with double text", async ({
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
    name: "lab.json",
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
    await page.getByLabel("Find an activity").fill("scientist");
    await press("Science");
    await expect(dialog).toHaveAccessibleName("Science");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();

  await press(/^Deep sea/);
  await expect(dialog).toHaveAccessibleName("Deep sea");
  await dialog
    .getByRole("button", { name: "Back", exact: true })
    .press("Enter");
  await expect(dialog).toHaveAccessibleName("Science");
  await press(/^Old bones/);
  await expect(dialog).toHaveAccessibleName("Old bones");
  await page.reload();
  await press("Decide");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await expect(dialog).toHaveAccessibleName("Old bones");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await press(/^Wash glassware/);
  await open();
  await press(/^Careful experiment/);
  await open();
  await expect(dialog).toContainText("evidence 10");
  await expect(button(/^Careful experiment/)).toHaveCount(0);
  await dialog
    .getByRole("button", { name: "Back", exact: true })
    .press("Enter");
  await expect(dialog).toBeHidden();
});

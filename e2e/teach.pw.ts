import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";
test("choose a school and teach by keyboard at 320px with double text", async ({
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
    name: "teach.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      await exportBackup({
        ...act(start(42, "Jo", 18), "food"),
        energy: 90,
        age: 25,
        track: "education",
        rank: 1,
        job: "Programme teacher",
        pay: 5300,
      }),
    ),
  });
  await press("Replace and restore");
  await expect(button(/Jo 25 /)).toBeVisible();
  async function open() {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("teacher");
    await press("A teacher’s life");
    await expect(dialog).toHaveAccessibleName(
      /A teacher’s life|Gull Island School/,
    );
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();

  await press(/^Gull Island/);
  await open();
  await press(/^Stay after class/);
  await expect(dialog).toContainText("microscope");
  await press(/^Set a kitchen timer/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("adjusting the stool");
});

import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";
test("investigate a medical case by keyboard at 320px with double text", async ({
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
    name: "medic.json",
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
    await page.getByLabel("Find an activity").fill("surgeon");
    await press("Medicine");
    await expect(dialog).toHaveAccessibleName("Medicine");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();

  await press(/^A forged certificate/);
  await open();
  await press(/^Country GP/);
  await open();
  await press(/^Case conference/);
  await press(/^Ask in private/);
  await expect(dialog).toContainText("boiler room");
  await page.reload();
  await press("Decide");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await expect(dialog).toContainText("boiler room");
  await press(/^Order a lab/);
  await expect(dialog).toContainText("flue");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await press(/^Carbon monoxide exposure/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText(
    "Carbon monoxide exposure confirmed",
  );
});
